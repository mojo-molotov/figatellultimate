/**
 * The project's configuration: one declaration of everything, as data, readable without running the app.
 *
 * Layers of core, each importing only those before it (checked by dependency-cruiser):
 *     shared ──> declarations ──> paths ──> messages ──> content ──> config
 *
 * Key design decisions:
 *     - Config is data: locales, collections and taxonomies are declared once, serializable; `define*` builders
 *       validate and freeze each part, so that an invalid declaration fails at once, where it is written.
 *     - Core throws only for an invalid configuration or a broken caller contract; every content problem is a
 *       diagnostic.
 *     - The routes are a choice the config states: `splitRoutes` is required, never
 *       defaulted, since each choice has a cost the other avoids (one route ships every page kind's client code to
 *       every page; split routes forbid a page under another route's prefix). Split, every page is checked to be served
 *       (`content/routes.ts`).
 *     - Entries are `.mdx` files unless `extensions` says otherwise, opt-in: a project choosing Markdown lists `.md`,
 *       so that a stray `README.md` in a content folder never becomes a page by surprise.
 *
 * Invariants, checked by `config.test.ts`:
 *     - Every invalid configuration throws `InvalidConfigError` with what to fix.
 */
import { matchesReservation, type Collection } from './declarations/collection.js';
import { codeGroupMarkerConflict, type MdxCodeGroup } from './declarations/code-groups.js';
import { DEFAULT_MDX_EVALUATION } from './declarations/mdx-evaluation.js';
import type { Locales } from './declarations/locales.js';
import type { ContentSource, MdxEvaluation } from './content/ports.js';

export type { MdxEvaluation } from './content/ports.js';
import type { Taxonomy } from './declarations/taxonomy.js';
import { DEFAULT_EXTENSIONS } from './paths/parse/context.js';
import { InvalidUrlOptionsError, resolveUrlOptions, type UrlOptions } from './paths/url.js';
import { FigatellultimateError } from './shared/errors.js';
import { ok } from './shared/result.js';

/** Thrown by `defineConfig` on an invalid configuration (invalid configuration is the only case where core throws). */
export class InvalidConfigError extends FigatellultimateError {
  override readonly name = 'InvalidConfigError';

  constructor(message: string, options?: ErrorOptions) {
    super('invalid-config', message, options);
  }
}

/** The single declaration of a figatellultimate project (`figatellultimate.config.ts`). */
export interface FigatellultimateConfig {
  readonly locales: Locales;
  readonly collections: Readonly<Record<string, Collection>>;
  readonly taxonomies?: Readonly<Record<string, Taxonomy>>;
  readonly urls?: UrlOptions;
  readonly source: ContentSource;
  /** Message modules: one `<locale>.ts` per declared locale in `directory`; `runtime` types an adapter. */
  readonly messages?: MessagesOptions;
  /** Client components made available to MDX through the generated registry. */
  readonly mdx?: MdxOptions;
  /** Output folder of the codegen, relative POSIX path from the config file. Default: `.figatellultimate`. */
  readonly output?: string;
  /**
   * The folder the app serves its files from at the site's root (Next's, Vite's, Astro's `public`), relative POSIX
   * path from the config file: where the content's local images (`/covers/map.png`) must exist. Default: `public`.
   */
  readonly publicDirectory?: string;
  /** The generated navigation: which collections, in which order, how deep. */
  readonly navigation?: readonly NavigationItem[];
  /** Optional local-search indexing configuration (e.g. named search filter scopes). */
  readonly search?: SearchConfigOptions;
  /**
   * The extensions of a content file (`['.mdx', '.md']`); any other file is ignored. A `.md` file is still compiled as
   * MDX by the content tool. Default: `['.mdx']`.
   */
  readonly extensions?: readonly string[];
  /**
   * How the app routes its pages, a choice the config must state: `false`, one catch-all route serving every page;
   * `true`, a route per base (`routesOf`), each page then checked to be served by its own (`route-shadowed`).
   */
  readonly splitRoutes: boolean;
}

/** One declared local-search filter scope: a collection, optionally narrowed by key patterns. */
export interface SearchFilterRule {
  /** Declared, mounted and searchable collection name. */
  readonly collection: string;
  /** Entry keys or key prefixes (`'docs/*'`, descendants only) included in this scope; omit for the whole collection. */
  readonly include?: readonly string[];
  /** Entry keys or key prefixes (`'archive'`, `'legal/*'`) excluded from this scope. */
  readonly exclude?: readonly string[];
}

/** Local-search indexing options declared in `figatellultimate.config.ts`. */
export interface SearchConfigOptions {
  /**
   * Named search filter scopes indexed as Pagefind `scope` filters, e.g.
   * `{ docs: { collection: 'pages', include: ['docs', 'docs/*'] }, blog: { collection: 'blog' } }`.
   */
  readonly filters?: Readonly<Record<string, SearchFilterRule>>;
}

/**
 * Returns the declared search filter scopes matching an entry, in declaration order.
 *
 * @param filters - The `search.filters` map from `figatellultimate.config.ts`, if any.
 * @param entry - The entry's collection name and locale-independent key.
 * @returns Matching scope names, empty when no filter is declared or none matches.
 *
 * @example
 * searchScopesOf({ docs: { collection: 'pages', include: ['docs', 'docs/*'] } }, { collection: 'pages', key: 'docs/search' });
 * // ['docs']
 */
export function searchScopesOf(
  filters: Readonly<Record<string, SearchFilterRule>> | undefined,
  entry: { readonly collection: string; readonly key: string },
): readonly string[] {
  if (filters === undefined) return [];

  const matched: string[] = [];

  for (const [name, rule] of Object.entries(filters)) {
    if (rule.collection !== entry.collection) continue;

    if (rule.include !== undefined && !rule.include.some((pattern) => matchesReservation(entry.key, pattern))) continue;

    if (rule.exclude?.some((pattern) => matchesReservation(entry.key, pattern)) === true) continue;

    matched.push(name);
  }

  return matched;
}

/** One collection of the navigation. */
export interface NavigationItem {
  readonly collection: string;
  /** Levels of folders shown as sections; `0`: only the entries at the collection's root. */
  readonly depth: number;
  /** A message key of the app (checked against the reference messages): the collection becomes one section. */
  readonly label?: string;
  /** `false`: its sections are plain links to their page, not menus; a section without a page keeps its menu. */
  readonly menus?: boolean;
  /**
   * Entries left out of the navigation (a page the footer links, never the navbar), by key or key prefix (`'legal/*'`,
   * its descendants), as `reserved` takes them: still mounted, in the sitemap and the search.
   */
  readonly exclude?: readonly string[];
}

/**
 * Where the messages live: the folder of one module per locale, and the app's schema module.
 *
 */
export interface MessagesOptions {
  /** Relative POSIX folder from the config file. */
  readonly directory: string;
  /** The runtime adapter whose translator the generated types register. */
  readonly runtime?: 'use-intl';
  /**
   * The app's message schema, a module of the folder (e.g. `schema.ts`) spreading the generated `skeleton`.
   * figatellultimate never loads it: it imports the generated output.
   */
  readonly schema?: string;
}

/** Custom MDX client components and the bundler runtime used by their generated wrappers. */
export interface MdxOptions {
  readonly runtime: 'next';
  /** By MDX tag. A string names a module exporting the component under the tag's name. */
  readonly clientComponents: Readonly<Record<string, string | MdxClientComponent>>;
  /** Code tab groups by name; their labels become required messages under `codeGroups`. */
  readonly codeGroups?: Readonly<Record<string, MdxCodeGroup>> | undefined;
  /** Limits of the isolated evaluation. Defaults: 100 ms and 32 MiB per expression. */
  readonly evaluation?: MdxEvaluation | undefined;
  /** How code blocks are colored, handed to the highlighter in the content tool's configuration. */
  readonly highlight?: MdxHighlight | undefined;
}

/** The coloring of code blocks. */
export interface MdxHighlight {
  /** Default: `'auto'`. */
  readonly languages?: MdxHighlightLanguages | undefined;
}

/**
 * The languages the highlighter loads: every one it has (`'auto'`), those the compiled pages use (`'auto-optimized'`),
 * or a fixed list of distinct names.
 */
export type MdxHighlightLanguages = 'auto' | 'auto-optimized' | readonly string[];

/** A client component with an explicit export name or rendering mode. */
export interface MdxClientComponent {
  /** Module path starting with `./`, relative to the config file, or a package specifier. */
  readonly from: string;
  /** Export to use, including `default`. Defaults to the MDX tag's name. */
  readonly export?: string;
  /** Set to `false` for a component that requires the browser. The default prerenders the component. */
  readonly ssr?: boolean;
}

/** First line of every generated file: the writer only ever removes files that start with it. */
export const GENERATED_HEADER = '// Generated by figatellultimate.';

const IDENTIFIER = /^[a-z][a-zA-Z0-9]*$/;
const JSX_NAME = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;
const CODE_GROUP_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_COLLECTION_NAMES = new Set(['locales', 'urls', 'navigation', 'taxonomies', 'terms', 'messages', 'site']);
const DEFAULT_OUTPUT = '.figatellultimate';
const DEFAULT_PUBLIC_DIRECTORY = 'public';

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// A declaration with its `never` return: a call narrows the checked value afterwards, no assertion needed.
function fail(problem: string): never {
  throw new InvalidConfigError(`Invalid figatellultimate config: ${problem}.`);
}

/** A relative POSIX folder inside the project (no absolute path, no drive, no `.`, no `..`). */
const isProjectFolder = (value: unknown): value is string =>
  typeof value === 'string' &&
  value !== '' &&
  !value.startsWith('/') &&
  !/^[A-Za-z]:/.test(value) &&
  !value.includes('\\') &&
  value.split('/').every((part) => part !== '..' && part !== '.' && part !== '');

/** Values built by core's `define*` functions are frozen: a plain object literal is not accepted in their place. */
const isFrozenRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  isRecord(value) && Object.isFrozen(value);

function validateHighlight(highlight: unknown): void {
  if (!isRecord(highlight)) fail('`mdx.highlight` must be an object');

  const { languages } = highlight;

  if (languages === undefined || languages === 'auto' || languages === 'auto-optimized') return;

  if (!Array.isArray(languages) || languages.length === 0)
    fail('`mdx.highlight.languages` must be "auto", "auto-optimized" or a list of languages');

  if (!languages.every((language) => typeof language === 'string' && language.trim() !== ''))
    fail('`mdx.highlight.languages` must hold language names only');

  if (new Set(languages).size !== languages.length) fail('`mdx.highlight.languages` contains a duplicate language');
}

function validateMdx(mdx: unknown, collections: Readonly<Record<string, unknown>>): void {
  if (!isRecord(mdx) || mdx['runtime'] !== 'next') fail('`mdx.runtime` must be "next"');

  const { clientComponents } = mdx;

  if (!isRecord(clientComponents)) fail('`mdx.clientComponents` must map MDX tag names to their modules');

  if (Object.hasOwn(collections, 'mdx')) fail('the collection name "mdx" is reserved when `mdx` is configured');

  for (const [name, component] of Object.entries(clientComponents)) {
    if (!JSX_NAME.test(name)) fail(`\`mdx.clientComponents\`: "${name}" must be a JSX name`);

    const options = isRecord(component) ? component : { from: component };
    const { from, export: exportedName, ssr } = options;

    if (typeof from !== 'string' || from.includes(':') || !isProjectFolder(from.replace(/^\.\//, '')))
      fail(`\`mdx.clientComponents.${name}\`: use a module path starting with "./" or a package specifier`);

    if (exportedName !== undefined && (typeof exportedName !== 'string' || !JSX_NAME.test(exportedName)))
      fail(`\`mdx.clientComponents.${name}.export\` must name a module export`);

    if (ssr !== undefined && typeof ssr !== 'boolean') fail(`\`mdx.clientComponents.${name}.ssr\` must be a boolean`);
  }

  const evaluation = mdx['evaluation'];

  if (evaluation !== undefined) {
    if (!isRecord(evaluation)) fail('`mdx.evaluation` must be an object');

    for (const name of ['timeoutMs', 'memoryLimitMb'] as const) {
      const value = evaluation[name];

      if (value !== undefined && (typeof value !== 'number' || !Number.isInteger(value) || value <= 0))
        fail(`\`mdx.evaluation.${name}\` must be a positive integer`);

      if (name === 'memoryLimitMb' && typeof value === 'number' && value < 8)
        fail('`mdx.evaluation.memoryLimitMb` must be at least 8 (the V8 minimum)');
    }
  }

  if (mdx['highlight'] !== undefined) validateHighlight(mdx['highlight']);

  const { codeGroups } = mdx;

  if (codeGroups === undefined) return;

  if (!isRecord(codeGroups)) fail('`mdx.codeGroups` must map group names to their tabs');

  const validated: Record<string, { readonly tabs: readonly string[] }> = {};

  for (const [group, declaration] of Object.entries(codeGroups)) {
    if (!CODE_GROUP_NAME.test(group)) fail(`\`mdx.codeGroups\`: "${group}" must be a lowercase kebab-case name`);

    if (!isRecord(declaration) || !Array.isArray(declaration['tabs']) || declaration['tabs'].length === 0)
      fail(`\`mdx.codeGroups.${group}.tabs\` must list at least one fence marker`);

    const tabs: unknown[] = declaration['tabs'];

    if (tabs.some((tab) => typeof tab !== 'string' || !CODE_GROUP_NAME.test(tab)))
      fail(`\`mdx.codeGroups.${group}.tabs\` must contain lowercase kebab-case markers only`);

    if (new Set(tabs).size !== tabs.length) fail(`\`mdx.codeGroups.${group}.tabs\` contains a duplicate marker`);

    if (declaration['remembered'] !== undefined && typeof declaration['remembered'] !== 'boolean')
      fail(`\`mdx.codeGroups.${group}.remembered\` must be a boolean`);

    validated[group] = { tabs: tabs.map(String) };
  }

  const conflict = codeGroupMarkerConflict(validated);

  if (conflict !== undefined)
    fail(
      `\`mdx.codeGroups\`: marker "${conflict.marker}" belongs to both "${conflict.first}" and ` +
        `"${conflict.second}"`,
    );
}

/**
 * A taxonomy's content collection: declared, unmounted (its entries are shown on the term pages, never on pages of
 * their own), and keyed by term alone (an optional locale, then the slug).
 */
function contentProblem(taxonomy: string, name: string, collection: unknown): void {
  const where = `taxonomy "${taxonomy}": content "${name}"`;

  if (!isRecord(collection)) fail(`${where} is not a declared collection: declare it in \`collections\``);

  if (collection['mounted'] !== false) fail(`${where} must be unmounted: add \`mounted: false\` to the collection`);

  const grammar = collection['grammar'];

  const keyedByTerm =
    Array.isArray(grammar) &&
    grammar.every((part: unknown) => isRecord(part) && (part['kind'] === 'locale' || part['kind'] === 'slug'));

  if (!keyedByTerm) fail(`${where} must be keyed by term: its grammar is \`[locale(), slug()]\``);
}

function validate(config: unknown): asserts config is FigatellultimateConfig {
  if (!isRecord(config)) fail('the default export must be an object (use defineConfig)');

  const {
    locales,
    collections,
    taxonomies,
    urls,
    source,
    output,
    publicDirectory,
    messages,
    mdx,
    navigation,
    search,
    extensions,
    splitRoutes,
  } = config;

  if (typeof splitRoutes !== 'boolean')
    fail(
      '`splitRoutes` must say how the app routes its pages: `false` for one route serving every page (one catch-all), ' +
        '`true` for a route per base (a route for the blog, one for the authors…), each page then checked to be ' +
        'served by its own',
    );

  if (
    extensions !== undefined &&
    (!Array.isArray(extensions) ||
      extensions.length === 0 ||
      !extensions.every((extension) => typeof extension === 'string' && /^\.[a-z0-9]+$/.test(extension)) ||
      new Set(extensions).size !== extensions.length)
  )
    fail('`extensions` must list distinct lowercase extensions with their dot, e.g. [".mdx", ".md"]');

  if (!isFrozenRecord(locales) || !Array.isArray(locales['list'])) fail('`locales` must be made with defineLocales()');

  if (!isRecord(collections) || Object.keys(collections).length === 0)
    fail('`collections` must declare at least one collection');

  const entries = new Map<string, string>();

  // Each collection has its own generated folder: macOS and Windows take `blogPosts` and `blogposts` for the same one.
  const folders = new Map(
    [...RESERVED_COLLECTION_NAMES, ...(mdx === undefined ? [] : ['mdx'])].map((name) => [name.toLowerCase(), name]),
  );

  const typeName = (name: string): string => `${name.charAt(0).toUpperCase()}${name.slice(1)}`;

  for (const [name, collection] of Object.entries(collections)) {
    if (!IDENTIFIER.test(name)) fail(`collection name "${name}" must be a camelCase identifier`);

    if (RESERVED_COLLECTION_NAMES.has(name)) fail(`collection name "${name}" is reserved by generated output modules`);

    const sameFolder = folders.get(name.toLowerCase());

    if (sameFolder !== undefined && sameFolder !== name)
      fail(
        `collection name "${name}" differs from "${sameFolder}" by its case only: both would be generated in the same ` +
          'folder on macOS and Windows',
      );

    folders.set(name.toLowerCase(), name);

    if (!isFrozenRecord(collection) || !Array.isArray(collection['grammar'])) {
      fail(`collection "${name}" must be made with defineCollection()`);
    }

    const entry = collection['entry'];

    if (typeof entry === 'string') {
      const previous = entries.get(entry);

      if (previous !== undefined)
        fail(`collections "${previous}" and "${name}" share the entry name "${entry}": each collection needs its own`);

      entries.set(entry, name);
    }
  }

  if (taxonomies !== undefined) {
    if (!isRecord(taxonomies)) fail('`taxonomies` must be an object');

    const termBases = new Map<string, string>();

    for (const [name, taxonomy] of Object.entries(taxonomies)) {
      if (!IDENTIFIER.test(name)) fail(`taxonomy "${name}" must be a camelCase identifier`);

      if (!isFrozenRecord(taxonomy) || !Array.isArray(taxonomy['terms']))
        fail(`taxonomy "${name}" must be made with defineTaxonomy()`);

      // A term page's `collection` in the mounted URLs is its taxonomy's name: never a collection's too.
      if (isRecord(taxonomy['pages']) && Object.hasOwn(collections, name))
        fail(`taxonomy "${name}" has pages: it cannot share its name with a collection`);

      if (isRecord(taxonomy['pages']) && typeof taxonomy['pages']['base'] === 'string') {
        const base = taxonomy['pages']['base'];
        const previous = termBases.get(base);

        if (previous !== undefined)
          fail(`taxonomies "${previous}" and "${name}" share the pages base "${base}": each needs its own`);

        termBases.set(base, name);
      }

      const listed = isRecord(taxonomy['pages']) ? taxonomy['pages']['collections'] : undefined;

      for (const collection of Array.isArray(listed) ? listed : [])
        if (typeof collection !== 'string' || !Object.hasOwn(collections, collection))
          fail(
            `taxonomy "${name}": \`pages.collections\` names "${String(collection)}", which \`collections\` does not ` +
              'declare: its pages would list none of its entries',
          );

      const content = taxonomy['content'];

      if (typeof content === 'string')
        contentProblem(name, content, Object.hasOwn(collections, content) ? collections[content] : undefined);
    }
  }

  const generatedCollisions = [
    ...Object.keys(collections).flatMap((collection) => [
      `${typeName(collection)}Folder`,
      `${typeName(collection)}Subfolder`,
    ]),
    ...Object.entries(isRecord(taxonomies) ? taxonomies : {}).flatMap(([taxonomy, declaration]) =>
      isRecord(declaration) && declaration['pages'] !== null && declaration['pages'] !== undefined
        ? [`${typeName(taxonomy)}TermPage`, `${typeName(taxonomy)}Term`, `${typeName(taxonomy)}TermList`]
        : [`${typeName(taxonomy)}TermPage`],
    ),
  ];

  for (const [name, collection] of Object.entries(collections)) {
    if (!isRecord(collection)) continue;

    const entry = collection['entry'];

    if (typeof entry !== 'string') continue;

    const generated = typeName(entry);

    if (generatedCollisions.includes(generated)) {
      fail(`collection "${name}": entry name "${entry}" collides with generated type "${generated}"`);
    }
  }

  // A reference names a declared taxonomy: an undeclared one is the config's mistake, told here, never a crash later.
  for (const [name, collection] of Object.entries(collections)) {
    const references = isRecord(collection) ? collection['references'] : undefined;

    for (const [field, taxonomy] of Object.entries(isRecord(references) ? references : {})) {
      if (typeof taxonomy !== 'string' || !isRecord(taxonomies) || !Object.hasOwn(taxonomies, taxonomy))
        fail(
          `collection "${name}": field "${field}" references the taxonomy "${String(taxonomy)}", which \`taxonomies\` ` +
            'does not declare',
        );
    }
  }

  if (urls !== undefined) {
    // The URL builder's own checks, read as the config's: an option it rejects is the config's to fix.
    try {
      resolveUrlOptions(urls);
    } catch (error) {
      if (!(error instanceof InvalidUrlOptionsError)) throw error;

      fail(`\`urls\`: ${error.message.replace(/\.$/, '')}`);
    }
  }

  if (!isRecord(source) || typeof source['directories'] !== 'function' || typeof source['documents'] !== 'function') {
    fail('`source` must implement the ContentSource port (directories() and documents())');
  }

  if (output !== undefined && !isProjectFolder(output))
    fail('`output` must be a relative POSIX folder inside the project');

  if (publicDirectory !== undefined && !isProjectFolder(publicDirectory))
    fail('`publicDirectory` must be a relative POSIX folder inside the project, e.g. "public"');

  if (messages !== undefined) {
    if (!isRecord(messages) || !isProjectFolder(messages['directory'])) {
      fail('`messages.directory` must be a relative POSIX folder inside the project');
    }

    const runtime = messages['runtime'];

    if (runtime !== undefined && runtime !== 'use-intl') fail('`messages.runtime` must be "use-intl" when given');

    const schema = messages['schema'];

    if (schema !== undefined) {
      const name =
        typeof schema === 'string' && /^[^/\\]+\.ts$/.test(schema) && !schema.endsWith('.d.ts')
          ? schema.slice(0, -3)
          : fail('`messages.schema` must be a TypeScript module of the messages folder, e.g. "schema.ts"');

      if (locales['list'].includes(name)) fail(`\`messages.schema\` cannot be named after the locale "${name}"`);
    }
  }

  if (messages !== undefined) validateFolderTitles(collections);

  if (navigation !== undefined) validateNavigation(navigation, collections, messages !== undefined);

  if (search !== undefined) validateSearch(search, collections);

  if (mdx !== undefined) validateMdx(mdx, collections);
}

const KEY_PATTERN = /^[^/*][^*]*?(?:\/\*)?$/;

function validateSearch(search: unknown, collections: Readonly<Record<string, unknown>>): void {
  if (!isRecord(search)) fail('`search` must be an object');

  const { filters } = search;

  if (filters === undefined) return;

  if (!isRecord(filters)) fail('`search.filters` must map filter names to { collection, include?, exclude? }');

  for (const [name, rule] of Object.entries(filters)) {
    if (!CODE_GROUP_NAME.test(name)) fail(`search.filters: "${name}" must use lowercase letters, digits and dashes`);

    if (!isRecord(rule)) fail(`search.filters.${name} must be an object { collection, include?, exclude? }`);

    const { collection: key, include, exclude } = rule;
    const collection = typeof key === 'string' ? collections[key] : undefined;

    if (typeof key !== 'string' || !isRecord(collection) || !Array.isArray(collection['grammar']))
      fail(`search.filters.${name}: unknown collection "${String(key)}"`);

    if (collection['mounted'] === false)
      fail(`search.filters.${name}: collection "${key}" is unmounted and cannot be filtered in search`);

    if (collection['searchable'] === false)
      fail(`search.filters.${name}: collection "${key}" has searchable: false and cannot be filtered in search`);

    if (
      include !== undefined &&
      (!Array.isArray(include) ||
        include.length === 0 ||
        !include.every((pattern) => typeof pattern === 'string' && KEY_PATTERN.test(pattern)))
    )
      fail(`search.filters.${name}: include must list non-empty entry keys or prefixes (e.g. ['docs', 'docs/*'])`);

    if (
      exclude !== undefined &&
      (!Array.isArray(exclude) || !exclude.every((pattern) => typeof pattern === 'string' && KEY_PATTERN.test(pattern)))
    )
      fail(`search.filters.${name}: exclude must list entry keys or prefixes (e.g. ['archive', 'legal/*'])`);
  }
}

function validateFolderTitles(collections: Readonly<Record<string, unknown>>): void {
  for (const [name, collection] of Object.entries(collections)) {
    if (!isRecord(collection)) continue;

    const folderPages = collection['folderPages'];

    if (!isRecord(folderPages)) continue;

    const levels = Array.isArray(folderPages['levels'])
      ? folderPages['levels'].filter((level): level is string => typeof level === 'string')
      : [];

    const grammar = Array.isArray(collection['grammar']) ? collection['grammar'] : [];

    const namedSegments = grammar.flatMap((part) =>
      isRecord(part) && part['kind'] === 'segment' && typeof part['name'] === 'string' ? [part['name']] : [],
    );

    // Every folder level plus the immediate child segment shown in its `subfolders[].label` needs a `title` message.
    const required = new Set<string>(levels);

    if (folderPages['root'] === true && namedSegments[0] !== undefined) required.add(namedSegments[0]);

    for (const level of levels) {
      const next = namedSegments[namedSegments.indexOf(level) + 1];

      if (next !== undefined) required.add(next);
    }

    const messages = collection['messages'];

    for (const level of required) {
      const fields = isRecord(messages) ? messages[level] : undefined;

      if (!Array.isArray(fields) || !fields.includes('title')) {
        fail(
          `collection "${name}": folderPages level "${level}" needs a "title" message ` +
            `(messages: { ${level}: ['title'] })`,
        );
      }
    }
  }
}

/**
 * The named folder levels a navigation depth reaches: a segment is one level, a rest segment all the others.
 * It reads the grammar as untrusted data: the config comes from a user file.
 */
function reachedSegments(grammar: readonly unknown[], depth: number): string[] {
  const reached: string[] = [];
  let level = 0;

  for (const part of grammar) {
    if (level >= depth) break;

    if (!isRecord(part) || typeof part['name'] !== 'string') continue;

    if (part['kind'] === 'segment') {
      reached.push(part['name']);
      level += 1;
    } else if (part['kind'] === 'rest') {
      reached.push(part['name']);
      level = depth;
    }
  }

  return reached;
}

function validateNavigation(
  navigation: unknown,
  collections: Readonly<Record<string, unknown>>,
  hasMessages: boolean,
): void {
  if (!Array.isArray(navigation)) fail('`navigation` must be a list of { collection, depth }');

  const seen = new Set<string>();

  for (const item of navigation) {
    if (!isRecord(item)) fail('`navigation` must be a list of { collection, depth }');

    const { collection: key, depth, label, menus, exclude } = item;
    const collection = typeof key === 'string' ? collections[key] : undefined;

    if (typeof key !== 'string' || !isRecord(collection) || !Array.isArray(collection['grammar']))
      fail(`navigation: unknown collection "${String(key)}"`);

    if (collection['mounted'] === false)
      fail(`navigation: collection "${key}" is unmounted: its entries have no page to link to`);

    if (seen.has(key)) fail(`navigation: collection "${key}" appears twice`);

    seen.add(key);

    if (typeof depth !== 'number' || !Number.isInteger(depth) || depth < 0)
      fail(`navigation: ${key}: depth must be a whole number, 0 or more`);

    if (label !== undefined && (typeof label !== 'string' || label === ''))
      fail(`navigation: ${key}: label must be a message key`);

    if (menus !== undefined && typeof menus !== 'boolean') fail(`navigation: ${key}: menus must be a boolean`);

    if (
      exclude !== undefined &&
      (!Array.isArray(exclude) ||
        !exclude.every((pattern) => typeof pattern === 'string' && /^[^/*][^*]*?(?:\/\*)?$/.test(pattern)))
    )
      fail(`navigation: ${key}: exclude must list entry keys or key prefixes (e.g. ['archive', 'legal/*'])`);

    const metadata = collection['metadata'];

    if (!isRecord(metadata) || metadata['title'] === undefined)
      fail(`navigation: ${key} needs \`metadata.title\`: its entries are labelled by their title`);

    const reached = reachedSegments(collection['grammar'], depth);

    if ((label !== undefined || reached.length > 0) && !hasMessages)
      fail(`navigation: ${key} needs \`messages\` (its labels are messages)`);

    const messages = isRecord(collection['messages']) ? collection['messages'] : {};

    for (const segment of reached) {
      const fields = messages[segment];

      if (!Array.isArray(fields) || !fields.includes('title'))
        fail(`navigation: ${key}: segment "${segment}" needs a "title" message (messages: { ${segment}: ['title'] })`);
    }
  }
}

/**
 * Declares the project: locales, URLs, collections, taxonomies, messages, navigation and the content source.
 *
 * @param config - The configuration, its parts built by core's `define*` functions.
 * @returns The same configuration, validated (also at runtime: it is loaded from a user file) and frozen.
 * @throws {InvalidConfigError} On an invalid configuration, e.g. a navigation item naming an unknown collection, a
 *   taxonomy with pages sharing a collection's name, a taxonomy's content that is not an unmounted collection keyed by
 *   term, a messages folder outside the project.
 *
 * @example
 * // figatellultimate.config.ts
 * export default defineConfig({
 *   locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
 *   collections: { pages, blog },
 *   taxonomies: { tags, authors },
 *   messages: { directory: 'messages', schema: 'schema.ts' },
 *   source: createContentCollectionsSource({ configPath: 'content-collections.ts', projectRoot }),
 * });
 */
export function defineConfig(config: FigatellultimateConfig): FigatellultimateConfig {
  return parseConfig(config);
}

const frozenHighlight = ({ languages = 'auto' }: MdxHighlight): MdxHighlight =>
  Object.freeze({ languages: typeof languages === 'string' ? languages : Object.freeze([...languages]) });

function withEvaluation(source: ContentSource, evaluation: MdxEvaluation): ContentSource {
  const wrapped: ContentSource = {
    evaluation,
    directories: (options) => source.directories(options),
    documents: (options) => source.documents(options),
    ...(typeof source.reads === 'function'
      ? { reads: (collection, sourcePath) => source.reads?.(collection, sourcePath) ?? true }
      : {}),
    ...(typeof source.excludes === 'function'
      ? { excludes: (collection, sourcePath) => source.excludes?.(collection, sourcePath) ?? false }
      : {}),
    ...(typeof source.validate === 'function'
      ? {
          validate: (collection, sourcePath, frontmatter) =>
            source.validate === undefined
              ? Promise.resolve(ok(frontmatter))
              : source.validate(collection, sourcePath, frontmatter),
        }
      : {}),
    ...(typeof source.watch === 'function'
      ? {
          watch: (onChange) =>
            source.watch === undefined ? Promise.resolve({ stop: () => Promise.resolve() }) : source.watch(onChange),
        }
      : {}),
    ...(typeof source.typeSource === 'function'
      ? { typeSource: (collection, fromDirectory) => source.typeSource?.(collection, fromDirectory) }
      : {}),
  };

  return Object.freeze(wrapped);
}

/**
 * `defineConfig` for an untrusted value, such as a config file's default export.
 *
 * @param value - Anything.
 * @returns The configuration, checked then frozen.
 * @throws {InvalidConfigError} When it is not a valid configuration.
 *
 * @example
 * const config = parseConfig((await import(configUrl)).default);
 */
export function parseConfig(value: unknown): FigatellultimateConfig {
  validate(value);
  const config = value;

  const evaluation =
    config.mdx?.evaluation === undefined
      ? undefined
      : Object.freeze({
          timeoutMs: config.mdx.evaluation.timeoutMs ?? DEFAULT_MDX_EVALUATION.timeoutMs,
          memoryLimitMb: config.mdx.evaluation.memoryLimitMb ?? DEFAULT_MDX_EVALUATION.memoryLimitMb,
        });

  return Object.freeze({
    ...config,
    source: evaluation === undefined ? config.source : withEvaluation(config.source, evaluation),
    output: config.output ?? DEFAULT_OUTPUT,
    publicDirectory: config.publicDirectory ?? DEFAULT_PUBLIC_DIRECTORY,
    extensions: Object.freeze([...(config.extensions ?? DEFAULT_EXTENSIONS)]),
    ...(config.mdx === undefined
      ? {}
      : {
          mdx: Object.freeze({
            ...config.mdx,
            ...(evaluation === undefined ? {} : { evaluation }),
            ...(config.mdx.highlight === undefined ? {} : { highlight: frozenHighlight(config.mdx.highlight) }),
            clientComponents: Object.freeze(
              Object.fromEntries(
                Object.entries(config.mdx.clientComponents).map(([name, component]) => [
                  name,
                  typeof component === 'string' ? component : Object.freeze({ ...component }),
                ]),
              ),
            ),
          }),
        }),
    ...(config.navigation === undefined
      ? {}
      : {
          navigation: Object.freeze(
            config.navigation.map((item) =>
              Object.freeze({
                ...item,
                ...(item.exclude === undefined ? {} : { exclude: Object.freeze([...item.exclude]) }),
              }),
            ),
          ),
        }),
    ...(config.search === undefined
      ? {}
      : {
          search: Object.freeze({
            ...(config.search.filters === undefined
              ? {}
              : {
                  filters: Object.freeze(
                    Object.fromEntries(
                      Object.entries(config.search.filters).map(([name, rule]) => [
                        name,
                        Object.freeze({
                          ...rule,
                          ...(rule.include === undefined ? {} : { include: Object.freeze([...rule.include]) }),
                          ...(rule.exclude === undefined ? {} : { exclude: Object.freeze([...rule.exclude]) }),
                        }),
                      ]),
                    ),
                  ),
                }),
          }),
        }),
  });
}
