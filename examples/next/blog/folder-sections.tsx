'use client';

/**
 * Blog folder sections: wires the app's Next URL boundary, precompiled pagination labels and card renderers into
 * `BlogFolderSectionsView` of `@figatellultimate/facets-react/blog`.
 */
import { Collector } from '@figatellultimate/effects';
import { BlogFolderSectionsView } from '@figatellultimate/facets-react/blog';
import { NextUrlBoundary } from '@figatellultimate/next16/facets';
import type { PagedFolder, SectionData } from '@figatellultimate/site/blog';
import { EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { localeInfo, type Locale } from '#figatellultimate/locales';

import { CATEGORY_CARD_IMAGE_SIZES, isEagerCard } from '../lib/priority-counts';
import { PostCard } from './cards';
import type { ListingLabels } from './listing-labels';
import { PAGINATION_ICONS } from './pagination-icons';
import { pageSelectLabelsOf, paginationLabelsOf } from './pagination-labels';

/** A folder page's pagination descriptor. */
export type FolderPaged = PagedFolder;

interface FolderSectionsProps {
  /** `null` for the blog's own page (its categories as cards), else the level whose subfolders are shown. */
  readonly level: string | null;
  /** The page's title, its `<h1>`. */
  readonly title: string;
  /** The landed page's subfolders' keys, in the folders' order. */
  readonly keys: readonly string[];
  /** The landed page's sections, by key. */
  readonly sections: Readonly<Record<string, SectionData>>;
  readonly paged: FolderPaged;
  readonly locale: Locale;
  readonly labels: ListingLabels['pagination'];
  /** Told when a batch cannot load, with the button that loads it again. */
  readonly failureLabels: ListingLabels['failure'];
  /** The cards' texts. */
  readonly cardLabels: EntryCardLabels;
}

/** A folder page's sections and pagination (desktop pagination + mobile scroll batches). */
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
}: FolderSectionsProps): ReactNode {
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
          labels={{
            pageSelect: pageSelectLabelsOf(labels, locale),
            pagination: paginationLabelsOf(labels, locale),
            failure: failureLabels,
          }}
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
