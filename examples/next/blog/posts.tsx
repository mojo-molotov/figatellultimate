'use client';

/**
 * Interactive blog listing: wires the app's Next URL boundary, precompiled i18n labels and `<PostCard>` renderer into
 * `BlogListingView` of `@figatellultimate/facets-react/blog`.
 */
import { Whirl } from '@figatellultimate/effects';
import { BlogListingView } from '@figatellultimate/facets-react/blog';
import { NextUrlBoundary } from '@figatellultimate/next16/facets';
import type { Facet, PagedListing, PostItem } from '@figatellultimate/site/blog';
import { formatPrecompiled } from '@figatellultimate/use-intl/format';
import { Cog6ToothIcon } from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';

import { localeInfo, type Locale } from '#figatellultimate/locales';

import { isEagerCard, type CardsPage } from '../lib/priority-counts';
import { PostCard } from './cards';
import type { FacetLabels, ListingLabels } from './listing-labels';
import { PAGINATION_ICONS } from './pagination-icons';
import { pageSelectLabelsOf, paginationLabelsOf } from './pagination-labels';

/** A listing paginated in its path. */
export type Paged = PagedListing;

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
  /** The facets offered; default both. */
  readonly facets?: readonly Facet[] | undefined;
  /** Paginated in its path: the page holds its slice only. */
  readonly paged?: Paged | undefined;
  /** The page's heading, on the compact pagination's line when both fit (its own line otherwise). */
  readonly heading?: ReactNode;
}

/**
 * The interactive list: the default view prerendered (real pagination links), its state from the URL once hydrated.
 */
export function Posts({ items, locale, cards, priorityCards, facets, labels, paged, heading }: PostsProps): ReactNode {
  const dir = localeInfo[locale].dir;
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
    <NextUrlBoundary first={paged?.first} page={paged?.page} segment={paged?.segment}>
      {(url) => (
        <BlogListingView
          items={items}
          url={url}
          locale={locale}
          dir={dir}
          paged={paged}
          facets={facets}
          heading={heading}
          optionsIcon={
            <Whirl>
              <Cog6ToothIcon />
            </Whirl>
          }
          paginationIcons={PAGINATION_ICONS}
          labels={{
            total: (count) => formatPrecompiled(labels.total, locale, { count }),
            sort: {
              trigger: labels.sort.trigger,
              sort: (name) => labels.sort.names[name] ?? name,
              spoken: (name) => labels.sort.spoken[name] ?? labels.sort.names[name] ?? name,
            },
            options: {
              trigger: (count) => formatPrecompiled(labels.options.trigger, locale, { count }),
              content: labels.options.content,
            },
            facets: { tags: facet(labels.facets.tags), authors: facet(labels.facets.authors) },
            reset: labels.reset,
            failure: labels.failure,
            pageSelect: pageSelectLabelsOf(labels.pagination, locale),
            pagination: paginationLabelsOf(labels.pagination, locale),
          }}
          renderCard={(key, rank, data) =>
            cards[key] ??
            (data === undefined ? null : <PostCard card={data} priority={isEagerCard(priorityCards, rank)} />)
          }
        />
      )}
    </NextUrlBoundary>
  );
}
