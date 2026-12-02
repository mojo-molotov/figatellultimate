'use client';

/**
 * A listing's posts: the facets, the sort, the cards and the pagination, their state in the URL.
 *
 * Two modes:
 *     - All its posts at hand (an author's page): the engine computes every view, cards rendered on the server.
 *     - Paginated in its path (a subcategory, `paged`): the page holds its slice only, prerendered at `/page/N`, its
 *       pagination reaching the other prerendered pages; a filter or a sort fetches the listing's index
 *       (`listing-index.ts`, prefetched as the pointer or the focus reaches the toolbar), and the browser renders the
 *       cards of that view from it. `usePagedCollection` of `@figatellultimate/facets-react` does the orchestration.
 *     - A large listing's index is split by volume, at build time: it holds numbers only, and the view loads the
 *       chunks of its cards (`useIndexChunks`), the next page's on idle, so that a filter costs a small file whatever
 *       the listing's length.
 */
import type { UrlAdapter } from '@figatellultimate/facets';
import { isDefaultView, batchPath, chunkOf, chunkPath, chunksOf } from '@figatellultimate/facets';
import {
  FacetOptions,
  FacetsReset,
  ListingOptions,
  PageSelect,
  Pagination,
  SortSelect,
  useIndexChunks,
  usePagedCollection,
} from '@figatellultimate/facets-react';
import { NextUrlBoundary } from '@figatellultimate/next16/facets';
import { formatPrecompiled } from '@figatellultimate/use-intl/format';
import { Whirl } from '@figatellultimate/effects';
import { Cog6ToothIcon } from '@heroicons/react/24/outline';
import { useCallback, useMemo, type ReactNode } from 'react';

import { localeInfo, type Locale } from '#figatellultimate/locales';

import { cardPriority, type CardsPage } from '../lib/priority';
import { PostCard, type CardData } from './cards';
import { postsEngine, type Facet, type PostItem } from './facets';
import { loadListingIndex, loadListingBatch, loadListingChunk } from './listing-index';
import type { FacetLabels, ListingLabels } from './listing-labels';
import { PAGINATION_ICONS } from './pagination-icons';
import { pageSelectLabelsOf, paginationLabelsOf } from './pagination-labels';

/**
 * A listing paginated in its path: its page, its pages, its posts' count, its first page's URL, the segment its pages'
 * URLs carry (`pageSegment` of `#figatellultimate/urls`, read on the server), its index's URL.
 */
export interface Paged {
  readonly page: number;
  readonly pages: number;
  readonly total: number;
  readonly perPage: number;
  readonly first: string;
  readonly segment: string;
  readonly index: string;
}

interface PostsProps {
  /** Every post's item, or the page's only when `paged`. */
  readonly items: readonly PostItem[];
  readonly locale: Locale;
  /** The cards rendered on the server: every post's, or the page's only when `paged`. */
  readonly cards: Readonly<Record<string, ReactNode>>;
  /** The kind of page, whose first cards in a view load their images at once, when built here (`PRIORITY_CARDS`). */
  readonly priorityCards: CardsPage;
  /** Every text, formatted on the server; those that take a count or a page, precompiled (`listing-labels.ts`). */
  readonly labels: ListingLabels;
  /**
   * The facets offered: those the listing's posts carry a term of, as the build read them over the whole listing
   * (a folder's or a term's `facets`); none, no options at all, the sort alone. Default both.
   */
  readonly facets?: readonly Facet[] | undefined;
  /** Paginated in its path: the page holds its slice only. */
  readonly paged?: Paged | undefined;
  /** The page's heading, on the compact pagination's line when both fit (its own line otherwise). */
  readonly heading?: ReactNode;
}

/**
 * The interactive list: the default view prerendered (real pagination links), its state from the URL once hydrated.
 *
 * @param props - The posts' items, the locale, the cards rendered on the server, the texts and the page.
 * @returns The listing.
 */
export function Posts(props: PostsProps): ReactNode {
  return (
    <NextUrlBoundary first={props.paged?.first} page={props.paged?.page} segment={props.paged?.segment}>
      {(url) => <PostsView {...props} url={url} />}
    </NextUrlBoundary>
  );
}

function PostsView({
  items,
  locale,
  cards,
  priorityCards,
  facets = ['tags', 'authors'],
  labels,
  paged,
  heading,
  url,
}: PostsProps & { readonly url: UrlAdapter }): ReactNode {
  // The page's slice, then every post once a filter or a sort needs them (`usePagedCollection`).
  const engine = useCallback((all: readonly PostItem[]) => postsEngine(all, paged?.perPage), [paged?.perPage]);
  const load = useCallback(() => loadListingIndex(paged?.index ?? ''), [paged?.index]);
  // The pages around the reader, ten a small file, loaded on idle: a page they hold is shown at once.
  const batchesOf = useMemo(
    () =>
      paged === undefined
        ? undefined
        : { load: (from: number) => loadListingBatch(`${paged.index}/${batchPath(from).join('/')}`) },
    [paged],
  );
  const { binding, index, prefetch, batches, error } = usePagedCollection({
    engine,
    items,
    paged,
    load,
    url,
    batches: batchesOf,
  });
  const selecting = !isDefaultView(url.search);
  // The index failed: told, with a button that loads it again (the action waiting for it then applied); never busy.
  const failed = paged !== undefined && index === undefined && error !== undefined;
  // A split index (a large listing): its cards in chunks by default position, those of the view at once, those of
  // its next page on idle.
  const size = index?.chunk;
  const positions = useMemo(() => new Map(index?.items.map((item, position) => [item.url, position])), [index]);
  const chunksFor = (keys: readonly string[]): number[] =>
    size === undefined
      ? []
      : chunksOf(
          keys.flatMap((key) => positions.get(key) ?? []),
          size,
        );
  const next = useMemo(
    () =>
      index === undefined || size === undefined
        ? []
        : engine(index.items).view({ ...binding.state, page: binding.state.page + 1 }).keys,
    [index, size, engine, binding.state],
  );
  const loadChunk = useMemo(
    () =>
      paged === undefined || size === undefined
        ? undefined
        : (chunk: number) => loadListingChunk(`${paged.index}/${chunkPath(chunk).join('/')}`),
    [paged, size],
  );
  const { chunks } = useIndexChunks({ load: loadChunk, needed: chunksFor(binding.view.keys), ahead: chunksFor(next) });
  const chunked = (key: string): CardData | undefined => {
    const position = positions.get(key);

    return size === undefined || position === undefined ? undefined : chunks.get(chunkOf(position, size))?.cards[key];
  };
  // A card by its rank in the view: built here when the view is not the prerendered one, the first ones at once.
  const cardOf = (key: string, rank: number): ReactNode => {
    const prerendered = cards[key];
    const data = index?.cards[key] ?? chunked(key) ?? batches.find((batch) => key in batch.cards)?.cards[key];

    return (
      prerendered ??
      (data === undefined ? null : <PostCard card={data} priority={cardPriority(priorityCards, rank, data.image)} />)
    );
  };
  // The locale's writing direction: arrow keys follow it in the components.
  const dir = localeInfo[locale].dir;
  // A facet's labels, its trigger formatted with the count of selected terms; term names from the taxonomies.
  const facet = (text: FacetLabels) => ({
    trigger: (count: number) => formatPrecompiled(text.trigger, locale, { count }),
    filter: text.filter,
    list: text.list,
    empty: text.empty,
    term: (key: string) => text.terms[key] ?? key,
    clear: text.clear,
    unavailable: text.unavailable,
    unit: (count: number) => formatPrecompiled(text.unit, locale, { count }),
  });

  return (
    <section data-listing="interactive">
      {/* The page's heading and the compact pagination at the end of its line, below it when they do not fit; the
          full pagination follows the cards. */}
      <div data-slot="listing-toolbar">
        {heading}
        <PageSelect
          binding={binding}
          labels={pageSelectLabelsOf(labels.pagination, locale)}
          locale={locale}
          dir={dir}
        />
      </div>
      {/* The count on the left; the sort, then the gear holding the filters, on the right. The index, fetched ahead
          as the reader heads for a filter or a sort. */}
      <div data-slot="listing-controls" onPointerEnter={prefetch} onFocus={prefetch}>
        {/* How many posts the filters give, announced when they change: not to be mistaken for the selected tags' count. */}
        <p
          data-slot="listing-total"
          role="status"
          aria-busy={paged !== undefined && index === undefined && selecting && !failed}
        >
          {formatPrecompiled(labels.total, locale, { count: binding.view.total })}
        </p>
        <SortSelect
          binding={binding}
          labels={{
            trigger: labels.sort.trigger,
            sort: (name) => labels.sort.names[name] ?? name,
            spoken: (name) => labels.sort.spoken[name] ?? labels.sort.names[name] ?? name,
          }}
          dir={dir}
        />
        {/* No facet the listing's posts carry: no options, the sort alone. */}
        {facets.length === 0 ? null : (
          <ListingOptions
            binding={binding}
            labels={{
              trigger: (count) => formatPrecompiled(labels.options.trigger, locale, { count }),
              content: labels.options.content,
            }}
            locale={locale}
            // The gear whirls once as the pointer reaches it, to the end of its turn (a desktop's mouse only).
            icon={
              <Whirl>
                <Cog6ToothIcon />
              </Whirl>
            }
            dir={dir}
          >
            {facets.includes('tags') ? (
              <FacetOptions
                binding={binding}
                facet="tags"
                labels={facet(labels.facets.tags)}
                locale={locale}
                dir={dir}
              />
            ) : null}
            {facets.includes('authors') ? (
              <FacetOptions
                binding={binding}
                facet="authors"
                labels={facet(labels.facets.authors)}
                locale={locale}
                dir={dir}
              />
            ) : null}
            {/* Every facet cleared at once, the sort kept. */}
            <FacetsReset binding={binding} labels={{ reset: labels.reset }} />
          </ListingOptions>
        )}
      </div>
      {failed ? (
        <div data-slot="section-list-failure" role="alert">
          <p data-slot="section-list-failure-message">{labels.failure.unavailable}</p>
          <button type="button" data-slot="section-list-retry" onClick={prefetch}>
            {labels.failure.retry}
          </button>
        </div>
      ) : null}
      <ol data-slot="listing-cards">
        {binding.view.keys.map((key, rank) => (
          <li key={key}>{cardOf(key, rank)}</li>
        ))}
      </ol>
      <Pagination
        binding={binding}
        labels={paginationLabelsOf(labels.pagination, locale)}
        locale={locale}
        dir={dir}
        icons={PAGINATION_ICONS}
      />
    </section>
  );
}
