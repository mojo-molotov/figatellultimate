/**
 * High-level business presets over `defineCollection` and `defineTaxonomy`: declare a blog, root pages or flat
 * landing pages by intent instead of hand-assembling grammars, folder pages, taxonomies and navigation.
 *
 * Key design decisions:
 *     - Pure sugar over the low-level primitives: every preset compiles to the exact same validated, frozen
 *       `Collection` and `Taxonomy` structures, so every downstream stage (analysis, diagnostics, codegen, site) stays
 *       completely generic and collection-agnostic.
 *     - Field names stay driven by `metadata`, the same defaults for every preset (`METADATA`), completed by the fields
 *       given rather than replaced: naming one field never loses the page's title, which would show the site's name in
 *       the browser's tab without a word.
 *     - Every default is overrideable, and the low-level `defineCollection` / `defineTaxonomy` APIs remain available
 *       alongside presets in the same config.
 *     - A blog's tags have pages by default, which neither the sitemap nor the LLM artifacts list: a reader browses
 *       them, while a crawler would read the blog's listings once more per tag. `indexed` and `llms` each ask for one.
 *     - What a preset is given is passed on, never dropped: a blog's listing index named without a paginated leaf
 *       level reaches the collection, which refuses it with its reason, rather than vanishing.
 */
import {
  defineCollection,
  type Collection,
  type CollectionMessages,
  type FolderPagesDeclaration,
  type MetadataFields,
  type RelatedDeclaration,
} from './collection.js';
import { join, locale, rest, segment, slug } from './grammar.js';
import { defineTaxonomy, type Taxonomy, type TermPages } from './taxonomy.js';

/** The frontmatter fields every preset reads unless `metadata` names others. */
const METADATA = { title: 'title', description: 'description', image: 'image' } as const satisfies MetadataFields;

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
  /** Frontmatter metadata fields, completing the defaults: `title`, `description`, `image` and `order`, each its own name. */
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
  readonly llms?: Collection['llms'] | undefined;
  /** Whether local search indexes this collection; default `true`. */
  readonly searchable?: boolean | undefined;
  /** Whether search engines may index this collection (`false` sets `noindex` and omits from sitemaps); default `true`. */
  readonly indexed?: boolean | undefined;
  /** Whether each entry must exist in every locale; default: the locales' `strict`. */
  readonly strict?: boolean | undefined;
}

/**
 * Declares a standard root `pages` collection (`[locale(), rest('path'), slug()]`).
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
    grammar: [locale(), rest('path'), slug()],
    messages: options.messages ?? { path: ['title'] },
    draft: options.draft === undefined ? 'draft' : options.draft,
    metadata: { ...METADATA, order: 'order', ...options.metadata },
    ...(options.shared === undefined ? {} : { shared: options.shared }),
    ...(options.reserved === undefined ? {} : { reserved: options.reserved }),
    ...(options.testOnly === undefined ? {} : { testOnly: options.testOnly }),
    ...(options.llms === undefined ? {} : { llms: options.llms }),
    ...(options.searchable === undefined ? {} : { searchable: options.searchable }),
    ...(options.indexed === undefined ? {} : { indexed: options.indexed }),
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
  /** Frontmatter metadata fields, completing the defaults: `title`, `description` and `image`, each its own name. */
  readonly metadata?: MetadataFields | undefined;
  /** Fields inherited from the default locale by translations. */
  readonly shared?: readonly string[] | undefined;
  /** Whether local search indexes landing pages; default `false`. */
  readonly searchable?: boolean | undefined;
  /** Whether search engines may index landing pages (`false` sets `noindex` and omits from sitemaps); default `true`. */
  readonly indexed?: boolean | undefined;
  /** Whether each entry must exist in every locale; default: the locales' `strict`. */
  readonly strict?: boolean | undefined;
  /** Keys or prefixes excluded from automatic mounting. */
  readonly reserved?: readonly string[] | undefined;
  /** Keys or prefixes excluded in production builds. */
  readonly testOnly?: readonly string[] | undefined;
}

/**
 * Declares a flat landing-pages collection (`[segment('category'), locale(), slug()]` routed as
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
    grammar: [segment(category), locale(), slug()],
    route: [join(separator, category, 'slug')],
    indexForbiddenAtRoot: true,
    searchable: options.searchable ?? false,
    ...(options.indexed === undefined ? {} : { indexed: options.indexed }),
    draft: options.draft === undefined ? 'draft' : options.draft,
    metadata: { ...METADATA, ...options.metadata },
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

/** Tag page options inside `blogPreset`. */
export interface BlogTagPagesOptions {
  /** URL base for tag pages; default `'tags'`. */
  readonly base?: string | undefined;
  /** Posts per tag page; default `12`. */
  readonly perPage?: number | undefined;
  /** Static JSON listing index prefix for paginated tags; default `'tag-listing'`. */
  readonly index?: string | undefined;
  /**
   * `true` lets search engines index the tag pages and lists them in the sitemap. Default `false`: they repeat the
   * blog's listings, and would dilute what a crawler reads. A blog with `indexed: false` keeps them out in any case.
   */
  readonly indexed?: boolean | undefined;
  /**
   * `true` exposes each tag to LLMs (`llms.txt`, `llms-full.txt`, its Markdown) as the list of its posts, on its own
   * terms: neither `indexed` changes it. Default `false`, for the same reason. Needs `'label'` among `messages`.
   */
  readonly llms?: boolean | undefined;
  /**
   * What is at `/tags`. Default `'list'`: the tags in use, each with its number of posts, out of the search engines,
   * the sitemap and the LLM artifacts. Its options: `counts`, `indexed`, `llms`, and the message keys of its `title`
   * (default `'ui.facets.tags.list'`) and `description`. `'own'`: a page you write. `'none'`: nothing.
   */
  readonly root?: TermPages['root'] | undefined;
}

/** Tag taxonomy options inside `blogPreset`. */
export interface BlogTagsOptions {
  /** Closed list of tag keys. */
  readonly terms: readonly string[];
  /** Frontmatter field referencing tags; default `'tags'`. */
  readonly field?: string | undefined;
  /**
   * Required message fields per tag; default `['label']`. With `'description'` among them, it is the meta description
   * of the tag's page.
   */
  readonly messages?: readonly string[] | undefined;
  /**
   * A page per tag used by a published post, listing its posts: on by default, `false` for none, or its options. A tag
   * used once has its page too.
   */
  readonly pages?: boolean | BlogTagPagesOptions | undefined;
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
  /**
   * Frontmatter metadata fields, completing the defaults: `title`, `description` and `image`, each its own name,
   * `publishedTime: 'date'`, `type: 'article'`, `schema: 'BlogPosting'`.
   */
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
  readonly related?: RelatedDeclaration | false | undefined;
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
  /**
   * Whether search engines may index the blog, its folder pages, author pages and series pages (`false` sets
   * `noindex` and omits them from sitemaps while leaving local search enabled); default `true`. Tag pages stay out
   * unless their own `indexed` asks for them.
   */
  readonly indexed?: boolean | undefined;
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
  const grammar = [...levels.map((level) => segment(level)), locale(), slug()] as const;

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
    ...METADATA,
    ...options.metadata,
    publishedTime: options.metadata?.publishedTime ?? 'date',
    ...(tagsConfig === undefined ? {} : { tags: options.metadata?.tags ?? tagsField }),
    type: options.metadata?.type ?? 'article',
    schema: options.metadata?.schema ?? 'BlogPosting',
  };

  const defaultWeights: Record<string, number> = {};

  if (tagsConfig !== undefined) defaultWeights[tagsField] = 2;

  if (options.authors !== undefined) defaultWeights[authorsField] = 1;

  const related: RelatedDeclaration | undefined =
    options.related === false
      ? undefined
      : (options.related ?? (Object.keys(defaultWeights).length > 0 ? { weights: defaultWeights } : undefined));

  const folders = options.folderPages !== false && levels.length > 0 ? folderPagesOf(levels, options) : undefined;

  const collections: Record<string, Collection> = {
    [name]: defineCollection({
      entry,
      base,
      grammar,
      ...(levels.length > 0 ? { indexForbiddenUnder: levels } : {}),
      ...(Object.keys(references).length > 0 ? { references } : {}),
      ...(folders === undefined ? {} : { messages: folders.messages }),
      draft: options.draft === undefined ? 'draft' : options.draft,
      metadata,
      ...(options.shared === undefined ? {} : { shared: options.shared }),
      ...(options.strict === undefined ? {} : { strict: options.strict }),
      ...(options.indexed === undefined ? {} : { indexed: options.indexed }),
      ...(related === undefined ? {} : { related }),
      ...(folders === undefined ? {} : { folderPages: folders.pages }),
    }),
  };

  const taxonomies: Record<string, Taxonomy> = {};

  if (tagsConfig !== undefined) {
    taxonomies['tags'] = tagsOf(tagsConfig, options.indexed, name);
  }

  if (options.authors !== undefined) {
    const authors = authorsOf(options.authors, options.indexed, name);

    if (authors.bios !== undefined) collections[authors.bios.name] = authors.bios.collection;

    taxonomies['authors'] = authors.taxonomy;
  }

  if (options.series !== undefined) {
    const seriesMessages = options.series.messages ?? ['title', 'description'];

    taxonomies['series'] = defineTaxonomy(options.series.terms, {
      messages: seriesMessages,
      pages: {
        base: options.series.base ?? 'series',
        collections: [name],
        ...(seriesMessages.includes('description') ? { metadata: { description: 'description' } } : {}),
        ...(options.indexed === false ? { indexed: false } : {}),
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

/**
 * The blog's folder pages and the messages they read: a `pagination` given as a number paginates the root and every
 * level; a listing index when the leaf level is paginated, or when one is named (refused by the collection without a
 * paginated leaf level).
 */
function folderPagesOf(
  levels: readonly string[],
  options: BlogPresetOptions,
): { readonly messages: CollectionMessages; readonly pages: FolderPagesDeclaration } {
  const messages: Record<string, readonly string[]> = { $root: ['description'] };

  for (const level of levels) messages[level] = ['title', 'description'];

  const { pagination } = options;

  const perPage =
    typeof pagination === 'number'
      ? Object.fromEntries(['root', ...levels].map((level) => [level, pagination]))
      : pagination;

  const leafLevel = levels.at(-1);
  const hasLeafPagination = perPage !== undefined && leafLevel !== undefined && Object.hasOwn(perPage, leafLevel);

  return {
    messages,
    pages: {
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
    },
  };
}

/** The root of the tags' pages: the list has the title every blog has, and stays out with a blog that is out. */
function rootOf(root: NonNullable<TermPages['root']>, indexed: boolean | undefined): NonNullable<TermPages['root']> {
  if (root === 'own' || root === 'none') return root;

  return {
    title: 'ui.facets.tags.list',
    ...(root === 'list' ? {} : root),
    ...(indexed === false ? { indexed: false } : {}),
  };
}

/** The tags' taxonomy, with a page per tag when asked. */
function tagsOf(tags: BlogTagsOptions, indexed: boolean | undefined, collectionName: string): Taxonomy {
  const messages = tags.messages ?? ['label'];

  if (tags.pages === false) return defineTaxonomy(tags.terms, { messages });

  const {
    base = 'tags',
    perPage = 12,
    index = 'tag-listing',
    indexed: listed = false,
    llms = false,
    root = 'list',
  } = tags.pages === undefined || tags.pages === true ? {} : tags.pages;

  const atRoot = rootOf(root, indexed);

  const metadata = {
    ...(llms || (typeof atRoot === 'object' && atRoot.llms === true) ? { title: 'label' } : {}),
    ...(messages.includes('description') ? { description: 'description' } : {}),
  };

  return defineTaxonomy(tags.terms, {
    messages,
    pages: {
      base,
      perPage,
      index,
      collections: [collectionName],
      ...(Object.keys(metadata).length > 0 ? { metadata } : {}),
      ...(indexed === false || !listed ? { indexed: false } : {}),
      ...(llms ? { llms } : {}),
      root: atRoot,
    },
  });
}

/**
 * The authors' taxonomy, and the unmounted collection of their long bios when asked: `true` names it `authorBios`, its
 * entry named in the singular when the name ends with an `s`, with an `Entry` suffix otherwise.
 */
function authorsOf(
  authors: BlogAuthorsOptions,
  indexed: boolean | undefined,
  collectionName: string,
): {
  readonly taxonomy: Taxonomy;
  readonly bios?: { readonly name: string; readonly collection: Collection } | undefined;
} {
  const bios = authors.bios === true ? 'authorBios' : typeof authors.bios === 'string' ? authors.bios : undefined;
  const messages = authors.messages ?? ['name', 'bio'];

  const taxonomyOptions = {
    messages,
    pages: {
      base: authors.base ?? 'authors',
      perPage: authors.perPage ?? 12,
      index: authors.index ?? 'author-listing',
      collections: [collectionName],
      ...(messages.includes('bio') ? { metadata: { description: 'bio' } } : {}),
      ...(indexed === false ? { indexed: false } : {}),
    },
    ...(bios === undefined ? {} : { content: bios }),
  };

  return {
    // Two calls for the overloads: a list of keys and a map of their data type differently.
    taxonomy: isTermList(authors.terms)
      ? defineTaxonomy(authors.terms, taxonomyOptions)
      : defineTaxonomy(authors.terms, taxonomyOptions),
    bios:
      bios === undefined
        ? undefined
        : {
            name: bios,
            collection: defineCollection({
              entry: bios.endsWith('s') ? bios.slice(0, -1) : `${bios}Entry`,
              base: '',
              grammar: [locale(), slug()],
              mounted: false,
              searchable: false,
            }),
          },
  };
}
