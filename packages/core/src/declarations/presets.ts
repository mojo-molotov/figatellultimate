/**
 * High-level business presets over `defineCollection` and `defineTaxonomy`: declare a blog, root pages or flat
 * landing pages by intent instead of hand-assembling grammars, folder pages, taxonomies and navigation.
 *
 * Key design decisions:
 *     - Pure sugar over the low-level primitives: every preset compiles to the exact same validated, frozen
 *       `Collection` and `Taxonomy` structures, so every downstream stage (analysis, diagnostics, codegen, site) stays
 *       completely generic and collection-agnostic.
 *     - Field names stay driven by `metadata`: no frontmatter key is hardcoded when the user declares their own fields.
 *     - Every default is overrideable, and the low-level `defineCollection` / `defineTaxonomy` APIs remain available
 *       alongside presets in the same config.
 */
import {
  defineCollection,
  type Collection,
  type CollectionInput,
  type CollectionMessages,
  type FolderPagesInput,
  type MetadataFields,
  type RelatedInput,
} from './collection.js';
import { join, locale, rest, segment, slug, type GrammarPart } from './grammar.js';
import { defineTaxonomy, type Taxonomy } from './taxonomy.js';

const isTermList = (
  value: readonly string[] | Readonly<Record<string, Readonly<Record<string, unknown>>>>,
): value is readonly string[] => Array.isArray(value);

/** Structural navigation entry returned by presets (assignable to `NavigationItem`). */
export interface PresetNavigationItem {
  readonly collection: string;
  readonly depth: number;
  readonly label?: string;
  readonly menus?: boolean;
  readonly exclude?: readonly string[];
}

/** Options for `pagesCollection`: standard root pages with free-depth folders, reading order and optional LLM exposure. */
export interface PagesCollectionOptions {
  /** Singular entry name; default `'page'`. */
  readonly entry?: string | undefined;
  /** URL base prefix; default `''` (site root). */
  readonly base?: string | undefined;
  /** Boolean frontmatter field marking drafts (`null` to disable); default `'draft'`. */
  readonly draft?: string | null | undefined;
  /** Frontmatter metadata field mapping; defaults to `{ title: 'title', description: 'description', image: 'image', order: 'order' }`. */
  readonly metadata?: MetadataFields | undefined;
  /** Fields inherited from the default locale by translations. */
  readonly shared?: readonly string[] | undefined;
  /** Folder message fields; default `{ path: ['title'] }`. */
  readonly messages?: CollectionMessages<'path'> | undefined;
  /** Keys or prefixes excluded from automatic mounting. */
  readonly reserved?: readonly string[] | undefined;
  /** Keys or prefixes excluded in production builds. */
  readonly testOnly?: readonly string[] | undefined;
  /** LLM exposure rules (`llms.txt` and per-page Markdown). */
  readonly llms?: CollectionInput<string, readonly GrammarPart[]>['llms'] | undefined;
  /** Whether local search indexes this collection; default `true`. */
  readonly searchable?: boolean | undefined;
  /** Whether each entry must exist in every locale; default: the locales' `strict`. */
  readonly strict?: boolean | undefined;
}

/**
 * Declares a standard root `pages` collection (`[locale({ optional: true }), rest('path'), slug()]`).
 *
 * @param options - Optional overrides for metadata, shared fields, drafts, messages and LLM exposure.
 * @returns A validated, frozen `Collection`.
 *
 * @example
 * collections: { pages: pagesCollection({ metadata, llms: { include: ['docs', 'docs/*'], exclude: 'llmExclude' } }) }
 */
export function pagesCollection(options: PagesCollectionOptions = {}): Collection {
  return defineCollection({
    entry: options.entry ?? 'page',
    base: options.base ?? '',
    grammar: [locale({ optional: true }), rest('path'), slug()],
    messages: options.messages ?? { path: ['title'] },
    draft: options.draft === undefined ? 'draft' : options.draft,
    metadata: options.metadata ?? { title: 'title', description: 'description', image: 'image', order: 'order' },
    ...(options.shared === undefined ? {} : { shared: options.shared }),
    ...(options.reserved === undefined ? {} : { reserved: options.reserved }),
    ...(options.testOnly === undefined ? {} : { testOnly: options.testOnly }),
    ...(options.llms === undefined ? {} : { llms: options.llms }),
    ...(options.searchable === undefined ? {} : { searchable: options.searchable }),
    ...(options.strict === undefined ? {} : { strict: options.strict }),
  });
}

/** Options for `landingPagesCollection`: flat `<category>-<slug>` URLs kept out of local search by default. */
export interface LandingPagesCollectionOptions {
  /** Singular entry name; default `'landingPage'`. */
  readonly entry?: string | undefined;
  /** URL base prefix; default `'lp'`. */
  readonly base?: string | undefined;
  /** Segment name before the slug; default `'category'`. */
  readonly segmentName?: string | undefined;
  /** Separator joining segment and slug in the flat URL; default `'-'`. */
  readonly separator?: string | undefined;
  /** Boolean frontmatter field marking drafts (`null` to disable); default `'draft'`. */
  readonly draft?: string | null | undefined;
  readonly metadata?: MetadataFields | undefined;
  /** Fields inherited from the default locale by translations. */
  readonly shared?: readonly string[] | undefined;
  /** Whether local search indexes landing pages; default `false`. */
  readonly searchable?: boolean | undefined;
  /** Whether each entry must exist in every locale; default: the locales' `strict`. */
  readonly strict?: boolean | undefined;
  /** Keys or prefixes excluded from automatic mounting. */
  readonly reserved?: readonly string[] | undefined;
  /** Keys or prefixes excluded in production builds. */
  readonly testOnly?: readonly string[] | undefined;
}

/**
 * Declares a flat landing-pages collection (`[segment('category'), locale({ optional: true }), slug()]` routed as
 * `/<base>/<category>-<slug>` and excluded from local search by default).
 *
 * @param options - Optional overrides for base, entry name, separator, metadata and searchability.
 * @returns A validated, frozen `Collection`.
 *
 * @example
 * collections: { landingPages: landingPagesCollection({ metadata }) }
 */
export function landingPagesCollection(options: LandingPagesCollectionOptions = {}): Collection {
  const category = options.segmentName ?? 'category';
  const separator = options.separator ?? '-';

  return defineCollection({
    entry: options.entry ?? 'landingPage',
    base: options.base ?? 'lp',
    grammar: [segment(category), locale({ optional: true }), slug()],
    route: [join(separator, category, 'slug')],
    indexForbiddenAtRoot: true,
    searchable: options.searchable ?? false,
    draft: options.draft === undefined ? 'draft' : options.draft,
    ...(options.metadata === undefined ? {} : { metadata: options.metadata }),
    ...(options.shared === undefined ? {} : { shared: options.shared }),
    ...(options.reserved === undefined ? {} : { reserved: options.reserved }),
    ...(options.testOnly === undefined ? {} : { testOnly: options.testOnly }),
    ...(options.strict === undefined ? {} : { strict: options.strict }),
  });
}

/** Author taxonomy options inside `blogPreset`. */
export interface BlogAuthorsOptions {
  /** Closed list of author keys, or a map from author key to pure data (e.g. `{ igor: { avatar: '/authors/igor.jpeg' } }`). */
  readonly terms: readonly string[] | Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  /** Frontmatter field referencing authors; default `'authors'`. */
  readonly field?: string | undefined;
  /** URL base for author pages; default `'authors'`. */
  readonly base?: string | undefined;
  /** Posts per author page; default `12`. */
  readonly perPage?: number | undefined;
  /** Static JSON listing index prefix for paginated authors; default `'author-listing'` when `perPage` is set. */
  readonly index?: string | undefined;
  /**
   * Unmounted MDX collection holding long author bios (`true` creates `'authorBios'`, a string uses that collection
   * name, `false` disables it); default `false`.
   */
  readonly bios?: boolean | string | undefined;
  /** Required message fields per author; default `['name', 'bio']`. */
  readonly messages?: readonly string[] | undefined;
}

/** Series taxonomy options inside `blogPreset`. */
export interface BlogSeriesOptions {
  /** Closed list of series keys. */
  readonly terms: readonly string[];
  /** Frontmatter field referencing the series; default `'series'`. */
  readonly field?: string | undefined;
  /** Frontmatter field holding the positive integer reading order; default `'seriesOrder'`. */
  readonly orderField?: string | undefined;
  /** URL base for series pages; default `'series'`. */
  readonly base?: string | undefined;
  /** Required message fields per series; default `['title', 'description']`. */
  readonly messages?: readonly string[] | undefined;
}

/** Tag taxonomy options inside `blogPreset`. */
export interface BlogTagsOptions {
  /** Closed list of tag keys. */
  readonly terms: readonly string[];
  /** Frontmatter field referencing tags; default `'tags'`. */
  readonly field?: string | undefined;
  /** Required message fields per tag; default `['label']`. */
  readonly messages?: readonly string[] | undefined;
}

/** Options for `blogPreset`. */
export interface BlogPresetOptions {
  /** Collection key in `config.collections`; default `'blog'`. */
  readonly name?: string | undefined;
  /** Singular entry name; default `'blogPost'`. */
  readonly entry?: string | undefined;
  /** URL base prefix; default `'blog'`. */
  readonly base?: string | undefined;
  /** Folder hierarchy levels before the optional locale and slug; default `['category', 'subcategory']`. */
  readonly levels?: readonly string[] | undefined;
  /** Frontmatter metadata fields; merged with blog defaults (`publishedTime: 'date'`, `type: 'article'`, `schema: 'BlogPosting'`). */
  readonly metadata?: MetadataFields | undefined;
  /** Boolean frontmatter field marking drafts (`null` to disable); default `'draft'`. */
  readonly draft?: string | null | undefined;
  /** Frontmatter fields inherited from the default locale by translations. */
  readonly shared?: readonly string[] | undefined;
  /** Whether each entry must exist in every locale; default: the locales' `strict`. */
  readonly strict?: boolean | undefined;
  /** Folder pagination sizes (per level and optional `root`); enables paginated folder pages and static listing indexes. */
  readonly pagination?: number | Readonly<Record<string, number>> | undefined;
  /** Number of latest posts previewed per subfolder on intermediate folder pages; default `2`. */
  readonly preview?: number | undefined;
  /** Static JSON listing index prefix for paginated folders; default `'listing'` when `pagination` is set. */
  readonly index?: string | undefined;
  /** Folder cover images by folder path (e.g. `{ maquis: '/covers/maquis.jpeg' }`). */
  readonly images?: Readonly<Record<string, string>> | undefined;
  /** Related-entry weights (`false` to disable); defaults to `{ tags: 2, authors: 1 }` for enabled taxonomies. */
  readonly related?: RelatedInput | false | undefined;
  /** Tags taxonomy: plain list of tag keys or detailed options. */
  readonly tags?: readonly string[] | BlogTagsOptions | undefined;
  /** Authors taxonomy (with optional paginated pages and unmounted long-bio collection). */
  readonly authors?: BlogAuthorsOptions | undefined;
  /** Ordered series taxonomy. */
  readonly series?: BlogSeriesOptions | undefined;
  /** Navigation label message key (e.g. `'nav.blog'`); emits a matching `navigation` entry when provided. */
  readonly navLabel?: string | undefined;
  /** Set `false` to disable generated folder pages. */
  readonly folderPages?: false | undefined;
}

/** Bundle returned by `blogPreset`: spread directly into `defineConfig`'s `collections`, `taxonomies` and `navigation`. */
export interface BlogPreset {
  readonly collections: Readonly<Record<string, Collection>>;
  readonly taxonomies: Readonly<Record<string, Taxonomy>>;
  readonly navigation: readonly PresetNavigationItem[];
}

/**
 * Declares a complete conventional blog bundle: the `blog` collection (grammar, metadata, related weights, folder
 * pages and pagination), optional `tags`, `authors` (with optional unmounted `authorBios`) and ordered `series`
 * taxonomies, and its navigation item.
 *
 * @param options - Blog levels, metadata, pagination, taxonomies and optional navigation label.
 * @returns Frozen `{ collections, taxonomies, navigation }` ready to spread into `defineConfig`.
 *
 * @example
 * const blog = blogPreset({
 *   metadata,
 *   pagination: { root: 4, category: 2, subcategory: 6 },
 *   tags: ['typescript', 'nextjs'],
 *   authors: { terms: { ada: { avatar: '/authors/ada.jpeg' } }, bios: true },
 *   navLabel: 'nav.blog',
 * });
 */
export function blogPreset(options: BlogPresetOptions = {}): BlogPreset {
  const name = options.name ?? 'blog';
  const entry = options.entry ?? 'blogPost';
  const base = options.base ?? 'blog';
  const levels = options.levels ?? ['category', 'subcategory'];
  const grammar: GrammarPart[] = [...levels.map((level) => segment(level)), locale({ optional: true }), slug()];

  const tagsConfig: BlogTagsOptions | undefined =
    options.tags === undefined ? undefined : 'terms' in options.tags ? options.tags : { terms: options.tags };
  const tagsField = tagsConfig?.field ?? 'tags';
  const authorsField = options.authors?.field ?? 'authors';
  const seriesField = options.series?.field ?? 'series';

  const references: Record<string, string> = {};

  if (tagsConfig !== undefined) references[tagsField] = 'tags';

  if (options.authors !== undefined) references[authorsField] = 'authors';

  if (options.series !== undefined) references[seriesField] = 'series';

  const metadata: MetadataFields = {
    title: 'title',
    ...options.metadata,
    publishedTime: options.metadata?.publishedTime ?? 'date',
    ...(tagsConfig === undefined ? {} : { tags: options.metadata?.tags ?? tagsField }),
    type: options.metadata?.type ?? 'article',
    schema: options.metadata?.schema ?? 'BlogPosting',
  };

  const defaultWeights: Record<string, number> = {};

  if (tagsConfig !== undefined) defaultWeights[tagsField] = 2;

  if (options.authors !== undefined) defaultWeights[authorsField] = 1;

  const related: RelatedInput | undefined =
    options.related === false
      ? undefined
      : (options.related ?? (Object.keys(defaultWeights).length > 0 ? { weights: defaultWeights } : undefined));

  const hasFolderPages = options.folderPages !== false && levels.length > 0;
  const messages: Record<string, readonly string[]> = {};

  if (hasFolderPages) {
    messages['$root'] = ['description'];

    for (const level of levels) messages[level] = ['title', 'description'];
  }

  let perPage: Readonly<Record<string, number>> | undefined;

  if (typeof options.pagination === 'number') {
    const map: Record<string, number> = { root: options.pagination };

    for (const level of levels) map[level] = options.pagination;

    perPage = map;
  } else {
    perPage = options.pagination;
  }

  const leafLevel = levels.at(-1);
  const hasLeafPagination = perPage !== undefined && leafLevel !== undefined && Object.hasOwn(perPage, leafLevel);
  const folderPages: FolderPagesInput | undefined = hasFolderPages
    ? {
        root: true,
        levels,
        metadata: { description: 'description' },
        preview: options.preview ?? 2,
        ...(perPage === undefined
          ? {}
          : {
              perPage,
              ...(hasLeafPagination || options.index !== undefined ? { index: options.index ?? 'listing' } : {}),
            }),
        ...(options.images === undefined ? {} : { images: options.images }),
      }
    : undefined;

  const collections: Record<string, Collection> = {
    [name]: defineCollection({
      entry,
      base,
      grammar,
      ...(levels.length > 0 ? { indexForbiddenUnder: levels } : {}),
      ...(Object.keys(references).length > 0 ? { references } : {}),
      ...(Object.keys(messages).length > 0 ? { messages } : {}),
      draft: options.draft === undefined ? 'draft' : options.draft,
      metadata,
      ...(options.shared === undefined ? {} : { shared: options.shared }),
      ...(options.strict === undefined ? {} : { strict: options.strict }),
      ...(related === undefined ? {} : { related }),
      ...(folderPages === undefined ? {} : { folderPages }),
    }),
  };

  const taxonomies: Record<string, Taxonomy> = {};

  if (tagsConfig !== undefined) {
    taxonomies['tags'] = defineTaxonomy(tagsConfig.terms, { messages: tagsConfig.messages ?? ['label'] });
  }

  if (options.authors !== undefined) {
    const bioCollection =
      options.authors.bios === true
        ? 'authorBios'
        : typeof options.authors.bios === 'string'
          ? options.authors.bios
          : undefined;

    if (bioCollection !== undefined) {
      collections[bioCollection] = defineCollection({
        entry: bioCollection.endsWith('s') ? bioCollection.slice(0, -1) : `${bioCollection}Entry`,
        base: '',
        grammar: [locale({ optional: true }), slug()],
        mounted: false,
        searchable: false,
      });
    }

    const authorPerPage = options.authors.perPage ?? 12;
    const authorMessages = options.authors.messages ?? ['name', 'bio'];
    const authorOptions = {
      messages: authorMessages,
      pages: {
        base: options.authors.base ?? 'authors',
        perPage: authorPerPage,
        index: options.authors.index ?? 'author-listing',
        ...(authorMessages.includes('bio') ? { metadata: { description: 'bio' } } : {}),
      },
      ...(bioCollection === undefined ? {} : { content: bioCollection }),
    };

    taxonomies['authors'] = isTermList(options.authors.terms)
      ? defineTaxonomy(options.authors.terms, authorOptions)
      : defineTaxonomy(options.authors.terms, authorOptions);
  }

  if (options.series !== undefined) {
    const seriesMessages = options.series.messages ?? ['title', 'description'];

    taxonomies['series'] = defineTaxonomy(options.series.terms, {
      messages: seriesMessages,
      pages: {
        base: options.series.base ?? 'series',
        ...(seriesMessages.includes('description') ? { metadata: { description: 'description' } } : {}),
      },
      ordered: options.series.orderField ?? 'seriesOrder',
    });
  }

  const navigation: readonly PresetNavigationItem[] =
    options.navLabel === undefined
      ? []
      : [Object.freeze({ collection: name, depth: levels.length, label: options.navLabel })];

  return Object.freeze({
    collections: Object.freeze(collections),
    taxonomies: Object.freeze(taxonomies),
    navigation: Object.freeze(navigation),
  });
}
