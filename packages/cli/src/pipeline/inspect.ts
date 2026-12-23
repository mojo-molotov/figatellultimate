/**
 * The map of a project, for `figatellultimate inspect`: what its configuration allows, so that someone who writes
 * content, an agent above all, knows every rule before writing the first file.
 *
 *     figatellultimate.config.ts ──> loadConfig ──> projectMap ──> JSON (`--json`) or text
 *                     source.directories() ────────────^
 *
 * Key design decisions:
 *     - The configuration only, never the content: the answer comes at once whatever the site's size, even when the
 *       content has errors.
 *     - The rules as a writer meets them (the shape of a path, the URL it gives, the terms a field accepts) rather
 *       than the declarations as written, where a grammar is a list of parts to put together.
 *
 * Invariants, checked by `inspect.test.ts`:
 *     - A path written from a collection's shape is an entry, served at the URL its shape gives.
 *
 * Limitations:
 *     - The fields of the frontmatter belong to the content tool's schema, which says nothing of itself: the map names
 *       those the configuration reads (references, draft, metadata).
 */
import {
  createUrlBuilder,
  DEFAULT_EXTENSIONS,
  grammarShape,
  type Collection,
  type FigatellultimateConfig,
  type UrlBuilder,
} from '@figatellultimate/core';

/** A collection, as someone who writes in it needs to know it. */
interface CollectionMap {
  /** Its folder, from the project's root; `null` when the content source names none. */
  readonly directory: string | null;
  /** The shape of its files' paths in that folder, e.g. `<category>/[<locale>/]<slug>.mdx`. */
  readonly path: string;
  /** The shape of its pages' URLs in the default locale, e.g. `/blog/<category>/<slug>`; `null` without pages. */
  readonly url: string | null;
  readonly maxNameLength: number;
  /** Whether each entry must exist in every locale. */
  readonly strictTranslations: boolean;
  /** Where `index` files are refused: segment names, `.` for the collection's root. */
  readonly indexForbiddenUnder: readonly string[];
  /** Keys without an automatic page. */
  readonly reserved: readonly string[];
  /** Keys left out of production. */
  readonly testOnly: readonly string[];
  /** The keys exposed to LLMs, and the frontmatter field that keeps an entry out; `null` when none is. */
  readonly llms: Collection['llms'];
  /** The frontmatter fields holding terms, each with its taxonomy. */
  readonly references: Readonly<Record<string, string>>;
  /** The frontmatter field marking a draft. */
  readonly draft: string | null;
  /** The frontmatter fields a translation takes from the default locale when it leaves them out. */
  readonly shared: readonly string[];
  /** The fields a folder's name must have in every locale's messages, by segment; `$root`, the collection's own page. */
  readonly requiredMessages: Collection['messages'];
  /** What the site's metadata reads, each with its frontmatter field. */
  readonly metadata: Collection['metadata'];
}

/** A project's map: its locales, its naming rule, its collections and its taxonomies. */
export interface ProjectMap {
  readonly locales: {
    readonly list: readonly string[];
    readonly default: string;
    /** `implicit`: the default locale's files have no locale folder. */
    readonly notation: 'implicit' | 'explicit';
    /** What each locale's URLs start with, e.g. `{ fr: '/', en: '/en' }`. */
    readonly homes: Readonly<Record<string, string>>;
  };
  /** How to read the `path` and `url` shapes. */
  readonly legend: Readonly<Record<string, string>>;
  /** What a folder's or a file's name may hold, extension aside. */
  readonly names: string;
  readonly extensions: readonly string[];
  /** The folder of the interface's texts, one file per locale; `null` without any. */
  readonly messages: string | null;
  readonly collections: Readonly<Record<string, CollectionMap>>;
  readonly taxonomies: Readonly<Record<string, TaxonomyMap>>;
  /** What a page's body may use beyond Markdown. */
  readonly mdx: {
    readonly components: readonly string[];
    /** The groups of tabs, each with the markers its code fences take. */
    readonly codeGroups: Readonly<Record<string, readonly string[]>>;
  };
}

/** How to read the shapes, carried by the map itself: whoever reads it may know nothing else of the project. */
const LEGEND = {
  '<name>': 'one folder, or the file for <slug>',
  '<name...>': 'any number of folders, or none',
  '[<locale>/]': 'left out for the default locale',
  index: 'a file named index is served at its folder’s URL',
} as const;

/** A taxonomy: the only terms a reference may hold, and what each needs. */
interface TaxonomyMap {
  readonly terms: readonly string[];
  /** The shape of its terms' URLs in the default locale; `null` without pages. */
  readonly url: string | null;
  /** The fields each term must have in every locale's messages. */
  readonly requiredMessages: readonly string[];
  /** The collection holding a document per term; `null` without one. */
  readonly content: string | null;
  /** The frontmatter field giving an entry's place in its term; `null` when terms have no order. */
  readonly orderField: string | null;
}

/** `/blog/<category>/<subcategory>/<slug>`: the route's parts, in the order the collection composes them. */
function urlShape({ base, route, grammar }: Collection, urls: UrlBuilder): string {
  const shown = (name: string): string =>
    grammar.some((part) => part.kind === 'rest' && part.name === name) ? `<${name}...>` : `<${name}>`;

  const parts = route.map((part) =>
    typeof part === 'string' ? shown(part) : part.names.map(shown).join(part.separator),
  );

  const shape = `/${[base, ...parts].filter((part) => part !== '').join('/')}`;

  return urls.url({ locale: urls.locales.default, route: shape });
}

/**
 * The map of a project.
 *
 * @param config - Its validated configuration.
 * @param directories - Each collection's folder, as the content source gives it.
 * @returns Its locales, its naming rule, its collections and its taxonomies.
 *
 * @example
 * projectMap(config, await config.source.directories()).collections['blog']?.path; // '<category>/[<locale>/]<slug>.mdx'
 */
export function projectMap(config: FigatellultimateConfig, directories: Readonly<Record<string, string>>): ProjectMap {
  const { locales, collections, taxonomies = {}, extensions = DEFAULT_EXTENSIONS, mdx } = config;
  const urls = createUrlBuilder(locales, config.urls);

  return {
    locales: {
      list: locales.list,
      default: locales.default,
      notation: locales.notation,
      homes: Object.fromEntries(locales.list.map((locale) => [locale, urls.url({ locale, route: '/' })])),
    },
    legend: LEGEND,
    names: 'lowercase letters without accents, digits and dashes, not starting with a dash',
    extensions,
    messages: config.messages?.directory ?? null,
    collections: Object.fromEntries(
      Object.entries(collections).map(([name, collection]) => [
        name,
        {
          directory: directories[name] ?? null,
          path: grammarShape(collection.grammar, extensions, locales),
          url: collection.mounted ? urlShape(collection, urls) : null,
          maxNameLength: collection.maxNameLength,
          strictTranslations: collection.strict ?? locales.strict,
          indexForbiddenUnder: [...(collection.indexForbiddenAtRoot ? ['.'] : []), ...collection.indexForbiddenUnder],
          reserved: collection.reserved,
          testOnly: collection.testOnly,
          llms: collection.llms,
          references: collection.references,
          draft: collection.draft,
          shared: collection.shared,
          requiredMessages: collection.messages,
          metadata: collection.metadata,
        },
      ]),
    ),
    taxonomies: Object.fromEntries(
      Object.entries(taxonomies).map(([name, { terms, pages, messages, content, ordered }]) => [
        name,
        {
          terms,
          url: pages === null ? null : urls.url({ locale: locales.default, route: `/${pages.base}/<term>` }),
          requiredMessages: messages,
          content,
          orderField: ordered,
        },
      ]),
    ),
    mdx: {
      components: Object.keys(mdx?.clientComponents ?? {}),
      codeGroups: Object.fromEntries(Object.entries(mdx?.codeGroups ?? {}).map(([name, { tabs }]) => [name, tabs])),
    },
  };
}

/**
 * A project's map as text: a title and its lines per subject.
 *
 * @param map - The map.
 * @returns The blocks to print, in order.
 */
export function mapBlocks(map: ProjectMap): readonly { readonly title: string; readonly lines: readonly string[] }[] {
  const { locales, collections, taxonomies } = map;

  return [
    {
      title: 'Locales',
      lines: [`${locales.list.join(', ')} (default: ${locales.default}, ${locales.notation} notation)`],
    },
    { title: 'Names', lines: [map.names] },
    {
      title: 'Collections',
      lines: Object.entries(collections).flatMap(([name, { directory, path, url, references }]) => [
        name,
        directory === null ? `  ${path} (its folder is not declared)` : `  ${directory}/${path}`,
        `  → ${url ?? 'no page of its own'}`,
        ...Object.entries(references).map(([field, taxonomy]) => `  ${field}: terms of ${taxonomy}`),
      ]),
    },
    ...(Object.keys(taxonomies).length === 0
      ? []
      : [
          {
            title: 'Taxonomies',
            lines: Object.entries(taxonomies).map(([name, { terms }]) => `${name}: ${terms.join(', ')}`),
          },
        ]),
  ];
}
