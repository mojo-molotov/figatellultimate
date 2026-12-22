/**
 * `urls/index`: every mounted page, for one catch-all route (`findByUrl`) or a route per base (`routeParamsOf`,
 * `splitRoutes`). `mountedUrls` lists entries, folder pages and term pages, reserved entries left out, each with its
 * route's base (`routeBase`) and whether it is searchable, indexed and exposed to LLMs. `metadataFields` carries each
 * collection's metadata fields and indexing default. `urlOf` and `segmentsOf` hold the project's URL strategy so that
 * an app never rewrites it. `pageSegment` is the segment of a further page. An entry is exposed to LLMs (`llms`) when
 * its collection's `llms` takes it, its exclusion field is not set and it is indexed; a term's first page is
 * when its taxonomy's `pages.llms` asks for it; a folder page never is.
 */
import {
  exposedToLlms,
  routesOf,
  type FigatellultimateConfig,
  type FolderPage,
  type TermPage,
} from '@figatellultimate/core';
import { VariableDeclarationKind, Writers, type Project } from 'ts-morph';

import { literal, pascal, type CollectionModel } from '../model.js';
import { render, type GeneratedFile } from '../render.js';
import type { PageSeo } from '../seo.js';
import { termTaxonomies } from './terms.js';
import { property, union } from './type-builders.js';

/**
 * `urls/index.ts`: the app's routes, one catch-all or one per base. `findByUrl` finds a mounted entry by its URL,
 * `routeParamsOf` gives a route's static params, `mountedUrls` lists every mounted URL once (reserved entries and
 * unmounted collections excluded),
 * `metadataFields` carries each collection's declared metadata fields so that an app never imports the config at
 * runtime.
 *
 * @param project - The in-memory ts-morph project.
 * @param config - The config: locales, URL strategy, collections.
 * @param models - The collections' models.
 * @param folders - The folder pages, mounted like entries.
 * @param terms - The term pages, mounted like entries.
 * @param seo - Each mounted page's date, indexing and declared canonical (`pageSeo`).
 * @returns The generated file(s), built in memory; nothing is written. It also holds `urlOf` and `segmentsOf`, the
 *   project's URL strategy written once.
 */
export function urlsFile(
  project: Project,
  config: FigatellultimateConfig,
  models: readonly CollectionModel[],
  folders: readonly FolderPage[] = [],
  terms: readonly TermPage[] = [],
  seo: ReadonlyMap<string, PageSeo> = new Map(),
): GeneratedFile[] {
  // An unmounted collection's entries have no URL: never found by URL, never mounted.
  const mounted = models.filter(({ name }) => config.collections[name]?.mounted !== false);

  const withFolders = new Set(
    mounted.filter(({ collection }) => collection.folderPages !== null).map(({ name }) => name),
  );

  // Taxonomies with pages: their name stands for `collection` in a term page's mounted URL.
  const taxonomies = termTaxonomies(config).map(({ name }) => name);
  // The bases a split app routes by: each page's own, the root one `''`.
  const bases = routesOf(config.collections, config.taxonomies ?? {}).map((route) => route.base);
  const baseOf = (collection: string): string => config.collections[collection]?.base ?? '';
  const termBaseOf = (taxonomy: string): string => config.taxonomies?.[taxonomy]?.pages?.base ?? '';

  return render(project, 'urls/index.ts', 'module', (file) => {
    file.addImportDeclaration({
      moduleSpecifier: '../locales/index.js',
      namedImports: [{ name: 'Locale', isTypeOnly: true }, 'isLocale'],
    });

    for (const { name, type } of mounted) {
      const folderImports = withFolders.has(name)
        ? [`find${pascal(name)}FolderByUrl`, { name: `${pascal(name)}Folder`, isTypeOnly: true }]
        : [];

      file.addImportDeclaration({
        moduleSpecifier: `../${name}/index.js`,
        namedImports: [`${name}Index`, `find${type}ByUrl`, { name: type, isTypeOnly: true }, ...folderImports],
      });
    }

    if (taxonomies.length > 0)
      file.addImportDeclaration({
        moduleSpecifier: '../terms/index.js',
        namedImports: taxonomies.flatMap((name) => [
          `find${pascal(name)}TermByUrl`,
          { name: `${pascal(name)}TermPage`, isTypeOnly: true },
        ]),
      });

    const names = mounted.map(({ name }) => literal(name));

    file.addTypeAlias({ name: 'CollectionName', isExported: true, type: union(names) });
    const section = taxonomies.length === 0 ? 'CollectionName' : 'CollectionName | TermTaxonomyName';

    if (taxonomies.length > 0)
      file.addTypeAlias({
        name: 'TermTaxonomyName',
        isExported: true,
        docs: ['The taxonomies with a page per term.'],
        type: union(taxonomies.map(literal)),
      });

    file.addTypeAlias({
      name: 'UrlEntry',
      isExported: true,
      docs: [
        'A mounted page, discriminated by its kind (an entry, a folder page, or a term page), then its collection or taxonomy.',
      ],
      type: union([
        ...taxonomies.map((name) =>
          Writers.objectType({
            properties: [
              property('kind', "'term'"),
              property('taxonomy', literal(name)),
              property('term', `${pascal(name)}TermPage`),
            ],
          }),
        ),
        ...mounted.flatMap(({ name, type }) => [
          Writers.objectType({
            properties: [property('kind', "'entry'"), property('collection', literal(name)), property('entry', type)],
          }),
          ...(withFolders.has(name)
            ? [
                Writers.objectType({
                  properties: [
                    property('kind', "'folder'"),
                    property('collection', literal(name)),
                    property('folder', `${pascal(name)}Folder`),
                  ],
                }),
              ]
            : []),
        ]),
      ]),
    });
    file.addTypeAlias({
      name: 'RouteBase',
      isExported: true,
      docs: [
        "The base of each route of a split app (`splitRoutes`): a collection's or a term page's, `''` for the root route.",
      ],
      type: union(bases.map(literal)),
    });
    file.addInterface({
      name: 'UrlItem',
      isExported: true,
      docs: [
        'A mounted URL, an entry, a folder page or a term page, with its translations (static params, sitemap). A term page’s `collection` is its taxonomy’s name, never a collection’s too.',
      ],
      properties: [
        property('kind', taxonomies.length === 0 ? "'entry' | 'folder'" : "'entry' | 'folder' | 'term'"),
        property('collection', section),
        property('url', 'string'),
        property('locale', 'Locale'),
        property('alternates', 'Readonly<Partial<Record<Locale, string>>>'),
        property('searchable', 'boolean'),
        {
          ...property('llms', 'boolean'),
          docs: [
            "Exposed to LLMs (`llms.txt`, its Markdown): its collection's `llms` takes it and it is indexed, or its taxonomy's `pages.llms` is `true`.",
          ],
        },
        property('key', 'string'),
        {
          ...property('routeBase', 'RouteBase'),
          docs: ["The base of the route serving it in a split app: its collection's, or its taxonomy's pages'."],
        },
        property('modified', 'string', true),
        property('indexed', 'boolean'),
        {
          ...property('canonical', 'string', true),
          docs: ['The address of its original, as its frontmatter declares it: the sitemap lists originals only.'],
        },
        {
          ...property('home', 'true', true),
          docs: [
            "The locale's home, its route `/`: where a locale switcher leads from a page with nowhere else to go.",
          ],
        },
      ],
    });
    file.addInterface({
      name: 'MetadataFields',
      isExported: true,
      docs: ['The frontmatter fields a collection declares for its site metadata.'],
      properties: [
        property('title', 'string', true),
        {
          ...property('metaTitle', 'string', true),
          docs: [
            "A title for the metadata alone (the tab's, Open Graph's), as written: the page's `title` stays its label.",
          ],
        },
        property('description', 'string', true),
        property('image', 'string', true),
        property('publishedTime', 'string', true),
        property('modifiedTime', 'string', true),
        property('tags', 'string', true),
        property('robots', 'string', true),
        property('noindex', 'string', true),
        property('indexed', 'boolean', true),
        property('canonical', 'string', true),
        {
          ...property('order', 'string', true),
          docs: [
            "The number placing an entry among its siblings: the navigation, a section's list, the previous and next links.",
          ],
        },
        property('type', "'website' | 'article'", true),
        property('schema', "'WebPage' | 'Article' | 'BlogPosting' | 'TechArticle' | 'NewsArticle'", true),
      ],
    });
    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      isExported: true,
      docs: ["Each collection's declared metadata fields and indexing default."],
      declarations: [
        {
          name: 'metadataFields',
          type: 'Readonly<Record<CollectionName, MetadataFields>>',
          initializer: literal(
            Object.fromEntries(
              mounted.map(({ name }) => {
                const collection = config.collections[name];

                return [
                  name,
                  { ...collection?.metadata, ...(collection?.indexed === false ? { indexed: false } : {}) },
                ];
              }),
            ),
          ),
        },
      ],
    });
    // Folder and term pages carry theirs in their literal items; the map holds the entries'.
    const pageUrls = new Set([...folders, ...terms].map((page) => page.url));
    const entrySeo = [...seo].filter(([url]) => !pageUrls.has(url));

    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      docs: ["Entries' dates, indexing and canonicals: the ones that are dated, not indexed or declare a canonical."],
      declarations: [
        {
          name: 'entrySeo',
          type: 'ReadonlyMap<string, { readonly modified?: string; readonly indexed: boolean; readonly entryNoindex?: boolean; readonly canonical?: string }>',
          initializer: `new Map(${file.data(literal(entrySeo))})`,
        },
      ],
    });
    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      declarations: [
        {
          name: 'homes',
          type: 'ReadonlyMap<CollectionName, ReadonlyMap<Locale, ReadonlySet<string>>>',
          // The entries at the route `/` of their locale, by collection, locale and key: each locale's home, whatever
          // the collections' order (a folder's own page or a collection's root index has an empty key too).
          initializer: file.data(
            entryLookupLiteral(
              mounted.flatMap(({ name, entries }) =>
                entries
                  .filter((entry) => entry.descriptor.route === '/' && !entry.descriptor.reserved)
                  .map((entry) => [name, entry.descriptor.locale, entry.descriptor.key] as const),
              ),
            ),
          ),
        },
      ],
    });
    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      declarations: [
        {
          name: 'llms',
          type: 'ReadonlyMap<CollectionName, ReadonlyMap<Locale, ReadonlySet<string>>>',
          // The entries exposed to LLMs, by collection, locale and key: matched by their collection's patterns, their
          // exclusion field not set.
          initializer: file.data(
            entryLookupLiteral(
              mounted.flatMap(({ name, entries }) => {
                const collection = config.collections[name];

                return collection === undefined
                  ? []
                  : entries
                      .filter((entry) => exposedToLlms(collection, entry.descriptor.key, entry.data))
                      .map((entry) => [name, entry.descriptor.locale, entry.descriptor.key] as const);
              }),
            ),
          ),
        },
      ],
    });
    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      isExported: true,
      docs: ['Every mounted URL, once: reserved entries are left to their dedicated routes.'],
      declarations: [
        {
          name: 'mountedUrls',
          type: 'readonly UrlItem[]',
          initializer: `[${mounted
            .map(
              ({ name }) =>
                `...${name}Index.filter((item) => !item.reserved).map((item): UrlItem => { const seo = entrySeo.get(item.url) ?? { indexed: true }; return { kind: 'entry', collection: ${literal(name)}, url: item.url, locale: item.locale, alternates: item.alternates, searchable: ${String(config.collections[name]?.searchable ?? true)} && seo.entryNoindex !== true, llms: llms.get(${literal(name)})?.get(item.locale)?.has(item.key) === true && seo.indexed, key: item.key, routeBase: ${literal(baseOf(name))}, ...(seo.modified === undefined ? {} : { modified: seo.modified }), indexed: seo.indexed, ...(seo.canonical === undefined ? {} : { canonical: seo.canonical }), ...(homes.get(${literal(name)})?.get(item.locale)?.has(item.key) === true ? { home: true as const } : {}) }; })`,
            )
            .concat(
              folders.length === 0
                ? []
                : [
                    `...(${file.data(literal(folderItems(folders, seo, baseOf, config.urls?.page ?? 'page')))} as readonly UrlItem[])`,
                  ],
            )
            .concat(
              terms.length === 0
                ? []
                : [`...(${file.data(literal(termItems(config, terms, seo, termBaseOf)))} as readonly UrlItem[])`],
            )
            .join(', ')}]`,
        },
      ],
    });
    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      declarations: [
        {
          name: 'mounted',
          type: `ReadonlyMap<string, readonly [${section}, ${taxonomies.length === 0 ? "'entry' | 'folder'" : "'entry' | 'folder' | 'term'"}]>`,
          initializer: 'new Map(mountedUrls.map((item) => [item.url, [item.collection, item.kind] as const]))',
        },
      ],
    });
    // The project's URL strategy, written once here: the app never rewrites the prefix rule.
    const explicit = config.urls?.defaultLocale === 'explicit';
    const trailingSlash = config.urls?.trailingSlash === true;
    const prefixed = explicit ? 'true' : `locale !== ${literal(config.locales.default)}`;

    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      isExported: true,
      docs: [
        "The segment before a further page's number (`urls.page`, `page` by default): for the listings that read a page in the path back (`pageSegment` of `useNextUrl`).",
      ],
      declarations: [{ name: 'pageSegment', type: 'string', initializer: literal(config.urls?.page ?? 'page') }],
    });
    file.addFunction({
      name: 'urlOf',
      isExported: true,
      docs: [
        "The URL of a path in a locale, by the project's URL strategy: e.g. a catch-all route's segments to the URL `findByUrl` takes.",
      ],
      parameters: [
        { name: 'locale', type: 'Locale' },
        { name: 'segments', type: 'readonly string[]', initializer: '[]' },
      ],
      returnType: 'string',
      statements: [
        "const parts = segments.flatMap((part) => part.split('/')).filter((part) => part !== '');",
        "const route = `/${parts.join('/')}`;",
        `const path = ${prefixed} ? \`/\${locale}\${route === '/' ? '' : route}\` : route;`,
        trailingSlash ? "return path.endsWith('/') ? path : `${path}/`;" : 'return path;',
      ],
    });
    file.addFunction({
      name: 'segmentsOf',
      isExported: true,
      docs: [
        "The path segments of a URL under its locale, by the project's URL strategy: `urlOf`'s inverse, e.g. a mounted URL to a catch-all route's params.",
      ],
      parameters: [
        { name: 'url', type: 'string' },
        { name: 'locale', type: 'Locale' },
      ],
      returnType: 'string[]',
      statements: [
        "const parts = url.split('/').filter((part) => part !== '');",
        `return ${prefixed} ? parts.slice(1) : parts;`,
      ],
    });
    file.addFunction({
      name: 'routeParamsOf',
      isExported: true,
      docs: [
        "The static params of a split app's route (`splitRoutes`): each page it serves, its locale and its path below the route's base, e.g. `routeParamsOf('blog')` for `app/[locale]/blog/[[...url]]`.",
      ],
      parameters: [{ name: 'base', type: 'RouteBase' }],
      returnType: '{ locale: Locale; url: string[] }[]',
      statements: [
        "const prefix = base.split('/').filter((part) => part !== '').length;",
        'return mountedUrls.filter((item) => item.routeBase === base).map((item) => ({ locale: item.locale, url: segmentsOf(item.url, item.locale).slice(prefix) }));',
      ],
    });
    file.addFunction({
      name: 'pageAt',
      isExported: true,
      isAsync: true,
      docs: ['Finds a mounted content page from its route parameters and configured route base.'],
      parameters: [
        { name: 'params', type: 'Promise<{ readonly locale: string; readonly url?: readonly string[] | undefined }>' },
        { name: 'base', type: 'RouteBase' },
      ],
      returnType: 'Promise<UrlEntry | undefined>',
      statements: [
        'const { locale, url = [] } = await params;',
        'if (!isLocale(locale)) return undefined;',
        "return findByUrl(urlOf(locale, [...base.split('/').filter((part) => part !== ''), ...url]));",
      ],
    });
    file.addFunction({
      name: 'findByUrl',
      isExported: true,
      isAsync: true,
      docs: [
        'The mounted page at a URL (an entry, a folder page, or a term page), exactly as the build produced it, or `undefined`. URLs are unique across collections.',
      ],
      parameters: [{ name: 'url', type: 'string' }],
      returnType: 'Promise<UrlEntry | undefined>',
      statements: (writer) => {
        writer.writeLine('const page = mounted.get(url);');
        writer.writeLine('if (page === undefined) return undefined;');
        writer.writeLine('const [collection, kind] = page;');

        if (taxonomies.length > 0) {
          writer.writeLine("if (kind === 'term') {");

          for (const name of taxonomies) {
            writer.writeLine(`  if (collection === ${literal(name)}) {`);
            writer.writeLine(`    const term = find${pascal(name)}TermByUrl(url);`);
            writer.writeLine(
              `    return term === undefined ? undefined : { kind: 'term', taxonomy: ${literal(name)}, term };`,
            );
            writer.writeLine('  }');
          }

          writer.writeLine('  return undefined;');
          writer.writeLine('}');
        }

        writer.writeLine('switch (collection) {');

        for (const { name, type } of mounted) {
          writer.writeLine(`  case ${literal(name)}: {`);

          if (withFolders.has(name)) {
            writer.writeLine("    if (kind === 'folder') {");
            writer.writeLine(`      const folder = find${pascal(name)}FolderByUrl(url);`);
            writer.writeLine(
              `      return folder === undefined ? undefined : { kind: 'folder', collection: ${literal(name)}, folder };`,
            );
            writer.writeLine('    }');
          }

          writer.writeLine(`    const entry = await find${type}ByUrl(url);`);
          writer.writeLine(
            `    return entry === undefined ? undefined : { kind: 'entry', collection: ${literal(name)}, entry };`,
          );
          writer.writeLine('  }');
        }

        writer.writeLine('}');
      },
    });
  });
}

/**
 * Serializes `(collection, locale, key)` triples as a nested `Map<CollectionName, Map<Locale, Set<string>>>`
 * JavaScript expression, so that no separator character nor key format is implied between generator and generated code.
 */
function entryLookupLiteral(entries: readonly (readonly [string, string, string])[]): string {
  const byCollection = new Map<string, Map<string, Set<string>>>();

  for (const [collection, locale, key] of entries) {
    let byLocale = byCollection.get(collection);

    if (byLocale === undefined) {
      byLocale = new Map();
      byCollection.set(collection, byLocale);
    }

    let keys = byLocale.get(locale);

    if (keys === undefined) {
      keys = new Set();
      byLocale.set(locale, keys);
    }

    keys.add(key);
  }

  if (byCollection.size === 0) return 'new Map()';

  const collections = [...byCollection].map(([collection, byLocale]) => {
    const locales = [...byLocale].map(([locale, keys]) => `[${literal(locale)}, new Set(${literal([...keys])})]`);

    return `[${literal(collection)}, new Map([${locales.join(', ')}])]`;
  });

  return `new Map([${collections.join(', ')}])`;
}

/** Folder pages as mounted URLs: their translations, and their key (the folder's values) for the switcher. */
function folderItems(
  folders: readonly FolderPage[],
  seo: ReadonlyMap<string, PageSeo>,
  baseOf: (collection: string) => string,
  pageSegment: string,
): unknown[] {
  const alternatesByRoute = new Map<string, Record<string, string>>();

  for (const folder of folders) {
    const key = `${folder.collection}\u0000${folder.route}`;
    const group = alternatesByRoute.get(key) ?? {};

    group[folder.locale] = folder.url;
    alternatesByRoute.set(key, group);
  }

  return folders.map((folder) => ({
    kind: 'folder',
    collection: folder.collection,
    url: folder.url,
    locale: folder.locale,
    alternates: { ...(alternatesByRoute.get(`${folder.collection}\u0000${folder.route}`) ?? {}) },
    searchable: false,
    llms: false,
    // The folder's values, and its page after the first: the switcher finds the same page in another locale.
    key: [...Object.values(folder.segments), ...(folder.page > 1 ? [pageSegment, String(folder.page)] : [])].join('/'),
    routeBase: baseOf(folder.collection),
    ...(seo.get(folder.url) ?? { indexed: true }),
    ...(folder.route === '/' && folder.page === 1 ? { home: true as const } : {}),
  }));
}

/** Term pages as mounted URLs, further pages included: their translations, their taxonomy's name, and the term as their key. */
function termItems(
  config: FigatellultimateConfig,
  terms: readonly TermPage[],
  seo: ReadonlyMap<string, PageSeo>,
  baseOf: (taxonomy: string) => string,
): unknown[] {
  const alternatesByRoute = new Map<string, Record<string, string>>();

  for (const page of terms) {
    const key = `${page.taxonomy}\u0000${page.route}`;
    const group = alternatesByRoute.get(key) ?? {};

    group[page.locale] = page.url;
    alternatesByRoute.set(key, group);
  }

  return terms.map((page) => ({
    kind: 'term',
    collection: page.taxonomy,
    url: page.url,
    locale: page.locale,
    // The same page of the same term elsewhere: a further page's translations are that page.
    alternates: { ...(alternatesByRoute.get(`${page.taxonomy}\u0000${page.route}`) ?? {}) },
    searchable: false,
    // Its first page lists its every entry there: a further one would repeat it.
    llms: page.page === 1 && config.taxonomies?.[page.taxonomy]?.pages?.llms === true,
    key: page.term,
    routeBase: baseOf(page.taxonomy),
    ...(seo.get(page.url) ?? { indexed: true }),
  }));
}
