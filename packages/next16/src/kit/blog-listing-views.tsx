'use client';

/**
 * Turnkey React views for conventional blog listings and folder sections: absorbs the full split-index, card-chunk,
 * desktop-batch and mobile-scroll-batch orchestration so applications supply only their translated labels, URL
 * adapter and card renderer.
 *
 *     a listing's address ─┬─ a page in it, or a desktop ──> its pages (`usePagedCollection`)
 *                          └─ none, on a phone ──> its first page, the next ones added on scroll:
 *                                 no selection ──> from the listing's batches, the files its pages come from
 *                                 a filter, a sort ──> from the index and its card chunks
 *
 * Key design decisions:
 *     - A listing loads on scroll on a phone, filtered or not, as folders do. An address that holds a page keeps the
 *       pagination there: it was shared or kept for that page, which a list starting over would lose. Its links back to
 *       the first page keep it too: a control that leaves as it is used takes the keyboard focus with it.
 *     - The menus of the pagination load on demand, its links drawn at once: a phone that scrolls never needs them.
 *     - What scrolling adds comes from the files the pages already use, by the same loaders and their cache: nothing is
 *       built nor fetched twice.
 *
 * Invariants, checked by `kit-blog.test.tsx`:
 *     - On a phone, a filter keeps to its posts as they load on scroll, and another one starts the list over.
 *     - An address with a page in it is paginated on a phone too, and stays so until another selection is made.
 */
import {
  batchPath,
  batchStart,
  chunkOf,
  chunkPath,
  chunksOf,
  defineFacetedCollection,
  isDefaultView,
  readPage,
  type Engine,
  type UrlAdapter,
} from '@figatellultimate/facets';
import {
  BatchFailure,
  BatchStatus,
  FacetOptions,
  FacetsReset,
  LazyPageSelect,
  LazyPagination,
  ListingOptions,
  SortSelect,
  useIndexChunks,
  usePagedCollection,
  useResponsiveBatches,
  useScrollBatchFocus,
  type BatchFailureLabels,
  type FacetOptionsProps,
  type ListingOptionsLabels,
  type PageSelectLabels,
  type PaginationIcons,
  type PaginationLabels,
  type SortSelectLabels,
} from '@figatellultimate/facets/react';
import {
  POSTS_SELECTION,
  postsEngine,
  type CardData,
  type Facet,
  type PagedFolder,
  type PagedListing,
  type PostItem,
  type SectionData,
} from '@figatellultimate/site/blog';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
} from 'react';

import { loadFolderBatch, loadListingBatch, loadListingChunk, loadListingIndex } from './blog-loaders.js';

const subscribeFilteredListing = (): (() => void) => () => {};
const readFilteredListingLoading = (): boolean => document.documentElement.dataset['filteredListing'] === 'loading';
const serverFilteredListingLoading = (): boolean => false;

/** A listing's search without its page: what it selects, whichever page shows. */
function withoutPage(search: string): string {
  const params = new URLSearchParams(search);

  params.delete('page');

  return params.toString();
}

/**
 * Whether an address filters or sorts posts: read by its own parameters, any other one (a campaign's) meaning nothing.
 *
 * @param search - The query string.
 * @returns `true` when it holds a facet or a sort of the blog's listings.
 *
 * @example
 * selectsPosts('?authors=ada'); // true
 * selectsPosts('?utm_source=feed'); // false
 */
export function selectsPosts(search: string | URLSearchParams): boolean {
  const params = new URLSearchParams(search);

  return POSTS_SELECTION.some((name) => params.has(name));
}

/** A post scrolling added: its card, unless the app holds it already (every item at hand). */
interface ScrolledCard {
  readonly key: string;
  readonly card: CardData | undefined;
}

/** Translated labels for `BlogListingView`. */
export interface BlogListingViewLabels {
  readonly total: (count: number) => string;
  readonly sort: SortSelectLabels;
  readonly options: ListingOptionsLabels;
  readonly facets: Readonly<Record<Facet, FacetOptionsProps['labels']>>;
  readonly reset: string;
  /** `more` names the button that loads posts without scrolling, a keyboard's only way to them on a phone. */
  readonly failure: BatchFailureLabels & { readonly more: string };
  readonly pageSelect: PageSelectLabels;
  readonly pagination: PaginationLabels;
}

/** Props for `BlogListingView`. */
export interface BlogListingViewProps {
  /** Every post's item, or the current page's slice when `paged`. */
  readonly items: readonly PostItem[];
  /** URL adapter driving query/path navigation (e.g. from `NextUrlBoundary`). */
  readonly url: UrlAdapter;
  readonly locale: string;
  readonly dir: 'ltr' | 'rtl';
  /** Path-paginated listing descriptor (`pagedListingOf`); omit when all items are already loaded. */
  readonly paged?: PagedListing | undefined;
  /** Page size fallback when `paged` is omitted; default `2`. */
  readonly defaultPerPage?: number | undefined;
  /** Active facets offered in the options panel; default `['tags', 'authors']`. */
  readonly facets?: readonly Facet[] | undefined;
  /** Page heading placed on the compact pagination's line when both fit. */
  readonly heading?: ReactNode;
  /** Optional icon rendered inside `ListingOptions`'s trigger button. */
  readonly optionsIcon?: ReactNode;
  /** Optional previous/next arrow icons for `Pagination`. */
  readonly paginationIcons?: PaginationIcons | undefined;
  readonly labels: BlogListingViewLabels;
  /** Shown instead once the index is known, when the address selects nothing: unknown terms only, or the default sort. */
  readonly unselected?: ReactNode;
  /** Renders one card at `rank`; `data` is populated for dynamically fetched pages, filters and sorts. */
  readonly renderCard: (key: string, rank: number, data: CardData | undefined) => ReactNode;
}

/**
 * Interactive blog post listing with facets, sorting, pagination (posts added on scroll on a phone), whole/split
 * static index fetching, card chunks and idle batch preloading.
 *
 * @param props - Listing items, URL adapter, locale/direction, pagination descriptor, labels and card renderer.
 * @returns The interactive listing section (`data-listing="interactive"`).
 *
 * @example
 * <BlogListingView items={items} url={url} locale={locale} dir={dir} paged={paged} labels={labels} renderCard={renderCard} />
 */
export function BlogListingView({
  items,
  url,
  locale,
  dir,
  paged,
  defaultPerPage = 2,
  facets = ['tags', 'authors'],
  heading,
  optionsIcon,
  paginationIcons,
  labels,
  unselected,
  renderCard,
}: BlogListingViewProps): ReactNode {
  const engine = useCallback(
    (all: readonly PostItem[]) => postsEngine(all, paged?.perPage ?? defaultPerPage),
    [paged?.perPage, defaultPerPage],
  );

  const load = useCallback(() => loadListingIndex(paged?.index ?? ''), [paged?.index]);

  const batchesOf = useMemo(
    () =>
      paged === undefined
        ? undefined
        : { load: (from: number) => loadListingBatch(`${paged.index}/${batchPath(from).join('/')}`) },
    [paged],
  );

  // Replaced by something else without a selection, the posts leave no page behind: theirs would be read as its own.
  const replaced = unselected !== undefined;

  const address = useMemo(
    (): UrlAdapter =>
      replaced
        ? {
            ...url,
            navigate: (search, options) => {
              url.navigate(selectsPosts(search) ? search : '', options);
            },
          }
        : url,
    [replaced, url],
  );

  const { binding, index, prefetch, batches, error } = usePagedCollection({
    engine,
    items,
    paged,
    load,
    url: address,
    batches: batchesOf,
  });

  const selecting = !isDefaultView(url.search);
  const failed = paged !== undefined && index === undefined && error !== undefined;
  const size = index?.chunk;
  const positions = useMemo(() => new Map(index?.items.map((item, position) => [item.url, position])), [index]);

  const chunksFor = (keys: readonly string[]): number[] =>
    size === undefined
      ? []
      : chunksOf(
          keys.flatMap((key) => positions.get(key) ?? []),
          size,
        );

  const nextEngine = useMemo(() => (index === undefined ? undefined : engine(index.items)), [index, engine]);

  const next = useMemo(
    () =>
      nextEngine === undefined || size === undefined
        ? []
        : nextEngine.view({ ...binding.state, page: binding.state.page + 1 }).keys,
    [nextEngine, size, binding.state],
  );

  const loadChunk = useMemo(
    () =>
      paged === undefined || size === undefined
        ? undefined
        : (chunk: number) => loadListingChunk(`${paged.index}/${chunkPath(chunk).join('/')}`),
    [paged, size],
  );

  const neededChunks = chunksFor(binding.view.keys);

  const {
    chunks,
    error: chunkError,
    retry: retryChunks,
  } = useIndexChunks({ load: loadChunk, needed: neededChunks, ahead: chunksFor(next) });

  const hasAllCards =
    index !== undefined &&
    (size === undefined || neededChunks.every((chunk) => chunks.has(chunk)) || chunkError !== undefined);

  const ready = !selecting || failed || hasAllCards;

  // During initial filtered load (`filteredListingScript`), keep the SSR page's hidden cards in flow until the split
  // index and needed card chunks arrive so `<ol data-slot="listing-cards">` never collapses to 0px and pulls the footer
  // into the viewport.
  const hasFilteredLoadingAttr = useSyncExternalStore(
    subscribeFilteredListing,
    readFilteredListingLoading,
    serverFilteredListingLoading,
  );

  const holdSsrLayout = !ready && hasFilteredLoadingAttr;

  const visibleKeys = holdSsrLayout ? items.map((item) => item.url) : binding.view.keys;

  useEffect(() => {
    if (!ready) return;

    delete document.documentElement.dataset['filteredListing'];
  }, [ready]);

  const dataOf = (key: string): CardData | undefined => {
    const position = positions.get(key);

    const fromChunk =
      size === undefined || position === undefined ? undefined : chunks.get(chunkOf(position, size))?.cards[key];

    return index?.cards[key] ?? fromChunk ?? batches.find((batch) => key in batch.cards)?.cards[key];
  };

  // Every post at hand, or the index: what a selection reads its next pages from.
  const whole = useMemo(() => (paged === undefined ? engine(items) : nextEngine), [paged, engine, items, nextEngine]);
  const selection = whole?.write({ ...whole.read(url.search), page: 1 }) ?? '';
  const { pages } = binding.view;
  // The address alone, `/page/2` read as `?page=2`: a filter chosen on that page moves it away, `paged` staying.
  const unpaged = withoutPage(url.search);
  const [turned, setTurned] = useState<string>();
  // The selection whose pages the reader turns: back on its first one, the pagination they are using stays.
  const turning = readPage(url.search) > 1 || turned === unpaged ? unpaged : undefined;

  if (turning !== turned) setTurned(turning);

  const paginated = turning !== undefined;
  const listed = paged?.index ?? '';

  const scrollPages = useMemo(
    () =>
      paginated
        ? []
        : Array.from({ length: Math.max(0, pages - 1) }, (_, at) => `${listed}${selection}#${String(at + 2)}`),
    [paginated, pages, listed, selection],
  );

  const loadScrollPage = useCallback(
    async (entry: string): Promise<readonly ScrolledCard[]> => {
      const page = Number(entry.slice(entry.lastIndexOf('#') + 1));

      if (paged !== undefined && selection === '') {
        const from = batchStart(page);
        const batch = await loadListingBatch(`${paged.index}/${batchPath(from).join('/')}`);
        const keys = batch.keys.slice((page - from) * paged.perPage, (page - from + 1) * paged.perPage);

        return keys.map((key) => ({ key, card: batch.cards[key] }));
      }

      if (whole === undefined) return [];

      const { keys } = whole.view({ ...whole.read(selection), page });

      if (loadChunk === undefined || size === undefined) return keys.map((key) => ({ key, card: index?.cards[key] }));

      const numbers = chunksOf(
        keys.flatMap((key) => positions.get(key) ?? []),
        size,
      );

      const chunksRead = await Promise.all(numbers.map(loadChunk));

      return keys.map((key) => ({ key, card: chunksRead.find((chunk) => key in chunk.cards)?.cards[key] }));
    },
    [paged, selection, whole, loadChunk, size, index, positions],
  );

  const { phone, mediaResolved, scrollMode, loadedScrollBatches, hasMoreScroll, status, loadMore, retry, sentinelRef } =
    useResponsiveBatches({ batchUrls: scrollPages, load: loadScrollPage });

  // Known before the pages are: a selection waiting for its index shows no pagination it would take back.
  const scrolls = phone && !paginated;
  const scrolled = scrollMode ? loadedScrollBatches.flat() : [];
  const itemNodes = useRef<(HTMLElement | null)[]>([]);

  const bindItem =
    (at: number) =>
    (node: HTMLElement | null): void => {
      itemNodes.current[at] = node;
    };

  const focus = useScrollBatchFocus({
    itemCount: visibleKeys.length + scrolled.length,
    hasMoreScroll,
    status,
    loadMore,
    retry,
    itemAt: (at) => itemNodes.current[at] ?? undefined,
  });

  if (unselected !== undefined && nextEngine?.write({ ...nextEngine.read(url.search), page: 1 }) === '')
    return unselected;

  return (
    <section
      data-listing="interactive"
      data-scroll-batches={paginated ? undefined : ''}
      data-batch-mode={mediaResolved ? (scrolls ? 'scroll' : 'paged') : undefined}
    >
      <div data-slot="listing-toolbar">
        {heading}
        {scrolls ? null : <LazyPageSelect binding={binding} labels={labels.pageSelect} locale={locale} dir={dir} />}
      </div>
      <div data-slot="listing-controls" onPointerEnter={prefetch} onFocus={prefetch}>
        <p data-slot="listing-total" role="status" aria-busy={paged !== undefined && !ready}>
          {labels.total(binding.view.total)}
        </p>
        <SortSelect binding={binding} labels={labels.sort} dir={dir} />
        {facets.length === 0 ? null : (
          <ListingOptions binding={binding} labels={labels.options} locale={locale} icon={optionsIcon} dir={dir}>
            {facets.includes('tags') ? (
              <FacetOptions binding={binding} facet="tags" labels={labels.facets.tags} locale={locale} dir={dir} />
            ) : null}
            {facets.includes('authors') ? (
              <FacetOptions
                binding={binding}
                facet="authors"
                labels={labels.facets.authors}
                locale={locale}
                dir={dir}
              />
            ) : null}
            <FacetsReset binding={binding} labels={{ reset: labels.reset }} />
          </ListingOptions>
        )}
      </div>
      {failed ? (
        <BatchFailure labels={labels.failure} onRetry={prefetch} />
      ) : chunkError !== undefined ? (
        <BatchFailure labels={labels.failure} onRetry={retryChunks} />
      ) : null}
      <ol data-slot="listing-cards">
        {visibleKeys.map((key, rank) => (
          <li key={key} ref={bindItem(rank)}>
            {renderCard(key, rank, dataOf(key))}
          </li>
        ))}
        {scrolled.map(({ key, card }, at) => (
          <li key={key} ref={bindItem(visibleKeys.length + at)}>
            {renderCard(key, visibleKeys.length + at, card)}
          </li>
        ))}
      </ol>
      {hasMoreScroll || (scrollMode && status === 'loading') ? (
        <BatchStatus
          ref={sentinelRef}
          status={status}
          onMore={focus.onLoadMore}
          moreLabel={labels.failure.more}
          moreRef={focus.moreRef}
          onMoreFocus={focus.onMoreFocus}
          onMoreBlur={focus.onMoreBlur}
        />
      ) : null}
      {scrollMode && status === 'error' ? (
        <BatchFailure labels={labels.failure} onRetry={focus.onRetry} retryRef={focus.retryRef} />
      ) : null}
      {scrolls ? null : (
        <LazyPagination
          binding={binding}
          labels={labels.pagination}
          locale={locale}
          dir={dir}
          icons={paginationIcons}
        />
      )}
    </section>
  );
}

/** Translated labels for `BlogFolderSectionsView`. */
export interface BlogFolderSectionsViewLabels {
  readonly pageSelect: PageSelectLabels;
  readonly pagination: PaginationLabels;
  readonly failure: BatchFailureLabels & { readonly more: string };
}

/** Props for `BlogFolderSectionsView`. */
export interface BlogFolderSectionsViewProps {
  /** `null` for the blog root (categories as cards), else the folder level whose subcategories are shown. */
  readonly level: string | null;
  /** The page's `<h1>` title. */
  readonly title: string;
  /** Subfolder keys on the landed page, in order. */
  readonly keys: readonly string[];
  /** Subfolder sections on the landed page, keyed by subfolder key. */
  readonly sections: Readonly<Record<string, SectionData>>;
  /** Folder pagination descriptor (`pagedFolderOf`). */
  readonly paged: PagedFolder;
  /** URL adapter driving query/path navigation. */
  readonly url: UrlAdapter;
  readonly locale: string;
  readonly dir: 'ltr' | 'rtl';
  readonly labels: BlogFolderSectionsViewLabels;
  /** Optional previous/next arrow icons for `Pagination`. */
  readonly paginationIcons?: PaginationIcons | undefined;
  /** Renders one category card at `index` when `level === null`. */
  readonly renderCategory: (section: SectionData, index: number) => ReactNode;
  /** Renders one post card at `rank` inside a subcategory section when `level !== null`. */
  readonly renderPost: (card: CardData, rank: number) => ReactNode;
  /** Renders a section title link (`folder-title-link`) or "see more" link (`folder-more`). */
  readonly renderLink: (href: string, text: string, slot: 'folder-title-link' | 'folder-more') => ReactNode;
  /** The `<h1>`, for a parent that moves the focus to it. */
  readonly headingRef?: Ref<HTMLHeadingElement> | undefined;
}

const folderEngineOf =
  (perPage: number) =>
  (keys: readonly string[]): Engine<string> =>
    defineFacetedCollection<string>({ items: keys, key: String, facets: {}, sorts: { given: () => 0 }, perPage });

/**
 * Dual-mode blog folder sections: desktop pagination (`PageSelect` + `Pagination` backed by static JSON batches) and
 * mobile infinite-scroll batches on page 1 with accessible keyboard focus management.
 *
 * @param props - Folder level, title, landed sections, pagination descriptor, URL adapter, labels and renderers.
 * @returns The folder sections list or category grid.
 *
 * @example
 * <BlogFolderSectionsView level={level} title={title} keys={keys} sections={sections} paged={paged} url={url} locale={locale} dir={dir} labels={labels} renderCategory={renderCategory} renderPost={renderPost} renderLink={renderLink} />
 */
export function BlogFolderSectionsView({
  level,
  title,
  keys,
  sections,
  paged,
  url,
  locale,
  dir,
  labels,
  paginationIcons,
  renderCategory,
  renderPost,
  renderLink,
  headingRef,
}: BlogFolderSectionsViewProps): ReactNode {
  // A query these folders do not filter on: what `filteredListingScript` hid for it shows again.
  useEffect(() => {
    delete document.documentElement.dataset['filteredListing'];
  }, []);

  const engine = useMemo(() => folderEngineOf(paged.perPage), [paged.perPage]);
  const base = paged.batches;

  const scrollBatchUrls = useMemo(
    () =>
      paged.page === 1 && paged.pages > 1 && base !== undefined
        ? Array.from({ length: paged.pages - 1 }, (_, index) => {
            const page = index + 2;

            return `${base}/${batchPath(batchStart(page)).join('/')}#${String(page)}`;
          })
        : [],
    [base, paged.page, paged.pages],
  );

  const loadScrollPage = useCallback(
    async (entry: string): Promise<readonly { readonly key: string; readonly section: SectionData }[]> => {
      const hash = entry.lastIndexOf('#');
      const batchUrl = entry.slice(0, hash);
      const page = Number(entry.slice(hash + 1));
      const batch = await loadFolderBatch(batchUrl);
      const offset = (page - batchStart(page)) * paged.perPage;

      return batch.keys.slice(offset, offset + paged.perPage).flatMap((key) => {
        const section = batch.sections[key];

        return section === undefined ? [] : [{ key, section }];
      });
    },
    [paged.perPage],
  );

  const { phone, loadedScrollBatches, hasMoreScroll, status, loadMore, retry, sentinelRef } = useResponsiveBatches({
    batchUrls: scrollBatchUrls,
    load: loadScrollPage,
  });

  const scrollMode = phone && scrollBatchUrls.length > 0;

  const pagedBatches = useMemo(
    () =>
      base === undefined
        ? undefined
        : { load: (from: number) => loadFolderBatch(`${base}/${batchPath(from).join('/')}`) },
    [base],
  );

  const { binding, batches } = usePagedCollection({
    engine,
    items: keys,
    paged,
    url,
    batches: scrollMode ? undefined : pagedBatches,
  });

  const scrollItems = useMemo(() => {
    if (!scrollMode) return undefined;

    const initial = keys.flatMap((key) => {
      const section = sections[key];

      return section === undefined ? [] : [{ key, section }];
    });

    return [...initial, ...loadedScrollBatches.flat()];
  }, [scrollMode, keys, sections, loadedScrollBatches]);

  const sectionOf = (key: string): SectionData | undefined =>
    sections[key] ?? batches.find((batch) => key in batch.sections)?.sections[key];

  const shown =
    scrollItems ??
    binding.view.keys.flatMap((key) => {
      const section = sectionOf(key);

      return section === undefined ? [] : [{ key, section }];
    });

  const itemNodes = useRef<(HTMLElement | null)[]>([]);

  const bindItem =
    (index: number) =>
    (node: HTMLElement | null): void => {
      itemNodes.current[index] = node;
    };

  const focus = useScrollBatchFocus({
    itemCount: shown.length,
    hasMoreScroll,
    status,
    loadMore,
    retry,
    itemAt: (index) => itemNodes.current[index] ?? undefined,
  });

  const pagination = scrollMode ? null : (
    <LazyPagination binding={binding} labels={labels.pagination} locale={locale} dir={dir} icons={paginationIcons} />
  );

  const sentinel =
    scrollMode && (hasMoreScroll || status === 'loading') ? (
      <BatchStatus
        ref={sentinelRef}
        status={status}
        onMore={hasMoreScroll || status === 'loading' ? focus.onLoadMore : undefined}
        moreLabel={labels.failure.more}
        moreRef={focus.moreRef}
        onMoreFocus={focus.onMoreFocus}
        onMoreBlur={focus.onMoreBlur}
      />
    ) : null;

  const failure =
    scrollMode && status === 'error' ? (
      <BatchFailure labels={labels.failure} onRetry={focus.onRetry} retryRef={focus.retryRef} />
    ) : null;

  const withPageSelect = (heading: ReactNode): ReactNode => (
    <div data-slot="folder-heading">
      {heading}
      {scrollMode ? null : <LazyPageSelect binding={binding} labels={labels.pageSelect} locale={locale} dir={dir} />}
    </div>
  );

  const more = (section: SectionData): ReactNode =>
    section.more === undefined ? null : renderLink(section.more.href, section.more.text, 'folder-more');

  if (level === null)
    return (
      <>
        {withPageSelect(
          <h1 ref={headingRef} tabIndex={-1}>
            {title}
          </h1>,
        )}
        <ul data-slot="folder-list">
          {shown.map(({ key, section }, index) => (
            <li key={key} ref={bindItem(index)}>
              {renderCategory(section, index)}
            </li>
          ))}
        </ul>
        {sentinel}
        {failure}
        {pagination}
      </>
    );

  return (
    <>
      <h1>{title}</h1>
      {shown.map(({ key, section }, index) => {
        const before = shown.slice(0, index).reduce((sum, above) => sum + above.section.posts.length, 0);

        const heading = (
          <h2>
            {section.href === undefined ? section.title : renderLink(section.href, section.title, 'folder-title-link')}
          </h2>
        );

        return (
          <section key={key} ref={bindItem(index)} data-slot="folder-section">
            {index === 0 ? withPageSelect(heading) : heading}
            <ol data-slot="listing-cards">
              {section.posts.map((card, at) => (
                <li key={card.href}>{renderPost(card, before + at)}</li>
              ))}
            </ol>
            {index === shown.length - 1 && pagination !== null ? (
              <div data-slot="folder-end">
                <div data-slot="folder-end-more">{more(section)}</div>
                {pagination}
              </div>
            ) : (
              more(section)
            )}
          </section>
        );
      })}
      {sentinel}
      {failure}
    </>
  );
}
