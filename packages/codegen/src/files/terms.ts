/**
 * `terms/index`: term pages (`XTermPage`, `findXTermByUrl`, `xTermUrl`), with their entries resolved from the light
 * indexes, and each term's own content when its taxonomy declares one (`content`: an entry of an unmounted collection,
 * keyed by term, in the page's locale). It is a module of its own so that `#figatellultimate/taxonomies` stays pure
 * data for the client.
 *
 * Key design decision: a term's data is written once, on its first page. Its further pages (`…/page/N`, by its
 * taxonomy's `perPage`) are listed with their own URLs and translations, and found as the term with their number; the
 * app slices the entries, as for a folder. A page's translations are the same page in other locales.
 *
 * The lists of terms (`xTermLists`, `pages.root`) are written as a mounted URL is, for the sitemap, the LLM artifacts
 * and the locale switcher, but apart from `mountedUrls`: an app with one route for every page makes its pages from
 * those, and would give the list's address twice.
 */
import {
  publishedTimeOf,
  termListOptionsOf,
  type Entry,
  type FigatellultimateConfig,
  type TermPage,
} from '@figatellultimate/core';
import { VariableDeclarationKind, type Project } from 'ts-morph';

import { compareText, literal, pascal, type CollectionModel } from '../model.js';
import { render, type GeneratedFile } from '../render.js';
import { property, union } from './type-builders.js';

/**
 * One term's data, on its first page: its entries by collection and URL, newest first (in reading order for an
 * ordered taxonomy), and its further pages.
 */
export interface TermData {
  readonly url: string;
  readonly locale: string;
  readonly taxonomy: string;
  readonly term: string;
  readonly alternates: Readonly<Record<string, string>>;
  readonly entries: readonly { readonly collection: string; readonly url: string }[];
  /**
   * The reference fields its entries carry a term of, its own taxonomy's left out (every entry has its term): the
   * facets its listing offers, none without a term.
   */
  readonly facets: readonly string[];
  /** How many pages the term has (1 without a page size). */
  readonly pages: number;
  /** Its taxonomy's page size, when it has one. */
  readonly perPage?: number;
  /** Its index URL (`pages.index`), shared by its every page; none otherwise. */
  readonly index?: string;
  /** Its SEO (`pages.metadata`): the message key of its description. */
  readonly metadata: { readonly description?: string };
  /** Its pages after the first: each one's URL, number and translations (a locale may have fewer pages). */
  readonly slices: readonly {
    readonly url: string;
    readonly page: number;
    readonly alternates: Readonly<Record<string, string>>;
  }[];
}

/**
 * Every term page's data: in its locale, the kept, non-reserved entries referencing its term from any
 * collection, newest first by each collection's date field (an ordered taxonomy's in reading order, by its order
 * field), then by collection and key. Pure, deterministic.
 *
 * @param config - The config: references and date fields.
 * @param entries - The kept entries.
 * @param pages - The term pages (core's `termPagesOf`).
 * @param url - An entry's URL, by the project's strategy.
 * @returns Each term's first page with its translations, its entries in order and its further pages.
 */
export function termData(
  config: FigatellultimateConfig,
  entries: readonly Entry[],
  pages: readonly TermPage[],
  url: (entry: Entry) => string,
): readonly TermData[] {
  // A date's moment (`parseContentDate`), never its text: dates written with different zones compare as they are.
  const moments = new Map<Entry, number>(
    entries.map((entry) => [entry, publishedTimeOf(entry, config.collections[entry.descriptor.collection])]),
  );

  const momentOf = (entry: Entry): number => moments.get(entry) ?? Number.NEGATIVE_INFINITY;

  const newestFirst = (a: Entry, b: Entry): number => {
    const momentA = momentOf(a);
    const momentB = momentOf(b);

    return (
      (momentA === momentB ? 0 : momentB > momentA ? 1 : -1) ||
      compareText(a.descriptor.collection, b.descriptor.collection) ||
      compareText(a.descriptor.key, b.descriptor.key)
    );
  };

  const byOrder = (orderField: string) => {
    const rankOf = (entry: Entry): number => {
      const value = entry.data[orderField];

      return typeof value === 'number' && Number.isFinite(value) ? value : Number.POSITIVE_INFINITY;
    };

    return (a: Entry, b: Entry): number => {
      const momentA = momentOf(a);
      const momentB = momentOf(b);

      return (
        rankOf(a) - rankOf(b) ||
        (momentA === momentB ? 0 : momentA < momentB ? -1 : 1) ||
        compareText(a.descriptor.collection, b.descriptor.collection) ||
        compareText(a.descriptor.key, b.descriptor.key)
      );
    };
  };

  const entriesByTerm = new Map<string, Entry[]>();

  for (const entry of entries) {
    if (entry.descriptor.reserved) continue;

    const seen = new Set<string>();

    for (const [field, taxonomy] of Object.entries(config.collections[entry.descriptor.collection]?.references ?? {})) {
      const allowed = config.taxonomies?.[taxonomy]?.pages?.collections;

      if (allowed !== undefined && !allowed.includes(entry.descriptor.collection)) continue;

      for (const term of entry.terms[field] ?? []) {
        const key = `${entry.descriptor.locale}\u0000${taxonomy}\u0000${term}`;

        if (seen.has(key)) continue;

        seen.add(key);
        const bucket = entriesByTerm.get(key);

        if (bucket === undefined) entriesByTerm.set(key, [entry]);
        else bucket.push(entry);
      }
    }
  }

  // A term's facets: the reference fields its entries carry a term of, those pointing to its own taxonomy left out.
  const facetsOf = (listed: readonly Entry[], taxonomy: string): string[] => [
    ...new Set(
      listed.flatMap((entry) =>
        Object.entries(config.collections[entry.descriptor.collection]?.references ?? {}).flatMap(([field, name]) =>
          name !== taxonomy && (entry.terms[field] ?? []).length > 0 ? [field] : [],
        ),
      ),
    ),
  ];

  // A page's translations: the same page (route) of the same term elsewhere.
  const alternatesByRoute = new Map<string, Record<string, string>>();
  const slicesByFirst = new Map<string, TermPage[]>();

  for (const page of pages) {
    const routeKey = `${page.taxonomy}\u0000${page.route}`;
    const group = alternatesByRoute.get(routeKey) ?? {};

    group[page.locale] = page.url;
    alternatesByRoute.set(routeKey, group);

    if (page.page > 1) {
      const bucket = slicesByFirst.get(page.first);

      if (bucket === undefined) slicesByFirst.set(page.first, [page]);
      else bucket.push(page);
    }
  }

  const alternatesOf = (page: TermPage): Readonly<Record<string, string>> => ({
    ...(alternatesByRoute.get(`${page.taxonomy}\u0000${page.route}`) ?? {}),
  });

  return pages.flatMap((page): TermData[] => {
    if (page.page > 1) return [];

    const perPage = config.taxonomies?.[page.taxonomy]?.pages?.perPage;
    const description = config.taxonomies?.[page.taxonomy]?.pages?.metadata?.description;
    const orderField = config.taxonomies?.[page.taxonomy]?.ordered ?? null;

    const listed = [...(entriesByTerm.get(`${page.locale}\u0000${page.taxonomy}\u0000${page.term}`) ?? [])].sort(
      orderField === null ? newestFirst : byOrder(orderField),
    );

    return [
      {
        url: page.url,
        locale: page.locale,
        taxonomy: page.taxonomy,
        term: page.term,
        alternates: alternatesOf(page),
        pages: page.pages,
        ...(perPage === undefined ? {} : { perPage }),
        ...(page.index === undefined ? {} : { index: page.index }),
        metadata:
          description === undefined
            ? {}
            : { description: ['taxonomies', page.taxonomy, page.term, description].join('.') },
        slices: (slicesByFirst.get(page.url) ?? []).map((slice) => ({
          url: slice.url,
          page: slice.page,
          alternates: alternatesOf(slice),
        })),
        entries: listed.map((entry) => ({ collection: entry.descriptor.collection, url: url(entry) })),
        facets: facetsOf(listed, page.taxonomy),
      },
    ];
  });
}

/** A list of terms, as a mounted URL (`UrlItem`), with its texts' message keys and its terms. */
export interface TermListData {
  readonly kind: 'terms';
  /** Its taxonomy. */
  readonly collection: string;
  readonly url: string;
  readonly locale: string;
  readonly alternates: Readonly<Record<string, string>>;
  readonly searchable: false;
  readonly llms: boolean;
  readonly key: '';
  /** The date of its newest term page. */
  readonly modified?: string;
  readonly indexed: boolean;
  readonly title?: string;
  readonly description?: string;
  /** Whether it shows each term's number of entries. */
  readonly counts: boolean;
  /** `name`: the message key of the term's name, when its taxonomy says which field holds it (`metadata.title`). */
  readonly terms: readonly {
    readonly term: string;
    readonly url: string;
    readonly entries: number;
    readonly name?: string;
  }[];
}

/**
 * The taxonomies with pages, and the collections referencing each.
 *
 * @param config - The config.
 * @returns Each taxonomy with pages, and the collections whose reference fields point to it.
 */
export function termTaxonomies(
  config: FigatellultimateConfig,
): readonly { readonly name: string; readonly collections: readonly string[] }[] {
  return Object.entries(config.taxonomies ?? {})
    .filter(([, taxonomy]) => taxonomy.pages !== null)
    .map(([name, taxonomy]) => {
      const allowed = taxonomy.pages?.collections;

      return {
        name,
        collections: Object.entries(config.collections)
          .filter(
            ([collectionName, collection]) =>
              Object.values(collection.references).includes(name) &&
              (allowed === undefined || allowed.includes(collectionName)),
          )
          .map(([collection]) => collection),
      };
    });
}

/**
 * `terms/index.ts`: for each taxonomy with pages, `XTermPage` and `findXTermByUrl`, the entries resolved from
 * the light indexes (nothing duplicated). A module of its own: `#figatellultimate/taxonomies` stays pure data for the client.
 *
 * @param project - The in-memory ts-morph project.
 * @param config - The config.
 * @param models - The collections' models.
 * @param data - Every term page's data (`termData`).
 * @param messageKeys - Whether the term pages' description keys are typed by the generated `MessageKey`.
 * @param lists - The lists of terms (`termListData`).
 * @returns The generated file(s), built in memory; nothing is written. None without a taxonomy with pages.
 */
export function termsFile(
  project: Project,
  config: FigatellultimateConfig,
  models: readonly CollectionModel[],
  data: readonly TermData[],
  messageKeys = false,
  lists: readonly TermListData[] = [],
): GeneratedFile[] {
  const taxonomies = termTaxonomies(config);
  const key = messageKeys ? 'MessageKey' : 'string';

  if (taxonomies.length === 0) return [];

  const referencing = models.filter(({ name }) => taxonomies.some((t) => t.collections.includes(name)));

  // How a term page orders its entries, as its type's documentation says: a series in its reading order.
  const orderOf = (taxonomy: string): string => {
    const field = config.taxonomies?.[taxonomy]?.ordered ?? null;

    return field === null ? 'newest first' : `in reading order (\`${field}\`)`;
  };

  const contentOf = (taxonomy: string): CollectionModel | undefined => {
    const content = config.taxonomies?.[taxonomy]?.content;

    return content === null || content === undefined ? undefined : models.find((model) => model.name === content);
  };

  const seenContents = new Map<string, CollectionModel>();

  for (const { name } of taxonomies) {
    const model = contentOf(name);

    if (model !== undefined) seenContents.set(model.name, model);
  }

  const contents = [...seenContents.values()];
  const imported = new Map<string, CollectionModel>();

  for (const model of [...contents, ...referencing]) imported.set(model.name, model);

  return render(project, 'terms/index.ts', 'module', (file) => {
    file.addImportDeclaration({ isTypeOnly: true, moduleSpecifier: '../locales/index.js', namedImports: ['Locale'] });

    if (messageKeys)
      file.addImportDeclaration({
        isTypeOnly: true,
        moduleSpecifier: '../messages/index.js',
        namedImports: ['MessageKey'],
      });

    // Each term's content, by locale and term: the content collection's entries are keyed by term.
    if (contents.length > 0)
      file.addFunction({
        name: 'indexByLocaleAndKey',
        typeParameters: [{ name: 'T', constraint: '{ readonly locale: Locale; readonly key: string }' }],
        parameters: [{ name: 'items', type: 'readonly T[]' }],
        returnType: 'ReadonlyMap<Locale, ReadonlyMap<string, T>>',
        statements: [
          'const byLocale = new Map<Locale, Map<string, T>>();',
          'for (const item of items) {',
          '  let byKey = byLocale.get(item.locale);',
          '  if (byKey === undefined) {',
          '    byKey = new Map();',
          '    byLocale.set(item.locale, byKey);',
          '  }',
          '  byKey.set(item.key, item);',
          '}',
          'return byLocale;',
        ],
      });

    for (const { name, type } of imported.values()) {
      file.addImportDeclaration({
        moduleSpecifier: `../${name}/index.js`,
        namedImports: [`${name}Index`, { name: `${type}IndexItem`, isTypeOnly: true }],
      });
    }

    for (const { name, type } of contents) {
      file.addVariableStatement({
        declarationKind: VariableDeclarationKind.Const,
        declarations: [
          {
            name: `${name}ByTerm`,
            type: `ReadonlyMap<Locale, ReadonlyMap<string, ${type}IndexItem>>`,
            initializer: `indexByLocaleAndKey(${name}Index)`,
          },
        ],
      });
    }

    for (const { name, type } of referencing) {
      file.addVariableStatement({
        declarationKind: VariableDeclarationKind.Const,
        declarations: [
          {
            name: `${name}ByUrl`,
            type: `ReadonlyMap<string, ${type}IndexItem>`,
            initializer: `new Map(${name}Index.map((item) => [item.url, item]))`,
          },
        ],
      });
    }

    for (const { name, collections } of taxonomies) {
      const prefix = pascal(name);
      const content = contentOf(name);
      const terms = config.taxonomies?.[name]?.terms ?? [];
      const mine = referencing.filter((model) => collections.includes(model.name));

      // The term's listing gets a facet for each field of the referencing collections that points to another taxonomy.
      const facetFields = [
        ...new Set(
          mine.flatMap((model) =>
            Object.entries(model.collection.references).flatMap(([field, taxonomy]) =>
              taxonomy === name ? [] : [field],
            ),
          ),
        ),
      ];

      const facetsType = `readonly (${facetFields.map(literal).join(' | ') || 'never'})[]`;

      file.addTypeAlias({ name: `${prefix}Term`, isExported: true, type: union(terms.map(literal)) });
      file.addTypeAlias({
        name: `${prefix}TermEntry`,
        isExported: true,
        docs: [`An entry referencing a ${name} term, discriminated by its collection.`],
        type: union(
          mine.map(
            ({ name: collection, type }) =>
              `{ readonly collection: ${literal(collection)}; readonly item: ${type}IndexItem }`,
          ),
        ),
      });
      file.addInterface({
        name: `${prefix}TermPage`,
        isExported: true,
        docs: [`A ${name} term's page: neutral data, rendered by the app; its entries ${orderOf(name)}.`],
        properties: [
          property('url', 'string'),
          property('locale', 'Locale'),
          property('taxonomy', literal(name)),
          property('term', `${prefix}Term`),
          property('alternates', 'Readonly<Partial<Record<Locale, string>>>'),
          property('entries', `readonly ${prefix}TermEntry[]`),
          {
            ...property('facets', facetsType),
            docs: [
              `The reference fields its entries carry a term of, ${name}'s left out: the facets it offers, none without a term.`,
            ],
          },
          property('page', 'number'),
          property('pages', 'number'),
          property('first', 'string'),
          property('perPage', 'number', true),
          {
            ...property('index', 'string', true),
            docs: ['Its index URL (`pages.index`), shared by its every page: every entry a filter or a sort needs.'],
          },
          {
            ...property('metadata', `{ readonly description?: ${key} }`),
            docs: ['Its SEO (`pages.metadata`): the message key of its description.'],
          },
          ...(content === undefined
            ? []
            : [
                {
                  ...property('content', `${content.type}IndexItem | undefined`),
                  docs: [
                    `The term's own content in this locale (\`${content.name}\`), \`undefined\` where it has none.`,
                  ],
                },
              ]),
        ],
      });
      const raw = `{ readonly url: string; readonly locale: Locale; readonly taxonomy: ${literal(name)}; readonly term: ${prefix}Term; readonly alternates: Readonly<Partial<Record<Locale, string>>>; readonly entries: readonly { readonly collection: ${mine.map((model) => literal(model.name)).join(' | ') || 'never'}; readonly url: string }[]; readonly facets: ${facetsType}; readonly pages: number; readonly perPage?: number; readonly index?: string; readonly metadata: { readonly description?: ${key} } }`;
      const mineData = data.filter((page) => page.taxonomy === name);

      file.addVariableStatement({
        declarationKind: VariableDeclarationKind.Const,
        declarations: [
          {
            name: `${name}TermData`,
            type: `ReadonlyMap<string, ${raw}>`,
            // Each term's data once, its further pages in the slices.
            initializer: `new Map(${file.data(
              literal(
                mineData.map((page) => [
                  page.url,
                  Object.fromEntries(Object.entries(page).filter(([field]) => field !== 'slices')),
                ]),
              ),
            )})`,
          },
        ],
      });
      file.addVariableStatement({
        declarationKind: VariableDeclarationKind.Const,
        declarations: [
          {
            name: `${name}TermSlices`,
            type: 'ReadonlyMap<string, { readonly first: string; readonly page: number; readonly alternates: Readonly<Partial<Record<Locale, string>>> }>',
            initializer: `new Map(${file.data(
              literal(
                mineData.flatMap((page) =>
                  page.slices.map((slice) => [
                    slice.url,
                    { first: page.url, page: slice.page, alternates: slice.alternates },
                  ]),
                ),
              ),
            )})`,
          },
        ],
      });
      file.addVariableStatement({
        declarationKind: VariableDeclarationKind.Const,
        declarations: [
          {
            name: `${name}TermUrls`,
            type: `ReadonlyMap<Locale, ReadonlyMap<${prefix}Term, string>>`,
            initializer: termUrlLookupLiteral(mineData, `${prefix}Term`),
          },
        ],
      });
      file.addFunction({
        name: `${name}TermUrl`,
        isExported: true,
        docs: [
          `A ${name} term's page URL in a locale, \`undefined\` where the term has no page there: e.g. to link it.`,
        ],
        parameters: [
          { name: 'term', type: `${prefix}Term` },
          { name: 'locale', type: 'Locale' },
        ],
        returnType: 'string | undefined',
        statements: [`return ${name}TermUrls.get(locale)?.get(term);`],
      });
      file.addFunction({
        name: `find${prefix}TermByUrl`,
        isExported: true,
        docs: [
          `The ${name} term page at a URL, as the build produced it, or \`undefined\`: a further page (\`…/page/N\`) is its term with its own URL, number and translations, every entry listed (the app shows its slice).`,
        ],
        parameters: [{ name: 'url', type: 'string' }],
        returnType: `${prefix}TermPage | undefined`,
        statements: (writer) => {
          writer.writeLine(`const slice = ${name}TermSlices.get(url);`);
          writer.writeLine(`const data = ${name}TermData.get(slice?.first ?? url);`);
          writer.writeLine('if (data === undefined) return undefined;');
          writer.writeLine(
            'const page = slice === undefined ? { url: data.url, page: 1, first: data.url, alternates: data.alternates } : { url, page: slice.page, first: slice.first, alternates: slice.alternates };',
          );
          writer.writeLine(`// Entry URLs come from this build's indexes: each one is found.`);
          writer.writeLine(`const entries = data.entries.flatMap((entry): ${prefix}TermEntry[] => {`);
          writer.writeLine('  switch (entry.collection) {');

          for (const { name: collection } of mine) {
            writer.writeLine(`    case ${literal(collection)}: {`);
            writer.writeLine(`      const item = ${collection}ByUrl.get(entry.url);`);
            writer.writeLine(`      return item === undefined ? [] : [{ collection: ${literal(collection)}, item }];`);
            writer.writeLine('    }');
          }

          writer.writeLine('  }');

          if (mine.length === 0) writer.writeLine('  return [];');

          writer.writeLine('});');

          if (content === undefined) writer.writeLine('return { ...data, ...page, entries };');
          else
            writer.writeLine(
              `return { ...data, ...page, entries, content: ${content.name}ByTerm.get(data.locale)?.get(data.term) };`,
            );
        },
      });

      if (termListOptionsOf(config.taxonomies?.[name]?.pages) !== undefined) {
        file.addInterface({
          name: `${prefix}TermList`,
          isExported: true,
          docs: [`The page listing the ${name} terms in use in a locale (\`pages.root\`), a mounted URL of its own.`],
          properties: [
            property('kind', "'terms'"),
            property('collection', literal(name)),
            property('url', 'string'),
            property('locale', 'Locale'),
            property('alternates', 'Readonly<Partial<Record<Locale, string>>>'),
            property('searchable', 'false'),
            property('llms', 'boolean'),
            property('key', "''"),
            property('modified', 'string', true),
            property('indexed', 'boolean'),
            { ...property('title', key, true), docs: ['The message key of its title.'] },
            { ...property('description', key, true), docs: ['The message key of the text above the terms.'] },
            { ...property('counts', 'boolean'), docs: ["Whether it shows each term's number of entries."] },
            property(
              'terms',
              `readonly { readonly term: ${prefix}Term; readonly url: string; readonly entries: number; readonly name?: ${key} }[]`,
            ),
          ],
        });
        file.addVariableStatement({
          declarationKind: VariableDeclarationKind.Const,
          isExported: true,
          docs: [`The page listing the ${name} terms, in each locale where one has a page.`],
          declarations: [
            {
              name: `${name}TermLists`,
              type: `readonly ${prefix}TermList[]`,
              initializer: file.data(literal(lists.filter((list) => list.collection === name))),
            },
          ],
        });
      }

      if (config.taxonomies?.[name]?.pages?.index !== undefined)
        file.addFunction({
          name: `${name}ListingIndexes`,
          isExported: true,
          docs: [
            `The ${name} term pages with an index (\`pages.index\`): each term's first page, its every entry, in each locale; for the route serving the indexes (\`listingIndexRoute\`).`,
          ],
          returnType: `readonly ${prefix}TermPage[]`,
          statements: [
            `return [...${name}TermData.values()].flatMap((data) => (data.index === undefined ? [] : [find${prefix}TermByUrl(data.url) ?? []].flat()));`,
          ],
        });
    }
  });
}

/**
 * Serializes `(locale, term, url)` triples as a nested `Map<Locale, Map<Term, string>>` expression so there is no
 * separator character or implicit key format between generator and generated code.
 */
function termUrlLookupLiteral(pages: readonly TermData[], termType: string): string {
  const byLocale = new Map<string, Map<string, string>>();

  for (const page of pages) {
    let byTerm = byLocale.get(page.locale);

    if (byTerm === undefined) {
      byTerm = new Map();
      byLocale.set(page.locale, byTerm);
    }

    byTerm.set(page.term, page.url);
  }

  if (byLocale.size === 0) return 'new Map()';

  const locales = [...byLocale].map(([locale, byTerm]) => {
    const terms = [...byTerm].map(([term, url]) => `[${literal(term)}, ${literal(url)}]`);

    return `[${literal(locale)}, new Map<${termType}, string>([${terms.join(', ')}])]`;
  });

  return `new Map<Locale, ReadonlyMap<${termType}, string>>([${locales.join(', ')}])`;
}
