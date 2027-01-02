'use client';

/**
 * The navbar: the site's navigation generated from the content, in the page's locale.
 *
 * Key design decisions:
 *     - Generated, never hand-written: a folder or a translation added to the content appears by itself; section
 *       labels are message keys, so a new folder breaks every locale's typecheck until its title is translated.
 *     - Menus open on a click, never on hover: Radix's hover handlers are cancelled.
 *     - A collection may ask for its sections as plain links (`menu: false`).
 *     - The root entry keeps its translated accessible name and a `data-home` marker, so an app can give it a visual
 *       brand without losing its accessible label or changing the compact menu's text.
 *     - Compact (a toggle, the links behind it) once its links and extras no longer fit on one line, whatever the
 *       screen: measured, never a fixed width, so that many links never wrap to a second
 *       line. The bar shows itself whole a moment (`data-measuring`, no paint between) and compares its content's
 *       width with its own; again as its room changes, its fonts load or its links change. `navbarScript` measures
 *       the same way before the first paint: no layout switch once hydrated. Rejected: a breakpoint, blind to how
 *       many links there are; a scrolling row, hiding links off the screen.
 *     - `data-compact` is set on the element, not rendered: the script may have set it before React hydrates.
 *     - Arrows follow the bar's direction: ←/→ along a wide bar, its list and its extras alike; ↑/↓ only down the
 *       compact menu's list, never along a wide bar (Radix's list moves on them too, and is stopped), ↓ aside on a
 *       trigger, which opens its menu.
 *     - Its height is published on the page (`--fig-navbar-height`) before hydration and whenever it changes. A
 *       layout can make the navbar taller at the same width, and the header's reserved space follows its height.
 *     - A bar whose content would not fit its detached look (a theme's narrower `data-scrolled` bar) is marked
 *       `data-cramped`, and the theme leaves it in the page: detaching is a look, never at the cost of its links. Its
 *       detached look is tried at each measurement, on detaching, and once a transition of the bar ends.
 *     - A page may keep the bar from detaching (`position`): `page` keeps it `data-cramped`, the state every theme
 *       already leaves in the page; `sticky` never sets `data-scrolled`. Rendered, so the first paint is right.
 *     - A measurement never animates the bar: it settles (`data-settling`) from before `data-measuring` until its
 *       own look is computed again, and a theme leaves its transitions off while it settles. Otherwise the look the
 *       theme gives the measured bar (Scandola's full width, pinned to the top) would start every transition back to
 *       the bar's own, replaying a detached bar's detaching on each resize.
 *
 * Invariants, checked by `navbar.test.tsx` and, in real browsers, `navbar-layout.test.tsx`:
 *     - The bar turns compact once its links no longer fit, whatever the screen's width, and again when its room
 *       changes.
 *     - Its script makes it compact before hydration, and publishes its height.
 *     - No transition plays while it settles around a measurement.
 *     - The root link carries its translated `aria-label` and `data-home`.
 */
import type { NavigationNode, NavigationSection } from '@figatellultimate/site';
import { Direction, NavigationMenu } from 'radix-ui';
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';

import { Link } from './link.js';

/** The page's custom property holding the navbar's height, as measured: what sits under the bar reads it. */
export const NAVBAR_HEIGHT_PROPERTY = '--fig-navbar-height';

/** Publishes the bar's height on the page (`--fig-navbar-height`), as `navbarScript` does before hydration. */
function publishHeight(element: HTMLElement): void {
  const { style } = document.documentElement;
  const height = `${String(element.offsetHeight)}px`;

  if (style.getPropertyValue(NAVBAR_HEIGHT_PROPERTY) !== height) style.setProperty(NAVBAR_HEIGHT_PROPERTY, height);
}

/**
 * Where a page's bar stays: `page` scrolls away with the page, `sticky` stays at the top of the screen, never detached.
 * Left out, the theme decides.
 */
export type NavbarPosition = 'page' | 'sticky';

/**
 * Whether a bar's content overflows its detached look (`data-scrolled`, as a theme draws it), tried at once and put
 * back: the caller holds it settling (`data-settling`), so that the try never shows nor starts a transition. A bar given
 * a position has nothing to try: `page` always stays in the page, `sticky` never detaches.
 */
function crampedWhenDetached(element: HTMLElement): boolean {
  const position = element.dataset['position'];

  if (position !== undefined) return position === 'page';

  const scrolled = element.hasAttribute('data-scrolled');
  const cramped = element.hasAttribute('data-cramped');

  element.toggleAttribute('data-scrolled', true);
  element.toggleAttribute('data-cramped', false);
  const overflows = element.scrollWidth > element.clientWidth;

  element.toggleAttribute('data-scrolled', scrolled);
  element.toggleAttribute('data-cramped', cramped);

  return overflows;
}

/**
 * Marks a bar whose content would not fit its detached look (`data-cramped`): a theme then leaves it in the page. Tried
 * settling, its look computed back before its transitions come back.
 */
function markCramped(element: HTMLElement): void {
  element.dataset['settling'] = '';
  element.toggleAttribute('data-cramped', !element.hasAttribute('data-compact') && crampedWhenDetached(element));
  element.getBoundingClientRect();
  delete element.dataset['settling'];
}

/** Scroll distance (px) past which `data-scrolled` is set on the navbar; hysteresis avoids jitter near the top. */
const DETACH_AT = 12;
const REATTACH_AT = 4;

/**
 * What `navigationOf(locale)` gives (`#figatellultimate/navigation`), as `@figatellultimate/site` reads it: an entry
 * link, or a section labelled by a message key `K`.
 */
export type { NavigationNode, NavigationSection } from '@figatellultimate/site';

/** Every text of the navbar of its own; entry titles and section labels come from the content. */
export interface NavbarLabels {
  /** The navigation landmark's accessible name. */
  readonly nav: string;
  /** The narrow-screen toggle's accessible name. */
  readonly menu: string;
}

const WIDE_BAR_SKIP = new Set(['navbar-toggle', 'navbar-menu-end', 'navbar-content']);
const COMPACT_BAR_SKIP = new Set(['navbar-menu', 'navbar-content']);
const SUBMENU_SKIP = new Set(['navbar-content']);
const NON_TEXT_INPUT_TYPES = new Set(['button', 'checkbox', 'radio', 'reset', 'submit']);

function isHiddenFromFocus(element: HTMLElement): boolean {
  if (element.hidden || element.getAttribute('aria-hidden') === 'true') return true;

  const style = getComputedStyle(element);

  return style.display === 'none' || style.visibility === 'hidden';
}

function isFocusableControl(element: HTMLElement): boolean {
  if (element.tabIndex < 0) return false;

  if (element instanceof HTMLAnchorElement) return element.hasAttribute('href');

  if (
    element instanceof HTMLButtonElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  )
    return !element.disabled;

  if (element instanceof HTMLInputElement) return !element.disabled && element.type !== 'hidden';

  return element.hasAttribute('tabindex');
}

function isEditableControl(element: HTMLElement): boolean {
  if (element.isContentEditable || element instanceof HTMLTextAreaElement) return true;

  return element instanceof HTMLInputElement && !NON_TEXT_INPUT_TYPES.has(element.type);
}

/** Collects visible focusable controls in DOM order without `querySelector`, skipping excluded slots. */
function focusablesIn(root: Element, skipSlots: ReadonlySet<string>): HTMLElement[] {
  const controls: HTMLElement[] = [];

  for (const child of root.children) {
    if (!(child instanceof HTMLElement)) continue;

    const slot = child.dataset['slot'];

    if ((slot !== undefined && skipSlots.has(slot)) || isHiddenFromFocus(child)) continue;

    if (isFocusableControl(child)) {
      controls.push(child);
      continue;
    }

    controls.push(...focusablesIn(child, skipSlots));
  }

  return controls;
}

function isRtl(element: HTMLElement, dir?: 'ltr' | 'rtl'): boolean {
  if (dir !== undefined) return dir === 'rtl';

  for (let cursor: Element | null = element; cursor !== null; cursor = cursor.parentElement) {
    const inherited = cursor.getAttribute('dir');

    if (inherited === 'rtl') return true;

    if (inherited === 'ltr') return false;
  }

  return getComputedStyle(element).direction === 'rtl';
}

function moveHorizontalFocus(
  event: ReactKeyboardEvent<HTMLElement>,
  controls: readonly HTMLElement[],
  index: number,
  rtl: boolean,
): boolean {
  const nextKey = rtl ? 'ArrowLeft' : 'ArrowRight';
  const prevKey = rtl ? 'ArrowRight' : 'ArrowLeft';
  let target: HTMLElement | undefined;

  if (event.key === nextKey) target = controls[Math.min(index + 1, controls.length - 1)];
  else if (event.key === prevKey) target = controls[Math.max(index - 1, 0)];
  else if (event.key === 'Home') target = controls[0];
  else if (event.key === 'End') target = controls.at(-1);
  else return false;

  event.preventDefault();
  event.stopPropagation();
  target?.focus();

  return true;
}

interface NavbarContext {
  readonly items: readonly NavigationNode[];
  readonly current: string | undefined;
  /** A section's translated label: translated by the root, where its keys are still typed. */
  readonly labelOf: (node: NavigationSection) => string;
  readonly labels: NavbarLabels;
  readonly open: boolean;
  readonly setOpen: (open: boolean) => void;
  readonly listId: string;
  readonly menuDepth: number;
  readonly isCompact: () => boolean;
  readonly onSubmenuEscape: (event: KeyboardEvent) => void;
}

const Context = createContext<NavbarContext | null>(null);

const NAVBAR_CONTEXT_CODE = 'missing-component-context';
const NAVBAR_CONTEXT_DOCS = `https://figatellultimate.vercel.app/en/docs/errors#${NAVBAR_CONTEXT_CODE}`;

function use(part: string): NavbarContext {
  const value = useContext(Context);

  if (value === null) {
    const error = new Error(
      `<${part}> must be rendered inside <Navbar>. Wrap it inside a <Navbar> root. [${NAVBAR_CONTEXT_CODE}] (${NAVBAR_CONTEXT_DOCS})`,
    );

    Object.defineProperties(error, {
      code: { value: NAVBAR_CONTEXT_CODE, enumerable: true, configurable: false, writable: false },
      docsUrl: { value: NAVBAR_CONTEXT_DOCS, enumerable: true, configurable: false, writable: false },
    });

    throw error;
  }

  return value;
}

/**
 * Whether a node is, or holds, the current URL (`data-active` on its section): its own URL, a child's, or a page under
 * a section's URL that the navigation does not list (a blog post under its listing).
 */
const holds = (node: NavigationNode, current: string | undefined): boolean => {
  const prefix = node.url?.endsWith('/') === true ? node.url : `${node.url ?? ''}/`;

  return (
    current !== undefined &&
    (node.url === current ||
      (node.kind === 'section' &&
        ((node.url !== undefined && current.startsWith(prefix)) ||
          node.children.some((child) => holds(child, current)))))
  );
};

/** The navbar's props: the navigation, the current URL, the translator, the labels, the menus' depth, extras. */
export interface NavbarProps<K extends string = string> extends Omit<
  ComponentProps<typeof NavigationMenu.Root>,
  'children' | 'dir'
> {
  /** `navigationOf(locale)`. */
  readonly items: readonly NavigationNode<K>[];
  /** The page's URL: its link gets `aria-current="page"`. */
  readonly current?: string | undefined;
  /** The app's translator for message keys (section labels), typed by them; not `translate`, an HTML attribute. */
  readonly t: (key: K) => string;
  readonly labels: NavbarLabels;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /**
   * How many levels below a section its menu lists (default: all, flat). E.g. `1`: the blog's categories only, while the
   * navigation keeps every level for the breadcrumb.
   */
  readonly menuDepth?: number | undefined;
  /** Where the bar stays on this page; left out, the theme decides (Scandola's detaches with a mouse). */
  readonly position?: NavbarPosition | undefined;
  /** Extras after the list (the locale switcher, a search box); the parts are not replaceable here. */
  readonly children?: ReactNode;
  /** Content shown at the bottom of the compact (hamburger) menu only, hidden on wide screens. */
  readonly menuEnd?: ReactNode;
}

/**
 * The site's navigation, generated from the content.
 *
 * @param props - The navigation tree of the page's locale (`navigationOf(locale)`), the current URL, the app's
 *   translator for section labels, the labels, how many levels a section's menu lists, the reading direction, and
 *   extras (search, locale switcher, appearance picker) as children.
 * @returns A Radix NavigationMenu (a landmark; a section's menu opens and closes on a click or the keyboard, never on
 *   hover; Escape back to the trigger), and a disclosure toggle for narrow screens.
 *
 * @example
 * <Navbar items={navigationOf(locale)} current={url} t={t} labels={{ nav: 'Navigation', menu: 'Menu' }} menuDepth={1}>
 *   <SearchDialog … /><LocaleSwitcher … /><AppearancePicker … />
 * </Navbar>
 */
export function Navbar<K extends string>({
  items,
  current,
  t,
  labels,
  dir,
  menuDepth = Number.POSITIVE_INFINITY,
  position,
  children,
  menuEnd,
  className,
  ...props
}: NavbarProps<K>): ReactNode {
  const [openedOn, setOpenedOn] = useState<string | null | undefined>(null);

  if (openedOn !== null && openedOn !== current) setOpenedOn(null);

  const open = openedOn !== null && openedOn === current;

  const setOpen = (next: boolean): void => {
    setOpenedOn(next ? current : null);
  };

  const listId = useId();
  const bar = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const compactReturnRef = useRef<HTMLElement | null>(null);
  const submenuOpen = useRef(false);
  const consumedEscape = useRef<KeyboardEvent | null>(null);

  // Compact once its content no longer fits on one line: measured whole (`data-measuring`), synchronously, nothing
  // painted between; again as its room changes, its fonts load or its links change.
  useLayoutEffect(() => {
    const element = bar.current;

    if (element === null) return undefined;

    const container = element.parentElement ?? element;
    let active = true;
    let lastWidth = -1;

    const measure = (force = false): void => {
      if (!active) return;

      // Recheck the links when their available width changes. A height-only change still updates the header's space.
      const width = container.clientWidth;

      if (!force && width === lastWidth) {
        publishHeight(element);

        return;
      }

      lastWidth = width;
      // Settling for the whole measurement: a theme's transitions are off (`[data-settling]`), so that the look it
      // computes for `data-measuring` (read by `scrollWidth`) never becomes the start of a transition back.
      element.dataset['settling'] = '';
      element.dataset['measuring'] = '';
      const overflows = element.scrollWidth > element.clientWidth;

      delete element.dataset['measuring'];
      element.toggleAttribute('data-compact', overflows);
      // Its detached look tried too: where its content would not fit it, themes leave it in the page (`data-cramped`).
      element.toggleAttribute('data-cramped', !overflows && crampedWhenDetached(element));
      // Its height, for what sits under it (a table of contents' handle): a compact bar's extras may wrap under its
      // toggle, the bar then taller, whatever the screen.
      publishHeight(element);
      // The bar's own look computed again, its transitions still off: lifting `data-settling` then changes nothing.
      element.getBoundingClientRect();
      delete element.dataset['settling'];

      if (!overflows) setOpenedOn((prev) => (prev === null ? prev : null));
    };

    // Once the bar's own transitions are over (a detached bar narrowed beside an opened table of contents), its
    // detached look tried again: never while one still runs, which settling would cut short. Only the bar's own:
    // its content's and its pseudo-elements' end here too, and a try restarting theirs would try again, forever.
    const settled = (event: TransitionEvent): void => {
      if (event.target === element && event.pseudoElement === '' && element.getAnimations().length === 0)
        markCramped(element);
    };

    measure(true);

    const observer = new ResizeObserver(() => {
      measure();
    });

    observer.observe(container);
    observer.observe(element, { box: 'border-box' });
    element.addEventListener('transitionend', settled);

    // Where the document knows its fonts (not every test environment does): measured again once they load.
    if ('fonts' in document)
      void document.fonts.ready.then(() => {
        measure(true);
      });

    return () => {
      active = false;
      observer.disconnect();
      element.removeEventListener('transitionend', settled);
    };
  }, [items, position]);

  // Close the compact disclosure menu on Escape (returning focus to the toggle) or outside pointer press.
  // When a section submenu is open, let Radix close that submenu first instead of collapsing the whole compact menu.
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;

      if (event.defaultPrevented || submenuOpen.current || consumedEscape.current === event) {
        consumedEscape.current = null;

        return;
      }

      if (bar.current?.contains(document.activeElement) === true) toggleRef.current?.focus();

      setOpenedOn(null);
    };

    const onPointerDown = (event: PointerEvent): void => {
      if (event.defaultPrevented) return;

      const target = event.target;

      if (!(target instanceof Node) || bar.current === null || bar.current.contains(target)) return;

      let cursor: Element | null = target instanceof Element ? target : target.parentElement;

      while (cursor !== null) {
        if (cursor.hasAttribute('data-radix-popper-content-wrapper') || cursor.getAttribute('role') === 'dialog')
          return;

        cursor = cursor.parentElement;
      }

      setOpenedOn(null);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  // Mark the bar once the page has scrolled past a small threshold (with hysteresis so tiny scroll jitters near the
  // top never oscillate): themes may detach the navbar into a floating bar when `data-scrolled` is present.
  useEffect(() => {
    const element = bar.current;

    if (element === null) return undefined;

    if (position !== undefined) {
      element.toggleAttribute('data-scrolled', false);

      return undefined;
    }

    let scrolled = window.scrollY > DETACH_AT;

    const update = (): void => {
      const y = window.scrollY;
      const next = scrolled ? y > REATTACH_AT : y > DETACH_AT;

      if (next !== scrolled) {
        scrolled = next;

        // About to detach: its detached look tried first, the room beside it may have changed since its last measure.
        if (scrolled) markCramped(element);

        element.toggleAttribute('data-scrolled', scrolled);
      }
    };

    element.toggleAttribute('data-scrolled', scrolled);
    window.addEventListener('scroll', update, { passive: true });

    return () => {
      window.removeEventListener('scroll', update);
    };
  }, [position]);
  // Every section's label, translated here once: the parts below only see strings.
  const translated = new Map<NavigationNode, string>();

  const translate = (nodes: readonly NavigationNode<K>[]): void => {
    for (const node of nodes) {
      if (node.kind !== 'section') continue;

      translated.set(node, t(node.label));
      translate(node.children);
    }
  };

  translate(items);
  const labelOf = (node: NavigationSection): string => translated.get(node) ?? node.label;
  const { onValueChange, ...menuProps } = props;
  const isCompact = (): boolean => bar.current?.hasAttribute('data-compact') === true;

  const onSubmenuEscape = (event: KeyboardEvent): void => {
    consumedEscape.current = event;
  };

  const onBarKeyDownCapture = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    const element = bar.current;
    const target = event.target;

    if (element === null || !(target instanceof HTMLElement) || !element.contains(target) || isEditableControl(target))
      return;

    const compact = element.hasAttribute('data-compact');
    const rtl = isRtl(element, dir);

    if (!compact) {
      const controls = focusablesIn(element, WIDE_BAR_SKIP);
      const index = controls.indexOf(target);

      if (index === -1 || moveHorizontalFocus(event, controls, index, rtl)) return;

      const slot = target.dataset['slot'];
      const opensMenu = slot === 'navbar-trigger' || slot === 'locale-switcher';

      // On a wide bar, only the section and locale triggers need ↓ to reach their menu handlers.
      if (event.key === 'ArrowUp' || (event.key === 'ArrowDown' && !opensMenu)) event.stopPropagation();

      return;
    }

    const barControls = focusablesIn(element, COMPACT_BAR_SKIP);
    const barIndex = barControls.indexOf(target);

    if (barIndex !== -1) {
      if (moveHorizontalFocus(event, barControls, barIndex, rtl)) return;

      // When the compact (hamburger) menu is open, ArrowDown from the toggle or any top-bar control enters its first
      // item ("Accueil"), remembering the origin so ArrowUp from the first item returns to the top bar.
      if (open && event.key === 'ArrowDown' && listRef.current !== null) {
        const first = focusablesIn(listRef.current, SUBMENU_SKIP)[0];

        if (first !== undefined) {
          event.preventDefault();
          event.stopPropagation();
          compactReturnRef.current = target;
          first.focus();
        }
      }

      return;
    }

    if (listRef.current === null || !listRef.current.contains(target)) return;

    const listControls = focusablesIn(listRef.current, SUBMENU_SKIP);
    const listIndex = listControls.indexOf(target);

    if (listIndex === -1) return;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.stopPropagation();

      return;
    }

    // In the vertical compact menu, ArrowDown on an open trigger enters its inline submenu (handled by Radix),
    // whereas on a closed trigger it moves down to the next menu item without opening the submenu.
    if (
      event.key === 'ArrowDown' &&
      target.dataset['slot'] === 'navbar-trigger' &&
      target.getAttribute('aria-expanded') === 'true'
    )
      return;

    if (event.key === 'ArrowUp' && listIndex === 0) {
      const origin = compactReturnRef.current;

      const back =
        origin !== null && element.contains(origin) && !isHiddenFromFocus(origin) ? origin : toggleRef.current;

      if (back !== null) {
        event.preventDefault();
        event.stopPropagation();
        back.focus();
      }

      return;
    }

    let next: HTMLElement | undefined;

    if (event.key === 'ArrowDown') next = listControls[Math.min(listIndex + 1, listControls.length - 1)];
    else if (event.key === 'ArrowUp') next = listControls[Math.max(listIndex - 1, 0)];
    else if (event.key === 'Home') next = listControls[0];
    else if (event.key === 'End') next = listControls.at(-1);
    else return;

    event.preventDefault();
    event.stopPropagation();
    next?.focus();
  };

  const root = (
    <Context value={{ items, current, labelOf, labels, open, setOpen, listId, menuDepth, isCompact, onSubmenuEscape }}>
      {/* Its `data-compact` set by its script before hydration, not by React: no mismatch to report. */}
      <div
        ref={bar}
        data-slot="navbar"
        data-state={open ? 'open' : 'closed'}
        data-position={position}
        data-cramped={position === 'page' ? '' : undefined}
        className={className}
        onKeyDownCapture={onBarKeyDownCapture}
        suppressHydrationWarning
      >
        <NavbarToggle ref={toggleRef} />
        <NavigationMenu.Root
          aria-label={labels.nav}
          data-slot="navbar-menu"
          {...(dir === undefined ? {} : { dir })}
          {...menuProps}
          onValueChange={(value) => {
            submenuOpen.current = value !== '';
            onValueChange?.(value);
          }}
        >
          <NavigationMenu.List ref={listRef} id={listId} data-slot="navbar-list">
            {items.map((node) => (
              <NavbarItem key={node.kind === 'entry' ? node.url : node.label} node={node} />
            ))}
            {menuEnd === undefined ? null : (
              <NavigationMenu.Item data-slot="navbar-menu-end">{menuEnd}</NavigationMenu.Item>
            )}
          </NavigationMenu.List>
        </NavigationMenu.Root>
        {children === undefined ? null : <div data-slot="navbar-extras">{children}</div>}
      </div>
    </Context>
  );

  return dir === undefined ? root : <Direction.Provider dir={dir}>{root}</Direction.Provider>;
}

/**
 * Shows or hides the list while the bar is compact (the stylesheet shows it then only).
 *
 * @param props - The button's ref: closing the list gives it the focus back.
 * @returns A disclosure button (`aria-expanded`, `aria-controls`), named by the labels' `menu`.
 */
function NavbarToggle({ ref }: { readonly ref: Ref<HTMLButtonElement> }): ReactNode {
  const { labels, open, setOpen, listId } = use('NavbarToggle');

  return (
    <button
      type="button"
      ref={ref}
      data-slot="navbar-toggle"
      aria-label={labels.menu}
      aria-expanded={open}
      aria-controls={listId}
      onClick={() => {
        setOpen(!open);
      }}
    >
      <span data-slot="navbar-toggle-icon" aria-hidden />
    </button>
  );
}

/** Cancels a hover handler of Radix's NavigationMenu: its menus open and close on a click, not on the pointer. */
const preventHover = (event: { preventDefault: () => void }): void => {
  event.preventDefault();
};

/**
 * A top-level item: an entry link, a section with its trigger and menu, or a section as a plain link to its page.
 *
 * @param props - The node.
 * @returns The item; a section holding the current page carries `data-active`.
 */
function NavbarItem({ node }: { readonly node: NavigationNode }): ReactNode {
  const { labelOf, current, isCompact, onSubmenuEscape } = use('NavbarItem');
  const focusFirstRef = useRef(false);

  if (node.kind === 'entry') {
    return (
      <NavigationMenu.Item data-slot="navbar-item">
        <NavbarLink url={node.url} {...(node.key === '' ? { home: true, label: node.title } : {})}>
          {node.title}
        </NavbarLink>
      </NavigationMenu.Item>
    );
  }

  const label = labelOf(node);

  // A section without a menu is a link to its page; without a page, its menu stays the only way to its entries.
  if (node.menu === false && node.url !== undefined) {
    return (
      <NavigationMenu.Item data-slot="navbar-item" data-active={holds(node, current) ? '' : undefined}>
        <NavbarLink url={node.url}>{label}</NavbarLink>
      </NavigationMenu.Item>
    );
  }

  // On a wide bar, match LocaleSwitcher (DropdownMenu): ArrowDown on a closed trigger opens the submenu and focuses
  // its first link. In the vertical compact (hamburger) menu, ArrowDown moves to the next item without opening it.
  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>): void => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || isCompact()) return;

    if (event.key === 'ArrowDown' && event.currentTarget.getAttribute('aria-expanded') !== 'true') {
      event.preventDefault();
      focusFirstRef.current = true;
      event.currentTarget.click();
    }
  };

  const consumeFocusFirst = (): boolean => {
    if (!focusFirstRef.current) return false;

    focusFirstRef.current = false;

    return true;
  };

  return (
    <NavigationMenu.Item data-slot="navbar-item" data-active={holds(node, current) ? '' : undefined}>
      {/* Named by its visible label (WCAG 2.5.3): no aria-label of its own. */}
      {/* Opened by a click (or the keyboard), never by hovering: Radix's hover handlers are cancelled. */}
      <NavigationMenu.Trigger
        data-slot="navbar-trigger"
        onPointerMove={preventHover}
        onPointerLeave={preventHover}
        onKeyDown={onTriggerKeyDown}
      >
        {label}
      </NavigationMenu.Trigger>
      <NavigationMenu.Content
        data-slot="navbar-content"
        onPointerEnter={preventHover}
        onPointerLeave={preventHover}
        onEscapeKeyDown={onSubmenuEscape}
      >
        <NavbarSection node={node} consumeFocusFirst={consumeFocusFirst} />
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  );
}

/** The links of a section, flat: its own page, then its descendants' down to `depth` levels, hoisted. */
function linksOf(
  node: NavigationSection,
  own: boolean,
  depth: number,
  labelOf: (node: NavigationSection) => string,
): { url: string; label: string }[] {
  return [
    ...(own && node.url !== undefined ? [{ url: node.url, label: labelOf(node) }] : []),
    ...(depth <= 0
      ? []
      : node.children.flatMap((child) =>
          child.kind === 'entry'
            ? [{ url: child.url, label: child.title }]
            : // A folder without a page only hands its own links over: no group, no heading, no indent.
              linksOf(child, true, child.url === undefined ? depth : depth - 1, labelOf),
        )),
  ];
}

/**
 * A section's menu: one flat list of links, like a plain menu, `menuDepth` levels deep (linked subfolders hoisted,
 * folders without a page adding nothing).
 *
 * @param props - The section.
 * @returns The list of links.
 */
function sectionLinksOf(list: Element): HTMLElement[] {
  const links: HTMLElement[] = [];

  for (const item of list.children) {
    const link = item.firstElementChild;

    if (link instanceof HTMLElement) links.push(link);
  }

  return links;
}

function NavbarSection({
  node,
  consumeFocusFirst,
}: {
  readonly node: NavigationSection;
  readonly consumeFocusFirst: () => boolean;
}): ReactNode {
  const { labelOf, menuDepth } = use('NavbarSection');
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (listRef.current === null || !consumeFocusFirst()) return;

    sectionLinksOf(listRef.current)[0]?.focus();
  }, [consumeFocusFirst]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>): void => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;

    const links = sectionLinksOf(event.currentTarget);

    if (links.length === 0) return;

    const index = event.target instanceof HTMLElement ? links.indexOf(event.target) : -1;
    let next: HTMLElement | undefined;

    if (event.key === 'Home') next = links[0];
    else if (event.key === 'End') next = links.at(-1);
    else if (event.key === 'ArrowDown') next = links[index === -1 ? 0 : Math.min(index + 1, links.length - 1)];
    else if (event.key === 'ArrowUp') next = links[index === -1 ? links.length - 1 : Math.max(index - 1, 0)];

    if (next === undefined) return;

    event.preventDefault();
    next.focus();
  };

  return (
    <ul ref={listRef} data-slot="navbar-section" onKeyDown={onKeyDown}>
      {linksOf(node, true, menuDepth, labelOf).map((link) => (
        <li key={link.url} data-slot="navbar-section-item">
          <NavbarLink url={link.url}>{link.label}</NavbarLink>
        </li>
      ))}
    </ul>
  );
}

/**
 * A real link, through the app's link component.
 *
 * @param props - The URL, its children, and the root entry's accessible label and home marker when applicable.
 * @returns The link; the current page's carries `aria-current="page"` and Radix's `data-active`. Following it closes
 *   the narrow screens' menu (a client-side navigation keeps the page).
 */
function NavbarLink({
  url,
  children,
  label,
  home = false,
}: {
  readonly url: string;
  readonly children: ReactNode;
  readonly label?: string | undefined;
  readonly home?: boolean | undefined;
}): ReactNode {
  const { current, setOpen } = use('NavbarLink');
  const active = url === current;

  return (
    <NavigationMenu.Link
      asChild
      active={active}
      // A client-side navigation keeps the page: the narrow screens' menu closes on its own link.
      onSelect={() => {
        setOpen(false);
      }}
    >
      <Link
        href={url}
        aria-current={active ? 'page' : undefined}
        aria-label={label}
        data-home={home ? '' : undefined}
        data-slot="navbar-link"
      >
        {children}
      </Link>
    </NavigationMenu.Link>
  );
}
