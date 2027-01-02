/**
 * The agent skills of `examples/next/public/skills/`, true to the code they describe: an agent follows a skill to the
 * letter, so a name it gives that no longer exists sends it astray. Each skill is an Agent Skill (a `SKILL.md`, its
 * frontmatter's `name` and `description`), served directly by the example site and listed in its ARD manifest
 * (`/.well-known/ard.json`).
 *
 *     examples/next/public/skills/<name>/SKILL.md ──> its frontmatter            ──> its folder's name, a description
 *                                                 ──> `@figatellultimate/x/y`    ──> a package and one of its entries
 *                                                 ──> `import { a } from '…'`    ──> an export of that package
 *                                                 ──> `#figatellultimate/x`      ──> a generated module
 *                                                 ──> `figatellultimate <cmd>`   ──> a command of the CLI
 *
 * A skill keeps its `SKILL.md` short and links to `references/*.md`, which an agent reads when its task needs them: the
 * names are checked in all of them, by `namedApi` (`tooling/named-api.ts`) as for the example's documentation, and each
 * reference is linked from the skill. The skill teaching figatellultimate covers the whole API a site uses: it names
 * every command of the CLI and every entry of every package (`unnamedApi`), but the packages only the CLI imports.
 * It names every value those entries export too (`uncitedExports`), or `UNCITED` lists the value with the reason the
 * skill leaves it out.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { namedApi, uncitedExports, unnamedApi } from '../named-api.ts';

const SKILLS = join(import.meta.dirname, '..', '..', 'examples', 'next', 'public', 'skills');

/** The packages a site never imports: the CLI's own parts, which it runs for the site. */
const CLI_INTERNALS = [
  '@figatellultimate/codegen',
  '@figatellultimate/fs-node',
  '@figatellultimate/messages',
  '@figatellultimate/pagefind',
  '@figatellultimate/scaffold',
];

/**
 * The runtime exports the skill leaves out on purpose, by reason: every other one a site may import is named by the
 * skill. A new export is either described there or added here, and one the skill comes to name leaves this list.
 */
const UNCITED = {
  // What the kit, the page factories and the CLI call to build the site: a site gets their result from
  // `createNextSite`, `contentPage` or `figatellultimate build`, and imports them only to build an adapter of its own.
  machinery: [
    '@figatellultimate/cli main',
    'create-figatellultimate main',
    '@figatellultimate/cli/next indexNextSearch',
    '@figatellultimate/content-collections/config rehypeHeadings',
    '@figatellultimate/content-collections/config compileWithHeadings',
    '@figatellultimate/content-collections/config compileWithMdxMetadata',
    '@figatellultimate/core grammarShape',
    '@figatellultimate/core analyze',
    '@figatellultimate/core hasErrors',
    '@figatellultimate/core assemble',
    '@figatellultimate/core withoutCode',
    '@figatellultimate/core deadLinks',
    '@figatellultimate/core siteAddressesOf',
    '@figatellultimate/core requestPath',
    '@figatellultimate/core sourceOf',
    '@figatellultimate/core localImageReferences',
    '@figatellultimate/core readingOf',
    '@figatellultimate/core publishedTimeOf',
    '@figatellultimate/core resolveLastModified',
    '@figatellultimate/core relatedOf',
    '@figatellultimate/core exposedToLlms',
    '@figatellultimate/core matchesReservation',
    '@figatellultimate/core parseConfig',
    '@figatellultimate/core searchScopesOf',
    '@figatellultimate/core codeGroupMarkerConflict',
    '@figatellultimate/core requiredCodeGroupMessages',
    '@figatellultimate/core translatedCodeGroupLabel',
    '@figatellultimate/core loadContent',
    '@figatellultimate/core streamContent',
    '@figatellultimate/core isLocaleCode',
    '@figatellultimate/core contentMessageTree',
    '@figatellultimate/core folderPagesOf',
    '@figatellultimate/core termPagesOf',
    '@figatellultimate/core termListsOf',
    '@figatellultimate/core termListOptionsOf',
    '@figatellultimate/core routeShadowings',
    '@figatellultimate/core routesOf',
    '@figatellultimate/core parseEntryPath',
    '@figatellultimate/core entryPathOf',
    '@figatellultimate/core planMigration',
    '@figatellultimate/core suggest',
    '@figatellultimate/core parseContentDate',
    '@figatellultimate/core entryIndexing',
    '@figatellultimate/core forbidsIndexing',
    '@figatellultimate/core compareDiagnostics',
    '@figatellultimate/core createUrlBuilder',
    '@figatellultimate/core attachErrorCode',
    '@figatellultimate/core createError',
    '@figatellultimate/core createRangeError',
    '@figatellultimate/core createTypeError',
    '@figatellultimate/core formatCodedMessage',
    '@figatellultimate/facets paginationItems',
    '@figatellultimate/facets responsivePaginationItems',
    '@figatellultimate/facets pagedHref',
    '@figatellultimate/facets pageNumberOf',
    '@figatellultimate/facets batchItems',
    '@figatellultimate/facets batchPath',
    '@figatellultimate/facets batchStart',
    '@figatellultimate/facets batchesOf',
    '@figatellultimate/facets pageItems',
    '@figatellultimate/facets readPage',
    '@figatellultimate/facets chunkOf',
    '@figatellultimate/facets backToFirstPage',
    '@figatellultimate/facets keepReadingPosition',
    '@figatellultimate/next16/config cspHashOf',
    '@figatellultimate/next16/kit NextSectionList',
    '@figatellultimate/next16/kit/blog renderBlogCards',
    '@figatellultimate/next16/kit/sections loadArchiveBatch',
    '@figatellultimate/next16/kit/sections NextSectionList',
    '@figatellultimate/site formatTitle',
    '@figatellultimate/site catchAllParamsOf',
    '@figatellultimate/site localeLinksOf',
    '@figatellultimate/site listingLocalesOf',
    '@figatellultimate/site pageLocaleLinks',
    '@figatellultimate/site sectionOf',
    '@figatellultimate/site translateNavigation',
    '@figatellultimate/site searchableCollectionsOf',
    '@figatellultimate/site parsePagedSegments',
    '@figatellultimate/site pagedAlternatesOf',
    '@figatellultimate/site sectionListingLocalesOf',
    '@figatellultimate/site sectionBatchParamsOf',
    '@figatellultimate/site sectionPageParamsOf',
    '@figatellultimate/site createSectionBatches',
    '@figatellultimate/site neighborsOf',
    '@figatellultimate/site sectionPagesOf',
    '@figatellultimate/site breadcrumbOf',
    '@figatellultimate/site creativeWorkSeriesOf',
    '@figatellultimate/site personOf',
    '@figatellultimate/site jsonFeedOfSelection',
    '@figatellultimate/site archiveOf',
    '@figatellultimate/site groupArchiveItems',
    '@figatellultimate/site splitArchiveBatches',
    '@figatellultimate/site formatDate',
    '@figatellultimate/site agentCatalogOf',
    '@figatellultimate/site exposedMarkdownOf',
    '@figatellultimate/site markdownRouteOf',
    '@figatellultimate/site pageUrlOfMarkdown',
    '@figatellultimate/site absoluteUrl',
    '@figatellultimate/site cssString',
    '@figatellultimate/site parseDate',
    '@figatellultimate/site/blog blogEditorialOf',
    '@figatellultimate/site/blog itemsOf',
    '@figatellultimate/site/blog splitBlogIndex',
    '@figatellultimate/site/blog chunkCountOf',
    '@figatellultimate/site/blog paginatedListingsWithoutIndex',
    '@figatellultimate/toc keptHeadings',
    '@figatellultimate/toc tocTree',
    '@figatellultimate/toc scrollFor',
    '@figatellultimate/toc activeHeading',
    '@figatellultimate/toc visibleSections',
    '@figatellultimate/ui/scripts archiveViewScript',
    '@figatellultimate/ui/scripts filteredListingScript',
    '@figatellultimate/ui/scripts lazyStylesheetsOf',
    '@figatellultimate/use-intl/precompile precompileMessages',
    '@figatellultimate/use-intl/format formatPrecompiled',
  ],
  // Parts and hooks of the components the kit renders (the search box, the faceted listing, the archive, the
  // code blocks): the skill names the kit, which assembles them, and a site imports them only to compose its own.
  parts: [
    '@figatellultimate/search/react SearchBox',
    '@figatellultimate/facets/react useScrollBatchFocus',
    '@figatellultimate/facets/react BatchStatus',
    '@figatellultimate/facets/react BatchFailure',
    '@figatellultimate/facets/react FacetOptionsTrigger',
    '@figatellultimate/facets/react FacetOptionsContent',
    '@figatellultimate/facets/react FacetOptionsInput',
    '@figatellultimate/facets/react FacetOptionsList',
    '@figatellultimate/facets/react FacetOptionsItem',
    '@figatellultimate/facets/react FacetOptionsIndicator',
    '@figatellultimate/facets/react FacetOptionsClear',
    '@figatellultimate/facets/react FacetsReset',
    '@figatellultimate/facets/react LazyPageSelect',
    '@figatellultimate/facets/react LazyPagination',
    '@figatellultimate/facets/react PaginationEllipsis',
    '@figatellultimate/facets/react PaginationContent',
    '@figatellultimate/facets/react PaginationItem',
    '@figatellultimate/facets/react PaginationLink',
    '@figatellultimate/facets/react PaginationNext',
    '@figatellultimate/facets/react PaginationPrevious',
    '@figatellultimate/facets/react SortSelectTrigger',
    '@figatellultimate/facets/react SortSelectIcon',
    '@figatellultimate/facets/react SortSelectContent',
    '@figatellultimate/facets/react SortSelectItem',
    '@figatellultimate/facets/react matches',
    '@figatellultimate/facets/react animates',
    '@figatellultimate/facets/react useMedia',
    '@figatellultimate/facets/react menuItemsOf',
    '@figatellultimate/facets/react revealNextMenuItem',
    '@figatellultimate/facets/react BatchScrollContext',
    '@figatellultimate/facets/react useBatchPagination',
    '@figatellultimate/facets/react useHistoryUrl',
    '@figatellultimate/facets/react useIdlePreload',
    '@figatellultimate/facets/react useResponsiveBatches',
    '@figatellultimate/search/react SearchBoxFilter',
    '@figatellultimate/search/react SearchBoxSort',
    '@figatellultimate/search/react SearchBoxField',
    '@figatellultimate/search/react SearchBoxSpinner',
    '@figatellultimate/search/react SearchBoxInput',
    '@figatellultimate/search/react SearchBoxCollections',
    '@figatellultimate/search/react SearchBoxStatus',
    '@figatellultimate/search/react SearchBoxResults',
    '@figatellultimate/search/react SearchBoxResult',
    '@figatellultimate/search/react SearchBoxMore',
    '@figatellultimate/search/react useSearch',
    '@figatellultimate/ui useSiteTheme',
    '@figatellultimate/ui useSitePalette',
    '@figatellultimate/ui useMedia',
    '@figatellultimate/ui Archive',
    '@figatellultimate/ui CalloutAside',
    '@figatellultimate/ui useOverflowFocus',
    '@figatellultimate/ui EntryCardAuthor',
    '@figatellultimate/ui LazyCodeBlock',
    '@figatellultimate/ui LazyCodeTabs',
    '@figatellultimate/ui LazyImageZoom',
    '@figatellultimate/ui isBrightness',
    '@figatellultimate/ui renderLayoutPreview',
    '@figatellultimate/ui layoutPreviewsOf',
    '@figatellultimate/ui SkipLink',
    '@figatellultimate/ui StructuredDataScript',
    '@figatellultimate/ui ImageProvider',
    '@figatellultimate/ui LinkProvider',
  ],
  // Constants (storage keys, media queries, image sizes, MIME types, a theme's own data): read by the
  // components and the kit that take them as defaults.
  constants: [
    '@figatellultimate/content-collections/config CALLOUT_KINDS',
    '@figatellultimate/core DEFAULT_EXTENSIONS',
    '@figatellultimate/core WORDS_PER_MINUTE',
    '@figatellultimate/core SCHEMA_TYPES',
    '@figatellultimate/core JSON_SCHEMA_DRAFT',
    '@figatellultimate/core GENERATED_HEADER',
    '@figatellultimate/core DEFAULT_CODE_GROUPS',
    '@figatellultimate/core CODE_GROUP_MESSAGES',
    '@figatellultimate/core DEFAULT_MDX_EVALUATION',
    '@figatellultimate/core PAGEFIND_COLLECTION_FILTER',
    '@figatellultimate/core PAGEFIND_DATE_META',
    '@figatellultimate/core PAGEFIND_SCOPE_FILTER',
    '@figatellultimate/core PAGEFIND_SORT_KEYS',
    '@figatellultimate/core DIAGNOSTICS_DOCS_URL',
    '@figatellultimate/core ERRORS_DOCS_URL',
    '@figatellultimate/core ERROR_CODES',
    '@figatellultimate/facets PAGES_PER_BATCH',
    '@figatellultimate/facets/react DESKTOP_MEDIA',
    '@figatellultimate/facets/react REDUCED_MOTION_MEDIA',
    '@figatellultimate/facets/react DEFAULT_IDLE_PRELOAD_DELAY',
    '@figatellultimate/facets/react DEFAULT_PHONE_MEDIA',
    '@figatellultimate/next16/images DEFAULT_DESKTOP_MEDIA',
    '@figatellultimate/next16/routes CONTENT_TYPES',
    '@figatellultimate/next16/kit/blog BLOG_CARD_PRIORITY',
    '@figatellultimate/next16/kit/sections ARCHIVE_VIEW_STORAGE_KEY',
    '@figatellultimate/search SEARCH_SORTS',
    '@figatellultimate/search/scripts APPLE_PLATFORM',
    '@figatellultimate/site SITEMAP_MAX_URLS',
    '@figatellultimate/site/blog POSTS_SELECTION',
    '@figatellultimate/site/blog SORTS',
    '@figatellultimate/themes SITE_THEMES',
    '@figatellultimate/themes SITE_PALETTES',
    '@figatellultimate/themes THEME_OWN_PALETTE',
    '@figatellultimate/themes THEME_MOVED',
    '@figatellultimate/themes THEME_APPEARANCE',
    '@figatellultimate/themes THEME_SWATCHES',
    '@figatellultimate/themes LAYOUT_PREVIEW_SPECS',
    '@figatellultimate/themes CATEGORY_CARD_IMAGE_SIZES',
    '@figatellultimate/themes PROSE_IMAGE_SIZES',
    '@figatellultimate/themes SCANDOLA_SEARCH_COVER_MEDIA',
    '@figatellultimate/themes SCANDOLA_SEARCH_COVER_SIZES',
    '@figatellultimate/toc READING_LINE',
    '@figatellultimate/ui ENTRY_CARD_IMAGE_SIZES',
    '@figatellultimate/ui IMAGE_ZOOM_MEDIA',
    '@figatellultimate/ui NAVBAR_HEIGHT_PROPERTY',
    '@figatellultimate/ui CODE_TABS_STORAGE_KEY',
    '@figatellultimate/ui/scripts THEME_STORAGE_KEY',
    '@figatellultimate/ui/scripts TOC_STORAGE_KEY',
    '@figatellultimate/ui/scripts ARCHIVE_VIEW_STORAGE_KEY',
    '@figatellultimate/ui/scripts SITE_THEME_STORAGE_KEY',
    '@figatellultimate/ui/scripts SITE_PALETTE_STORAGE_KEY',
  ],
  // Decorative effects, which a theme places and styles, and the transitions a theme switch plays.
  effects: [
    '@figatellultimate/visual-effects Backdrop',
    '@figatellultimate/visual-effects Collector',
    '@figatellultimate/visual-effects Confetti',
    '@figatellultimate/visual-effects CursorGlow',
    '@figatellultimate/visual-effects Effects',
    '@figatellultimate/visual-effects HEARTS',
    '@figatellultimate/visual-effects Hearts',
    '@figatellultimate/visual-effects Reveal',
    '@figatellultimate/visual-effects sitePaletteTransition',
    '@figatellultimate/visual-effects siteThemeTransition',
    '@figatellultimate/visual-effects Sparkles',
    '@figatellultimate/visual-effects Whirl',
  ],
  // Error classes and exit codes: a site meets them as diagnostics and as the numbers the skill gives.
  errors: [
    '@figatellultimate/cli EXIT',
    '@figatellultimate/content-collections/shiki UnlistedLanguageError',
    '@figatellultimate/core InvalidCollectionError',
    '@figatellultimate/core InvalidConfigError',
    '@figatellultimate/core InvalidContentSourceError',
    '@figatellultimate/core InvalidLocalesError',
    '@figatellultimate/core InvalidTaxonomyError',
    '@figatellultimate/core InvalidUrlOptionsError',
    '@figatellultimate/core FigatellultimateError',
    '@figatellultimate/core isCodedError',
    '@figatellultimate/core isErrorCode',
    '@figatellultimate/core errorDocUrl',
    '@figatellultimate/core diagnosticDocUrl',
    'create-figatellultimate EXIT',
    'create-figatellultimate CANCELLED',
    '@figatellultimate/facets FacetedCollectionError',
  ],
  // The `Result` helpers, which a site meets only through the values that `@figatellultimate/core` returns.
  result: [
    '@figatellultimate/core andThen',
    '@figatellultimate/core combine',
    '@figatellultimate/core err',
    '@figatellultimate/core mapErr',
    '@figatellultimate/core ok',
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** A skill's references, `references/*.md`, by their path from the skill's folder. */
const referencesOf = (folder: string): { path: string; text: string }[] => {
  const dir = join(SKILLS, folder, 'references');

  return existsSync(dir)
    ? readdirSync(dir)
        .filter((file) => file.endsWith('.md'))
        .map((file) => ({ path: `references/${file}`, text: readFileSync(join(dir, file), 'utf8') }))
    : [];
};

const skills = readdirSync(SKILLS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({
    folder: entry.name,
    text: readFileSync(join(SKILLS, entry.name, 'SKILL.md'), 'utf8'),
    references: referencesOf(entry.name),
  }));

describe('agent skills', () => {
  it('has at least one skill: the one the example site publishes @allure.label.tag:docs', () => {
    expect(skills.map((skill) => skill.folder)).toContain('use-figatellultimate');
  });

  it.each(skills)(
    '$folder: a frontmatter naming it after its folder, with a description to trigger it @allure.label.tag:docs',
    ({ folder, text }) => {
      const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
      const name = /^name:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim();
      const description = /^description:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim() ?? '';

      expect(name).toBe(folder);
      // The Agent Skills format: a lowercase, hyphenated name of 64 characters at most, a description of 1,024.
      expect(folder).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(folder.length).toBeLessThanOrEqual(64);
      expect(description.length).toBeGreaterThan(100);
      expect(description.length).toBeLessThanOrEqual(1024);
    },
  );

  it.each(skills)(
    '$folder: links each of its references, and links none that does not exist @allure.label.tag:docs',
    ({ text, references }) => {
      const linked = [...text.matchAll(/\]\((references\/[^)]+\.md)\)/g)].map(([, path]) => path ?? '');

      expect([...new Set(linked)].sort()).toEqual(references.map((reference) => reference.path).sort());
    },
  );

  it.each(skills)(
    '$folder: every package, entry, export, generated module and command it names exists, its references included @allure.label.tag:docs',
    ({ text, references }) => {
      // A collection's own module is named after it, shown as `<collection>`; `#figatellultimate/*` is the alias itself.
      const { counts, missing } = namedApi([text, ...references.map((reference) => reference.text)].join('\n'), [
        '<collection>',
        '*',
      ]);

      // Precondition: the skill names each kind at all.
      expect(Object.values(counts).every((count) => count > 0)).toBe(true);
      expect(missing).toEqual([]);
    },
  );

  it('refuses a name imported from an entry of the right package that does not export it @allure.label.tag:docs', () => {
    const importing = (entry: string): string => `import { createNextSite } from '@figatellultimate/next16/${entry}';`;

    expect(namedApi(importing('kit')).missing).toEqual([]);
    expect(namedApi(importing('config')).missing).toEqual(['export: @figatellultimate/next16/config createNextSite']);
  });

  it('use-figatellultimate names every command of the CLI and every entry a site imports @allure.label.tag:docs', () => {
    const skill = skills.find((one) => one.folder === 'use-figatellultimate');
    const text = [skill?.text ?? '', ...(skill?.references ?? []).map((reference) => reference.text)].join('\n');

    // Precondition: the skill was read, so that an empty text cannot leave nothing out by accident.
    expect(text.length).toBeGreaterThan(1000);
    expect(unnamedApi(text, CLI_INTERNALS)).toEqual([]);
  });

  it('use-figatellultimate names every runtime export a site may import, or this test says why not @allure.label.tag:docs', () => {
    const skill = skills.find((one) => one.folder === 'use-figatellultimate');
    const text = [skill?.text ?? '', ...(skill?.references ?? []).map((reference) => reference.text)].join('\n');
    const uncited = uncitedExports(text, CLI_INTERNALS);
    const excused: readonly string[] = Object.values(UNCITED).flat();

    // Precondition: the published packages export values the skill does name, so that an empty list proves nothing.
    expect(uncitedExports('', CLI_INTERNALS).length).toBeGreaterThan(uncited.length);
    // A new export: describe it in the skill, or add it to `UNCITED` with its reason.
    expect(uncited.filter((name) => !excused.includes(name))).toEqual([]);
    // An export the skill now names, or that no longer exists, leaves `UNCITED`.
    expect(excused.filter((name) => !uncited.includes(name))).toEqual([]);
  });
});
