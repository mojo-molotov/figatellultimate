'use client';

/**
 * Interactive blog views: binds the app's Next URL boundary, precompiled ICU formatter, icons and `<PostCard>` into
 * `BlogListingView` and `BlogFolderSectionsView` of `@figatellultimate/facets-react/blog`.
 */
import { Collector, Whirl } from '@figatellultimate/effects';
import type { PaginationIcons } from '@figatellultimate/facets-react';
import {
  BlogFolderSectionsView,
  BlogListingView,
  formatBlogListingLabels,
  formatPaginationLabels,
} from '@figatellultimate/facets-react/blog';
import { NextUrlBoundary } from '@figatellultimate/next16/facets';
import type { Facet, PagedFolder, PagedListing, PostItem, SectionData } from '@figatellultimate/site/blog';
import { CATEGORY_CARD_IMAGE_SIZES } from '@figatellultimate/themes';
import { EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import { formatPrecompiled } from '@figatellultimate/use-intl/format';
import { ArrowLeftIcon, ArrowRightIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { localeInfo, type Locale } from '#figatellultimate/locales';

import { isEagerCard, type CardsPage } from '../../lib/priority-counts';
import { PostCard } from './cards';
import type { ListingLabels, PaginationLabels } from '../../lib/blog/labels';

const PAGINATION_ICONS = {
  previous: <ArrowLeftIcon />,
  next: <ArrowRightIcon />,
} as const satisfies PaginationIcons;

const formatterFor = (locale: Locale) => ({
  count: (message: ListingLabels['total'], values: { readonly count: number }) =>
    formatPrecompiled(message, locale, values),
  page: (message: PaginationLabels['page'], values: { readonly page: number }) =>
    formatPrecompiled(message, locale, values),
  pageOf: (message: PaginationLabels['current'], values: { readonly page: number; readonly pages: number }) =>
    formatPrecompiled(message, locale, values),
  range: (message: PaginationLabels['more'], values: { readonly from: number; readonly to: number }) =>
    formatPrecompiled(message, locale, values),
});

/** Interactive filterable, sortable and paginated list of blog posts. */
export function Posts({
  items,
  locale,
  cards,
  priorityCards,
  facets,
  labels,
  paged,
  heading,
}: {
  readonly items: readonly PostItem[];
  readonly locale: Locale;
  readonly cards: Readonly<Record<string, ReactNode>>;
  readonly priorityCards: CardsPage;
  readonly labels: ListingLabels;
  readonly facets?: readonly Facet[] | undefined;
  readonly paged?: PagedListing | undefined;
  readonly heading?: ReactNode;
}): ReactNode {
  return (
    <NextUrlBoundary first={paged?.first} page={paged?.page} segment={paged?.segment}>
      {(url) => (
        <BlogListingView
          items={items}
          url={url}
          locale={locale}
          dir={localeInfo[locale].dir}
          paged={paged}
          facets={facets}
          heading={heading}
          optionsIcon={
            <Whirl>
              <Cog6ToothIcon />
            </Whirl>
          }
          paginationIcons={PAGINATION_ICONS}
          labels={formatBlogListingLabels(labels, formatterFor(locale))}
          renderCard={(key, rank, data) =>
            cards[key] ??
            (data === undefined ? null : <PostCard card={data} priority={isEagerCard(priorityCards, rank)} />)
          }
        />
      )}
    </NextUrlBoundary>
  );
}

/** Interactive blog root and category folder sections with desktop pagination and mobile scroll batches. */
export function FolderSections({
  level,
  title,
  keys,
  sections,
  paged,
  locale,
  labels,
  failureLabels,
  cardLabels,
}: {
  readonly level: string | null;
  readonly title: string;
  readonly keys: readonly string[];
  readonly sections: Readonly<Record<string, SectionData>>;
  readonly paged: PagedFolder;
  readonly locale: Locale;
  readonly labels: PaginationLabels;
  readonly failureLabels: ListingLabels['failure'];
  readonly cardLabels: EntryCardLabels;
}): ReactNode {
  return (
    <NextUrlBoundary first={paged.first} page={paged.page} segment={paged.segment}>
      {(url) => (
        <BlogFolderSectionsView
          level={level}
          title={title}
          keys={keys}
          sections={sections}
          paged={paged}
          url={url}
          locale={locale}
          dir={localeInfo[locale].dir}
          paginationIcons={PAGINATION_ICONS}
          labels={{ ...formatPaginationLabels(labels, formatterFor(locale)), failure: failureLabels }}
          renderCategory={(section, index) => (
            <Collector>
              <EntryCard
                priority={isEagerCard('blog', index)}
                href={section.href ?? paged.first}
                title={section.title}
                {...(section.description === undefined ? {} : { description: section.description })}
                {...(section.image === undefined ? {} : { image: section.image })}
                locale={locale}
                labels={cardLabels}
              />
            </Collector>
          )}
          renderPost={(card, rank) => (
            <PostCard
              card={card}
              headingLevel={3}
              priority={isEagerCard('category', rank)}
              imageSizes={CATEGORY_CARD_IMAGE_SIZES}
            />
          )}
          renderLink={(href, text, slot) => (
            <NextLink href={href} data-slot={slot}>
              {text}
            </NextLink>
          )}
        />
      )}
    </NextUrlBoundary>
  );
}
