/**
 * Collections: what a set of entries declares, as validated, frozen data.
 *
 * Key design decisions:
 *     - Configuration, never code: a collection declares its grammar and options; the library has no code per
 *       collection, and the generator names the API after it (`entry: 'blogPost'` → `getBlogPost`).
 *     - `index.mdx` yields the folder URL in every collection; positions where it is forbidden are declared.
 *     - Reservations exclude entries from automatic mounting (a dedicated page serves them), still typed and
 *       accessible.
 *     - An unmounted collection (`mounted: false`) has no page at all: its entries are read through their getters only,
 *       e.g. a taxonomy's content (an author's long bio); nothing of it is in the URLs, the sitemap or the search.
 *     - Metadata fields are named, never hard-coded: the site's metadata, sitemap, structured data and feeds read
 *       them.
 *     - Folder pages are declared per level, with an optional image per folder path.
 *     - `shared` names the fields a translation takes from the default locale's version (`content/inherit.ts`).
 *     - What a collection exposes to LLMs (`llms`, the app's `llms.txt` and each page's Markdown) is declared with it:
 *       its keys by the patterns `reserved` takes, and a boolean frontmatter field leaving an entry out (as `draft`
 *       does). Nothing by default; never from a collection without pages, nothing to link.
 *     - Related entries (`related`) are automatic weights on reference fields, an explicit frontmatter list, or that
 *       list overriding automatic suggestions. Nothing by default; never from a collection without pages.
 *
 * Invariants, checked by `collection.test.ts`, `collection.test-d.ts`:
 *     - Every invalid declaration throws; typed grammars have exactly one final slug, at most one rest and locale,
 *       and their locale first with a rest, before runtime.
 *     - Segment names inferred.
 */
import type {
  Grammar,
  GrammarPart,
  LocalePart,
  RestPart,
  RouteNames,
  RoutePart,
  SegmentNames,
  SegmentPart,
} from './grammar.js';
import { FigatellultimateError } from '../shared/errors.js';
import { isValidName } from '../shared/names.js';
import { INHERIT_FIELD } from '../shared/inherit-field.js';

/** Thrown by `defineCollection` on an invalid declaration (invalid configuration is the only case where core throws). */
export class InvalidCollectionError extends FigatellultimateError {
  override readonly name = 'InvalidCollectionError';

  constructor(message: string, options?: ErrorOptions) {
    super('invalid-collection', message, options);
  }
}

/** The schema.org types of a collection's entries. */
export const SCHEMA_TYPES = ['WebPage', 'Article', 'BlogPosting', 'TechArticle', 'NewsArticle'] as const;
/** A schema.org type of a collection's entries, for their structured data. */
export type SchemaType = (typeof SCHEMA_TYPES)[number];

/**
 * Frontmatter fields the site metadata read, by name: data, never code. `type` is the collection's Open Graph
 * type (default `'website'`), `schema` its schema.org type (default `'WebPage'`).
 */
export interface MetadataFields {
  readonly title?: string;
  /**
   * A title for the metadata alone (the tab's, Open Graph's), as written, never followed by the site's name: a page's
   * `title` stays its label (the navigation's, the breadcrumb's).
   */
  readonly metaTitle?: string;
  readonly description?: string;
  readonly image?: string;
  readonly publishedTime?: string;
  /** A modification date, else the publication date: the sitemap's `lastmod`, `dateModified`. */
  readonly modifiedTime?: string;
  readonly tags?: string;
  /** Robots directives, e.g. `'noindex'`: a `noindex` entry leaves the sitemap, the feeds and the search. */
  readonly robots?: string;
  /**
   * Boolean frontmatter field marking an entry as `noindex`: `true` forbids indexing (like `robots: 'noindex'`),
   * `false` opts an entry back in when its collection defaults to `indexed: false`.
   */
  readonly noindex?: string;
  /** The original's address, an absolute URL or a path of this site, replacing the computed canonical. */
  readonly canonical?: string;
  /**
   * A number placing an entry among its siblings in the navigation, the section's list of pages and the previous and
   * next links: lower first; entries without one after, by title.
   */
  readonly order?: string;
  readonly type?: 'website' | 'article';
  readonly schema?: SchemaType;
}

const METADATA_FIELDS: readonly string[] = [
  'title',
  'metaTitle',
  'description',
  'image',
  'publishedTime',
  'modifiedTime',
  'tags',
  'robots',
  'noindex',
  'canonical',
  'order',
];

/** What `defineCollection` accepts: the entry name, the URL base, the path grammar, and the optional fields. */
export interface CollectionInput<E extends string, G extends Grammar> {
  /** Singular entry name, used for generated names: `'page'` → `getPage`, `Page`. camelCase. */
  readonly entry: E;
  /** Static URL prefix of the collection, e.g. `'blog'`, `'lp'`; `''` for none. */
  readonly base: string;
  readonly grammar: G;
  /** Route composition. Default: the segments in grammar order, then the slug. */
  readonly route?: readonly RoutePart<RouteNames<G>>[];
  /** Segments directly under which `index.mdx` is forbidden. */
  readonly indexForbiddenUnder?: readonly SegmentNames<G>[];
  /** Whether `index.mdx` is forbidden directly at the collection root. Default: `false`. */
  readonly indexForbiddenAtRoot?: boolean;
  /** Keys (`'lp/sign-up'`) or key prefixes (`'lp/*'`, descendants only) excluded from automatic mounting. */
  readonly reserved?: readonly string[];
  /** Max length of every segment and slug. Default: 80. */
  readonly maxNameLength?: number;
  /**
   * The taxonomy each frontmatter field takes its terms from, by the field's name: `{ author: 'authors' }`. When several
   * fields share a taxonomy, the first one stands for it in the site manifest.
   */
  readonly references?: Readonly<Record<string, string>>;
  /** Boolean frontmatter field marking drafts; `null` or absent for none. */
  readonly draft?: string | null;
  /** Keys or key prefixes (`'x/*'`) of test-only content, excluded by the environment. */
  readonly testOnly?: readonly string[];
  /**
   * Frontmatter fields a translation takes from the default locale's version when it leaves them out (a cover, a
   * date, the authors, the tags): written once. A field the translation writes is its own.
   */
  readonly shared?: readonly string[];
  /**
   * Fields every value of a segment must have in every locale's messages, per segment name; `$root`, the fields of
   * the collection's own page (`folderPages.root`), e.g. its description, at `content.<collection>.$`.
   */
  readonly messages?: CollectionMessages<SegmentNames<G>>;
  /** Frontmatter fields read by the site metadata. */
  readonly metadata?: MetadataFields;
  /** Whether the local search indexes this collection. Default: `true`. */
  readonly searchable?: boolean;
  /**
   * Whether search engines may index this collection (sitemap, robots, LLMs). `false` marks entries and folder pages
   * as `noindex` and omits them from the sitemap while keeping local search governed by `searchable`. Default: `true`.
   */
  readonly indexed?: boolean;
  /**
   * Whether each of its entries must exist in every locale (`missing-translation` otherwise). Default: the locales'
   * `strict`.
   */
  readonly strict?: boolean | null;
  /**
   * What it exposes to LLMs: its entries whose key matches `include` (a key, or `prefix/*` for the prefix's
   * descendants, as `reserved`), except those whose boolean frontmatter field `exclude` is `true`. Nothing when absent.
   */
  readonly llms?: { readonly include: readonly string[]; readonly exclude?: string | null } | null;
  /**
   * Whether its entries have pages. `false`: none, every entry read through its getters only (e.g. a taxonomy's
   * `content`); no folder pages. Default: `true`.
   */
  readonly mounted?: boolean;
  /** Folders with a page of their own, mounted like entries; `null` or absent for none. */
  readonly folderPages?: FolderPagesDeclaration<SegmentNames<G>> | null;
  /**
   * Each entry's related entries (`content/related.ts`): automatic weights, a manual list field, or explicit lists
   * overriding automatic suggestions, and how many to keep (default 3). Nothing when absent.
   */
  readonly related?: RelatedDeclaration | null;
}

interface RelatedOptions {
  /** How many related entries to keep, at most. Default: 3. */
  readonly limit?: number;
}

interface RelatedListOptions extends RelatedOptions {
  /** Frontmatter field holding explicit entry keys. Default: `'related'`. */
  readonly field?: string;
}

/** How a collection relates its entries: automatically, manually, or with an explicit list overriding automatic ones. */
export type RelatedDeclaration =
  | (RelatedOptions & {
      readonly mode?: 'auto';
      readonly field?: never;
      /** What a term shared in each reference field is worth. */
      readonly weights: Readonly<Record<string, number>>;
    })
  | (RelatedListOptions & {
      readonly mode: 'override';
      readonly weights: Readonly<Record<string, number>>;
    })
  | (RelatedListOptions & { readonly mode: 'manual'; readonly weights?: Readonly<Record<string, never>> });

interface ValidatedRelatedListOptions {
  readonly field: string;
  readonly limit: number;
}

/** A collection's related entries, as validated. */
export type Related =
  | { readonly mode: 'auto'; readonly limit: number; readonly weights: Readonly<Record<string, number>> }
  | (ValidatedRelatedListOptions & { readonly mode: 'override'; readonly weights: Readonly<Record<string, number>> })
  | (ValidatedRelatedListOptions & { readonly mode: 'manual'; readonly weights: Readonly<Record<string, never>> });

/** The message fields a collection requires: per segment name, and `$root` for its own page. */
export type CollectionMessages<N extends string = string> = { readonly [K in N]?: readonly string[] } & {
  readonly $root?: readonly string[];
};

/** Which folders of a collection have a page. */
export interface FolderPagesDeclaration<N extends string = string> {
  /** The collection's own page (its `base`). Default: `false`. */
  readonly root?: boolean;
  /** The named segments whose folders have a page, e.g. `['category', 'subcategory']`. */
  readonly levels: readonly N[];
  /** Latest entries shown per subfolder, newest first by `metadata.publishedTime`. Default: 2. */
  readonly preview?: number;
  /**
   * An image per folder, by its path (its segment values joined by `/`, e.g. `'news'`, `'news/bot'`), for its previews
   * and its Open Graph image; a folder without one takes its newest entry's image.
   */
  readonly images?: Readonly<Record<string, string>>;
  /**
   * Items per page, by level (`root` for the collection's own page): entries for a folder listing entries, subfolders
   * for one listing subfolders. A folder holding more has its first page at its own URL, the others at `…/page/2`,
   * `…/page/3`, each prerendered with its slice only. A level without a size lists everything on one page.
   */
  readonly perPage?: { readonly [K in N]?: number } & { readonly root?: number };
  /**
   * The folder pages' SEO, as an entry's `metadata` but naming a field of each folder's messages, since a folder has
   * no frontmatter: `description`, its meta description (e.g. `'description'`). Every level with pages must declare
   * that field in its `messages`, and so must the collection's own page (`messages.$root`) when it has one.
   */
  readonly metadata?: { readonly description?: string };
  /**
   * The URL segment of the listings' indexes, e.g. `'listing'`. Each paginated folder listing entries gets an index at
   * `/<index>/<its segments>` in each locale (`/listing/news/bot`): every entry a filter or a sort needs, which the
   * browser fetches instead of the page. Under the same prefix, each paginated folder gets its batches (`<its URL
   * there>/pages/<n>`), the runs of pages the browser shows itself. The app routes them (`listingIndexRoute`); without
   * this segment, there are none.
   */
  readonly index?: string;
}

/**
 * A collection's folder pages, validated, defaults applied: whether its root has a page, the segments whose folders
 * have one, how many entries each child folder previews, and an image per folder path.
 */
export interface FolderPages<N extends string = string> {
  readonly root: boolean;
  readonly levels: readonly N[];
  readonly preview: number;
  readonly images: Readonly<Record<string, string>>;
  /** Items per page, by level (`root` for the collection's own page); none: one page. */
  readonly perPage: Readonly<Record<string, number>>;
  /** The messages field each folder page's SEO reads: its `description`. */
  readonly metadata: { readonly description?: string };
  /** The URL segment of the listings' indexes; none without it. */
  readonly index?: string;
}

/** A validated, frozen collection declaration (plain, serializable data). */
export interface Collection<E extends string = string, G extends Grammar = Grammar> {
  readonly entry: E;
  readonly base: string;
  readonly grammar: G;
  readonly route: readonly RoutePart<RouteNames<G>>[];
  readonly indexForbiddenUnder: readonly SegmentNames<G>[];
  readonly indexForbiddenAtRoot: boolean;
  readonly reserved: readonly string[];
  readonly maxNameLength: number;
  readonly references: Readonly<Record<string, string>>;
  readonly draft: string | null;
  readonly testOnly: readonly string[];
  readonly shared: readonly string[];
  readonly messages: CollectionMessages<SegmentNames<G>>;
  readonly metadata: MetadataFields;
  readonly searchable: boolean;
  /** `false` when search engines are told not to index this collection (`noindex`, omitted from sitemaps and LLMs). */
  readonly indexed: boolean;
  /** `null` to follow the locales' `strict`. */
  readonly strict: boolean | null;
  /** What it exposes to LLMs; `null` for nothing. */
  readonly llms: { readonly include: readonly string[]; readonly exclude: string | null } | null;
  /** `false` when its entries have no page: read through their getters only. */
  readonly mounted: boolean;
  /** `null` when no folder has a page. */
  readonly folderPages: FolderPages<SegmentNames<G>> | null;
  /** `null` when it relates nothing. */
  readonly related: Related | null;
}

const IDENTIFIER = /^[a-z][a-zA-Z0-9]*$/;
const RESERVED_SEGMENT_NAMES: readonly string[] = ['slug', 'locale'];
const DEFAULT_MAX_NAME_LENGTH = 80;

const isList = (value: unknown): value is readonly unknown[] => Array.isArray(value);

/** The `llms` option, validated and frozen: its patterns as `reserved`'s, its exclusion field a field name. */
function validateLlms(entry: string, input: unknown): Collection['llms'] {
  // `null`: a collection already validated, declared again (its `llms` exposing nothing).
  if (input === undefined || input === null) return null;

  const include: unknown = typeof input === 'object' ? Reflect.get(input, 'include') : undefined;
  const exclude: unknown = typeof input === 'object' ? (Reflect.get(input, 'exclude') ?? null) : null;

  if (!isList(include) || include.length === 0)
    fail(entry, 'llms.include must list the keys or key prefixes to expose');

  const patterns: string[] = [];

  for (const pattern of include) {
    const path = typeof pattern === 'string' && pattern.endsWith('/*') ? pattern.slice(0, -2) : pattern;

    if (typeof pattern !== 'string' || typeof path !== 'string' || !isValidKeyPath(path))
      fail(entry, `invalid llms.include pattern "${String(pattern)}"`);

    patterns.push(pattern);
  }

  if (exclude !== null && (typeof exclude !== 'string' || exclude === ''))
    fail(entry, 'llms.exclude must be a non-empty frontmatter field name');

  return Object.freeze({ include: Object.freeze(patterns), exclude });
}

function fail(entry: string, problem: string): never {
  throw new InvalidCollectionError(`Collection "${entry}": ${problem}.`);
}

/**
 * Whether an entry key matches a reservation: an exact key, or `prefix/*` for the prefix's descendants.
 *
 * @param key - An entry key.
 * @param pattern - A reservation: `lp/sign-up`, or `lp/*` for the prefix's descendants only.
 * @returns Whether the key is reserved by it.
 *
 * @example
 * matchesReservation('lp/sign-up', 'lp/*'); // true
 * matchesReservation('lp', 'lp/*'); // false: the prefix's descendants only
 */
export function matchesReservation(key: string, pattern: string): boolean {
  return pattern.endsWith('/*') ? key.startsWith(`${pattern.slice(0, -2)}/`) : key === pattern;
}

/**
 * Whether a collection exposes an entry to LLMs.
 *
 * @param collection - The entry's collection.
 * @param key - The entry's key.
 * @param data - The entry's frontmatter, its exclusion field read.
 * @returns Whether its key matches the collection's `llms.include` and its exclusion field is not `true`.
 *
 * @example
 * exposedToLlms(pages, 'docs/installation', { llmExclude: false }); // true, with `include: ['docs/*']`
 */
export function exposedToLlms(collection: Collection, key: string, data: Readonly<Record<string, unknown>>): boolean {
  const llms = collection.llms;

  if (llms === null || !llms.include.some((pattern) => matchesReservation(key, pattern))) return false;

  return llms.exclude === null || data[llms.exclude] !== true;
}

function isValidKeyPath(path: string): boolean {
  return path.split('/').every(isValidName);
}

/** Whether a grammar part is a named segment (fixed or rest): the guard keeps the part's literal name. */
const isNamed = <P extends GrammarPart>(part: P): part is Extract<P, { readonly kind: 'segment' | 'rest' }> =>
  part.kind === 'segment' || part.kind === 'rest';

/** The grammar's segment names, in order, typed after the grammar itself. */
function segmentNamesOf<G extends Grammar>(grammar: G): SegmentNames<G>[] {
  const names: SegmentNames<G>[] = [];

  for (const part of grammar) if (isNamed(part)) names.push(part.name);

  return names;
}

function validateGrammar<G extends Grammar>(entry: string, grammar: G): readonly SegmentNames<G>[] {
  const last: GrammarPart | undefined = grammar.at(-1);

  if (last?.kind !== 'slug') fail(entry, 'the grammar must end with slug()');

  const count = (kind: GrammarPart['kind']): number => grammar.filter((part) => part.kind === kind).length;

  if (count('slug') > 1) fail(entry, 'the grammar must contain a single slug()');

  if (count('locale') > 1) fail(entry, 'the grammar must contain at most one locale()');

  if (count('rest') > 1) fail(entry, 'the grammar must contain at most one rest()');

  if (count('rest') === 1 && count('locale') === 1 && grammar[0].kind !== 'locale') {
    fail(entry, 'with a rest() segment, locale() must be the first part of the grammar');
  }

  const names = segmentNamesOf(grammar);

  for (const name of names) {
    if (!IDENTIFIER.test(name)) fail(entry, `segment name "${name}" must be a camelCase identifier`);

    if (RESERVED_SEGMENT_NAMES.includes(name)) fail(entry, `segment name "${name}" is reserved`);
  }

  if (count('rest') === 1 && grammar.some((part) => part.kind === 'segment' && part.name === 'path')) {
    fail(entry, 'a fixed segment cannot be named "path" beside rest(): the generated query would duplicate it');
  }

  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);

  if (duplicates.length > 0) fail(entry, `duplicate segment names: ${duplicates.join(', ')}`);

  return names;
}

/**
 * Why a list of required message fields is invalid, if it is: shared with taxonomies.
 *
 * @param fields - Required message field names.
 * @returns The problem (empty, a duplicate, an invalid name), `undefined` when valid.
 */
export function messageFieldsProblem(fields: readonly string[]): string | undefined {
  if (fields.length === 0) return 'declare at least one field, or none at all';

  for (const field of fields) {
    if (field === '' || field.includes('.') || field === '$') return `invalid field "${field}" (no dot, not "$")`;
  }

  const duplicates = fields.filter((field, index) => fields.indexOf(field) !== index);

  return duplicates.length > 0 ? `duplicate fields: ${duplicates.join(', ')}` : undefined;
}

function validateRoute(entry: string, route: readonly RoutePart[], allowed: readonly string[]): void {
  for (const part of route) {
    const names = typeof part === 'string' ? [part] : part.names;

    if (names.length === 0) fail(entry, 'a join() in the route must name at least one value');

    for (const name of names) {
      if (!allowed.includes(name)) fail(entry, `the route references "${name}", which is not ${allowed.join(', ')}`);
    }
  }
}

const RESERVED_ENTRY_NAMES = new Set([
  'locale',
  'urlItem',
  'urlEntry',
  'folderData',
  'metadataFields',
  'collectionName',
  'routeBase',
  'termTaxonomyName',
  'messageKey',
]);

type LocalePosition = 'none' | 'first' | 'later';

/** Mirrors the runtime grammar rules that a simple variadic tuple cannot express. */
type GrammarConstraint<
  G extends readonly GrammarPart[],
  SeenRest extends boolean = false,
  Position extends LocalePosition = 'none',
  First extends boolean = true,
> = G extends readonly [infer Head extends GrammarPart, ...infer Tail extends readonly GrammarPart[]]
  ? Head extends SegmentPart
    ? GrammarConstraint<Tail, SeenRest, Position, false>
    : Head extends LocalePart
      ? SeenRest extends true
        ? never
        : Position extends 'none'
          ? GrammarConstraint<Tail, SeenRest, First extends true ? 'first' : 'later', false>
          : never
      : Head extends RestPart
        ? SeenRest extends true
          ? never
          : Position extends 'later'
            ? never
            : GrammarConstraint<Tail, true, Position, false>
        : GrammarConstraint<Tail, SeenRest, Position, false>
  : unknown;

/**
 * Validates the declaration and infers segment names. Throws `InvalidCollectionError` on an invalid declaration.
 *
 * @param input - The entry name, the URL base, the grammar, and the collection's options: route, `index` rules,
 *   reservations, references to taxonomies, drafts, test content, required messages, metadata fields,
 *   searchability, folder pages.
 * @returns The frozen declaration, its segment names inferred as literal types.
 * @throws {InvalidCollectionError} On an invalid declaration (a malformed grammar, an unknown segment in an option,
 *   a metadata key or schema type unknown…).
 *
 * @example
 * defineCollection({
 *   entry: 'blogPost',
 *   base: 'blog',
 *   grammar: [segment('category'), segment('subcategory'), locale(), slug()],
 *   indexForbiddenUnder: ['category', 'subcategory'],
 *   references: { tags: 'tags', authors: 'authors' },
 *   metadata: { title: 'title', publishedTime: 'date', type: 'article', schema: 'BlogPosting' },
 *   folderPages: { root: true, levels: ['category', 'subcategory'] },
 * });
 */
export function defineCollection<const E extends string, const G extends Grammar>(
  input: CollectionInput<E, G> & { readonly grammar: GrammarConstraint<G> },
): Collection<E, G> {
  const { entry, base, grammar } = input;

  if (!IDENTIFIER.test(entry)) fail(entry, 'the entry name must be a camelCase identifier (e.g. "blogPost")');

  if (RESERVED_ENTRY_NAMES.has(entry)) fail(entry, `the entry name "${entry}" is reserved by generated types`);

  if (base !== '' && !isValidKeyPath(base)) fail(entry, `invalid base "${base}"`);

  const segmentNames = validateGrammar(entry, grammar);

  // Without an explicit route: the grammar's segments in order, then the slug.
  const route: readonly RoutePart<RouteNames<G>>[] = input.route ?? [...segmentNames, 'slug' as const];

  validateRoute(entry, route, [...segmentNames, 'slug']);

  const indexForbiddenUnder = input.indexForbiddenUnder ?? [];

  for (const name of indexForbiddenUnder) {
    if (name === '') fail(entry, 'indexForbiddenUnder cannot name the root: use indexForbiddenAtRoot');

    if (!segmentNames.includes(name)) fail(entry, `indexForbiddenUnder references unknown "${name}"`);
  }

  const indexForbiddenAtRoot: unknown = input.indexForbiddenAtRoot ?? false;

  if (typeof indexForbiddenAtRoot !== 'boolean') fail(entry, 'indexForbiddenAtRoot must be a boolean');

  const maxNameLength = input.maxNameLength ?? DEFAULT_MAX_NAME_LENGTH;

  if (!Number.isInteger(maxNameLength) || maxNameLength < 1) fail(entry, 'maxNameLength must be a positive integer');

  const reserved = input.reserved ?? [];
  const testOnly = input.testOnly ?? [];

  for (const [option, patterns] of [
    ['reserved', reserved],
    ['testOnly', testOnly],
  ] as const) {
    for (const pattern of patterns) {
      const path = pattern.endsWith('/*') ? pattern.slice(0, -2) : pattern;

      if (!isValidKeyPath(path)) fail(entry, `invalid ${option} pattern "${pattern}"`);
    }
  }

  const shared = input.shared ?? [];

  if (shared.some((field) => typeof field !== 'string' || field === '' || field === INHERIT_FIELD))
    fail(entry, `shared must list non-empty frontmatter fields, never "${INHERIT_FIELD}" (the inheritance marker)`);

  if (new Set(shared).size !== shared.length) fail(entry, 'shared lists a field twice');

  const references = input.references ?? {};

  for (const [field, taxonomy] of Object.entries(references)) {
    if (field === '' || taxonomy === '') fail(entry, 'references must map non-empty fields to non-empty taxonomies');
  }

  const messages: Readonly<Record<string, readonly string[] | undefined>> = input.messages ?? {};
  const known: readonly string[] = segmentNames;

  for (const [name, fields] of Object.entries(messages)) {
    if (name === '$root') {
      const folderPages: unknown = input.folderPages;

      const hasRoot =
        typeof folderPages === 'object' && folderPages !== null && Reflect.get(folderPages, 'root') === true;

      if (!hasRoot)
        fail(entry, "messages.$root holds the collection's own page's fields: give it a page, with folderPages.root");
    } else if (!known.includes(name)) fail(entry, `messages references unknown segment "${name}"`);

    if (fields === undefined) continue;

    const problem = messageFieldsProblem(fields);

    if (problem !== undefined) fail(entry, `messages.${name}: ${problem}`);
  }

  const metadata: Readonly<Record<string, unknown>> = { ...input.metadata };

  for (const [key, value] of Object.entries(metadata)) {
    if (key === 'type') {
      if (value !== 'website' && value !== 'article') fail(entry, 'metadata.type must be "website" or "article"');
    } else if (key === 'schema') {
      if (!SCHEMA_TYPES.some((type) => type === value))
        fail(entry, `metadata.schema must be one of ${SCHEMA_TYPES.join(', ')}`);
    } else if (!METADATA_FIELDS.includes(key)) {
      fail(entry, `unknown metadata key "${key}" (expected ${[...METADATA_FIELDS, 'type', 'schema'].join(', ')})`);
    } else if (typeof value !== 'string' || value === '') {
      fail(entry, `metadata.${key} must name a frontmatter field`);
    }
  }

  const searchable: unknown = input.searchable ?? true;

  if (typeof searchable !== 'boolean') fail(entry, 'searchable must be a boolean');

  const indexed: unknown = input.indexed ?? true;

  if (typeof indexed !== 'boolean') fail(entry, 'indexed must be a boolean');

  const strict: unknown = input.strict ?? null;

  if (strict !== null && typeof strict !== 'boolean') fail(entry, 'strict must be a boolean');

  const draft = input.draft ?? null;

  if (draft === '') fail(entry, 'the draft field must be a non-empty frontmatter field name');

  const folderPages = validateFolderPages(entry, input, grammar);
  const mounted: unknown = input.mounted ?? true;

  if (typeof mounted !== 'boolean') fail(entry, 'mounted must be a boolean');

  if (!mounted && folderPages !== null) fail(entry, 'an unmounted collection has no pages: remove folderPages');

  if (!mounted && !indexed) fail(entry, 'an unmounted collection has no pages to index: remove indexed');

  if (!mounted && (metadata['robots'] !== undefined || metadata['noindex'] !== undefined))
    fail(entry, 'an unmounted collection has no pages: remove metadata.robots and metadata.noindex');

  const llms = validateLlms(entry, input.llms);

  if (!mounted && llms !== null) fail(entry, 'an unmounted collection has no pages to expose: remove llms');

  const related = validateRelated(entry, input.related, references);

  if (!mounted && related !== null) fail(entry, 'an unmounted collection has no pages to relate: remove related');

  return Object.freeze({
    entry,
    base,
    // The caller's own tuple, frozen in place: still exactly a `G` (its parts are already frozen by the builders).
    grammar: freezeInPlace(grammar),
    route: Object.freeze([...route]),
    indexForbiddenUnder: Object.freeze([...indexForbiddenUnder]),
    indexForbiddenAtRoot,
    reserved: Object.freeze([...reserved]),
    maxNameLength,
    references: Object.freeze({ ...references }),
    draft,
    testOnly: Object.freeze([...testOnly]),
    shared: Object.freeze([...shared]),
    metadata: Object.freeze({ ...(input.metadata ?? {}) }),
    searchable,
    indexed,
    strict,
    llms,
    mounted,
    folderPages,
    related,
    messages: frozenMessages(segmentNames, input.messages ?? {}),
  });
}

const DEFAULT_RELATED_LIMIT = 3;

function validateRelated(entry: string, input: unknown, references: Readonly<Record<string, string>>): Related | null {
  if (input === undefined || input === null) return null;

  if (typeof input !== 'object') fail(entry, 'related must declare a mode, a list field and weights');

  const mode: unknown = Reflect.get(input, 'mode') ?? 'auto';
  const namedField: unknown = Reflect.get(input, 'field');
  const field = namedField ?? 'related';
  const weights: unknown = Reflect.get(input, 'weights');
  const limit: unknown = Reflect.get(input, 'limit') ?? DEFAULT_RELATED_LIMIT;

  if (mode !== 'auto' && mode !== 'manual' && mode !== 'override')
    fail(entry, 'related.mode must be "auto", "manual" or "override"');

  if (mode === 'auto' && namedField !== undefined)
    fail(entry, 'related.field has no effect in auto mode: remove it or use manual or override');

  if (typeof field !== 'string' || field === '')
    fail(entry, 'related.field must be a non-empty frontmatter field name');

  if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1)
    fail(entry, 'related.limit must be a positive integer');

  if (mode === 'manual') {
    if (
      weights !== undefined &&
      (typeof weights !== 'object' || weights === null || isList(weights) || Object.keys(weights).length > 0)
    )
      fail(entry, 'related.weights has no effect in manual mode: remove it');

    return Object.freeze({ mode, field, weights: Object.freeze({}), limit });
  }

  if (typeof weights !== 'object' || weights === null || Object.keys(weights).length === 0)
    fail(entry, 'related.weights must weigh at least one reference field, e.g. { tags: 2, authors: 1 }');

  const kept: Record<string, number> = {};

  for (const [name, weight] of Object.entries(weights)) {
    if (!Object.hasOwn(references, name)) fail(entry, `related.weights names "${name}", which references no taxonomy`);

    if (typeof weight !== 'number' || !Number.isFinite(weight) || weight <= 0)
      fail(entry, `related.weights.${name} must be a positive number`);

    kept[name] = weight;
  }

  const declaration = { weights: Object.freeze(kept), limit };

  return mode === 'auto' ? Object.freeze({ mode, ...declaration }) : Object.freeze({ mode, field, ...declaration });
}

/** Freezes a value in place and gives it back with its own type (`Object.freeze` would give `Readonly<T>`). */
function freezeInPlace<T>(value: T): T {
  Object.freeze(value);

  return value;
}

/** The declared message fields, read segment by segment from the grammar's names, frozen. */
function frozenMessages<N extends string>(names: readonly N[], messages: CollectionMessages<N>): CollectionMessages<N> {
  const out: { [K in N]?: readonly string[] } = {};

  for (const name of names) {
    const fields = Object.hasOwn(messages, name) ? messages[name] : undefined;

    if (fields !== undefined) out[name] = Object.freeze([...fields]);
  }

  const own = Object.hasOwn(messages, '$root') ? messages.$root : undefined;

  return Object.freeze(own === undefined ? out : { ...out, $root: Object.freeze([...own]) });
}

/** `folderPages.images`: folder paths of valid names, no deeper than the named segments, to an image each. */
function validateFolderImages(entry: string, images: unknown, depth: number): Readonly<Record<string, string>> {
  if (typeof images !== 'object' || images === null || Array.isArray(images))
    fail(entry, 'folderPages.images must map folder paths to images, e.g. { news: "/covers/news.jpeg" }');

  const checked: Record<string, string> = {};

  for (const [path, image] of Object.entries(images)) {
    const parts = path.split('/');

    if (parts.length > depth || !parts.every((part) => isValidName(part)))
      fail(
        entry,
        `folderPages.images: "${path}" is not a folder path (lowercase names joined by "/", ${String(depth)} at most)`,
      );

    if (typeof image !== 'string' || image.trim() === '')
      fail(entry, `folderPages.images: the image of "${path}" must be a non-empty string`);

    checked[path] = image;
  }

  return Object.freeze(checked);
}

/** `folderPages.perPage`: a whole size of 1 or more per declared level, or for the root when it has its page. */
function validatePerPage(
  entry: string,
  perPage: unknown,
  levels: readonly string[],
  root: boolean,
): Readonly<Record<string, number>> {
  if (typeof perPage !== 'object' || perPage === null || Array.isArray(perPage))
    fail(entry, 'folderPages.perPage must map levels to page sizes, e.g. { subcategory: 10 }');

  const sizes: Record<string, number> = {};

  for (const [name, size] of Object.entries(perPage)) {
    if (!(name === 'root' ? root : levels.includes(name)))
      fail(
        entry,
        `folderPages.perPage names "${name}", which has no page (expected ${[...(root ? ['root'] : []), ...levels].join(', ')})`,
      );

    if (typeof size !== 'number' || !Number.isInteger(size) || size < 1)
      fail(entry, `folderPages.perPage: the page size of "${name}" must be a whole number, 1 or more`);

    sizes[name] = size;
  }

  return Object.freeze(sizes);
}

/** `folderPages`: named, fixed segments only (a free-depth folder has its `index.mdx`), the default route. */
function validateFolderPages<E extends string, G extends Grammar>(
  entry: string,
  input: CollectionInput<E, G>,
  grammar: G,
): FolderPages<SegmentNames<G>> | null {
  const folderPages: unknown = input.folderPages;

  if (folderPages === undefined || folderPages === null) return null;

  if (typeof folderPages !== 'object') fail(entry, 'folderPages must be { levels, root?, preview? }');

  const {
    root = false,
    levels,
    preview = 2,
    images = {},
    perPage = {},
    metadata = {},
    index,
  }: Readonly<Record<string, unknown>> = { ...folderPages };

  if (typeof root !== 'boolean') fail(entry, 'folderPages.root must be a boolean');

  const segments = grammar.flatMap((part) => (part.kind === 'segment' ? [part.name] : []));
  const names = segmentNamesOf(grammar);

  // A level is one of the grammar's named segments: checked, and typed so.
  const isLevel = (value: unknown): value is SegmentNames<G> =>
    typeof value === 'string' && segments.includes(value) && names.some((name) => name === value);

  const rests = grammar.flatMap((part) => (part.kind === 'rest' ? [part.name] : []));

  if (!Array.isArray(levels)) fail(entry, 'folderPages.levels must list segment names');

  const checked: SegmentNames<G>[] = [];

  for (const level of levels) {
    if (typeof level === 'string' && rests.includes(level))
      fail(entry, `folderPages.levels cannot name the free-depth segment "${level}": its folders use index.mdx`);

    if (!isLevel(level))
      fail(entry, `folderPages.levels references unknown segment "${String(level)}" (expected ${segments.join(', ')})`);

    checked.push(level);
  }

  if (typeof preview !== 'number' || !Number.isInteger(preview) || preview < 0)
    fail(entry, 'folderPages.preview must be a whole number, 0 or more');

  // The default composition: the segments in grammar order, then the slug (a folder's URL is then a prefix).
  const named = grammar.flatMap((part) => (part.kind === 'segment' || part.kind === 'rest' ? [part.name] : []));
  const route = input.route ?? [...named, 'slug'];
  const isDefault = route.length === named.length + 1 && route.every((part, i) => part === [...named, 'slug'][i]);

  if (!isDefault) fail(entry, 'folderPages needs the default route composition (no custom `route`)');

  const sizes = validatePerPage(entry, perPage, checked, root);

  return Object.freeze({
    root: root,
    levels: Object.freeze([...checked]),
    preview: preview,
    images: validateFolderImages(entry, images, segments.length),
    perPage: sizes,
    metadata: validateFolderMetadata(entry, metadata, root ? [...checked, '$root'] : checked, input.messages ?? {}),
    ...validateFolderIndex(entry, index, segments.at(-1), checked, sizes),
  });
}

/**
 * `folderPages.index`: a URL segment for a level that lists entries (the grammar's last named segment) and has pages
 * and a page size. The index holds the entries a filter or a sort needs beyond the page's slice.
 */
function validateFolderIndex(
  entry: string,
  index: unknown,
  listing: string | undefined,
  levels: readonly string[],
  sizes: Readonly<Record<string, number>>,
): { readonly index?: string } {
  if (index === undefined) return {};

  if (typeof index !== 'string' || !isValidName(index))
    fail(entry, 'folderPages.index must be a lowercase URL segment, e.g. "listing"');

  if (listing === undefined || !levels.includes(listing) || !Object.hasOwn(sizes, listing))
    fail(
      entry,
      `folderPages.index needs the level listing entries${listing === undefined ? '' : ` ("${listing}")`} among the levels, with a page size in perPage: only a paginated listing has an index`,
    );

  return { index };
}

/** `folderPages.metadata`: a messages field every level with pages declares, for its pages' SEO. */
function validateFolderMetadata(
  entry: string,
  metadata: unknown,
  levels: readonly string[],
  messages: Readonly<Record<string, readonly string[] | undefined>>,
): { readonly description?: string } {
  if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata))
    fail(entry, 'folderPages.metadata must name messages fields, e.g. { description: "description" }');

  const description: unknown = Reflect.get(metadata, 'description');

  if (description === undefined) return Object.freeze({});

  if (typeof description !== 'string' || description === '')
    fail(entry, 'folderPages.metadata.description must name a messages field, e.g. "description"');

  for (const level of levels) {
    const read: Readonly<Record<string, readonly string[] | undefined>> = messages;
    const declared = Object.hasOwn(read, level) ? (read[level] ?? []) : [];

    if (!declared.includes(description))
      fail(
        entry,
        level === '$root'
          ? `folderPages.metadata.description reads "${description}", which messages.$root does not declare: add it there, so that the collection's own page has its description`
          : `folderPages.metadata.description reads "${description}", which messages.${level} does not declare: add it there, so that every ${level} page has its description`,
      );
  }

  return Object.freeze({ description });
}
