'use client';

/**
 * The search box: a combobox over the headless client, its results a listbox (cmdk), with an optional collection
 * filter, a sort select inside the field, a spinner, a polite status and "see more".
 *
 * Key design decisions:
 *     - Focus stays in the field; arrows move through results (the ARIA combobox pattern, by cmdk): a result is a
 *       listbox option, not a link, so a modifier opens it in a new tab instead.
 *     - A result is visually and programmatically active (`aria-selected`, `aria-activedescendant`) only while focus is
 *       in the field; tabbing to the sort select, collection toggles, "see more", or elsewhere clears the active visual
 *       state (aside from transient mouse hover) so only the focused control looks focused. Returning focus to
 *       the field restores the active result.
 *     - The arrows go on past the results' ends: ↓ on the last one reaches "see more", ↑ from it comes back to the last
 *       one in the field; ↑ on the first one leaves the results for the field alone, none active, and scrolls it back
 *       into view; ↓ comes back to the first. Without "see more", ↓ stays on the last.
 *     - Results are already filtered by the index: cmdk only handles the keyboard and the active result.
 *     - A new sort searches at once, priming its first result as active once focus returns to the field; a typed term
 *       waits the client's quiet time.
 *     - No style, no text of its own: every label required, dates formatted for the given locale.
 *     - A placeholder that reads badly aloud has a spoken text (`labels.spoken.placeholder`), as the sorts' names do:
 *       the placeholder is then drawn over the field, `aria-hidden`, never the input's `placeholder` (which a screen
 *       reader reads after the name, VoiceOver its ellipsis too), and the field described by the spoken text.
 *       Rejected: an `aria-placeholder`, which a native input's placeholder overrides.
 *
 * Invariants, checked by `search-box.test.tsx`, in happy-dom and in real browsers:
 *     - The keyboard flow holds past the results' ends, and Enter in the sort list never opens a result.
 *     - The highlight is announced once per change.
 *     - A result is named by its title, place and date, and described by its excerpt.
 */
import { parseContentDate } from '@figatellultimate/core';

import type { Search, SearchResult, SearchSort } from '../index.js';
import { isSafeRelativeUrl } from '../safe-url.js';
import { Command } from 'cmdk';
import { Direction, DropdownMenu, Select, ToggleGroup, VisuallyHidden } from 'radix-ui';
import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';

import { useTapToClose } from '@figatellultimate/dismiss/react';
import { useSearch, type SearchBinding, type SearchBindingStatus } from './use-search.js';

/** Every text of the search box, visible or for assistive technologies: no default, no English. */
export interface SearchBoxLabels<C extends string> {
  /** The search field's accessible name. */
  readonly input: string;
  readonly placeholder: string;
  /** A collection's display name: each result's collection, and each toggle of the filter. */
  readonly collection: (collection: C) => string;
  /** The results list's accessible name. */
  readonly results: string;
  /** The polite live region, by status (nothing is announced while idle). */
  readonly status: {
    readonly tooShort: (minimum: number) => string;
    readonly searching: string;
    readonly unavailable: string;
    /** Results found, 0 included. */
    readonly found: (total: number) => string;
  };
  /**
   * Heard between a result's title, its place's steps and its date, never seen: a screen reader's pause, e.g. ", ".
   * None: they run on.
   */
  readonly pause?: string | undefined;
  /** The "see more" button. */
  readonly more: string;
  /**
   * What a screen reader hears instead of a text that reads badly aloud. `placeholder`: the field's description,
   * the placeholder then shown and never heard (an ellipsis, or the field's name said again). None: the placeholder
   * is shown and heard, as the browser reads it.
   */
  readonly spoken?: { readonly placeholder: string } | undefined;
}

interface SearchBoxContext {
  readonly search: unknown;
  readonly binding: SearchBinding<string>;
  readonly labels: Omit<SearchBoxLabels<string>, 'collection'>;
  readonly collectionLabel: (collection: string) => string;
  /** The URL of the page being read: its own result is marked. */
  readonly current: string | undefined;
  /** A result's trail (e.g. its breadcrumb), by URL; `undefined` shows its collection instead. */
  readonly trailOf: (url: string) => string | readonly string[] | undefined;
  /** Optional decorative media (e.g. a cover image) rendered inside a result, by URL; `undefined` renders none. */
  readonly mediaOf: (url: string) => ReactNode;
  readonly filter: SearchBoxFilter<string> | undefined;
  readonly desktopFilter: boolean;
  readonly sortBy: SearchBoxSort | undefined;
  /** A result's date for the box's locale, `undefined` without a locale or a valid date. */
  readonly dateOf: (date: string) => string | undefined;
  readonly sort: SearchSort;
  readonly setSort: (sort: SearchSort) => void;
  readonly only: readonly string[];
  readonly setOnly: (only: readonly string[]) => void;
  readonly term: string;
  readonly setTerm: (term: string) => void;
  readonly minLength: number;
  readonly navigate: (url: string) => void;
  readonly openInNewTab: (url: string) => void;
  /** The active result's navigation URL, with its section anchor when matched (`''` when none). */
  readonly activeHref: string;
  readonly field: RefObject<HTMLDivElement | null>;
  readonly input: RefObject<HTMLInputElement | null>;
  /** "See more", while rendered: ↓ on the last result reaches it. */
  readonly more: RefObject<HTMLButtonElement | null>;
  readonly autoFocus: boolean;
  /** Makes the first result of the next batch active ("see more"). */
  readonly activateFrom: (index: number) => void;
  /** Tracks whether DOM focus is currently in the search input. */
  readonly onInputFocusChange: (focused: boolean) => void;
  /** Updates active/hovered result on non-touch pointer movement. */
  readonly hoverResult: (url: string) => void;
  /** Clears transient pointer hover when the pointer leaves a result. */
  readonly unhoverResult: (url: string) => void;
  /** Registers a result option's element so `aria-activedescendant` stays in sync with controlled `value`. */
  readonly registerItem: (url: string, element: HTMLDivElement | null) => void;
  readonly dir: 'ltr' | 'rtl' | undefined;
}

/** A result's navigation URL: with its best matching section's anchor when Pagefind found one, or `undefined` if unsafe. */
const safeHrefOf = (result: SearchResult<string>): string | undefined => {
  if (!isSafeRelativeUrl(result.url)) return undefined;

  const href = result.anchor === undefined ? result.url : `${result.url}#${result.anchor}`;

  return isSafeRelativeUrl(href) ? href : undefined;
};

const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

/** Decodes HTML entities Pagefind emits in escaped excerpts without invoking an HTML parser. */
function decodeHtmlEntities(text: string): string {
  return text.replace(
    /&(?:#x([0-9a-fA-F]+)|#(\d+)|([a-zA-Z]+));/g,
    (raw, hex: string | undefined, dec: string | undefined, name: string | undefined) => {
      if (hex !== undefined) {
        const code = Number.parseInt(hex, 16);

        return code > 0 && code <= 0x10_ffff ? String.fromCodePoint(code) : raw;
      }

      if (dec !== undefined) {
        const code = Number.parseInt(dec, 10);

        return code > 0 && code <= 0x10_ffff ? String.fromCodePoint(code) : raw;
      }

      return name !== undefined ? (NAMED_HTML_ENTITIES[name] ?? raw) : raw;
    },
  );
}

/**
 * Splits a Pagefind excerpt around `<mark>...</mark>` into plain React text and `<mark>` nodes, eliminating
 * `dangerouslySetInnerHTML` so any unexpected HTML tag in an excerpt stays inert text.
 */
function renderExcerpt(excerpt: string): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const match of excerpt.matchAll(/<mark>([\s\S]*?)<\/mark>/g)) {
    const index = match.index;

    if (index > cursor) parts.push(decodeHtmlEntities(excerpt.slice(cursor, index)));

    parts.push(<mark key={index}>{decodeHtmlEntities(match[1] ?? '')}</mark>);
    cursor = index + match[0].length;
  }

  if (cursor < excerpt.length) parts.push(decodeHtmlEntities(excerpt.slice(cursor)));

  return parts;
}

const Context = createContext<SearchBoxContext | null>(null);

function use(part: string): SearchBoxContext {
  const value = useContext(Context);

  if (value === null) throw new Error(`<${part}> must be rendered inside <SearchBox>.`);

  return value;
}

/** One toggle option in a scope-based search filter toolbar. */
export interface SearchBoxFilterOption {
  /** Declared scope name indexed by Pagefind (`config.search.filters`). */
  readonly value: string;
  /** Visible toggle label. */
  readonly label: string;
}

/** An optional filter toolbar: either by collection names or by declared search scopes, plus the group's accessible name. */
export type SearchBoxFilter<C extends string> =
  | {
      readonly collections: readonly C[];
      readonly label: string;
    }
  | {
      readonly scopes: readonly SearchBoxFilterOption[];
      readonly label: string;
    };

/** The sorts offered in the field, the first one by default, and their texts. */
export interface SearchBoxSort {
  readonly sorts: readonly [SearchSort, ...SearchSort[]];
  readonly labels: {
    /** The select's accessible name. */
    readonly trigger: string;
    /** A sort's display name. */
    readonly sort: (sort: SearchSort) => string;
    /**
     * A sort's spoken name, when its display name reads badly aloud (`A → Z`, read "A right arrow Z"): the closed
     * select shows the display name and reads this one; its list shows this one (WCAG 2.5.3). Default: the display
     * name.
     */
    readonly spoken?: ((sort: SearchSort) => string) | undefined;
  };
}

/** The search box's props: cmdk's root's, plus the search, its labels and its options. */
export interface SearchBoxProps<C extends string> extends Omit<
  ComponentProps<typeof Command>,
  'children' | 'label' | 'shouldFilter' | 'filter' | 'value' | 'onValueChange'
> {
  readonly search: Search<C>;
  /** Toggles to search some collections only (none selected: every collection); no filter when absent. */
  readonly filter?: SearchBoxFilter<C> | undefined;
  /** A select of sorts inside the field; none when absent (Pagefind's relevance). */
  readonly sort?: SearchBoxSort | undefined;
  /** The locale dated results show their date in (a long date); no date without it. */
  readonly locale?: string | undefined;
  readonly labels: SearchBoxLabels<C>;
  /**
   * Where a result sits, shown under its title instead of its collection: e.g. its breadcrumb, from the page's
   * metadata (`result.meta`). Its steps, drawn with chevrons (the reading way's) a screen reader does not say, or a
   * text shown as is. `undefined` for a result keeps its collection; absent, every result shows it.
   */
  readonly trail?: ((result: SearchResult<C>) => string | readonly string[] | undefined) | undefined;
  /**
   * Optional decorative media (e.g. a cover thumbnail) rendered inside each result before its title (`data-slot="search-box-result-media"`,
   * `aria-hidden`); `undefined` or `null` omits the media slot.
   */
  readonly media?: ((result: SearchResult<C>) => ReactNode) | undefined;
  /** The URL of the page being read: its result is marked (`aria-current="page"`, `data-current`), dimmed by the stylesheet. */
  readonly current?: string | undefined;
  /** Opens a result (Enter or a click); default: `location.assign`. E.g. Next's `router.push`. */
  readonly onNavigate?: ((url: string) => void) | undefined;
  /** Opens a result in a new tab (Ctrl, ⌘ or Shift + Enter, a modified or middle click); default: `window.open`. */
  readonly onOpenInNewTab?: ((url: string) => void) | undefined;
  /** The result that became the active one (arrow keys, the pointer, a query's first): e.g. to prefetch it. */
  readonly onHighlight?: ((url: string) => void) | undefined;
  /** A controlled term; uncontrolled otherwise. */
  readonly term?: string | undefined;
  readonly onTermChange?: ((term: string) => void) | undefined;
  /** Reading direction of the arrow keys in the collection filter (e.g. the locale's). */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Focuses the field when the box mounts (e.g. in a dialog); default `false`. */
  readonly autoFocus?: boolean | undefined;
  /** The parts; default: input, the filter (when given), status, results, "see more". */
  readonly children?: ReactNode;
}

type Active = { readonly kind: 'value'; readonly value: string } | { readonly kind: 'index'; readonly index: number };

// Non-empty sentinel passed to cmdk when nothing should appear selected: cmdk treats `""` as unset and auto-selects
// (and scrolls to) the first item whenever results mount or change.
const NO_SELECTION = '\uE000';

/**
 * A search box over the headless client.
 *
 * @param props - The search (`createSearch`), the labels, and optionally a collection filter, a sort select, the
 *   locale for results' dates, a trail per result (e.g. its breadcrumb), the page being read (its own result
 *   dimmed), a controlled term, what opening, opening in a new tab and highlighting a result do, the reading
 *   direction, autofocus, and the parts to compose instead of the default.
 * @returns A combobox whose results are a listbox (cmdk), focus staying in the field; the filter as a toolbar of
 *   toggles, the sort as a select inside the field, a polite status, and "see more".
 *
 * @example
 * <SearchBox
 *   search={search}
 *   labels={labels}
 *   locale="fr"
 *   sort={{ sorts: SEARCH_SORTS, labels: { trigger: 'Trier', sort: (s) => t(`sort.${s}`) } }}
 *   onNavigate={(url) => router.push(url)}
 *   onHighlight={(url) => router.prefetch(url)}
 * />
 *
 * // composed:
 * <SearchBox search={search} labels={labels} locale="fr" onNavigate={(url) => router.push(url)}>
 *   <SearchBoxField><SearchBoxInput /><SearchBoxSpinner /><SearchBoxSort /></SearchBoxField>
 *   <SearchBoxCollections />
 *   <SearchBoxStatus />
 *   <SearchBoxResults /> // renders each result as <SearchBoxResult result={result} />
 *   <SearchBoxMore />
 * </SearchBox>
 */
export function SearchBox<C extends string>({
  search,
  filter,
  sort: sortBy,
  locale,
  labels,
  onNavigate,
  onOpenInNewTab,
  onHighlight,
  term: controlled,
  onTermChange,
  dir,
  autoFocus = false,
  trail,
  media,
  current,
  children,
  onKeyDown,
  onKeyDownCapture,
  ...props
}: SearchBoxProps<C>): ReactNode {
  const [own, setOwn] = useState('');
  const term = controlled ?? own;
  const [onlyCollections, setOnlyCollections] = useState<readonly C[]>([]);
  const [onlyScopes, setOnlyScopes] = useState<readonly string[]>([]);
  const isScopeFilter = filter !== undefined && 'scopes' in filter;
  const desktopFilter = useSyncExternalStore(subscribeDesktopFilter, readDesktopFilter, () => false);
  const [sort, setSortState] = useState<SearchSort>(sortBy?.sorts[0] ?? 'relevance');

  const binding = useSearch(search, term, {
    ...(isScopeFilter ? { scopes: onlyScopes } : { collections: onlyCollections }),
    sort,
  });

  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const items = useRef(new Map<string, HTMLDivElement>());
  const [active, setActive] = useState<Active>({ kind: 'index', index: 0 });
  const [inputFocused, setInputFocused] = useState(autoFocus);
  const [hovered, setHovered] = useState('');

  useEffect(() => {
    setInputFocused(input.current !== null && document.activeElement === input.current);
  }, []);

  const setTerm = (next: string): void => {
    if (controlled === undefined) setOwn(next);

    setActive({ kind: 'index', index: 0 });
    setHovered('');
    onTermChange?.(next);
  };

  const value =
    active.kind === 'index'
      ? (binding.results[active.index]?.url ?? '')
      : active.value === ''
        ? ''
        : binding.results.some((result) => result.url === active.value)
          ? active.value
          : (binding.results[0]?.url ?? '');

  const shown = inputFocused ? value : hovered;
  // Reports the active or hovered result once per change. The callback is read through `useEffectEvent`, so that a
  // new callback does not report the same result again.
  const highlighted = shown !== '' && binding.results.some((result) => result.url === shown) ? shown : '';
  const activeDescendant = inputFocused ? highlighted : '';

  const announce = useEffectEvent((url: string) => {
    onHighlight?.(url);
  });

  useEffect(() => {
    if (highlighted !== '') announce(highlighted);
  }, [highlighted]);

  // cmdk only updates `selectedItemId` from its own `setState`, leaving `aria-activedescendant` stale when controlled
  // `value` changes externally (cleared on focus leaving the field or ↑ past the first result, or restored on focus).
  useLayoutEffect(() => {
    const element = input.current;

    if (element === null) return;

    const id = activeDescendant === '' ? '' : (items.current.get(activeDescendant)?.id ?? '');

    if (id === '') element.removeAttribute('aria-activedescendant');
    else element.setAttribute('aria-activedescendant', id);
  }, [activeDescendant, binding.results]);

  /** Number of cards sharing the first row (`1` in a vertical list, `2+` in a multi-column grid). */
  const gridColumns = (): number => {
    const results = binding.results;
    const first = results[0] === undefined ? undefined : items.current.get(results[0].url);

    if (first === undefined) return 1;

    const firstRect = first.getBoundingClientRect();

    // Unlaid-out environments (e.g. happy-dom without mocked geometry) report zero widths: stay 1D.
    if (firstRect.width === 0) return 1;

    let cols = 1;

    for (let i = 1; i < results.length; i += 1) {
      const candidate = results[i];
      const element = candidate === undefined ? undefined : items.current.get(candidate.url);

      if (element === undefined) break;

      const rect = element.getBoundingClientRect();

      if (Math.abs(rect.top - firstRect.top) >= 5) break;

      cols += 1;
    }

    return cols;
  };

  // Arrow keys: 1D vertical list (`↓` past the last to "see more", `↑` past the first to the field), and full 4-way
  // navigation (`←`/`→`/`↑`/`↓`) when the stylesheet arranges results in a multi-column grid.
  const navigateArrows = (event: KeyboardEvent<HTMLDivElement>): void => {
    const results = binding.results;
    const vertical = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';

    if ((!vertical && !horizontal) || hasModifier(event) || event.altKey || results.length === 0) return;

    if (more.current !== null && event.target === more.current) {
      if (!vertical) return;

      // At the list's end, ↓ stays on the last item and moves no result behind it.
      event.preventDefault();

      if (event.key === 'ArrowUp') {
        const last = results.length - 1;

        setActive({ kind: 'index', index: last });
        items.current.get(results[last]?.url ?? '')?.scrollIntoView({ block: 'nearest' });
        // Focus returns to the field without scrolling the dialog back to the top (away from the last result).
        input.current?.focus({ preventScroll: true });
        collapseCaretToEnd(input.current);
      }

      return;
    }

    if (event.target !== input.current) return;

    const cols = gridColumns();

    if (cols <= 1) {
      if (!vertical) return;

      if (event.key === 'ArrowDown' && value === '') {
        event.preventDefault();
        setActive({ kind: 'index', index: 0 });
        items.current.get(results[0]?.url ?? '')?.scrollIntoView({ block: 'nearest' });

        return;
      }

      if (event.key === 'ArrowDown' && more.current !== null && value === results.at(-1)?.url) {
        event.preventDefault();
        more.current.focus();

        return;
      }

      if (event.key === 'ArrowUp' && (value === results[0]?.url || value === '')) {
        event.preventDefault();

        if (value !== '') setActive({ kind: 'value', value: '' });

        // Stepping down the results may have scrolled the field off the top: bring it back on screen.
        (field.current ?? input.current).scrollIntoView({ block: 'nearest' });
      }

      return;
    }

    const currentIndex = results.findIndex((result) => result.url === value);

    const selectAt = (index: number): void => {
      setActive({ kind: 'index', index });
      items.current.get(results[index]?.url ?? '')?.scrollIntoView({ block: 'nearest' });
      collapseCaretToEnd(input.current);
    };

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      if (currentIndex === -1) {
        selectAt(0);

        return;
      }

      if (currentIndex + cols < results.length) {
        selectAt(currentIndex + cols);

        return;
      }

      const currentRow = Math.floor(currentIndex / cols);
      const lastRow = Math.floor((results.length - 1) / cols);

      if (currentRow < lastRow) {
        selectAt(results.length - 1);

        return;
      }

      if (more.current !== null) more.current.focus();

      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();

      if (currentIndex === -1 || currentIndex < cols) {
        if (value !== '') setActive({ kind: 'value', value: '' });

        (field.current ?? input.current).scrollIntoView({ block: 'nearest' });

        return;
      }

      selectAt(currentIndex - cols);

      return;
    }

    // Horizontal arrows in a multi-column grid: navigate between cards while the caret sits at the end of the query
    // (or the whole query was auto-selected by Tab-focusing back into the field). Forward from an inactive grid enters
    // card 0; backward past card 0 releases the grid back to text editing in the field.
    const element = input.current;
    const len = element.value.length;
    const allSelected = len > 0 && element.selectionStart === 0 && element.selectionEnd === len;
    const caretAtEnd = (element.selectionStart === len && element.selectionEnd === len) || allSelected;

    if (!caretAtEnd) return;

    const rtl = dir === 'rtl' || getComputedStyle(element).direction === 'rtl';
    const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;

    if (currentIndex === -1) {
      if (step === 1) {
        event.preventDefault();
        selectAt(0);
      }

      return;
    }

    if (step === -1 && currentIndex === 0) {
      setActive({ kind: 'value', value: '' });

      return;
    }

    event.preventDefault();
    selectAt(Math.min(results.length - 1, Math.max(0, currentIndex + step)));
  };

  const { collection, ...rest } = labels;
  const byUrl = useMemo(() => new Map(binding.results.map((result) => [result.url, result])), [binding.results]);

  const filterCollections = filter !== undefined && 'collections' in filter ? filter.collections : undefined;

  const collectionLabels = useMemo(() => {
    const names = [...(filterCollections ?? []), ...binding.results.map((result) => result.collection)];

    return new Map<string, string>(names.map((name) => [name, collection(name)]));
  }, [binding.results, collection, filterCollections]);

  const context: SearchBoxContext = {
    search,
    binding,
    labels: rest,
    current,
    // Computed here, where results are still typed `SearchResult<C>`, because the parts only receive strings.
    trailOf: (url) => {
      const result = byUrl.get(url);

      return result === undefined ? undefined : trail?.(result);
    },
    mediaOf: (url) => {
      if (media === undefined) return undefined;

      const result = byUrl.get(url);

      return result === undefined ? undefined : media(result);
    },
    // The filter's toggles and the results' collections are labeled here, where names are still typed `C`.
    collectionLabel: (name) => collectionLabels.get(name) ?? name,
    filter,
    desktopFilter,
    sortBy,
    dateOf: (date) => (locale === undefined ? undefined : formatDate(date, locale)),
    sort,
    // After a new sort, the first result becomes active once focus is in the field.
    setSort: (next) => {
      setSortState(next);
      setActive({ kind: 'index', index: 0 });
      setHovered('');
    },
    only: isScopeFilter ? onlyScopes : onlyCollections,
    // The toggles' values are read back from the filter's own options.
    setOnly: (next) => {
      if (filter === undefined) return;

      if ('scopes' in filter) setOnlyScopes(filter.scopes.map((o) => o.value).filter((name) => next.includes(name)));
      else setOnlyCollections(filter.collections.filter((name) => next.includes(name)));

      setActive({ kind: 'index', index: 0 });
      setHovered('');
    },
    term,
    setTerm,
    minLength: search.minLength,
    navigate:
      onNavigate ??
      ((url) => {
        globalThis.location.assign(url);
      }),
    openInNewTab:
      onOpenInNewTab ??
      ((url) => {
        globalThis.open(url, '_blank', 'noopener');
      }),
    activeHref: (() => {
      const match = inputFocused ? binding.results.find((result) => result.url === value) : undefined;

      return match === undefined ? '' : (safeHrefOf(match) ?? '');
    })(),
    field,
    input,
    more,
    autoFocus,
    activateFrom: (index) => {
      setActive({ kind: 'index', index });
    },
    onInputFocusChange: (focused) => {
      setInputFocused(focused);
      setHovered('');
    },
    hoverResult: (url) => {
      if (inputFocused) setActive({ kind: 'value', value: url });
      else setHovered(url);
    },
    unhoverResult: (url) => {
      setHovered((currentHover) => (currentHover === url ? '' : currentHover));
    },
    registerItem: (url, element) => {
      if (element === null) items.current.delete(url);
      else items.current.set(url, element);
    },
    dir,
  };

  const root = (
    <Context value={context}>
      <Command
        // Results come filtered from the index: cmdk only handles the keyboard and the active result.
        shouldFilter={false}
        // Pointer hover is managed by SearchBoxResult so cmdk never mutates selection while focus is outside the field.
        disablePointerSelection
        label={labels.input}
        value={highlighted === '' ? NO_SELECTION : highlighted}
        onValueChange={(next) => {
          if (inputFocused && next !== NO_SELECTION) setActive({ kind: 'value', value: next });
        }}
        onKeyDownCapture={(event) => {
          onKeyDownCapture?.(event);
          setHovered('');
        }}
        // Before cmdk's own keys (it skips prevented events): 2D grid arrows and stepping past the results' ends.
        onKeyDown={(event) => {
          onKeyDown?.(event);

          if (!event.defaultPrevented) navigateArrows(event);
        }}
        data-slot="search-box"
        data-status={binding.status}
        {...props}
      >
        {children ?? (
          <>
            <SearchBoxField />
            {desktopFilter ? null : <SearchBoxCollections />}
            <SearchBoxStatus />
            <SearchBoxResults />
            <SearchBoxMore />
          </>
        )}
      </Command>
    </Context>
  );

  return dir === undefined ? root : <Direction.Provider dir={dir}>{root}</Direction.Provider>;
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function dateFormatterFor(locale: string): Intl.DateTimeFormat {
  const cached = dateFormatters.get(locale);

  if (cached !== undefined) return cached;

  const created = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' });

  if (dateFormatters.size < 32) dateFormatters.set(locale, created);

  return created;
}

/**
 * A date as a long date for a locale. A date alone, or a date and time without a time zone, is read as UTC so that it
 * never shifts by a day. `undefined` when it is not a valid calendar date.
 */
function formatDate(value: string, locale: string): string | undefined {
  const date = parseContentDate(value);

  return date === undefined ? undefined : dateFormatterFor(locale).format(date);
}

const hasModifier = (event: {
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
}): boolean => event.ctrlKey || event.metaKey || event.shiftKey;

/**
 * The field's row: the input, the spinner, and the sort select when the box offers one.
 *
 * @param props - A div's props; `children` replace the default input, spinner and select.
 * @returns The row, styled as one field.
 */
export function SearchBoxField({ children, ...props }: ComponentProps<'div'>): ReactNode {
  const { field, desktopFilter } = use('SearchBoxField');

  return (
    <div ref={field} data-slot="search-box-field" {...props}>
      {children ?? (
        <>
          <SearchBoxInput />
          <SearchBoxSpinner />
          {desktopFilter ? <SearchBoxFilter /> : null}
          <SearchBoxSort />
        </>
      )}
    </div>
  );
}

/**
 * A spinner at the end of the field, decorative: the status line announces the search.
 *
 * @param props - A span's props.
 * @returns An `aria-hidden` span, always rendered, shown by the stylesheet while the box searches
 *   (`data-status="searching"` on the root).
 */
export function SearchBoxSpinner(props: ComponentProps<'span'>): ReactNode {
  return <span data-slot="search-box-spinner" aria-hidden {...props} />;
}

/** A sort's text: its display name shown, its spoken name read, when they differ. */
function SortText({
  labels,
  sort,
}: {
  readonly labels: SearchBoxSort['labels'];
  readonly sort: SearchSort;
}): ReactNode {
  const shown = labels.sort(sort);
  const spoken = labels.spoken?.(sort) ?? shown;

  return spoken === shown ? (
    shown
  ) : (
    <>
      <span aria-hidden>{shown}</span>
      <VisuallyHidden.Root>{spoken}</VisuallyHidden.Root>
    </>
  );
}

/** Desktop screens: render the filter as a compact multi-select dropdown inside the field next to sort. */
const DESKTOP_FILTER_MEDIA = '(min-width: 40rem)';

const subscribeDesktopFilter = (onChange: () => void): (() => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => undefined;

  const media = window.matchMedia(DESKTOP_FILTER_MEDIA);

  if (typeof media.addEventListener !== 'function') return () => undefined;

  media.addEventListener('change', onChange);

  return () => {
    media.removeEventListener('change', onChange);
  };
};

const readDesktopFilter = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(DESKTOP_FILTER_MEDIA).matches;

/**
 * Compact multi-select filter dropdown rendered inside the field (to the left of the sort select) on desktop.
 *
 * @param props - The Radix DropdownMenu trigger's props.
 * @returns A dropdown button holding checkbox items for each declared collection or scope; nothing without a filter.
 *   Checking or unchecking an item keeps the menu open so several filters can be combined in one pass.
 */
export function SearchBoxFilter(props: ComponentProps<typeof DropdownMenu.Trigger>): ReactNode {
  const { filter, collectionLabel, only, setOnly, dir } = use('SearchBoxFilter');
  const { trigger, closesOnTrigger, swallowsReopen } = useTapToClose();

  if (filter === undefined) return null;

  const items: readonly SearchBoxFilterOption[] =
    'scopes' in filter
      ? filter.scopes
      : filter.collections.map((name) => ({ value: name, label: collectionLabel(name) }));

  if (items.length === 0) return null;

  const selected = items.filter((item) => only.includes(item.value));
  const single = selected.length === 1 ? selected[0] : undefined;

  return (
    <DropdownMenu.Root modal={false} {...(dir === undefined ? {} : { dir })}>
      <DropdownMenu.Trigger
        ref={trigger}
        onClick={swallowsReopen}
        data-slot="search-box-filter"
        data-active={selected.length > 0 ? '' : undefined}
        // Keep arrows and Enter local so the menu trigger never moves or activates a search result behind it.
        onKeyDown={(event) => {
          event.stopPropagation();
        }}
        {...props}
      >
        {single === undefined ? null : <VisuallyHidden.Root>{filter.label} </VisuallyHidden.Root>}
        <span data-slot="search-box-filter-value">{single === undefined ? filter.label : single.label}</span>
        {selected.length > 1 ? <span data-slot="search-box-filter-count">{selected.length}</span> : null}
        <span data-slot="search-box-filter-icon" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          data-slot="search-box-filter-content"
          align="end"
          sideOffset={6}
          onPointerDownOutside={closesOnTrigger}
          // Keep keys inside the portaled menu: React still bubbles portal events to cmdk's root.
          onKeyDown={(event) => {
            event.stopPropagation();
          }}
        >
          {items.map((item) => {
            const checked = only.includes(item.value);

            return (
              <DropdownMenu.CheckboxItem
                key={item.value}
                checked={checked}
                onCheckedChange={(nextChecked) => {
                  const next = nextChecked ? [...only, item.value] : only.filter((value) => value !== item.value);

                  setOnly(next);
                }}
                onSelect={(event) => {
                  // Keep the menu open so multiple sections can be checked or unchecked together.
                  event.preventDefault();
                }}
                data-slot="search-box-filter-item"
              >
                <span data-slot="search-box-filter-check" aria-hidden>
                  <DropdownMenu.ItemIndicator data-slot="search-box-filter-indicator" />
                </span>
                <span>{item.label}</span>
              </DropdownMenu.CheckboxItem>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/**
 * The sort select, inside the field.
 *
 * @param props - The Radix trigger's props.
 * @returns A Radix Select of the offered sorts, named by its label; nothing when the box offers none. Its arrow keys
 *   open it, never move the list's active result; Enter in its list chooses a sort, as Space does, never opening a
 *   result.
 */
export function SearchBoxSort(props: ComponentProps<typeof Select.Trigger>): ReactNode {
  const { sortBy, sort, setSort, dir } = use('SearchBoxSort');
  const { trigger, closesOnTrigger, swallowsReopen } = useTapToClose();

  if (sortBy === undefined) return null;

  return (
    <Select.Root
      value={sort}
      onValueChange={(next) => {
        const chosen = sortBy.sorts.find((candidate) => candidate === next);

        if (chosen !== undefined) setSort(chosen);
      }}
      {...(dir === undefined ? {} : { dir })}
    >
      <Select.Trigger
        ref={trigger}
        onClick={swallowsReopen}
        data-slot="search-box-sort"
        aria-label={sortBy.labels.trigger}
        // The select's arrow keys open it instead of moving the active result of the list around it.
        onKeyDown={(event) => {
          event.stopPropagation();
        }}
        {...props}
      >
        {/* Its text from the first render, not filled by Radix a render later: the field never resizes. */}
        <Select.Value data-slot="search-box-sort-value">
          <SortText labels={sortBy.labels} sort={sort} />
        </Select.Value>
        <Select.Icon asChild data-slot="search-box-sort-icon">
          <span />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          data-slot="search-box-sort-content"
          position="popper"
          align="end"
          onPointerDownOutside={closesOnTrigger}
          // The list keeps its keys: from a portal, a React event still bubbles to the box, whose Enter would open the
          // active result right after this list chose its sort.
          onKeyDown={(event) => {
            event.stopPropagation();
          }}
        >
          <Select.Viewport>
            {sortBy.sorts.map((name) => (
              <Select.Item key={name} value={name} data-slot="search-box-sort-item">
                {/* The list has the room: the spoken name, shown and read alike (WCAG 2.5.3). */}
                <Select.ItemText>{sortBy.labels.spoken?.(name) ?? sortBy.labels.sort(name)}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

/**
 * The field: ↑ ↓ move through the results with focus staying here, Enter opens the active one (with a modifier, in
 * a new tab), Escape clears the term.
 *
 * @param props - cmdk's input props.
 * @returns The combobox in its frame, named and placeheld by the labels; with a spoken placeholder, the shown one
 *   drawn over it and never heard, the field described by the spoken one.
 */
export function SearchBoxInput({
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: ComponentProps<typeof Command.Input>): ReactNode {
  const { labels, term, setTerm, input, autoFocus, activeHref, openInNewTab, onInputFocusChange } =
    use('SearchBoxInput');

  const description = useId();
  const spoken = labels.spoken?.placeholder;

  return (
    <span data-slot="search-box-input-frame">
      <Command.Input
        ref={input}
        autoFocus={autoFocus}
        data-slot="search-box-input"
        // With a spoken placeholder, the visible one is drawn below for sighted readers only, and the spoken one
        // describes the field.
        {...(spoken === undefined ? { placeholder: labels.placeholder } : { 'aria-describedby': description })}
        value={term}
        onValueChange={setTerm}
        onFocus={(event) => {
          onFocus?.(event);
          onInputFocusChange(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          onInputFocusChange(false);
        }}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(event);

          if (event.defaultPrevented) return;

          if (event.key === 'Escape' && term !== '') {
            event.preventDefault();
            setTerm('');
          }

          // With a modifier, Enter opens the active result in a new tab instead (cmdk skips prevented events).
          if (event.key === 'Enter' && hasModifier(event) && activeHref !== '') {
            event.preventDefault();
            openInNewTab(activeHref);
          }
        }}
        {...props}
      />
      {spoken === undefined || term !== '' ? null : (
        <span data-slot="search-box-placeholder" aria-hidden>
          {labels.placeholder}
        </span>
      )}
      {/* Hidden, still its description: a referenced element is read even hidden. */}
      {spoken === undefined ? null : (
        <span id={description} hidden>
          {spoken}
        </span>
      )}
    </span>
  );
}

/**
 * The collection filter, when the box has one: one Tab stop, ← → between toggles (roving focus), Space or Enter
 * toggles; none selected searches every collection.
 *
 * @param props - The Radix ToggleGroup's props.
 * @returns The toolbar, named by the filter's label; nothing without a filter.
 */
export function SearchBoxCollections({
  onKeyDown,
  ...props
}: Omit<ComponentProps<typeof ToggleGroup.Root>, 'type' | 'value' | 'defaultValue' | 'onValueChange'>): ReactNode {
  const { filter, collectionLabel, only, setOnly, dir } = use('SearchBoxCollections');

  if (filter === undefined) return null;

  const items: readonly SearchBoxFilterOption[] =
    'scopes' in filter
      ? filter.scopes
      : filter.collections.map((name) => ({ value: name, label: collectionLabel(name) }));

  if (items.length === 0) return null;

  return (
    <ToggleGroup.Root
      type="multiple"
      value={[...only]}
      onValueChange={setOnly}
      aria-label={filter.label}
      data-slot="search-box-collections"
      onKeyDown={(event) => {
        onKeyDown?.(event);

        // Keep toolbar navigation and activation local so cmdk never hijacks vertical arrows into 1D result movement.
        if (
          event.key === 'ArrowUp' ||
          event.key === 'ArrowDown' ||
          event.key === 'Home' ||
          event.key === 'End' ||
          event.key === 'Enter'
        )
          event.stopPropagation();
      }}
      {...(dir === undefined ? {} : { dir })}
      {...props}
    >
      {items.map((item) => (
        <ToggleGroup.Item key={item.value} value={item.value} data-slot="search-box-collection">
          {item.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

/**
 * Grace window before the status line replaces a settled count with `searching` — matches the 150 ms CSS delay on the
 * spinner and result dimming (`@figatellultimate/ui`), so toggling a filter or sort never flashes "Searching…" on a
 * fast local Pagefind answer.
 */
const SEARCHING_STATUS_DELAY_MS = 150;

/**
 * A polite live region: what the search is doing, how many results it found.
 *
 * @param props - A div's props.
 * @returns The status line; nothing announced while idle. Keeps the previous settled status for 150 ms while a new
 *   query runs so fast filter or sort updates never flash the searching text.
 */
export function SearchBoxStatus(props: ComponentProps<'div'>): ReactNode {
  const { search, binding, labels, minLength } = use('SearchBoxStatus');

  const [settled, setSettled] = useState<{
    readonly search: unknown;
    readonly status: Exclude<SearchBindingStatus, 'searching'>;
    readonly total: number;
  }>(() => ({
    search,
    status: binding.status === 'searching' ? 'idle' : binding.status,
    total: binding.total,
  }));

  const [showSearching, setShowSearching] = useState(false);

  if (binding.status !== 'searching') {
    if (settled.search !== search || settled.status !== binding.status || settled.total !== binding.total) {
      setSettled({ search, status: binding.status, total: binding.total });
    }

    if (showSearching) setShowSearching(false);
  } else if (settled.search !== search) {
    setSettled({ search, status: 'idle', total: 0 });
  }

  useEffect(() => {
    if (binding.status !== 'searching') return undefined;

    const timer = globalThis.setTimeout(() => {
      setShowSearching(true);
    }, SEARCHING_STATUS_DELAY_MS);

    return () => {
      globalThis.clearTimeout(timer);
    };
  }, [binding.status, search]);

  const displayedStatus: SearchBindingStatus =
    binding.status === 'searching' ? (showSearching ? 'searching' : settled.status) : binding.status;

  const displayedTotal = binding.status === 'searching' ? settled.total : binding.total;

  const text = {
    idle: '',
    'too-short': labels.status.tooShort(minLength),
    searching: labels.status.searching,
    unavailable: labels.status.unavailable,
    done: labels.status.found(displayedTotal),
  }[displayedStatus];

  return (
    <div role="status" data-slot="search-box-status" data-status={displayedStatus} {...props}>
      {text}
    </div>
  );
}

/** The results list's props: cmdk's list's. */
export interface SearchBoxResultsProps extends ComponentProps<typeof Command.List> {
  /** Custom items; default: one `SearchBoxResult` per result. */
  readonly children?: ReactNode;
}

/**
 * The results.
 *
 * @param props - cmdk's list props; `children` replace the default result per item.
 * @returns The listbox, named by the labels.
 */
export function SearchBoxResults({ children, ...props }: SearchBoxResultsProps): ReactNode {
  const { binding, labels } = use('SearchBoxResults');

  return (
    <Command.List data-slot="search-box-results" label={labels.results} {...props}>
      {children ?? binding.results.map((result) => <SearchBoxResult key={result.url} result={result} />)}
    </Command.List>
  );
}

/** One result's props: cmdk's item's, plus the result. */
export interface SearchBoxResultProps extends Omit<ComponentProps<typeof Command.Item>, 'value' | 'onSelect'> {
  readonly result: SearchResult<string>;
}

/** The labels' pause, heard and not seen; nothing without one. */
function Pause(): ReactNode {
  const { labels } = use('SearchBoxResult');

  return labels.pause === undefined ? null : <VisuallyHidden.Root>{labels.pause}</VisuallyHidden.Root>;
}

function assignRef<T>(target: Ref<T> | undefined, value: T | null): void {
  if (typeof target === 'function') target(value);
  else if (target !== undefined && target !== null) target.current = value;
}

/** Places the search field's caret at the end so 4-way grid arrows stay active after Tab focus or text edits. */
function collapseCaretToEnd(element: HTMLInputElement | null): void {
  if (element === null) return;

  const end = element.value.length;

  element.setSelectionRange(end, end);
}

/**
 * One result: its title, where it sits (its trail, or its collection) and its date, then Pagefind's excerpt. Named
 * by the first three, short as the arrows move through them; the excerpt its description,
 * heard after a pause.
 *
 * @param props - The result, and cmdk's item props; `children` replace the default content.
 * @returns An option: Enter or a click opens it, a modified or middle click opens it in a new tab; the page being
 *   read is marked `aria-current="page"`.
 */
export function SearchBoxResult({
  result,
  children,
  ref,
  onPointerMoveCapture,
  onPointerLeave,
  ...props
}: SearchBoxResultProps): ReactNode {
  const {
    navigate,
    openInNewTab,
    collectionLabel,
    trailOf,
    mediaOf,
    current,
    dateOf,
    dir,
    hoverResult,
    unhoverResult,
    registerItem,
  } = use('SearchBoxResult');

  const resolvedDir = Direction.useDirection(dir);
  const excerptId = useId();
  const trail = trailOf(result.url);
  const cover = mediaOf(result.url);
  const date = result.date === undefined ? undefined : dateOf(result.date);
  const here = result.url === current;
  const href = safeHrefOf(result);

  return (
    <Command.Item
      ref={(element) => {
        registerItem(result.url, element);
        assignRef(ref, element);
      }}
      value={result.url}
      onSelect={() => {
        if (href !== undefined) navigate(href);
      }}
      onPointerMoveCapture={(event) => {
        onPointerMoveCapture?.(event);

        if (event.pointerType !== 'touch') hoverResult(result.url);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        unhoverResult(result.url);
      }}
      onClickCapture={(event) => {
        if (!hasModifier(event)) return;

        // Before cmdk's own click: a modified click opens a new tab, not the result in place.
        event.preventDefault();
        event.stopPropagation();

        if (href !== undefined) openInNewTab(href);
      }}
      onAuxClick={(event) => {
        if (event.button !== 1) return;

        event.preventDefault();

        if (href !== undefined) openInNewTab(href);
      }}
      data-slot="search-box-result"
      data-collection={result.collection}
      // The page being read stays a result that opens, dimmed by the stylesheet to set it apart.
      aria-current={here ? 'page' : undefined}
      // The default content shows the excerpt; composed parts describe the result themselves.
      {...(children === undefined ? { 'aria-describedby': excerptId } : {})}
      data-current={here ? '' : undefined}
      {...props}
    >
      {children ?? (
        <>
          {cover === undefined || cover === null || cover === false ? null : (
            <span data-slot="search-box-result-media" aria-hidden>
              {cover}
            </span>
          )}
          <span data-slot="search-box-result-title">{result.title}</span>
          {/* Where it sits, then its date, on one line; heard after a comma, the chevrons only seen. */}
          <span data-slot="search-box-result-line">
            <Pause />
            {trail === undefined ? (
              <span data-slot="search-box-result-collection">{collectionLabel(result.collection)}</span>
            ) : (
              <span data-slot="search-box-result-trail">
                {typeof trail === 'string'
                  ? trail
                  : trail.map((step, index) => (
                      <Fragment key={index}>
                        {index === 0 ? null : (
                          <>
                            <span data-slot="search-box-result-separator" aria-hidden>
                              {resolvedDir === 'rtl' ? ' ‹ ' : ' › '}
                            </span>
                            <Pause />
                          </>
                        )}
                        {step}
                      </Fragment>
                    ))}
              </span>
            )}
            {date === undefined || result.date === undefined ? null : (
              <>
                <Pause />
                <time data-slot="search-box-result-date" dateTime={result.date}>
                  {date}
                </time>
              </>
            )}
          </span>
          {/* Only `<mark>` highlights are rendered as elements; every other tag stays inert text (no dangerouslySetInnerHTML).
              Out of the name, which stays short: its description, heard after a pause, which moving on cuts. */}
          <span id={excerptId} data-slot="search-box-result-excerpt" aria-hidden>
            {renderExcerpt(result.excerpt)}
          </span>
        </>
      )}
    </Command.Item>
  );
}

/** Mobile screens (narrow viewport or touch-only pointer): load further search batches on scroll instead of a button. */
const MOBILE_MORE_MEDIA = '(max-width: 36rem), (hover: none) and (pointer: coarse)';

const subscribeMobileMore = (onChange: () => void): (() => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => undefined;

  const media = window.matchMedia(MOBILE_MORE_MEDIA);

  if (typeof media.addEventListener !== 'function') return () => undefined;

  media.addEventListener('change', onChange);

  return () => {
    media.removeEventListener('change', onChange);
  };
};

const readMobileMore = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  typeof IntersectionObserver === 'function' &&
  window.matchMedia(MOBILE_MORE_MEDIA).matches;

function scrollRootOf(element: HTMLElement): Element | null {
  for (let parent = element.parentElement; parent !== null; parent = parent.parentElement) {
    const overflowY = getComputedStyle(parent).overflowY;

    if (overflowY === 'auto' || overflowY === 'scroll') return parent;
  }

  return null;
}

/**
 * "See more": loads the next batch.
 *
 * @param props - A button's props; `children` replace the label.
 * @returns On desktop, a button rendered while more results exist (the first new result becomes active, focus back in
 *   the field; ↓ on the last result reaches it, ↑ from it comes back to the last result). On mobile viewports and touch
 *   screens, an invisible scroll sentinel that automatically loads the next batch as the user scrolls without moving
 *   focus or reopening the virtual keyboard.
 */
export function SearchBoxMore({
  children,
  onClick,
  onKeyDown,
  onPointerDown,
  ...props
}: ComponentProps<'button'>): ReactNode {
  const { binding, labels, input, more: button, activateFrom } = use('SearchBoxMore');
  const lastPointer = useRef('');
  const sentinel = useRef<HTMLDivElement>(null);
  const autoLoad = useSyncExternalStore(subscribeMobileMore, readMobileMore, () => false);
  const more = binding.more;

  useEffect(() => {
    if (!autoLoad || more === undefined) return;

    const node = sentinel.current;

    if (node === null) return;

    let requested = false;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);

        if (!visible) {
          requested = false;

          return;
        }

        if (requested) return;

        requested = true;
        more();
      },
      { root: scrollRootOf(node), rootMargin: '0px 0px 200px 0px' },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [autoLoad, more]);

  if (more === undefined) return null;

  return (
    <>
      {autoLoad ? <div ref={sentinel} data-slot="search-box-more-sentinel" aria-hidden="true" /> : null}
      <button
        ref={button}
        type="button"
        data-slot="search-box-more"
        data-auto-load={autoLoad ? '' : undefined}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          lastPointer.current = event.pointerType;
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);

          // Keep Enter as native button activation: cmdk's root would otherwise call preventDefault().
          if (event.key === 'Enter') event.stopPropagation();
        }}
        onClick={(event) => {
          onClick?.(event);

          const pointer = lastPointer.current;

          lastPointer.current = '';

          if (event.defaultPrevented) return;

          activateFrom(binding.results.length);
          more();

          // A touch tap never returns focus to the field (which would reopen the virtual keyboard and scroll back to
          // the top on mobile); keyboard activation (`event.detail === 0`) and desktop clicks keep focus there.
          const touch =
            event.detail !== 0 &&
            (pointer === 'touch' ||
              (typeof window !== 'undefined' &&
                typeof window.matchMedia === 'function' &&
                window.matchMedia('(hover: none) and (pointer: coarse)').matches));

          if (!touch) {
            // Focus returns to the field without scrolling the dialog back to the top before the next batch lands.
            input.current?.focus({ preventScroll: true });
            collapseCaretToEnd(input.current);
          }
        }}
        {...props}
      >
        {children ?? labels.more}
      </button>
    </>
  );
}
