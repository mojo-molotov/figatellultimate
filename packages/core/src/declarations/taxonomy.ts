/**
 * Taxonomies: closed lists of terms, declared as pure data in the config, never with UI components.
 *
 * Key design decisions:
 *     - Terms are referenced by key from the frontmatter and checked after the join, with suggestions.
 *     - Each term may require message fields (a tag's label, an author's name and bio), checked in every locale.
 *     - A taxonomy may give each term a page, mounted like an entry where the term is used.
 *     - The root of the term pages (`/tags`) is one option, `pages.root`: our list, a page of the site's, or nothing.
 *       Rejected: a flag per case, which could contradict each other.
 *     - A term may have content of its own (an author's long bio): an entry per term and locale in an unmounted
 *       collection named by `content`, its key the term; optional per term and locale, shown on the term's page.
 *
 * Invariants, checked by `taxonomy.test.ts`:
 *     - Deep copies frozen, the caller's object untouched.
 *     - Invalid declarations throw.
 */
import { FigatellultimateError } from '../shared/errors.js';
import { isValidName, sanitizeName } from '../shared/names.js';
import { messageFieldsProblem } from './collection.js';

/** Thrown by `defineTaxonomy` on an invalid declaration (invalid configuration is the only case where core throws). */
export class InvalidTaxonomyError extends FigatellultimateError {
  override readonly name = 'InvalidTaxonomyError';

  constructor(message: string, options?: ErrorOptions) {
    super('invalid-taxonomy', message, options);
  }
}

/** A closed list of terms that the frontmatter can reference, with optional pure data per term. */
export interface Taxonomy<T extends string = string, D = unknown> {
  readonly terms: readonly T[];
  /** Pure data per term (e.g. an author's avatar and socials), never UI components; `null` for a plain list. */
  readonly data: D;
  /** Fields every term must have in every locale's messages, e.g. a tag's `label`. */
  readonly messages: readonly string[];
  /** A page per term at `/<base>/<term>`, or `null`. */
  readonly pages: TermPages | null;
  /** The unmounted collection holding each term's content (its entries keyed by term), or `null`. */
  readonly content: string | null;
  /**
   * Frontmatter numeric field ordering entries within each term (e.g. `'seriesOrder'` for a series): lower first on
   * term pages, validated as a positive integer unique per term and locale. `null` when unordered.
   */
  readonly ordered: string | null;
}

/** The page listing a taxonomy's terms, at the root of their pages. */
export interface TermListOptions {
  /** The message key of its title (e.g. `'ui.facets.tags.list'`), which `llms` needs. */
  readonly title?: string;
  /** The message key of a text above the terms, also its meta description. None without it. */
  readonly description?: string;
  /** Whether each term shows its number of entries. Default: `true`. */
  readonly counts?: boolean;
  /** `true` lets search engines index the list, and adds it to the sitemap. Default: `false`. */
  readonly indexed?: boolean;
  /**
   * `true` exposes the list to LLMs (`llms.txt`, `llms-full.txt`, its Markdown). Needs its `title` and the pages'
   * `metadata.title`, which names a term. Default: `false`.
   */
  readonly llms?: boolean;
}

/** Where a taxonomy's term pages live, and how many entries each page lists. */
export interface TermPages {
  /** The URL segment before the term, e.g. `authors`. */
  readonly base: string;
  /**
   * Entries per page: a term with more is mounted once per slice, its first page at its own URL, the next ones at
   * `…/page/2`, each prerendered with its slice only. Every entry on one page without it.
   */
  readonly perPage?: number;
  /**
   * The term pages' texts for machines, as an entry's `metadata` but naming fields of each term's messages, among the
   * taxonomy's `messages`: `description`, its meta description (e.g. an author's `'bio'`); `title`, its name in the
   * LLM artifacts (e.g. a tag's `'label'`), which `llms` needs.
   */
  readonly metadata?: { readonly title?: string; readonly description?: string };
  /**
   * The URL segment of the term pages' indexes, e.g. `'author-listing'`: each paginated term gets one, at
   * `/<index>/<term>` in each locale, every entry a filter or a sort needs. Its route is the app's. Needs `perPage`.
   */
  readonly index?: string;
  /**
   * Whether search engines may index this taxonomy's term pages (sitemap, robots). `false` marks them `noindex` and
   * omits them from the sitemap. Default: `true`.
   */
  readonly indexed?: boolean;
  /**
   * `true` exposes each term's first page to LLMs (`llms.txt`, `llms-full.txt`, its Markdown) as the list of its
   * entries, whatever `indexed` says. Needs `metadata.title`. Default: `false`.
   */
  readonly llms?: boolean;
  /**
   * What is at the pages' root (`/authors`): `'list'` or its options, the list of the terms in use; `'own'`, a page the
   * site writes; `'none'`, nothing. `figatellultimate build` warns when the site disagrees. Left out: no list, no check.
   */
  readonly root?: 'list' | 'own' | 'none' | TermListOptions;
  /**
   * Optional list of collection names whose entries are included on this taxonomy's term pages (and counted toward
   * pagination). Omit to include every referencing collection.
   */
  readonly collections?: readonly string[];
}

function validate(terms: readonly string[]): void {
  if (terms.length === 0) throw new InvalidTaxonomyError('A taxonomy must declare at least one term.');

  for (const term of terms) {
    if (term === '' || term.trim() !== term) {
      throw new InvalidTaxonomyError(`Invalid taxonomy term ${JSON.stringify(term)}: empty or surrounded by spaces.`);
    }
  }

  const duplicates = terms.filter((term, index) => terms.indexOf(term) !== index);

  if (duplicates.length > 0) throw new InvalidTaxonomyError(`Duplicate taxonomy terms: ${duplicates.join(', ')}.`);
}

/** Frozen deep copy of pure data (plain objects and arrays): the caller's object is never frozen in place. */
function frozenCopy(value: unknown): unknown {
  if (Array.isArray(value)) return Object.freeze(value.map(frozenCopy));

  if (typeof value === 'object' && value !== null) {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([k, v]) => [k, frozenCopy(v)])));
  }

  return value;
}

/**
 * What a taxonomy may also declare: required message fields per term, term pages, and each term's content.
 *
 */
export interface TaxonomyOptions {
  /** Fields every term must have in every locale's messages. */
  readonly messages?: readonly string[];
  /** A page per term: `{ base: 'authors' }` mounts `/authors/<term>`; `perPage` slices a term's entries. */
  readonly pages?: TermPages;
  /**
   * The unmounted collection (`mounted: false`) holding each term's content, its entries keyed by term: an
   * author's long bio in `content/authors/<term>.mdx`, shown on the term's page. Requires `pages`.
   */
  readonly content?: string;
  /**
   * Frontmatter field holding a positive integer reading order within each term (e.g. `'seriesOrder'`): each entry
   * belongs to at most one term of the taxonomy, term pages sort ascending by it, and duplicates per term and locale
   * are reported at build time.
   */
  readonly ordered?: string;
}

/** Term pages: a valid base, and every term a valid URL segment (the naming rule of segments). */
function validatePages(pages: unknown, terms: readonly string[], messages: readonly string[]): TermPages | null {
  if (pages === undefined) return null;

  const base: unknown = typeof pages === 'object' && pages !== null ? Reflect.get(pages, 'base') : undefined;

  if (typeof base !== 'string' || !isValidName(base)) {
    throw new InvalidTaxonomyError(`Taxonomy pages: \`base\` must be a lowercase URL segment, e.g. "authors".`);
  }

  const invalid = terms.filter((term) => !isValidName(term));

  if (invalid.length > 0) {
    const fixes = invalid.map((term) => `${term} → ${sanitizeName(term) || '?'}`).join(', ');

    throw new InvalidTaxonomyError(
      `Taxonomy pages: every term must be a lowercase URL segment (${fixes}). Rename them, or declare no pages (\`tags.pages: false\` in \`blogPreset\`).`,
    );
  }

  const perPage: unknown = typeof pages === 'object' && pages !== null ? Reflect.get(pages, 'perPage') : undefined;

  if (perPage !== undefined && (typeof perPage !== 'number' || !Number.isInteger(perPage) || perPage < 1)) {
    throw new InvalidTaxonomyError('Taxonomy pages: `perPage` must be a whole number, 1 or more, e.g. 10.');
  }

  const metadata = validateTermMetadata(Reflect.get(pages ?? {}, 'metadata'), messages);
  const index: unknown = typeof pages === 'object' && pages !== null ? Reflect.get(pages, 'index') : undefined;

  if (index !== undefined && (typeof index !== 'string' || !isValidName(index))) {
    throw new InvalidTaxonomyError('Taxonomy pages: `index` must be a lowercase URL segment, e.g. "author-listing".');
  }

  if (index !== undefined && perPage === undefined) {
    throw new InvalidTaxonomyError(
      'Taxonomy pages: `index` needs `perPage`: only a paginated term has an index, its entries beyond the page.',
    );
  }

  const indexed: unknown = typeof pages === 'object' && pages !== null ? Reflect.get(pages, 'indexed') : undefined;

  if (indexed !== undefined && typeof indexed !== 'boolean') {
    throw new InvalidTaxonomyError('Taxonomy pages: `indexed` must be a boolean.');
  }

  const llms: unknown = Reflect.get(pages ?? {}, 'llms');

  if (llms !== undefined && typeof llms !== 'boolean') {
    throw new InvalidTaxonomyError('Taxonomy pages: `llms` must be a boolean.');
  }

  if (llms === true && metadata?.title === undefined) {
    throw new InvalidTaxonomyError(
      'Taxonomy pages: `llms` needs `metadata.title`, the messages field naming a term, e.g. { title: "label" }.',
    );
  }

  const root = validateRoot(Reflect.get(pages ?? {}, 'root'), metadata);

  const rawCollections: unknown =
    typeof pages === 'object' && pages !== null ? Reflect.get(pages, 'collections') : undefined;

  let collections: readonly string[] | undefined;

  if (rawCollections !== undefined) {
    if (
      !Array.isArray(rawCollections) ||
      rawCollections.length === 0 ||
      !rawCollections.every((entry): entry is string => typeof entry === 'string' && entry.trim() !== '')
    ) {
      throw new InvalidTaxonomyError('Taxonomy pages: `collections` must be a non-empty list of collection names.');
    }

    collections = Object.freeze([...rawCollections]);
  }

  return Object.freeze({
    base,
    ...(typeof perPage === 'number' ? { perPage } : {}),
    ...(typeof index === 'string' ? { index } : {}),
    ...(metadata === undefined ? {} : { metadata }),
    ...(indexed === false ? { indexed: false } : {}),
    ...(llms === true ? { llms: true } : {}),
    ...(root === undefined ? {} : { root }),
    ...(collections === undefined ? {} : { collections }),
  });
}

const LIST_FLAGS = ['counts', 'indexed', 'llms'] as const satisfies readonly (keyof TermListOptions)[];
const LIST_TEXTS = ['title', 'description'] as const satisfies readonly (keyof TermListOptions)[];

/** `pages.root`: one of its names, or the options of the list. */
function validateRoot(root: unknown, metadata: TermPages['metadata']): TermPages['root'] {
  if (root === undefined || root === 'list' || root === 'own' || root === 'none') return root;

  if (typeof root !== 'object' || root === null || Array.isArray(root))
    throw new InvalidTaxonomyError(
      'Taxonomy pages: `root` must be "list", "own", "none", or the options of the list, e.g. { counts: false }.',
    );

  const options: { -readonly [K in keyof TermListOptions]: TermListOptions[K] } = {};

  for (const name of Object.keys(root)) {
    const value: unknown = Reflect.get(root, name);
    const flag = LIST_FLAGS.find((known) => known === name);
    const text = LIST_TEXTS.find((known) => known === name);

    if (value === undefined) continue;

    if (flag !== undefined && typeof value === 'boolean') options[flag] = value;
    else if (text !== undefined && typeof value === 'string' && value.trim() !== '') options[text] = value;
    else
      throw new InvalidTaxonomyError(
        `Taxonomy pages: \`root\` takes ${LIST_FLAGS.map((known) => `\`${known}\``).join(', ')}, each a boolean, and ${LIST_TEXTS.map((known) => `\`${known}\``).join(', ')}, each a message key.`,
      );
  }

  if (options.llms === true && (options.title === undefined || metadata?.title === undefined))
    throw new InvalidTaxonomyError(
      'Taxonomy pages: `root.llms` needs `root.title`, a message key, and `metadata.title`, the messages field naming a term.',
    );

  return Object.freeze(options);
}

/**
 * The options of a taxonomy's list of terms, its defaults filled in.
 *
 * @param pages - The taxonomy's pages.
 * @returns The options, or `undefined` when nothing of ours is at the root of its pages.
 *
 * @example
 * termListOptionsOf({ base: 'tags', root: 'list' }); // { counts: true, indexed: false, llms: false }
 */
export function termListOptionsOf(
  pages: TermPages | null | undefined,
): (TermListOptions & Required<Pick<TermListOptions, 'counts' | 'indexed' | 'llms'>>) | undefined {
  const root = pages?.root;

  if (root === undefined || root === 'own' || root === 'none') return undefined;

  return { counts: true, indexed: false, llms: false, ...(root === 'list' ? {} : root) };
}

/** `pages.metadata`: some of the taxonomy's messages fields, for what machines read of its term pages. */
function validateTermMetadata(metadata: unknown, messages: readonly string[]): TermPages['metadata'] {
  if (metadata === undefined) return undefined;

  if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata))
    throw new InvalidTaxonomyError(
      'Taxonomy pages: `metadata` must name messages fields, e.g. { description: "bio" }.',
    );

  const fieldOf = (name: 'title' | 'description'): string | undefined => {
    const field: unknown = Reflect.get(metadata, name);

    if (field === undefined || (typeof field === 'string' && messages.includes(field))) return field;

    throw new InvalidTaxonomyError(
      `Taxonomy pages: \`metadata.${name}\` must be one of its messages fields (${messages.join(', ') || 'none declared'}): declare it in \`messages\`.`,
    );
  };

  const title = fieldOf('title');
  const description = fieldOf('description');

  return Object.freeze({
    ...(title === undefined ? {} : { title }),
    ...(description === undefined ? {} : { description }),
  });
}

/** The list form of a taxonomy: `Array.isArray` does not narrow a readonly array out of the union, a guard does. */
const isTermList = (input: readonly string[] | Readonly<Record<string, unknown>>): input is readonly string[] =>
  Array.isArray(input);

/**
 * Declares a taxonomy: a closed list of terms the frontmatter references (tags, authors).
 *
 * @param terms - The terms, as a list, or as a record of terms with their pure data (an author's avatar…).
 * @param options - Message fields each term requires in every locale, term pages (`pages: { base }`), and the
 *   collection holding each term's content (`content`).
 * @returns The frozen declaration; the caller's data is deep-copied, never frozen in place.
 * @throws {InvalidTaxonomyError} On an invalid declaration: no term, an empty term, a duplicate, invalid message
 *   fields, or, when the taxonomy has pages, an invalid base, a term that is not a valid URL segment, a page size
 *   that is not a whole number of 1 or more or a `metadata.description` that is not one of its messages fields;
 *   `content` without pages, or not a collection's name.
 *
 * @example
 * defineTaxonomy(['guide', 'release'], { messages: ['label'] });
 * defineTaxonomy({ gustave: { avatar: '/authors/gustave.svg' } }, { messages: ['name', 'bio'], pages: { base: 'authors' } });
 */
export function defineTaxonomy<const T extends string>(
  terms: readonly T[],
  options?: TaxonomyOptions,
): Taxonomy<T, null>;
export function defineTaxonomy<const R extends Readonly<Record<string, unknown>>>(
  terms: R,
  options?: TaxonomyOptions,
): Taxonomy<keyof R & string, R>;
export function defineTaxonomy(
  input: readonly string[] | Readonly<Record<string, unknown>>,
  options: TaxonomyOptions = {},
): Taxonomy {
  const isList = isTermList(input);
  const terms = isTermList(input) ? [...input] : Object.keys(input);

  validate(terms);
  const messages = options.messages ?? [];
  const problem = messages.length === 0 ? undefined : messageFieldsProblem(messages);

  if (problem !== undefined) throw new InvalidTaxonomyError(`Taxonomy messages: ${problem}.`);

  const content: unknown = options.content ?? null;

  if (content !== null) {
    if (typeof content !== 'string' || !/^[a-z][a-zA-Z0-9]*$/.test(content))
      throw new InvalidTaxonomyError('Taxonomy content: name the collection holding it, e.g. "authorBios".');

    if (options.pages === undefined)
      throw new InvalidTaxonomyError('Taxonomy content is shown on the term pages: declare `pages` too.');
  }

  const ordered: unknown = options.ordered ?? null;

  if (ordered !== null && (typeof ordered !== 'string' || ordered.trim() === ''))
    throw new InvalidTaxonomyError(
      'Taxonomy ordered: name the frontmatter field holding the reading order, e.g. "seriesOrder".',
    );

  return Object.freeze({
    terms: Object.freeze(terms),
    data: isList ? null : frozenCopy(input),
    messages: Object.freeze([...messages]),
    pages: validatePages(options.pages, terms, messages),
    content,
    ordered,
  });
}
