'use client';

/**
 * Interactive Next.js 16 blog views: wires `NextUrlBoundary`, `createPrecompiledFormatter`, Heroicons, `<Collector>`,
 * `<Whirl>`, `<NextPostCard>` and `next/link` into `BlogListingView` and `BlogFolderSectionsView`.
 *
 * Key design decisions:
 *     - The blog's root shows its folders, or its posts when its address filters or sorts them (`filtered`): what the
 *       address asks for wins, on a phone too, where the filtered posts load on scroll as the folders do. Any
 *       other parameter (a campaign's `utm_source`) means nothing here and leaves the folders. So does an address that
 *       selects nothing once the posts are known (an author who is gone, the default sort): the pages of a list of
 *       every post would be those of the folders.
 *     - The last filter cleared, the address is the root's again and so is the page: its heading takes the focus, the
 *       control that had it being gone.
 *
 * Invariants, checked by `kit-blog.test.tsx`:
 *     - The root shows posts for an address that filters or sorts them, its folders for any other.
 */
import { Collector, Whirl } from '@figatellultimate/visual-effects';
import {
  formatPaginationLabels,
  type PaginationIcons,
  type PaginationLabelsInput,
} from '@figatellultimate/facets/react';
import {
  POSTS_SELECTION,
  type Facet,
  type PagedFolder,
  type PagedListing,
  type PostItem,
  type SectionData,
} from '@figatellultimate/site/blog';
import { CATEGORY_CARD_IMAGE_SIZES } from '@figatellultimate/themes';
import { EntryCard, type EntryCardLabels } from '@figatellultimate/ui';
import type { Precompiled, RegisteredTable } from '@figatellultimate/use-intl';
import { createPrecompiledFormatter } from '@figatellultimate/use-intl/format';
import { ArrowLeftIcon, ArrowRightIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';

import { NextUrlBoundary } from '../facets.js';
import { formatBlogListingLabels, type BlogListingLabelsInput } from './blog-labels.js';
import { BlogFolderSectionsView, BlogListingView, selectsPosts } from './blog-listing-views.js';

import { NextLink } from './next-interop.js';
import { NextPostCard } from './post-card.js';

const DEFAULT_PAGINATION_ICONS = {
  previous: <ArrowLeftIcon />,
  next: <ArrowRightIcon />,
} as const satisfies PaginationIcons;

const DEFAULT_OPTIONS_ICON = (
  <Whirl>
    <Cog6ToothIcon />
  </Whirl>
);

/** Props of `NextBlogPosts`. */
export interface NextBlogPostsProps<
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Initial post items rendered on the server. */
  readonly items: readonly PostItem[];
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Server-rendered post cards keyed by post URL. */
  readonly cards: Readonly<Record<string, ReactNode>>;
  /** Number of cards rendered eagerly when switching pages in the browser (defaults to `1`). */
  readonly eagerCards?: number | undefined;
  /** Serializable precompiled listing labels (e.g. from `blogListingLabelsFrom`). */
  readonly labels: BlogListingLabelsInput<
    Precompiled<KCount>,
    Precompiled<KPage>,
    Precompiled<KPageOf>,
    Precompiled<KRange>
  >;
  /** Facets shown on this listing (defaults to tags and authors). */
  readonly facets?: readonly Facet[] | undefined;
  /** Paginated index and batch URLs for client-side filtering and paging. */
  readonly paged?: PagedListing | undefined;
  /** Optional heading rendered above the controls. */
  readonly heading?: ReactNode;
  /** Shown instead when the address turns out to select nothing. */
  readonly unselected?: ReactNode;
  readonly optionsIcon?: ReactNode;
  readonly paginationIcons?: PaginationIcons | undefined;
}

/**
 * Interactive filterable, sortable and paginated list of blog posts for Next.js 16.
 *
 * @param props - Post items, pre-rendered cards, locale, labels, facets and pagination descriptors.
 * @returns `BlogListingView` wrapped in `NextUrlBoundary`.
 *
 * @example
 * <NextBlogPosts items={items} locale={locale} cards={cards} labels={labels} paged={paged} />
 */
export function NextBlogPosts<
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
>({
  items,
  locale,
  dir = 'ltr',
  cards,
  eagerCards = 1,
  facets,
  labels,
  paged,
  heading,
  unselected,
  optionsIcon = DEFAULT_OPTIONS_ICON,
  paginationIcons = DEFAULT_PAGINATION_ICONS,
}: NextBlogPostsProps<KCount, KPage, KPageOf, KRange>): ReactNode {
  const formattedLabels = useMemo(
    () => formatBlogListingLabels(labels, createPrecompiledFormatter(locale)),
    [labels, locale],
  );

  return (
    <NextUrlBoundary first={paged?.first} page={paged?.page} segment={paged?.segment} selects={POSTS_SELECTION}>
      {(url) => (
        <BlogListingView
          items={items}
          url={url}
          locale={locale}
          dir={dir}
          paged={paged}
          facets={facets}
          heading={heading}
          unselected={unselected}
          optionsIcon={optionsIcon}
          paginationIcons={paginationIcons}
          labels={formattedLabels}
          renderCard={(key, rank, data) =>
            cards[key] ?? (data === undefined ? null : <NextPostCard card={data} priority={rank < eagerCards} />)
          }
        />
      )}
    </NextUrlBoundary>
  );
}

/** The blog root's posts as one listing, for an address that filters or sorts them. */
export interface NextFilteredPosts<MCount = unknown, MPage = MCount, MPageOf = MCount, MRange = MCount> {
  /** Every post's index, at its first page. */
  readonly paged: PagedListing;
  readonly facets: readonly Facet[];
  readonly labels: BlogListingLabelsInput<MCount, MPage, MPageOf, MRange>;
}

const NO_ITEMS: readonly PostItem[] = [];
const NO_CARDS: Readonly<Record<string, ReactNode>> = {};

/** Props of `NextBlogFolderSections`. */
export interface NextBlogFolderSectionsProps<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
> {
  /** Subfolder level (`'category'` on the blog root, `'subcategory'` on a category page, or `null`). */
  readonly level: string | null;
  readonly title: string;
  /** Ordered section keys for the current page. */
  readonly keys: readonly string[];
  /** Section payloads keyed by subfolder key. */
  readonly sections: Readonly<Record<string, SectionData>>;
  /** Paginated folder batch descriptor. */
  readonly paged: PagedFolder;
  readonly locale: string;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Serializable precompiled pagination labels (e.g. from `paginationLabelsFrom`). */
  readonly labels: PaginationLabelsInput<Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>>;
  readonly failureLabels: BlogListingLabelsInput['failure'];
  /** Card accessibility labels (e.g. from `entryCardLabelsFrom`). */
  readonly cardLabels: EntryCardLabels;
  /** Number of category cards rendered eagerly on mobile (defaults to `1`). */
  readonly eagerCategories?: number | undefined;
  /** Number of category preview post cards rendered eagerly on mobile (defaults to `1`). */
  readonly eagerPosts?: number | undefined;
  readonly paginationIcons?: PaginationIcons | undefined;
  /** Shown instead of the folders when the address filters or sorts posts; the folders always, without it. */
  readonly filtered?:
    NextFilteredPosts<Precompiled<KCount>, Precompiled<KPage>, Precompiled<KPageOf>, Precompiled<KRange>> | undefined;
}

/**
 * Interactive blog root and category folder sections with desktop pagination and mobile scroll batches.
 *
 * @param props - Folder level, heading, initial sections, pagination descriptor, locale and labels.
 * @returns `BlogFolderSectionsView` wrapped in `NextUrlBoundary`, or `NextBlogPosts` for an address that filters.
 *
 * @example
 * <NextBlogFolderSections
 *   level="category"
 *   title={title}
 *   keys={keys}
 *   sections={sections}
 *   paged={paged}
 *   locale={locale}
 *   labels={paginationLabels}
 *   failureLabels={failureLabels}
 *   cardLabels={cardLabels}
 * />
 */
export function NextBlogFolderSections<
  KPage extends keyof RegisteredTable = keyof RegisteredTable,
  KPageOf extends keyof RegisteredTable = keyof RegisteredTable,
  KRange extends keyof RegisteredTable = keyof RegisteredTable,
  KCount extends keyof RegisteredTable = keyof RegisteredTable,
>({
  level,
  title,
  keys,
  sections,
  paged,
  locale,
  dir = 'ltr',
  labels,
  failureLabels,
  cardLabels,
  eagerCategories = 1,
  eagerPosts = 1,
  paginationIcons = DEFAULT_PAGINATION_ICONS,
  filtered,
}: NextBlogFolderSectionsProps<KPage, KPageOf, KRange, KCount>): ReactNode {
  const formattedLabels = useMemo(
    () => ({ ...formatPaginationLabels(labels, createPrecompiledFormatter(locale)), failure: failureLabels }),
    [labels, locale, failureLabels],
  );

  const headingRef = useRef<HTMLHeadingElement>(null);

  return (
    <NextUrlBoundary first={paged.first} page={paged.page} segment={paged.segment} selects={POSTS_SELECTION}>
      {(url) => {
        const folders = (
          <BlogFolderSectionsView
            headingRef={headingRef}
            level={level}
            title={title}
            keys={keys}
            sections={sections}
            paged={paged}
            url={url}
            locale={locale}
            dir={dir}
            paginationIcons={paginationIcons}
            labels={formattedLabels}
            renderCategory={(section, index) => (
              <Collector>
                <EntryCard
                  priority={index < eagerCategories}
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
              <NextPostCard
                card={card}
                headingLevel={3}
                priority={rank < eagerPosts}
                imageSizes={CATEGORY_CARD_IMAGE_SIZES}
              />
            )}
            renderLink={(href, text, slot) => (
              <NextLink href={href} data-slot={slot}>
                {text}
              </NextLink>
            )}
          />
        );

        return (
          <FoldersOrPosts
            posts={
              filtered !== undefined && selectsPosts(url.search) ? (
                <NextBlogPosts
                  heading={<h1>{title}</h1>}
                  unselected={folders}
                  items={NO_ITEMS}
                  cards={NO_CARDS}
                  locale={locale}
                  dir={dir}
                  facets={filtered.facets}
                  labels={filtered.labels}
                  paged={filtered.paged}
                  paginationIcons={paginationIcons}
                />
              ) : undefined
            }
            headingRef={headingRef}
            folders={folders}
          />
        );
      }}
    </NextUrlBoundary>
  );
}

/** The posts an address asks for, else the folders, whose heading takes the focus when they replace the posts. */
function FoldersOrPosts({
  posts,
  folders,
  headingRef,
}: {
  readonly posts: ReactNode | undefined;
  readonly folders: ReactNode;
  /** The folders' heading. */
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}): ReactNode {
  const filtering = posts !== undefined;
  const filteredBefore = useRef(filtering);

  useEffect(() => {
    // Never scrolled to: Back and Forward land here too, their place just restored.
    if (filteredBefore.current && !filtering) headingRef.current?.focus({ preventScroll: true });

    filteredBefore.current = filtering;
  }, [filtering, headingRef]);

  return posts ?? folders;
}
