'use client';

/**
 * The facet options' parts: the content, the filter, the terms and "clear". Their own module (and chunk), loaded when
 * the popover opens: a listing page ships the trigger alone until the reader filters.
 *
 * Key design decisions:
 *     - A native multiselectable listbox: `aria-selected` says which terms are checked, while the input's
 *       `aria-activedescendant` says which option the arrows reach. The two states never contradict each other.
 *     - No term active on opening. Arrows, typing (the first match) or the pointer make one active; Enter toggles the
 *       active term without moving focus out of the filter.
 *     - The filter ignores case and accents: "theme" finds "Thème".
 *     - "Clear" is the list's last option, reached by the same arrows, Home and End as the terms.
 *
 * Invariants, checked by `components.test.tsx`, in happy-dom and in real browsers:
 *     - Axe, keyboard (Enter opens and focuses the filter, none active, arrows move, Enter toggles, "clear" reached by
 *       the arrows, Escape closes back to the trigger), no text of its own, slots and props.
 *     - An option's selected state is its checked filter; its active state is only visual and `aria-activedescendant`.
 */
import { useSharedRef } from '@figatellultimate/dismiss/react';
import type { Command } from 'cmdk';
import { Popover, VisuallyHidden } from 'radix-ui';
import { withFacetsErrorCode } from '../../errors.js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { selectedOf, useFacetOptions as use } from './facet-options-context.js';

/**
 * A text as the filter compares it: without case nor accents, which many readers leave out as they type. A `^` or a
 * backquote typed alone is no accent, and the vowel signs of Hindi or Thai are letters.
 */
const compared = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/(?=\p{M})\p{Diacritic}/gu, '')
    .toLowerCase();

/** No term's value (term keys never start with a control character): no term active. */
const NONE = '\u0000none';
/** Sentinel set when the user types a non-empty filter: resolves during render to the first enabled match. */
const FIRST_MATCH = '\u0000first';

interface ItemRecord {
  readonly id: string;
  readonly value: string;
  readonly searchText: string;
  readonly node: HTMLElement;
  readonly forceMount: boolean;
  readonly disabled: boolean;
}

interface Navigation {
  readonly active: string;
  readonly query: string;
  readonly listId: string;
  readonly matches: (searchText: string) => boolean;
  readonly register: (item: ItemRecord) => () => void;
  readonly setActive: (id: string) => void;
  readonly setQuery: (query: string) => void;
  readonly onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

const NavigationContext = createContext<Navigation | null>(null);

function useNavigation(): Navigation {
  const value = useContext(NavigationContext);

  if (value === null)
    throw withFacetsErrorCode(
      new Error('Facet options must be rendered inside <FacetOptionsContent>. Wrap them inside <FacetOptionsContent>.'),
      'missing-component-context',
    );

  return value;
}

function compareNodes(a: ItemRecord, b: ItemRecord): number {
  if (a.node === b.node) return 0;

  return (a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 ? -1 : 1;
}

/**
 * The popover's content: a filterable listbox, the filter field first.
 *
 * @param props - The Radix content's props; `children` replace the default filter and list (its terms, then "clear").
 * @returns The content, labelled by the trigger; no term active until an arrow, typing or the pointer makes one.
 *
 * @example
 * <FacetOptions binding={binding} facet="tags" labels={labels.tags} locale="fr">
 *   <FacetOptionsTrigger />
 *   <FacetOptionsContent>
 *     <FacetOptionsInput />
 *     <FacetOptionsList>
 *       <FacetOptionsItem term="guide" count={4}><FacetOptionsIndicator /> Guide</FacetOptionsItem>
 *       <FacetOptionsClear />
 *     </FacetOptionsList>
 *   </FacetOptionsContent>
 * </FacetOptions>
 */
export function FacetOptionsContent({ children, ...props }: ComponentProps<typeof Popover.Content>): ReactNode {
  const context = use('FacetOptionsContent');
  const listId = useId();
  const [query, setQueryState] = useState('');
  const [activeState, setActive] = useState(NONE);
  const [items, setItems] = useState<readonly ItemRecord[]>([]);

  const register = useCallback((item: ItemRecord): (() => void) => {
    setItems((current) => [...current.filter((existing) => existing.id !== item.id), item]);

    return () => {
      setItems((current) => current.filter((existing) => !(existing.id === item.id && existing.node === item.node)));
    };
  }, []);

  const matches = useCallback(
    (searchText: string): boolean => {
      if (query.trim() === '') return true;

      // An accent alone is compared to nothing: it is not an empty filter.
      const needle = compared(query.trim());

      return needle !== '' && compared(searchText).includes(needle);
    },
    [query],
  );

  const visibleEnabled = useMemo(
    () => items.filter((item) => !item.disabled && (item.forceMount || matches(item.searchText))).sort(compareNodes),
    [items, matches],
  );

  // Derived active id: resolves typing to the first enabled match and drops unmounted/disabled ids without an effect.
  const active = useMemo(() => {
    if (activeState === NONE) return NONE;

    if (activeState === FIRST_MATCH) return visibleEnabled.find((item) => !item.forceMount)?.id ?? NONE;

    return visibleEnabled.some((item) => item.id === activeState) ? activeState : NONE;
  }, [activeState, visibleEnabled]);

  const setQuery = useCallback((next: string): void => {
    setQueryState(next);
    setActive(next.trim() === '' ? NONE : FIRST_MATCH);
  }, []);

  const activate = useCallback((item: ItemRecord): void => {
    setActive(item.id);

    if (typeof item.node.scrollIntoView === 'function') item.node.scrollIntoView({ block: 'nearest' });
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    const index = visibleEnabled.findIndex((item) => item.id === active);

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();

      if (visibleEnabled.length === 0) return;

      const nextIndex =
        index === -1
          ? event.key === 'ArrowDown'
            ? 0
            : visibleEnabled.length - 1
          : Math.min(visibleEnabled.length - 1, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)));

      const next = visibleEnabled[nextIndex];

      if (next !== undefined) activate(next);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const next = event.key === 'Home' ? visibleEnabled[0] : visibleEnabled.at(-1);

      if (next !== undefined) activate(next);
    } else if (event.key === 'Enter' && active !== NONE) {
      const target = visibleEnabled.find((item) => item.id === active);

      if (target !== undefined) {
        event.preventDefault();
        target.node.click();
      }
    }
  };

  return (
    <Popover.Portal>
      <Popover.Content
        align="start"
        aria-labelledby={context.triggerId}
        data-slot="facet-options-content"
        data-facet={context.facet}
        {...props}
      >
        <NavigationContext
          value={{
            active,
            query,
            listId,
            matches,
            register,
            setActive,
            setQuery,
            onKeyDown,
          }}
        >
          <div data-slot="facet-options-command" onKeyDown={onKeyDown}>
            {children ?? (
              <>
                <FacetOptionsInput />
                <FacetOptionsList />
              </>
            )}
          </div>
        </NavigationContext>
      </Popover.Content>
    </Popover.Portal>
  );
}

/** The filter input's props: cmdk-compatible, with the native input's change event. */
export interface FacetOptionsInputProps extends Omit<ComponentProps<typeof Command.Input>, 'onChange'> {
  readonly onChange?: ComponentProps<'input'>['onChange'];
}

/**
 * The filter field: narrows the terms by their display name, arrows move through them.
 *
 * @param props - The input's props, including cmdk's controlled `value` and `onValueChange` for compatibility.
 * @returns The field, its placeholder and accessible name from the labels.
 */
export function FacetOptionsInput({ value, onValueChange, onChange, ...props }: FacetOptionsInputProps): ReactNode {
  const { labels } = use('FacetOptionsInput');
  const nav = useNavigation();
  const { query, setQuery } = nav;

  useEffect(() => {
    if (value !== undefined && value !== query) setQuery(value);
  }, [value, query, setQuery]);

  return (
    <input
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded
      aria-controls={nav.listId}
      aria-activedescendant={nav.active === NONE ? undefined : nav.active}
      data-slot="facet-options-input"
      placeholder={labels.filter}
      aria-label={labels.filter}
      autoComplete="off"
      value={value ?? nav.query}
      {...props}
      onChange={(event) => {
        nav.setQuery(event.target.value);
        onValueChange?.(event.target.value);
        onChange?.(event);
      }}
    />
  );
}

/** The list's props: a native listbox's, accepting cmdk's `label` for compatibility. */
export interface FacetOptionsListProps extends ComponentProps<typeof Command.List> {
  /** Custom items; default: one `FacetOptionsItem` per term of the view, with its count. */
  readonly children?: ReactNode;
}

/**
 * The terms, each with its count, then "clear" while something is selected.
 *
 * @param props - The listbox's props; `children` replace the default items and "clear".
 * @returns The multiselectable listbox, named by the labels; the empty label when no term matches.
 */
export function FacetOptionsList({ children, label, ...props }: FacetOptionsListProps): ReactNode {
  const context = use('FacetOptionsList');
  const nav = useNavigation();
  const counts = context.binding.view.counts[context.facet] ?? {};
  const empty = Object.entries(counts).every(([term]) => !nav.matches(`${context.labels.term(term)} ${term}`));

  return (
    <div
      role="listbox"
      id={nav.listId}
      tabIndex={-1}
      aria-multiselectable="true"
      data-slot="facet-options-list"
      aria-label={label ?? context.labels.list}
      {...props}
    >
      {children === undefined && empty ? <div data-slot="facet-options-empty">{context.labels.empty}</div> : null}
      {children ?? (
        <>
          {Object.entries(counts).flatMap(([term, count]) =>
            nav.matches(`${context.labels.term(term)} ${term}`)
              ? [<FacetOptionsItem key={term} term={term} count={count} />]
              : [],
          )}
          <FacetOptionsClear />
        </>
      )}
    </div>
  );
}

/** One term's props: cmdk-compatible item props, plus the term and its count. */
export interface FacetOptionsItemProps extends Omit<ComponentProps<typeof Command.Item>, 'value' | 'onSelect'> {
  readonly term: string;
  readonly count: number;
}

/**
 * One term, toggled with Enter or a click; the list stays open (multiple selection).
 *
 * @param props - The term, its count, and the item's props; `children` replace the indicator, name and count.
 * @returns An option, `aria-selected` while checked and `data-selected` while the arrows are on it.
 */
export function FacetOptionsItem({
  term,
  count,
  children,
  disabled,
  forceMount,
  keywords,
  id,
  onClick,
  onPointerMove,
  ref,
  ...props
}: FacetOptionsItemProps): ReactNode {
  const context = use('FacetOptionsItem');
  const nav = useNavigation();
  const node = useRef<HTMLDivElement>(null);
  const option = useSharedRef(node, ref);
  const selected = selectedOf(context).includes(term);
  const name = context.labels.term(term);
  const state = selected ? 'checked' : 'unchecked';
  const generatedId = useId();
  const itemId = id ?? generatedId;

  const register = nav.register;
  const searchText = keywords === undefined ? `${name} ${term}` : `${name} ${term} ${keywords.join(' ')}`;
  const isForceMounted = forceMount === true;
  const isDisabled = disabled === true;
  const visible = isForceMounted || nav.matches(searchText);

  useEffect(() => {
    const element = node.current;

    if (!visible || element === null) return undefined;

    return register({
      id: itemId,
      value: term,
      searchText,
      node: element,
      forceMount: isForceMounted,
      disabled: isDisabled,
    });
  }, [itemId, isDisabled, isForceMounted, register, searchText, term, visible]);

  if (!visible) return null;

  return (
    <div
      ref={option}
      id={itemId}
      role="option"
      aria-selected={selected}
      aria-disabled={isDisabled ? true : undefined}
      data-slot="facet-options-item"
      data-state={state}
      data-disabled={isDisabled ? true : undefined}
      data-selected={nav.active === itemId ? true : undefined}
      data-count={count}
      data-value={term}
      {...props}
      onClick={(event) => {
        if (!isDisabled) context.binding.dispatch({ type: 'toggle', facet: context.facet, value: term });

        onClick?.(event);
      }}
      onPointerMove={(event) => {
        if (!isDisabled) nav.setActive(itemId);

        onPointerMove?.(event);
      }}
    >
      {children ?? (
        <>
          <FacetOptionsIndicator data-state={state} />
          <span data-slot="facet-options-term">{name}</span>{' '}
          <span data-slot="facet-options-count">
            {context.format(count)}
            {context.labels.unit === undefined ? null : (
              <VisuallyHidden.Root> {context.labels.unit(count)}</VisuallyHidden.Root>
            )}
          </span>
        </>
      )}
    </div>
  );
}

/**
 * An empty element for the app's check mark, hidden from assistive technologies.
 *
 * @param props - A span's props.
 * @returns The span, styled from its `data-state`.
 */
export function FacetOptionsIndicator(props: ComponentProps<'span'>): ReactNode {
  return <span data-slot="facet-options-indicator" aria-hidden {...props} />;
}

/**
 * Clears the facet's selection, after the terms in the same keyboard order.
 *
 * @param props - The item's props; `children` replace the label.
 * @returns An option rendered only while something is selected, whatever the filter.
 */
export function FacetOptionsClear({
  children,
  disabled,
  id,
  onClick,
  onPointerMove,
  ref,
  ...props
}: Omit<ComponentProps<typeof Command.Item>, 'value' | 'onSelect'>): ReactNode {
  const context = use('FacetOptionsClear');
  const nav = useNavigation();
  const node = useRef<HTMLDivElement>(null);
  const option = useSharedRef(node, ref);
  const value = '\u0000clear';
  const generatedId = useId();
  const itemId = id ?? generatedId;
  const selectedCount = selectedOf(context).length;
  const isDisabled = disabled === true;

  const register = nav.register;

  useEffect(() => {
    const element = node.current;

    if (selectedCount === 0 || element === null) return undefined;

    return register({
      id: itemId,
      value,
      searchText: context.labels.clear,
      node: element,
      forceMount: true,
      disabled: isDisabled,
    });
  }, [context.labels.clear, isDisabled, itemId, register, selectedCount]);

  if (selectedCount === 0) return null;

  const itemProps = { ...props };

  Reflect.deleteProperty(itemProps, 'forceMount');
  Reflect.deleteProperty(itemProps, 'keywords');

  return (
    <div
      ref={option}
      id={itemId}
      role="option"
      aria-selected={false}
      aria-disabled={isDisabled ? true : undefined}
      data-slot="facet-options-clear"
      data-disabled={isDisabled ? true : undefined}
      data-selected={nav.active === itemId ? true : undefined}
      data-value={value}
      {...itemProps}
      onClick={(event) => {
        if (!isDisabled) context.binding.dispatch({ type: 'clear', facet: context.facet });

        onClick?.(event);
      }}
      onPointerMove={(event) => {
        if (!isDisabled) nav.setActive(itemId);

        onPointerMove?.(event);
      }}
    >
      {children ?? context.labels.clear}
    </div>
  );
}
