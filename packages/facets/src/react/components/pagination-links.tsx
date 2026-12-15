'use client';

/**
 * The pagination's links, without the menu of its ellipses: what `Pagination` and `LazyBatchPagination` both draw, the
 * first with the menu at hand, the second while it loads.
 *
 * Key design decisions:
 *     - The ellipsis is given (`ellipsis`), never imported: this module brings no menu, so the links can be in a page's
 *       first script, drawn and working before Radix's menu arrives.
 *
 * Invariants, checked by `responsive-batch-list.test.tsx`:
 *     - The links are drawn, and work, while the ellipses' menu loads.
 */
import { responsivePaginationItems, type Action } from '../../index.js';
import { Direction, Slot } from 'radix-ui';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type ComponentType,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import type { FacetedCollectionBinding } from '../use-faceted-collection.js';
import { createPartContext, isPlainClick, numberFormat } from './context.js';

/**
 * How far around the current page the pagination loads pages ahead: three on each side, so that clicking next in a
 * burst keeps two clicks' lead over the network. A router keeps what it fetched: each page change asks for a page or
 * two more, a few kilobytes each.
 */
const AHEAD = [1, 2, 3] as const;

/** Every text of the pagination, visible or for assistive technologies: no default, no English. */
export interface PaginationLabels {
  /** The navigation landmark's accessible name. */
  readonly nav: string;
  readonly previous: string;
  readonly next: string;
  /** A page link's accessible name. */
  readonly page: (page: number) => string;
  /** The current page's accessible name. */
  readonly current: (page: number, pages: number) => string;
  /** An ellipsis menu's accessible name, from the pages it hides. */
  readonly more: (pages: readonly number[]) => string;
}

/** The app's icons of previous and next, e.g. arrows: decorative, beside their labels. */
export interface PaginationIcons {
  readonly previous: ReactNode;
  readonly next: ReactNode;
}

/** The pages an ellipsis stands for. */
export interface PaginationEllipsisPages {
  /** The hidden pages, from `paginationItems`. */
  readonly pages: readonly number[];
  /**
   * The pages it hides on a narrow screen, from `responsivePaginationItems`: its own, and the siblings hidden beside
   * it there; its menu lists them where the stylesheet sets `--fig-pagination-layout: narrow`. Default: `pages`.
   */
  readonly narrowPages?: readonly number[] | undefined;
}

interface PaginationContext {
  readonly binding: FacetedCollectionBinding;
  readonly labels: PaginationLabels;
  readonly icons: PaginationIcons | undefined;
  readonly siblings: number;
  readonly boundaries: number;
  /** Consumes the navigation flag set by a click inside the pagination: returns `true` once, then clears it. */
  readonly consumeNavigated: () => boolean;
  /** The current page's link, set by its own ref: focused after such a navigation. */
  readonly currentLink: RefObject<HTMLAnchorElement | null>;
  readonly go: (page: number) => (event: MouseEvent<HTMLAnchorElement>) => void;
  readonly format: (value: number) => string;
  readonly ellipsis: ComponentType<PaginationEllipsisPages>;
}

const { context: Context, use } = createPartContext<PaginationContext>('Pagination');

/**
 * What the pagination's root shares with its parts.
 *
 * @param part - The part's name, for the error of a part rendered outside its root.
 * @returns The binding, the labels and the navigation the parts need.
 * @throws When the part is rendered outside a pagination.
 *
 * @example
 * const { binding, labels } = usePaginationPart('PaginationEllipsis');
 */
export const usePaginationPart: (part: string) => PaginationContext = use;

/**
 * The page change made from a pagination, until the pagination showing its page lays out: that page's `href`,
 * where the pagination stood on the screen, and when it was initiated so stale navigations expire. Kept by the module
 * so that it survives the remount a router may do.
 */
const PENDING_TTL_MS = 5000;
let pending: { readonly href: string; readonly top: number; readonly at: number } | undefined;

/** How long the page's end is held once the pagination's place sent the reader there: the time a footer settles. */
const HOLD_END_MS = 1000;

/** What a reader does to leave the place they were given. */
const READER_MOVES = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** Whether the screen shows the page's end, within a pixel (a zoomed page scrolls by fractions). */
const atPageEnd = (): boolean => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;

/**
 * Keeps the page's end in view while what follows the pagination settles (a footer that gains a button once the page
 * is long enough), until the reader moves.
 *
 * @returns What stops holding it.
 */
function holdPageEnd(): () => void {
  const observer = new ResizeObserver(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });

  const stop = (): void => {
    observer.disconnect();
    clearTimeout(timeout);

    for (const move of READER_MOVES) window.removeEventListener(move, stop);
  };

  const timeout = setTimeout(stop, HOLD_END_MS);

  observer.observe(document.body);

  for (const move of READER_MOVES) window.addEventListener(move, stop, { passive: true });

  return stop;
}

/** The pagination's props: a `<nav>`'s, plus the binding, the labels, the locale and how many pages to show. */
export interface PaginationProps extends ComponentProps<'nav'> {
  readonly binding: FacetedCollectionBinding;
  readonly labels: PaginationLabels;
  /** Formats the page numbers, e.g. the page's locale. */
  readonly locale: string;
  /** Pages shown around the current one; default 1. */
  readonly siblings?: number | undefined;
  /** Pages shown at each end; default 1. */
  readonly boundaries?: number | undefined;
  /** Reading direction of the arrow keys in the ellipsis menus (e.g. the locale's). */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Icons for previous and next, beside their labels; none by default. */
  readonly icons?: PaginationIcons | undefined;
  /**
   * Whether the list content for `binding.state.page` has rendered in the DOM (default `true`). Async batch pagers pass
   * `false` while the next batch is still loading so scroll-position restoration waits until the new items lay out.
   */
  readonly ready?: boolean | undefined;
}

/** The links' props: the pagination's, plus what stands for the pages an ellipsis hides. */
export interface PaginationLinksProps extends PaginationProps {
  readonly ellipsis: ComponentType<PaginationEllipsisPages>;
}

/**
 * The pagination's root, its ellipsis given.
 *
 * @param props - The pagination's props, and the component drawn for an ellipsis.
 * @returns The navigation landmark; nothing for a single page.
 *
 * @example
 * <PaginationLinks binding={binding} labels={labels.pagination} locale="fr" ellipsis={PaginationEllipsis} />
 */
export function PaginationLinks({
  ellipsis,
  binding,
  labels,
  locale,
  siblings = 1,
  boundaries = 1,
  dir,
  icons,
  ready = true,
  children,
  ref,
  ...props
}: PaginationLinksProps): ReactNode {
  const nav = useRef<HTMLElement>(null);
  const currentLink = useRef<HTMLAnchorElement>(null);
  const navigated = useRef(false);
  const page = binding.state.page;
  const href = binding.hrefFor({ type: 'page', page });
  const format = useMemo(() => numberFormat(locale), [locale]);

  // Before the new page paints: the pagination back in its place on the screen, then focus on the current page.
  useLayoutEffect(() => {
    const taken = pending;

    if (taken === undefined) return;

    if (taken.href !== href || Date.now() - taken.at > PENDING_TTL_MS) {
      pending = undefined;
      navigated.current = false;

      return;
    }

    if (!ready) return;

    pending = undefined;
    const moved = (nav.current?.getBoundingClientRect().top ?? taken.top) - taken.top;

    if (moved !== 0) window.scrollBy({ top: moved, behavior: 'instant' });

    navigated.current = false;
    currentLink.current?.focus({ preventScroll: true });

    return moved > 0 && atPageEnd() ? holdPageEnd() : undefined;
  }, [href, ready]);

  // The pages around this one load ahead once it shows, nearest first, so that a reader clicking "next" never waits for
  // the network, even on a cold cache after a deployment.
  const pages = binding.view.pages;
  const { prefetchFor } = binding;

  useEffect(() => {
    for (const neighbor of AHEAD.flatMap((distance) => [page + distance, page - distance]))
      if (neighbor >= 1 && neighbor <= pages) prefetchFor({ type: 'page', page: neighbor });
  }, [page, pages, prefetchFor]);

  const go =
    (target: number) =>
    (event: MouseEvent<HTMLAnchorElement>): void => {
      if (!isPlainClick(event)) return;

      event.preventDefault();

      if (target === page) return;

      navigated.current = true;
      pending = {
        href: binding.hrefFor({ type: 'page', page: target }),
        top: nav.current?.getBoundingClientRect().top ?? 0,
        at: Date.now(),
      };
      binding.dispatch({ type: 'page', page: target } satisfies Action);
    };

  // A single page has nothing to navigate: no landmark, no "previous", "next" or lone "1".
  if (binding.view.pages <= 1) return null;

  const consumeNavigated = (): boolean => {
    if (!navigated.current) return false;

    navigated.current = false;

    return true;
  };

  const root = (
    <Context
      value={{ binding, labels, icons, siblings, boundaries, consumeNavigated, currentLink, go, format, ellipsis }}
    >
      <nav
        ref={(element) => {
          nav.current = element;

          if (typeof ref === 'function') return ref(element);

          if (ref) ref.current = element;

          return undefined;
        }}
        aria-label={labels.nav}
        data-slot="pagination"
        {...props}
      >
        {children ?? <PaginationContent />}
      </nav>
    </Context>
  );

  return dir === undefined ? root : <Direction.Provider dir={dir}>{root}</Direction.Provider>;
}

/**
 * The list of links.
 *
 * @param props - A list's props; `children` replace the default previous, pages and ellipses, next.
 * @returns The `<ul>`.
 *
 * @example
 * <PaginationContent><PaginationItem><PaginationNext /></PaginationItem></PaginationContent>
 */
export function PaginationContent({ children, ...props }: ComponentProps<'ul'>): ReactNode {
  const { binding, siblings, boundaries, ellipsis: Ellipsis } = use('PaginationContent');

  return (
    <ul data-slot="pagination-content" {...props}>
      {children ?? (
        <>
          <PaginationItem>
            <PaginationPrevious />
          </PaginationItem>
          {responsivePaginationItems({ page: binding.state.page, pages: binding.view.pages, siblings, boundaries }).map(
            (item) =>
              item.type === 'page' ? (
                <PaginationItem key={item.page} {...(item.narrow ? {} : { 'data-layout': 'wide' })}>
                  <PaginationLink page={item.page} />
                </PaginationItem>
              ) : (
                <PaginationItem
                  key={`gap-${item.wide ? '' : 'narrow-'}${String(item.narrowPages[0])}`}
                  {...(item.wide ? {} : { 'data-layout': 'narrow' })}
                >
                  <Ellipsis pages={item.pages} narrowPages={item.narrowPages} />
                </PaginationItem>
              ),
          )}
          <PaginationItem>
            <PaginationNext />
          </PaginationItem>
        </>
      )}
    </ul>
  );
}

/**
 * One item of the list.
 *
 * @param props - A list item's props.
 * @returns The `<li>`.
 *
 * @example
 * <PaginationItem><PaginationLink page={1} /></PaginationItem>
 */
export function PaginationItem(props: ComponentProps<'li'>): ReactNode {
  return <li data-slot="pagination-item" {...props} />;
}

interface LinkProps extends ComponentProps<'a'> {
  /** Renders the app's link component instead (e.g. Next's `<Link>`), with the same props. */
  readonly asChild?: boolean | undefined;
}

/** A page link's props: an anchor's, plus the page. */
export interface PaginationLinkProps extends LinkProps {
  readonly page: number;
}

/**
 * A real link to a page.
 *
 * @param props - The page, `asChild` to render the app's own element, and an anchor's props.
 * @returns The link, followed without reloading (a modified click is the browser's); the current page's carries
 *   `aria-current="page"` and `data-current`.
 *
 * @example
 * <PaginationLink page={3} />
 */
export function PaginationLink({
  page,
  asChild,
  children,
  onClick,
  onPointerEnter,
  onFocus,
  ...props
}: PaginationLinkProps): ReactNode {
  const { binding, labels, go, format, currentLink } = use('PaginationLink');
  const current = page === binding.state.page;
  const Element = asChild === true ? Slot.Root : 'a';

  return (
    <Element
      {...(current ? { ref: currentLink } : {})}
      href={binding.hrefFor({ type: 'page', page })}
      aria-current={current ? 'page' : undefined}
      aria-label={current ? labels.current(page, binding.view.pages) : labels.page(page)}
      data-slot="pagination-link"
      data-current={current ? '' : undefined}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        go(page)(event);
      }}
      // The page loaded ahead as the pointer or the focus reaches it: its click shows it at once.
      onPointerEnter={(event: PointerEvent<HTMLAnchorElement>) => {
        onPointerEnter?.(event);

        if (!current) binding.prefetchFor({ type: 'page', page });
      }}
      onFocus={(event: FocusEvent<HTMLAnchorElement>) => {
        onFocus?.(event);

        if (!current) binding.prefetchFor({ type: 'page', page });
      }}
      {...props}
    >
      {children ?? format(page)}
    </Element>
  );
}

/** Previous or next: a real link, or a disabled one (`aria-disabled`, no `href`) at either end. */
function Step({
  stepSlot,
  stepPage,
  stepLabel,
  stepIcon,
  asChild,
  children,
  onClick,
  onPointerEnter,
  onFocus,
  ...props
}: LinkProps & {
  readonly stepSlot: 'pagination-previous' | 'pagination-next';
  readonly stepPage: number;
  readonly stepLabel: string;
  readonly stepIcon: ReactNode;
}): ReactNode {
  const { binding, go } = use(stepSlot);
  const enabled = stepPage >= 1 && stepPage <= binding.view.pages;
  const Element = asChild === true ? Slot.Root : 'a';

  return (
    <Element
      data-slot={stepSlot}
      {...(enabled
        ? {
            href: binding.hrefFor({ type: 'page', page: stepPage }),
            onClick: (event: MouseEvent<HTMLAnchorElement>) => {
              onClick?.(event);
              go(stepPage)(event);
            },
            onPointerEnter: (event: PointerEvent<HTMLAnchorElement>) => {
              onPointerEnter?.(event);
              binding.prefetchFor({ type: 'page', page: stepPage });
            },
            onFocus: (event: FocusEvent<HTMLAnchorElement>) => {
              onFocus?.(event);
              binding.prefetchFor({ type: 'page', page: stepPage });
            },
          }
        : { role: 'link', 'aria-disabled': true, 'data-disabled': '' })}
      {...props}
    >
      {children ??
        (stepIcon === undefined ? (
          stepLabel
        ) : (
          <>
            <span data-slot="pagination-step-icon" aria-hidden>
              {stepIcon}
            </span>
            <span data-slot="pagination-step-label">{stepLabel}</span>
          </>
        ))}
    </Element>
  );
}

/**
 * The link to the previous page.
 *
 * @param props - An anchor's props; `children` replace the label.
 * @returns A real link, or a disabled one (`aria-disabled`, no `href`) on the first page.
 *
 * @example
 * <PaginationPrevious />
 */
export function PaginationPrevious(props: LinkProps): ReactNode {
  const { binding, labels, icons } = use('PaginationPrevious');

  return (
    <Step
      stepSlot="pagination-previous"
      stepPage={binding.state.page - 1}
      stepLabel={labels.previous}
      stepIcon={icons?.previous}
      {...props}
    />
  );
}

/**
 * The link to the next page.
 *
 * @param props - An anchor's props; `children` replace the label.
 * @returns A real link, or a disabled one (`aria-disabled`, no `href`) on the last page.
 *
 * @example
 * <PaginationNext />
 */
export function PaginationNext(props: LinkProps): ReactNode {
  const { binding, labels, icons } = use('PaginationNext');

  return (
    <Step
      stepSlot="pagination-next"
      stepPage={binding.state.page + 1}
      stepLabel={labels.next}
      stepIcon={icons?.next}
      {...props}
    />
  );
}
