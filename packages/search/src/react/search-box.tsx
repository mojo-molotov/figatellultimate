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
 *       is throttled by the client (the first search at once, then at most once per interval).
 *     - No style, no text of its own: every label required, dates formatted for the given locale.
 *     - A placeholder that reads badly aloud has a spoken text (`labels.spoken.placeholder`), as the sorts' names do:
 *       the placeholder is then drawn over the field, `aria-hidden`, never the input's `placeholder` (which a screen
 *       reader reads after the name, VoiceOver its ellipsis too), and the field described by the spoken text.
 *       Rejected: an `aria-placeholder`, which a native input's placeholder overrides.
 *
 * Invariants, checked by `search-box*.test.tsx`, in happy-dom and in real browsers:
 *     - The keyboard flow holds past the results' ends, and Enter in the sort list never opens a result.
 *     - The highlight is announced once per change.
 *     - A result is named by its title, place and date, and described by its excerpt.
 */
import { createError, parseContentDate } from '@figatellultimate/core';

import type { Search, SearchResult, SearchSort } from '../index.js';
import { isSafeRelativeUrl } from '../safe-url.js';
import { gridMove } from './grid-navigation.js';
import { matches, TOUCH_MEDIA, useMedia } from './media.js';
import { Command } from 'cmdk';
import { Direction, DropdownMenu, Select, ToggleGroup, VisuallyHidden } from 'radix-ui';
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { usePopupState, useSharedRef, useTapToClose } from '@figatellultimate/dismiss/react';
import { useSearch, type SearchBinding } from './use-search.js';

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

  return isSafeRelativeUrl(href) ? href : result.url;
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
    (raw, hex: string | undefined, decimal: string | undefined, name: string | undefined) => {
      if (hex !== undefined) {
        const code = Number.parseInt(hex, 16);

        return code > 0 && code <= 0x10_ffff ? String.fromCodePoint(code) : raw;
      }

      if (decimal !== undefined) {
        const code = Number.parseInt(decimal, 10);

        return code > 0 && code <= 0x10_ffff ? String.fromCodePoint(code) : raw;
      }

      return name !== undefined ? (NAMED_HTML_ENTITIES[name] ?? raw) : raw;
    },
  );
}

const MARK = '<mark>';
const MARK_END = '</mark>';

/**
 * Splits a Pagefind excerpt around `<mark>...</mark>` into plain React text and `<mark>` nodes, eliminating
 * `dangerouslySetInnerHTML` so any unexpected HTML tag in an excerpt stays inert text.
 */
function renderExcerpt(excerpt: string): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (;;) {
    const open = excerpt.indexOf(MARK, cursor);
    const close = open === -1 ? -1 : excerpt.indexOf(MARK_END, open);

    if (close === -1) break;

    if (open > cursor) parts.push(decodeHtmlEntities(excerpt.slice(cursor, open)));

    parts.push(<mark key={open}>{decodeHtmlEntities(excerpt.slice(open + MARK.length, close))}</mark>);
    cursor = close + MARK_END.length;
  }

  if (cursor < excerpt.length) parts.push(decodeHtmlEntities(excerpt.slice(cursor)));

  return parts;
}

const Context = createContext<SearchBoxContext | null>(null);

function use(part: string): SearchBoxContext {
  const value = useContext(Context);

  if (value === null)
    throw createError(
      'missing-component-context',
      `<${part}> must be rendered inside <SearchBox>. Wrap it inside a <SearchBox> provider.`,
    );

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

/** What a box shows before the reader touches it. The field always starts empty: nothing here fills it. */
export interface SearchBoxInitial {
  /** The filter's options checked at first, by value: collections or scopes. One the filter does not offer is ignored. */
  readonly filter?: readonly string[] | undefined;
  /** The sort chosen at first, among those offered. Default: the first one. */
  readonly sort?: SearchSort | undefined;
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
  /** What is checked and sorted when the box mounts, which the reader then changes; each opening of a dialog starts from it. */
  readonly initial?: SearchBoxInitial | undefined;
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
 * @param props - The search (`createSearch`), the labels, and optionally a collection filter, a sort select, what
 *   both start from, the locale for results' dates, a trail per result (e.g. its breadcrumb), the page being read (its own result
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
 *   <SearchBoxField><SearchBoxInput /><SearchBoxSpinner /><SearchBoxFilter /><SearchBoxSort /></SearchBoxField>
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
  initial,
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

  const [onlyCollections, setOnlyCollections] = useState<readonly C[]>(() =>
    filter !== undefined && 'collections' in filter
      ? filter.collections.filter((name) => initial?.filter?.includes(name) === true)
      : [],
  );

  const [onlyScopes, setOnlyScopes] = useState<readonly string[]>(() =>
    filter !== undefined && 'scopes' in filter
      ? filter.scopes.map(({ value }) => value).filter((name) => initial?.filter?.includes(name) === true)
      : [],
  );

  const isScopeFilter = filter !== undefined && 'scopes' in filter;
  const desktopFilter = useMedia(DESKTOP_FILTER_MEDIA);

  const [sort, setSortState] = useState<SearchSort>(
    sortBy?.sorts.find((offered) => offered === initial?.sort) ?? sortBy?.sorts[0] ?? 'relevance',
  );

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

  const reveal = (index: number): void => {
    items.current.get(binding.results[index]?.url ?? '')?.scrollIntoView({ block: 'nearest' });
  };

  /** Back to the field, no result selected: stepping down the results may have scrolled it off the top. */
  const returnToField = (): void => {
    if (value !== '') setActive({ kind: 'value', value: '' });

    (field.current ?? input.current)?.scrollIntoView({ block: 'nearest' });
  };

  /** On "see more", at the list's end: `↑` back to the last result, `↓` stays and moves no result behind it. */
  const arrowOnMore = (event: KeyboardEvent<HTMLDivElement>): void => {
    event.preventDefault();

    if (event.key !== 'ArrowUp') return;

    const last = binding.results.length - 1;

    setActive({ kind: 'index', index: last });
    reveal(last);
    // Focus returns to the field without scrolling the dialog back to the top (away from the last result).
    input.current?.focus({ preventScroll: true });
    collapseCaretToEnd(input.current);
  };

  /** In a single column, only the list's ends: the moves between its results are cmdk's. */
  const arrowInList = (event: KeyboardEvent<HTMLDivElement>): void => {
    const { results } = binding;

    if (event.key === 'ArrowDown' && value === '') {
      event.preventDefault();
      setActive({ kind: 'index', index: 0 });
      reveal(0);
    } else if (event.key === 'ArrowDown' && more.current !== null && value === results.at(-1)?.url) {
      event.preventDefault();
      more.current.focus();
    } else if (event.key === 'ArrowUp' && (value === results[0]?.url || value === '')) {
      event.preventDefault();
      returnToField();
    }
  };

  /** In a grid, the four arrows; the horizontal ones only once the caret sits at the end of the query. */
  const arrowInGrid = (event: KeyboardEvent<HTMLDivElement>, columns: number, element: HTMLInputElement): void => {
    const vertical = event.key === 'ArrowDown' || event.key === 'ArrowUp';

    if (!vertical && !caretAtEnd(element)) return;

    const rtl = dir === 'rtl' || getComputedStyle(element).direction === 'rtl';
    const forward = (event.key === 'ArrowRight') !== rtl;
    const direction = vertical ? (event.key === 'ArrowDown' ? 'down' : 'up') : forward ? 'next' : 'previous';
    const index = binding.results.findIndex((result) => result.url === value);
    const move = gridMove(direction, { index, columns, count: binding.results.length });

    if (move === 'text') {
      // Backward past the first card: the grid releases the arrows to the text.
      if (index !== -1) setActive({ kind: 'value', value: '' });

      return;
    }

    event.preventDefault();

    if (move === 'field') returnToField();
    else if (move === 'more') more.current?.focus();
    else {
      setActive({ kind: 'index', index: move });
      reveal(move);
      collapseCaretToEnd(element);
    }
  };

  // Arrow keys: 1D vertical list (`↓` past the last to "see more", `↑` past the first to the field), and full 4-way
  // navigation (`←`/`→`/`↑`/`↓`) when the stylesheet arranges results in a multi-column grid.
  const navigateArrows = (event: KeyboardEvent<HTMLDivElement>): void => {
    const vertical = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';

    if ((!vertical && !horizontal) || hasModifier(event) || event.altKey || binding.results.length === 0) return;

    if (more.current !== null && event.target === more.current) {
      if (vertical) arrowOnMore(event);

      return;
    }

    if (input.current === null || event.target !== input.current) return;

    const columns = gridColumns();

    if (columns > 1) arrowInGrid(event, columns, input.current);
    else if (vertical) arrowInList(event);
  };

  const { collection, ...rest } = labels;
  const byUrl = useMemo(() => new Map(binding.results.map((result) => [result.url, result])), [binding.results]);

  const filterCollections = filter !== undefined && 'collections' in filter ? filter.collections : undefined;

  const collectionLabels = useMemo(() => {
    const names = [...(filterCollections ?? []), ...binding.results.map((result) => result.collection)];

    return new Map<string, string>(names.map((name) => [name, collection(name)]));
  }, [binding.results, collection, filterCollections]);

  const registerItem = useCallback((url: string, element: HTMLDivElement | null) => {
    if (element === null) items.current.delete(url);
    else items.current.set(url, element);
  }, []);

  const context: SearchBoxContext = {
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
    registerItem,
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

/** Whether the caret ends the query, or the whole query is selected (by tabbing back into the field). */
function caretAtEnd({ value, selectionStart, selectionEnd }: HTMLInputElement): boolean {
  return selectionEnd === value.length && (selectionStart === value.length || selectionStart === 0);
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
export function SearchBoxField({ children, ref, ...props }: ComponentProps<'div'>): ReactNode {
  const { field, desktopFilter } = use('SearchBoxField');
  const row = useSharedRef(field, ref);

  return (
    <div ref={row} data-slot="search-box-field" {...props}>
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

/**
 * Compact multi-select filter dropdown rendered inside the field (to the left of the sort select) on desktop.
 *
 * @param props - The Radix DropdownMenu trigger's props.
 * @returns A dropdown button holding checkbox items for each declared collection or scope; nothing without a filter.
 *   Checking or unchecking an item keeps the menu open so several filters can be combined in one pass.
 */
export function SearchBoxFilter({
  onClick,
  onKeyDown,
  ref,
  ...props
}: ComponentProps<typeof DropdownMenu.Trigger>): ReactNode {
  const { filter, collectionLabel, only, setOnly, dir } = use('SearchBoxFilter');
  const { trigger, closesOnTrigger, swallowsReopen } = useTapToClose();
  const button = useSharedRef(trigger, ref);
  const popup = usePopupState();

  if (filter === undefined) return null;

  const items: readonly SearchBoxFilterOption[] =
    'scopes' in filter
      ? filter.scopes
      : filter.collections.map((name) => ({ value: name, label: collectionLabel(name) }));

  if (items.length === 0) return null;

  const selected = items.filter((item) => only.includes(item.value));
  const single = selected.length === 1 ? selected[0] : undefined;

  return (
    <DropdownMenu.Root modal={false} {...(dir === undefined ? {} : { dir })} {...popup}>
      <DropdownMenu.Trigger
        ref={button}
        onClick={(event) => {
          swallowsReopen(event);
          onClick?.(event);
        }}
        data-slot="search-box-filter"
        data-active={selected.length > 0 ? '' : undefined}
        // Keep arrows and Enter local so the menu trigger never moves or activates a search result behind it.
        onKeyDown={(event) => {
          onKeyDown?.(event);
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
export function SearchBoxSort({ onClick, onKeyDown, ref, ...props }: ComponentProps<typeof Select.Trigger>): ReactNode {
  const { sortBy, sort, setSort, dir } = use('SearchBoxSort');
  const { trigger, closesOnTrigger, swallowsReopen } = useTapToClose();
  const button = useSharedRef(trigger, ref);
  const popup = usePopupState();

  if (sortBy === undefined) return null;

  return (
    <Select.Root
      value={sort}
      onValueChange={(next) => {
        const chosen = sortBy.sorts.find((candidate) => candidate === next);

        if (chosen !== undefined) setSort(chosen);
      }}
      {...(dir === undefined ? {} : { dir })}
      {...popup}
    >
      <Select.Trigger
        ref={button}
        onClick={(event) => {
          swallowsReopen(event);
          onClick?.(event);
        }}
        data-slot="search-box-sort"
        aria-label={sortBy.labels.trigger}
        // The select's arrow keys open it instead of moving the active result of the list around it.
        onKeyDown={(event) => {
          onKeyDown?.(event);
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
  onValueChange,
  ref,
  ...props
}: ComponentProps<typeof Command.Input>): ReactNode {
  const { labels, term, setTerm, input, autoFocus, activeHref, openInNewTab, onInputFocusChange } =
    use('SearchBoxInput');

  const description = useId();
  const spoken = labels.spoken?.placeholder;
  const field = useSharedRef(input, ref);

  return (
    <span data-slot="search-box-input-frame">
      <Command.Input
        ref={field}
        autoFocus={autoFocus}
        data-slot="search-box-input"
        // With a spoken placeholder, the visible one is drawn below for sighted readers only, and the spoken one
        // describes the field.
        {...(spoken === undefined ? { placeholder: labels.placeholder } : { 'aria-describedby': description })}
        value={term}
        onValueChange={(next) => {
          onValueChange?.(next);
          setTerm(next);
        }}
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
 * A polite live region: what the search is doing, how many results it found.
 *
 * @param props - A div's props.
 * @returns The status line; nothing announced while idle. Keeps the settled count while a filter, sort, or query
 *   refinement runs over an already-answered search (the spinner signals slow refreshes without flashing the counter).
 */
export function SearchBoxStatus(props: ComponentProps<'div'>): ReactNode {
  const { binding, labels, minLength } = use('SearchBoxStatus');
  const status = binding.status === 'searching' && binding.stale ? 'done' : binding.status;

  const text = {
    idle: '',
    'too-short': labels.status.tooShort(minLength),
    searching: labels.status.searching,
    unavailable: labels.status.unavailable,
    done: labels.status.found(binding.total),
  }[status];

  return (
    <div role="status" data-slot="search-box-status" data-status={status} {...props}>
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
  onClickCapture,
  onAuxClick,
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

  const node = useRef<HTMLDivElement>(null);
  const item = useSharedRef(node, ref);

  useLayoutEffect(() => {
    registerItem(result.url, node.current);

    return () => {
      registerItem(result.url, null);
    };
  }, [registerItem, result.url]);

  return (
    <Command.Item
      ref={item}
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
        onClickCapture?.(event);

        if (event.defaultPrevented || !hasModifier(event)) return;

        // Before cmdk's own click: a modified click opens a new tab, not the result in place.
        event.preventDefault();
        event.stopPropagation();

        if (href !== undefined) openInNewTab(href);
      }}
      onAuxClick={(event) => {
        onAuxClick?.(event);

        if (event.defaultPrevented || event.button !== 1) return;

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
const MOBILE_MORE_MEDIA = `(max-width: 36rem), ${TOUCH_MEDIA}`;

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
  ref,
  ...props
}: ComponentProps<'button'>): ReactNode {
  const { binding, labels, input, more: button, activateFrom } = use('SearchBoxMore');
  const seeMore = useSharedRef(button, ref);
  const lastPointer = useRef('');
  const sentinel = useRef<HTMLDivElement>(null);
  const autoLoad = useMedia(MOBILE_MORE_MEDIA);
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
        ref={seeMore}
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
          const touch = event.detail !== 0 && (pointer === 'touch' || matches(TOUCH_MEDIA));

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
