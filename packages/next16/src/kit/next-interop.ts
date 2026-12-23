'use client';

/**
 * ESM/CJS default-export interop for `next/link.js` and `next/image.js`: under NodeNext ESM, importing Next's CJS
 * entry points yields `{ default: Component }`, whereas bundlers such as Turbopack unwrap `__esModule` directly to
 * `Component`.
 *
 * Key design decisions:
 *     - Forward link navigations start at the top when the destination commits, before paint: Next 16 otherwise keeps
 *       the old scroll when the destination's top is visible. Back restores the previous page's scroll at the same
 *       point. A newer history traversal replaces the pending one, never racing a timer against another navigation.
 *       Hash links and `scroll={false}` keep Next's behavior; cancelled navigations change nothing.
 *     - A page opened by a link keeps the place it was given while the browser's toolbar returns. Brave on iPhone, its
 *       toolbar hidden by the scroll down, slides it back on a new address and puts the scroll of the page left behind
 *       back with it, some 20 ms after the new page was placed: the reader arrived at its end. Each step of the slide
 *       resizes the view, and that is when the place is given again, whatever the link (`next/link` too). Rejected: a
 *       scroll given again after a delay, which the next step of the slide undoes, and which pulls back a reader who
 *       has already started to scroll.
 *     - On Back, scroll-loaded lists restore their batches before this module moves the page. Their snapshots belong
 *       to the browser history entry, since two visits to the same URL can have different batches.
 *     - The browser's history listener is a capturing one: it runs before Next's own listener on the window, whichever
 *       was added first. Next can commit the returning list synchronously during its event handler.
 *     - `NextUiProvider` registers that listener, not `NextNavigationScroll`, which reads the search parameters and so
 *       sits in a Suspense boundary. React disconnects the layout effects of a boundary that suspends again, and a Back
 *       pressed then would go unheard.
 *
 * Invariants, checked by `next-interop.test.tsx`:
 *     - Only an uncancelled forward navigation without a scroll opt-out scrolls to the top after the destination
 *       renders.
 *     - History scroll waits for a returning list's batches, applies once, and never teleports later remounts.
 *     - A Back pressed while the router is pending still restores the reader's place.
 *     - The place of a page is held against the browser alone: any gesture of the reader lets go of it, and an address
 *       that changes without placing the page, as a list's filter does, holds nothing.
 */
import type { BatchScrollSnapshot, BatchScrollVisit } from '@figatellultimate/facets/react';
import { usePathname, useSearchParams } from 'next/navigation.js';
import { createElement, useEffect, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import NextImageModule from 'next/image.js';
import NextLinkModule from 'next/link.js';

function unwrap<T>(value: T | { readonly default: T }): T {
  return typeof value === 'object' && value !== null && 'default' in value ? value.default : value;
}

const Link: typeof NextLinkModule.default = unwrap<typeof NextLinkModule.default>(NextLinkModule);

type LinkProps = ComponentProps<typeof Link>;
type NavigateEvent = Parameters<NonNullable<LinkProps['onNavigate']>>[0];

interface ScrollAddress {
  readonly pathname: string;
  readonly search: string;
}

interface PendingScroll extends ScrollAddress {
  readonly top: number | undefined;
  committed: boolean;
  applied: boolean;
  hadWaiting: boolean;
  readonly entry?: BatchHistoryEntry | undefined;
  readonly waiting: Set<object>;
  readonly restoredKeys: Set<string>;
}

interface BatchHistoryEntry {
  scrollY: number | undefined;
  readonly counts: Map<string, number>;
}

const MAX_BATCH_ENTRIES = 50;

/** How long a page's place is held, in milliseconds: three times what Brave's toolbar takes to return. */
const HOLD_MS = 1000;

/** What a reader does to move the page, or to act on it. */
const GESTURES = ['touchstart', 'touchmove', 'wheel', 'keydown', 'pointerdown'] as const;

const normalizePathname = (pathname: string): string =>
  pathname.length > 1 ? pathname.replace(/(?<!\/)\/+$/, '') : pathname;

const normalizedSearch = (params: URLSearchParams): string => (params.size === 0 ? '' : `?${params.toString()}`);

let pendingScroll: PendingScroll | undefined;
/** The browser's address after Back or Forward, until the page commits. */
let traversedTo: string | undefined;
let held: AbortController | undefined;
/** The address of the page shown, as Next gives it. */
let shownAddress: string | undefined;
const batchEntries = new Map<string, BatchHistoryEntry>();

function stateValue(state: unknown, key: string): unknown {
  return typeof state === 'object' && state !== null ? Reflect.get(state, key) : undefined;
}

function batchEntryOf(state: unknown): string | undefined {
  const value = stateValue(state, '__figBatchEntry');

  return typeof value === 'string' ? value : undefined;
}

function isPlainRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeHistoryState(patch: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const state: unknown = window.history.state;

  return isPlainRecord(state) ? { ...state, ...patch } : { ...patch };
}

function rememberBatchEntry(id: string, entry: BatchHistoryEntry): void {
  if (batchEntries.has(id)) {
    batchEntries.delete(id);
  } else if (batchEntries.size >= MAX_BATCH_ENTRIES) {
    const oldest = batchEntries.keys().next().value;

    if (oldest !== undefined) batchEntries.delete(oldest);
  }

  batchEntries.set(id, entry);
}

function applyScroll(pending: PendingScroll): void {
  if (pendingScroll !== pending || !pending.committed || pending.applied || pending.waiting.size > 0) return;

  pending.applied = true;

  if (pending.top !== undefined) window.scrollTo({ top: pending.top, behavior: 'instant' });

  // Once a waiting returning list has finished restoring (or when there is no batch entry to wait for), clear the
  // pending scroll so later remounts of components on this page can never teleport the reader back.
  if (pending.hadWaiting || pending.entry === undefined) pendingScroll = undefined;
}

/** The address the browser shows, base path included, which Next's own leaves out. */
const browserAddress = (): string =>
  normalizePathname(window.location.pathname) + normalizedSearch(new URLSearchParams(window.location.search));

/** Puts the page back where a link opened it: at the anchor of its address once it is there, else at its top. */
function placeAgain(): void {
  const { hash } = window.location;

  if (hash === '') {
    if (window.scrollY !== 0) window.scrollTo({ top: 0, behavior: 'instant' });

    return;
  }

  let id = hash.slice(1);

  try {
    id = decodeURIComponent(id);
  } catch {
    // Malformed (`#%E0`): read as it is written.
  }

  document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
}

/** Keeps the page where a link opened it while the browser's toolbar returns, until the reader moves it. */
function holdScroll(): void {
  held?.abort();

  const hold = new AbortController();
  const end = performance.now() + HOLD_MS;
  const { signal } = hold;

  held = hold;

  window.addEventListener(
    'resize',
    () => {
      if (performance.now() > end) hold.abort();
      else placeAgain();
    },
    { signal },
  );

  for (const gesture of GESTURES) {
    window.addEventListener(
      gesture,
      () => {
        hold.abort();
      },
      { capture: true, passive: true, signal },
    );
  }
}

/** Reads the entry a history traversal lands on, and holds its scroll until the destination commits. */
function traversed(event: PopStateEvent): void {
  const storedTop = stateValue(event.state, '__figScroll');
  const id = batchEntryOf(event.state);
  const entry = id === undefined ? undefined : batchEntries.get(id);
  const top = entry?.scrollY ?? (typeof storedTop === 'number' ? storedTop : undefined);
  const pathname = normalizePathname(window.location.pathname);
  const search = normalizedSearch(new URLSearchParams(window.location.search));

  held?.abort();
  traversedTo = browserAddress();

  pendingScroll =
    top !== undefined
      ? {
          pathname,
          search,
          top,
          entry,
          committed: false,
          applied: false,
          hadWaiting: false,
          waiting: new Set(),
          restoredKeys: new Set(),
        }
      : undefined;
}

/**
 * Registers a list in the current history entry. A returning list may defer its entry's scroll until it is ready.
 *
 * @param key - The identity of the list and its batch URLs.
 * @param canRestore - Whether the list starts in scroll-loading mode.
 * @returns The entry's snapshot, and callbacks to save the next snapshot and release a waiting history scroll.
 */
export function coordinateBatchScroll(key: string, canRestore: boolean): BatchScrollVisit {
  const state: unknown = window.history.state;
  const entry = batchEntryOf(state);
  const id = entry ?? window.crypto.getRandomValues(new Uint32Array(4)).join('-');
  const current = batchEntries.get(id) ?? { counts: new Map<string, number>(), scrollY: undefined };

  rememberBatchEntry(id, current);

  if (entry === undefined) {
    window.history.replaceState(mergeHistoryState({ __figBatchEntry: id }), '');
  }

  const pending = pendingScroll;

  const loaded =
    canRestore && pending?.entry === current && !pending.restoredKeys.has(key) ? current.counts.get(key) : undefined;

  const previous: BatchScrollSnapshot | undefined =
    loaded === undefined || pending?.top === undefined ? undefined : { loaded, scrollY: pending.top };

  const wait = {};

  if (previous !== undefined && pending !== undefined) {
    pending.waiting.add(wait);
    pending.hadWaiting = true;
    pending.applied = false;
  }

  return {
    previous,
    save(snapshot) {
      if (batchEntryOf(window.history.state) !== id) return;

      if (snapshot.loaded > 0) current.counts.set(key, snapshot.loaded);
      else current.counts.delete(key);

      current.scrollY = current.counts.size > 0 ? snapshot.scrollY : undefined;
    },
    ready() {
      // A StrictMode remount can re-register synchronously after this cleanup; let it restore the batches first.
      queueMicrotask(() => {
        if (pending?.waiting.delete(wait) === true) {
          if (pending.waiting.size === 0) pending.restoredKeys.add(key);

          applyScroll(pending);
        }
      });
    },
  };
}

/**
 * Listens to the browser's history for as long as the caller is mounted. Called by `NextUiProvider`, outside any
 * boundary that can suspend.
 */
export function useHistoryTraversals(): void {
  useEffect(() => {
    window.addEventListener('popstate', traversed, { capture: true });

    return () => {
      window.removeEventListener('popstate', traversed, { capture: true });
      held?.abort();
    };
  }, []);
}

/**
 * Applies the latest navigation's scroll only once its URL has committed, after Next's own layout scroll handlers, then
 * holds the page there while the browser's toolbar returns.
 *
 * @returns Nothing rendered.
 */
export function NextNavigationScroll(): ReactNode {
  const pathname = normalizePathname(usePathname());
  const params = useSearchParams();
  const search = normalizedSearch(params);
  const shown = useRef<{ readonly pathname: string; readonly address: string }>(undefined);

  useLayoutEffect(() => {
    const pending = pendingScroll;
    const address = pathname + search;
    const left = shown.current;
    const forward = left !== undefined && left.address !== address && traversedTo !== browserAddress();
    let placed = false;

    shown.current = { pathname, address };
    shownAddress = address;
    traversedTo = undefined;

    if (pending !== undefined && pending.pathname === pathname && pending.search === search) {
      const before = pending.applied;

      pending.committed = true;
      applyScroll(pending);
      placed = pending.applied && !before;
    }

    // Next placed a page that another link opened: at its top, or at the anchor of its address.
    if (left?.pathname !== pathname && (window.scrollY === 0 || window.location.hash !== '')) placed = true;

    if (forward && placed) holdScroll();
  }, [pathname, search]);

  return null;
}

function targetOf(href: LinkProps['href']): ScrollAddress {
  const target = new URL(
    typeof href === 'string' ? href : (href.pathname ?? window.location.pathname),
    window.location.href,
  );

  if (typeof href !== 'string') {
    if (href.search !== undefined && href.search !== null) target.search = href.search;
    else if (href.query !== undefined && href.query !== null) {
      target.search = '';

      for (const [key, value] of Object.entries(href.query)) {
        for (const item of Array.isArray(value) ? value : [value]) {
          if (item !== undefined && item !== null) target.searchParams.append(key, String(item));
        }
      }
    }
  }

  return { pathname: normalizePathname(target.pathname), search: normalizedSearch(target.searchParams) };
}

function hasFragment(href: LinkProps['href']): boolean {
  const hash = typeof href === 'string' ? new URL(href, window.location.href).hash : href.hash;

  return hash !== undefined && hash !== null && hash !== '';
}

/**
 * Resolves `next/link` across NodeNext ESM and Next.js bundlers, and starts forward navigations at the document's top.
 *
 * @param props - Next's link props; hash links, `scroll={false}` and cancelled navigations keep their own behavior.
 * @returns The Next link with forward scrolling scheduled after the destination renders.
 *
 * @example
 * <NextLink href="/docs/installation">Installation</NextLink>
 */
export function NextLink({ href, onNavigate, scroll, ...props }: LinkProps): ReactNode {
  return createElement(Link, {
    ...props,
    href,
    ...(scroll === undefined ? {} : { scroll }),
    onNavigate: (event: NavigateEvent) => {
      const navigation = { prevented: false };

      onNavigate?.({
        preventDefault: () => {
          navigation.prevented = true;
          event.preventDefault();
        },
      });

      if (navigation.prevented) return;

      const top = window.scrollY;
      const id = batchEntryOf(window.history.state);
      const entry = id === undefined ? undefined : batchEntries.get(id);

      if (entry !== undefined && entry.counts.size > 0) entry.scrollY = top;

      const target = targetOf(href);

      // A link to the page shown commits nothing: its scroll would wait for the next filter added, then removed.
      if (scroll === false || hasFragment(href) || target.pathname + target.search === shownAddress) {
        pendingScroll = undefined;

        return;
      }

      window.history.replaceState(mergeHistoryState({ __figScroll: top }), '');
      pendingScroll = {
        ...target,
        top: 0,
        committed: false,
        applied: false,
        hadWaiting: false,
        waiting: new Set(),
        restoredKeys: new Set(),
      };
    },
  });
}

/** Resolved `next/image` component working across NodeNext ESM and Next.js bundlers. */
export const NextImage: typeof NextImageModule.default = unwrap<typeof NextImageModule.default>(NextImageModule);
