/**
 * `<collection>/index`: the light index, the getters (`getX`, `findX`, `findXByUrl`, `listX`, `isXQuery`), the
 * facet indexes keyed by entry URL, and the folder pages.
 */
import { createHash } from 'node:crypto';

import {
  entryIndexing,
  errorDocUrl,
  publishedTimeOf,
  readingOf,
  relatedOf,
  type Entry,
  type Reading,
  type Taxonomy,
  type UrlBuilder,
} from '@figatellultimate/core';
import { VariableDeclarationKind, Writers, type CodeBlockWriter, type Project } from 'ts-morph';

import { entryModule, literal, parameterValues, pascal, type CollectionModel } from '../model.js';
import type { FolderData } from '../folders.js';
import { render, type GeneratedFile, type ModuleBuilder } from '../render.js';
import { indexedAccess, keysAtDepth, property, union } from './type-builders.js';

const RECORD = 'Readonly<Record<string, unknown>>';

/**
 * Each entry's reading, by collection and file, with the digest of the body and language it was counted on: an edit
 * of one entry counts one body again, where segmenting the words of every entry takes half a second at 6,500 entries.
 * A digest rather than the body, so that a memo can be kept on disk between builds without a copy of the content.
 */
export type ReadingMemo = Map<string, { readonly digest: string; readonly reading: Reading }>;

/**
 * The id under which a memo keeps an entry's reading.
 *
 * @param entry - The entry.
 * @returns Its collection and source file.
 *
 * @example
 * readingIdOf(entry); // 'blog/fr/maquis/first-post.mdx'
 */
export function readingIdOf({ descriptor }: Entry): string {
  return `${descriptor.collection}/${descriptor.sourcePath}`;
}

function readingThrough(memo: ReadingMemo | undefined, entry: Entry): Reading {
  const { descriptor, body } = entry;

  if (memo === undefined) return readingOf(body, descriptor.locale);

  const id = readingIdOf(entry);
  const digest = createHash('sha256').update(`${descriptor.locale}\u0000${body}`).digest('base64url');
  const known = memo.get(id);

  if (known?.digest === digest) return known.reading;

  const reading = readingOf(body, descriptor.locale);

  memo.set(id, { digest, reading });

  return reading;
}

/** One light index item, as a JavaScript object: JSON, and the function importing its data module lazily. */
function indexItem(
  model: CollectionModel,
  entry: Entry,
  urls: UrlBuilder,
  alternates: Readonly<Record<string, Readonly<Record<string, string>>>>,
  related: readonly Entry[],
  readings: ReadingMemo | undefined,
): string {
  const { descriptor } = entry;
  const fields = model.collection.metadata;
  const read = (field: string | undefined): unknown => (field === undefined ? undefined : entry.data[field]);

  const { indexed } = entryIndexing(
    read(fields.robots),
    read(fields.noindex),
    model.collection.indexed ? undefined : 'noindex',
  );

  const published = publishedTimeOf(entry, model.collection);

  const item = literal({
    collection: model.name,
    key: descriptor.key,
    locale: descriptor.locale,
    route: descriptor.route,
    url: urls.url(descriptor),
    alternates: alternates[descriptor.key] ?? {},
    segments: descriptor.segments,
    slug: descriptor.slug,
    terms: entry.terms,
    reading: readingThrough(readings, entry),
    related: related.map((other) => urls.url(other.descriptor)),
    draft: entry.draft,
    reserved: descriptor.reserved,
    indexed: indexed,
    published: Number.isFinite(published) ? published : null,
    query: parameterValues(model.collection, entry),
  });

  return `${item.slice(0, -1)},"load":() => import(${literal(`./${entryModule(entry)}.js`)})}`;
}

function addImports(file: ModuleBuilder, type: string): void {
  const types = [type, `${type}IndexItem`, `${type}Tree`, `Validated${type}Query`];

  file.addImportDeclaration({ isTypeOnly: true, moduleSpecifier: '../locales/index.js', namedImports: ['Locale'] });
  file.addImportDeclaration({ isTypeOnly: true, moduleSpecifier: './types.js', namedImports: types });
  file.addExportDeclaration({
    isTypeOnly: true,
    moduleSpecifier: './types.js',
    namedExports: [type, `${type}Data`, `${type}IndexItem`, `${type}Tree`, `Validated${type}Query`],
  });
}

/** Every entry's translations, URL by locale, in the declared locale order: built once. */
function alternatesOf(
  model: CollectionModel,
  urls: UrlBuilder,
  locales: readonly string[],
): Record<string, Record<string, string>> {
  const byKey = new Map<string, Map<string, string>>();

  for (const { descriptor } of model.entries) {
    const translations = byKey.get(descriptor.key) ?? new Map<string, string>();

    translations.set(descriptor.locale, urls.url(descriptor));
    byKey.set(descriptor.key, translations);
  }

  return Object.fromEntries(
    [...byKey].map(([key, translations]) => [
      key,
      Object.fromEntries(
        locales.flatMap((locale) => {
          const url = translations.get(locale);

          return url === undefined ? [] : [[locale, url]];
        }),
      ),
    ]),
  );
}

function addLookup(
  file: ModuleBuilder,
  model: CollectionModel,
  urls: UrlBuilder,
  locales: readonly string[],
  taxonomies: Readonly<Record<string, Taxonomy>>,
  readings: ReadingMemo | undefined,
  all: readonly Entry[],
): void {
  const { name, type, parameters, entries } = model;
  const alternates = alternatesOf(model, urls, locales);
  const related = relatedOf({ entries, all, collection: model.collection, taxonomies });

  const constant = (
    declaration: { name: string; type?: string; initializer: string | ((w: CodeBlockWriter) => void) },
    docs?: string,
  ) => {
    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      ...(docs === undefined ? {} : { docs: [docs] }),
      declarations: [declaration],
    });
  };

  file.addVariableStatement({
    declarationKind: VariableDeclarationKind.Const,
    isExported: true,
    docs: [`Every ${type} of the build, light (no data, no body).`],
    declarations: [
      {
        name: `${name}Index`,
        type: `readonly ${type}IndexItem[]`,
        // An item per line: a change of one entry changes one line.
        initializer: file.data(
          `[\n${entries.map((entry) => `${indexItem(model, entry, urls, alternates, related.get(entry) ?? [], readings)},\n`).join('')}]`,
        ),
      },
    ],
  });
  constant({ name: 'PARAMETERS', initializer: `${literal(parameters)} as const` });
  constant(
    {
      name: 'lookupKey',
      initializer: `(query: ${RECORD}): string => PARAMETERS.map((parameter) => String(query[parameter])).join('\\u0000')`,
    },
    'The single, untyped lookup behind getX and findX: no narrowing paid twice.',
  );
  constant({
    name: 'byQuery',
    type: `ReadonlyMap<string, ${type}IndexItem>`,
    initializer: `new Map(${name}Index.map((item) => [lookupKey(item.query), item]))`,
  });
  constant(
    {
      name: 'byUrl',
      type: `ReadonlyMap<string, ${type}IndexItem>`,
      initializer: `new Map(${name}Index.map((item) => [item.url, item]))`,
    },
    'The URLs the build produced, by the single URL rule: looked up, never parsed.',
  );
  constant(
    {
      name: 'entryOf',
      initializer: `async (item: ${type}IndexItem): Promise<${type}> => {\n  const { load, ...rest } = item;\n  const { data, body } = await load();\n  return { ...rest, data, body };\n}`,
    },
    'Loads an entry from its light index item.',
  );
}

/** `isX`, `getX` (generic overload narrowed level by level, plus the validated overload), `findX`. */
function addGetters(file: ModuleBuilder, model: CollectionModel): void {
  const { type, levels } = model;
  const tree = `${type}Tree`;
  const validated = `Validated${type}Query`;

  file.addFunction({
    name: `is${type}Query`,
    isExported: true,
    docs: [`Whether a value designates an existing ${type}: the guard at the URL boundary.`],
    parameters: [{ name: 'value', type: 'unknown' }],
    returnType: `value is ${validated}`,
    statements: [
      "if (typeof value !== 'object' || value === null) return false;",
      `const record = value as ${RECORD};`,
      "return PARAMETERS.every((parameter) => typeof record[parameter] === 'string') && byQuery.has(lookupKey(record));",
    ],
  });

  file.addFunction({
    name: `get${type}`,
    isExported: true,
    isAsync: true,
    overloads: [
      {
        docs: [`An existing ${type}, typed by the content: each parameter is narrowed by the previous ones.`],
        typeParameters: [
          ...levels.map((_, depth) => ({
            name: `T${String(depth)}`,
            constraint: `keyof ${indexedAccess(tree, depth)}`,
          })),
          { name: 'L', constraint: `${indexedAccess(tree, levels.length)} & Locale` },
        ],
        parameters: [
          {
            name: 'query',
            type: Writers.objectType({
              properties: [
                property('locale', 'L'),
                ...levels.map((level, depth) => property(level, `T${String(depth)}`)),
              ],
            }),
          },
        ],
        returnType: `Promise<${type}>`,
      },
      {
        docs: [`A ${type} whose query was checked by \`is${type}Query\`.`],
        parameters: [{ name: 'query', type: validated }],
        returnType: `Promise<${type}>`,
      },
    ],
    parameters: [{ name: 'query', type: RECORD }],
    returnType: `Promise<${type}>`,
    statements: [
      'const item = byQuery.get(lookupKey(query));',
      `if (item === undefined) throw Object.assign(new Error(\`No ${type} for \${JSON.stringify(query)}: the generated code is out of date (run figatellultimate build). [stale-generated-code] (${errorDocUrl('stale-generated-code')})\`), { code: 'stale-generated-code' as const, docsUrl: '${errorDocUrl('stale-generated-code')}' });`,
      'return entryOf(item);',
    ],
  });

  file.addFunction({
    name: `find${type}`,
    isExported: true,
    isAsync: true,
    docs: [`A ${type} from untrusted strings (URL params): \`undefined\` when it does not exist.`],
    parameters: [{ name: 'query', type: '{ readonly [K in (typeof PARAMETERS)[number]]: string }' }],
    returnType: `Promise<${type} | undefined>`,
    statements: [`return is${type}Query(query) ? get${type}(query) : undefined;`],
  });

  file.addFunction({
    name: `find${type}ByUrl`,
    isExported: true,
    isAsync: true,
    docs: [`The ${type} at a URL, exactly as the build produced it (\`/en/docs/setup\`): \`undefined\` otherwise.`],
    parameters: [{ name: 'url', type: 'string' }],
    returnType: `Promise<${type} | undefined>`,
    statements: ['const item = byUrl.get(url);', 'return item === undefined ? undefined : entryOf(item);'],
  });
}

/**
 * `xFacets`: for each taxonomy reference, term → URLs of the entries carrying it, sorted; built once
 * from the resolved terms. Nothing for a collection without references (no phony export).
 */
function addFacets(file: ModuleBuilder, model: CollectionModel, urls: UrlBuilder): void {
  const fields = Object.keys(model.collection.references);

  if (fields.length === 0) return;

  const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

  const facets = Object.fromEntries(
    [...fields].sort(compare).map((field) => {
      const byTerm = new Map<string, string[]>();

      for (const entry of model.entries) {
        const entryUrl = urls.url(entry.descriptor);

        for (const term of entry.terms[field] ?? []) {
          const bucket = byTerm.get(term);

          if (bucket === undefined) byTerm.set(term, [entryUrl]);
          else bucket.push(entryUrl);
        }
      }

      return [
        field,
        Object.fromEntries(
          [...byTerm.keys()].sort(compare).map((term) => [term, [...(byTerm.get(term) ?? [])].sort(compare)]),
        ),
      ];
    }),
  );

  file.addVariableStatement({
    declarationKind: VariableDeclarationKind.Const,
    isExported: true,
    docs: ['Facet indexes: for each taxonomy reference, term → URLs of the entries carrying it.'],
    declarations: [
      {
        name: `${model.name}Facets`,
        type: Writers.objectType({
          properties: Object.keys(facets).map((field) =>
            property(literal(field), 'Readonly<Record<string, readonly string[]>>'),
          ),
        }),
        initializer: file.data(literal(facets)),
      },
    ],
  });
}

/** `listX`: light items of a locale, optionally filtered by leading levels (all but the last). */
function addList(file: ModuleBuilder, model: CollectionModel): void {
  const { name, type, levels } = model;

  file.addFunction({
    name: `list${pascal(name)}`,
    isExported: true,
    docs: ['Light index items of a locale, optionally filtered by leading segments.'],
    parameters: [
      {
        name: 'filter',
        type: Writers.objectType({
          properties: [
            property('locale', 'Locale'),
            ...levels.slice(0, -1).map((level, depth) => property(level, keysAtDepth(`${type}Tree`, depth), true)),
          ],
        }),
      },
    ],
    returnType: `readonly ${type}IndexItem[]`,
    statements: [
      `const record = filter as ${RECORD};`,
      `return ${name}Index.filter((item) => PARAMETERS.every((parameter) => !Object.hasOwn(record, parameter) || record[parameter] === undefined || item.query[parameter] === record[parameter]));`,
    ],
  });
}

/**
 * `<collection>/index.ts`: the light index and the generated getters.
 *
 * @param project - The in-memory ts-morph project.
 * @param model - The collection.
 * @param urls - The project's URL strategy.
 * @param locales - The declared locales.
 * @param folders - The collection's folder pages' data.
 * @param messageKeys - Whether label keys are typed by the generated `MessageKey`.
 * @param taxonomies - The declared taxonomies: what relates entries (`related`), a series' parts left out.
 * @param readings - The readings a previous generation counted, completed by this one.
 * @param all - The kept entries of every collection, which an explicit related list may name.
 * @returns The generated file(s), built in memory; nothing is written.
 */
export function indexFile(
  project: Project,
  model: CollectionModel,
  urls: UrlBuilder,
  locales: readonly string[],
  folders: readonly FolderData[] = [],
  messageKeys = false,
  taxonomies: Readonly<Record<string, Taxonomy>> = {},
  readings?: ReadingMemo,
  all: readonly Entry[] = model.entries,
): GeneratedFile[] {
  return render(project, `${model.name}/index.ts`, 'module', (file) => {
    addImports(file, model.type);
    addLookup(file, model, urls, locales, taxonomies, readings, all);
    addGetters(file, model);
    addList(file, model);
    addFacets(file, model, urls);

    if (model.collection.folderPages !== null) addFolders(file, model, folders, messageKeys);
  });
}

/**
 * `XFolder` and `findXFolderByUrl`: each folder page's data, its entries by URL resolved from the
 * light index (nothing duplicated), its labels typed as message keys when the project declares messages.
 */
function addFolders(
  file: ModuleBuilder,
  model: CollectionModel,
  folders: readonly FolderData[],
  messageKeys: boolean,
): void {
  const { type, collection, name } = model;
  // Named after the collection, like `listX`: a folder belongs to the collection, not to an entry.
  const folderType = pascal(name);
  const levels = collection.folderPages?.levels ?? [];
  const named = collection.grammar.flatMap((part) => (part.kind === 'segment' ? [part.name] : []));
  const key = messageKeys ? 'MessageKey' : 'string';

  // The fields any level declares: a folder carries the message keys of its own level's.
  const declaredFields = [
    ...new Set(Object.values(collection.messages).flatMap((fields: readonly string[] | undefined) => fields ?? [])),
  ].sort();

  const messagesType = `Readonly<Partial<Record<${declaredFields.map(literal).join(' | ') || 'never'}, ${key}>>>`;
  const facetsType = `readonly (${Object.keys(collection.references).map(literal).join(' | ') || 'never'})[]`;

  if (messageKeys)
    file.addImportDeclaration({
      isTypeOnly: true,
      moduleSpecifier: '../messages/index.js',
      namedImports: ['MessageKey'],
    });

  const item = `${type}IndexItem`;

  file.addInterface({
    name: `${folderType}Subfolder`,
    isExported: true,
    docs: ['A subfolder of a folder page: its own page when its level has one, its latest entries by date.'],
    properties: [
      property('segments', 'Readonly<Record<string, string>>'),
      property('level', union(named.map(literal))),
      property('label', key),
      property('messages', messagesType),
      property('url', 'string', true),
      property('image', 'string', true),
      property('total', 'number'),
      property('latest', `readonly ${item}[]`),
    ],
  });
  file.addInterface({
    name: `${folderType}Folder`,
    isExported: true,
    docs: ['A folder page: neutral data, rendered by the app.'],
    properties: [
      property('url', 'string'),
      property('locale', 'Locale'),
      property('segments', 'Readonly<Record<string, string>>'),
      property('level', [...levels.map(literal), 'null'].join(' | ')),
      property('label', `${key} | null`),
      property('messages', messagesType),
      {
        ...property('metadata', `{ readonly description?: ${key} }`),
        docs: ['Its SEO (`folderPages.metadata`): the message key of its description.'],
      },
      property('image', 'string', true),
      property('alternates', 'Readonly<Partial<Record<Locale, string>>>'),
      property('subfolders', `readonly ${folderType}Subfolder[]`),
      property('entries', `readonly ${item}[]`),
      {
        ...property('facets', facetsType),
        docs: [
          'The reference fields its entries carry a term of, read over the whole listing: the facets it offers, none without a term.',
        ],
      },
      property('page', 'number'),
      property('pages', 'number'),
      property('first', 'string'),
      property('perPage', 'number', true),
      {
        ...property('index', 'string', true),
        docs: [
          "Its listing's index URL (`folderPages.index`), shared by its every page: every entry a filter or a sort needs.",
        ],
      },
      {
        ...property('batches', 'string', true),
        docs: [
          'The URL its batches live under (`folderPages.index`), shared by its every page: each batch at `<batches>/pages/<its first page>`, the runs of pages the browser shows itself.',
        ],
      },
    ],
  });
  file.addVariableStatement({
    declarationKind: VariableDeclarationKind.Const,
    declarations: [
      {
        name: 'folderData',
        type: 'ReadonlyMap<string, FolderData>',
        // Each folder's data once, its slices in folderSlices.
        initializer: `new Map(${file.data(
          literal(
            folders.map((folder) => [
              folder.url,
              Object.fromEntries(Object.entries(folder).filter(([field]) => field !== 'slices')),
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
        name: 'folderSlices',
        type: 'ReadonlyMap<string, { readonly first: string; readonly page: number; readonly alternates: Readonly<Partial<Record<Locale, string>>> }>',
        initializer: `new Map(${file.data(
          literal(
            folders.flatMap((folder) =>
              folder.slices.map((slice) => [
                slice.url,
                { first: folder.url, page: slice.page, alternates: slice.alternates },
              ]),
            ),
          ),
        )})`,
      },
    ],
  });
  file.addTypeAlias({
    name: 'FolderData',
    type: `{ readonly url: string; readonly locale: Locale; readonly segments: Readonly<Record<string, string>>; readonly level: ${[...levels.map(literal), 'null'].join(' | ')}; readonly label: ${key} | null; readonly messages: ${messagesType}; readonly metadata: { readonly description?: ${key} }; readonly image?: string; readonly alternates: Readonly<Partial<Record<Locale, string>>>; readonly subfolders: readonly { readonly segments: Readonly<Record<string, string>>; readonly level: string; readonly label: ${key}; readonly messages: ${messagesType}; readonly url?: string; readonly image?: string; readonly total: number; readonly latest: readonly string[] }[]; readonly entries: readonly string[]; readonly facets: ${facetsType}; readonly pages: number; readonly perPage?: number; readonly index?: string; readonly batches?: string }`,
  });
  file.addFunction({
    name: `find${folderType}FolderByUrl`,
    isExported: true,
    docs: [
      `The ${name} folder page at a URL, as the build produced it, or \`undefined\`: a further page (\`…/page/N\`) is its folder with its own URL, number and translations, every item listed (the app shows its slice).`,
    ],
    parameters: [{ name: 'url', type: 'string' }],
    returnType: `${folderType}Folder | undefined`,
    statements: [
      'const slice = folderSlices.get(url);',
      'const data = folderData.get(slice?.first ?? url);',
      'if (data === undefined) return undefined;',
      `// Entry URLs come from this build's index: each one is in \`byUrl\`.`,
      `const items = (urls: readonly string[]): readonly ${item}[] => urls.flatMap((entry) => byUrl.get(entry) ?? []);`,
      'const page = slice === undefined ? { url: data.url, page: 1, first: data.url, alternates: data.alternates } : { url, page: slice.page, first: slice.first, alternates: slice.alternates };',
      'return { ...data, ...page, subfolders: data.subfolders.map((subfolder) => ({ ...subfolder, latest: items(subfolder.latest) })), entries: items(data.entries) };',
    ],
  });

  if (collection.folderPages?.index !== undefined)
    file.addFunction({
      name: `${name}ListingIndexes`,
      isExported: true,
      docs: [
        `The ${name} listings with an index (\`folderPages.index\`): each one's first page, its every entry, in each locale; for the route serving the indexes (\`listingIndexRoute\`).`,
      ],
      returnType: `readonly ${folderType}Folder[]`,
      statements: [
        `return [...folderData.values()].flatMap((data) => (data.index === undefined ? [] : [find${folderType}FolderByUrl(data.url) ?? []].flat()));`,
      ],
    });

  if (collection.folderPages?.index !== undefined)
    file.addFunction({
      name: `${name}FolderBatches`,
      isExported: true,
      docs: [
        `The ${name} folders with batches (\`folderPages.index\`): each paginated folder's first page, in each locale, every item listed; for the route serving the batches (\`listingIndexRoute\`'s \`pages\`).`,
      ],
      returnType: `readonly ${folderType}Folder[]`,
      statements: [
        `return [...folderData.values()].flatMap((data) => (data.batches === undefined ? [] : [find${folderType}FolderByUrl(data.url) ?? []].flat()));`,
      ],
    });
}
