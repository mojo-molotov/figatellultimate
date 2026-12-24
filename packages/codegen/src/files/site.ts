/**
 * `site/index`: top-level manifest (`siteManifest`) grouping the generated `locales`, `urls`, `navigationOf` and
 * mounted `collections` (each with its index, lookups, folder helpers and referenced taxonomies/terms) by reference so
 * apps pass one generated descriptor to composition roots instead of hand-wiring every module.
 *
 * Placed at the top of the generated module DAG (`site` → `locales`, `urls`, `navigation`, `taxonomies`, `terms`,
 * `<collection>`): zero circular imports, zero duplicated data, and explicit `typeof` declarations compatible with
 * `--isolatedDeclarations`.
 *
 * Key design decision: `exposedTermOf`, what the LLM artifacts say of a term, is written only when a taxonomy exposes
 * its pages (`pages.llms`): a site that exposes none carries nothing for it.
 */
import { DEFAULT_MDX_EVALUATION, termListOptionsOf, type FigatellultimateConfig } from '@figatellultimate/core';
import { VariableDeclarationKind, Writers, type CodeBlockWriter, type Project } from 'ts-morph';

import { compareText, literal, pascal, type CollectionModel } from '../model.js';
import { render, type GeneratedFile } from '../render.js';
import { termTaxonomies } from './terms.js';
import { property } from './type-builders.js';

/**
 * The taxonomies a collection references, sorted, each with its field: the first declared when several share it, for
 * the manifest's value and its type alike.
 */
function referencesOf({ references }: CollectionModel['collection']): readonly (readonly [string, string])[] {
  const entries = Object.entries(references);

  return entries
    .filter(([, taxonomy], index) => entries.findIndex(([, other]) => other === taxonomy) === index)
    .sort(([, a], [, b]) => compareText(a, b));
}

/**
 * `site/index.ts`: the `siteManifest` aggregate tying together every generated module of the build.
 *
 * @param project - The in-memory ts-morph project.
 * @param config - The validated figatellultimate config.
 * @param models - The collections' models.
 * @param messageKeys - Whether the messages are generated, their keys typed.
 * @returns The generated file(s), built in memory; nothing is written.
 */
export function siteFile(
  project: Project,
  config: FigatellultimateConfig,
  models: readonly CollectionModel[],
  messageKeys = false,
): GeneratedFile[] {
  const mounted = models.filter(({ name }) => config.collections[name]?.mounted !== false);

  const withFolders = new Set(
    mounted.filter(({ collection }) => collection.folderPages !== null).map(({ name }) => name),
  );

  const pagedTaxonomies = new Set(termTaxonomies(config).map(({ name }) => name));
  const referencedTaxonomies = new Set<string>();

  for (const model of mounted) {
    for (const taxonomyName of Object.values(model.collection.references)) referencedTaxonomies.add(taxonomyName);
  }

  const usedPagedTaxonomies = [...referencedTaxonomies].filter((name) => pagedTaxonomies.has(name)).sort(compareText);

  const exposedTaxonomies = usedPagedTaxonomies.flatMap((name) => {
    const pages = config.taxonomies?.[name]?.pages;

    return pages?.llms === true && pages.metadata?.title !== undefined
      ? [{ name, title: pages.metadata.title, description: pages.metadata.description }]
      : [];
  });

  const listed = usedPagedTaxonomies.filter(
    (name) => termListOptionsOf(config.taxonomies?.[name]?.pages) !== undefined,
  );

  const key = messageKeys ? 'MessageKey' : 'string';

  const exposedTermType = `(url: string) => { readonly locale: (typeof locales)[number]; readonly title: ${key}; readonly description?: ${key}; readonly entries: readonly string[] } | undefined`;

  return render(project, 'site/index.ts', 'module', (file) => {
    if (exposedTaxonomies.length > 0 && messageKeys)
      file.addImportDeclaration({
        isTypeOnly: true,
        moduleSpecifier: '../messages/index.js',
        namedImports: ['MessageKey'],
      });

    file.addImportDeclaration({
      moduleSpecifier: '../locales/index.js',
      namedImports: ['defaultLocale', 'localeInfo', 'locales'],
    });
    file.addImportDeclaration({
      moduleSpecifier: '../urls/index.js',
      namedImports: [
        'findByUrl',
        'metadataFields',
        'mountedUrls',
        'pageAt',
        'pageSegment',
        'routeParamsOf',
        'segmentsOf',
        'urlOf',
      ],
    });

    if (config.navigation !== undefined) {
      file.addImportDeclaration({
        moduleSpecifier: '../navigation/index.js',
        namedImports: ['navigationOf'],
      });
    }

    if (referencedTaxonomies.size > 0) {
      file.addImportDeclaration({
        moduleSpecifier: '../taxonomies/index.js',
        namedImports: ['taxonomies'],
      });
    }

    if (usedPagedTaxonomies.length > 0) {
      file.addImportDeclaration({
        moduleSpecifier: '../terms/index.js',
        namedImports: usedPagedTaxonomies.flatMap((name) => {
          const prefix = pascal(name);
          const hasIndex = config.taxonomies?.[name]?.pages?.index !== undefined;

          return [
            `find${prefix}TermByUrl`,
            `${name}TermUrl`,
            ...(hasIndex ? [`${name}ListingIndexes`] : []),
            ...(listed.includes(name) ? [`${name}TermLists`] : []),
          ];
        }),
      });
    }

    for (const { name, type, collection } of mounted) {
      const folderType = pascal(name);
      const hasFolders = withFolders.has(name);
      const hasFolderIndex = hasFolders && collection.folderPages?.index !== undefined;

      file.addImportDeclaration({
        moduleSpecifier: `../${name}/index.js`,
        namedImports: [
          `${name}Index`,
          `find${type}ByUrl`,
          ...(hasFolders ? [`find${folderType}FolderByUrl`] : []),
          ...(hasFolderIndex ? [`${name}ListingIndexes`, `${name}FolderBatches`] : []),
        ],
      });
    }

    const taxonomyDescriptor = (taxonomyName: string, field: string): ((writer: CodeBlockWriter) => void) => {
      const taxonomy = config.taxonomies?.[taxonomyName];
      const pages = taxonomy?.pages ?? undefined;
      const ordered = taxonomy?.ordered ?? null;
      const prefix = pascal(taxonomyName);
      const hasPages = pagedTaxonomies.has(taxonomyName) && pages !== undefined;
      const hasIndex = hasPages && pages.index !== undefined;

      return (writer) => {
        writer.block(() => {
          writer.writeLine(`...taxonomies[${literal(taxonomyName)}],`);
          writer.writeLine(`field: ${literal(field)},`);

          if (ordered !== null) writer.writeLine(`orderField: ${literal(ordered)},`);

          if (hasPages) {
            writer.writeLine(`base: ${literal(pages.base)},`);
            writer.writeLine(`findByUrl: find${prefix}TermByUrl,`);
            writer.writeLine(`termUrl: ${taxonomyName}TermUrl,`);

            if (hasIndex) writer.writeLine(`listingIndexes: ${taxonomyName}ListingIndexes,`);

            if (listed.includes(taxonomyName)) writer.writeLine(`termLists: ${taxonomyName}TermLists,`);
          }
        });
      };
    };

    const taxonomyType = (taxonomyName: string, field: string): ((writer: CodeBlockWriter) => void) => {
      const taxonomy = config.taxonomies?.[taxonomyName];
      const pages = taxonomy?.pages ?? undefined;
      const ordered = taxonomy?.ordered ?? null;
      const prefix = pascal(taxonomyName);
      const hasPages = pagedTaxonomies.has(taxonomyName) && pages !== undefined;
      const hasIndex = hasPages && pages.index !== undefined;

      return (writer) => {
        writer.write(`(typeof taxonomies)[${literal(taxonomyName)}] & `);
        Writers.objectType({
          properties: [
            property('field', literal(field)),
            ...(ordered === null ? [] : [property('orderField', literal(ordered))]),
            ...(hasPages
              ? [
                  property('base', literal(pages.base)),
                  property('findByUrl', `typeof find${prefix}TermByUrl`),
                  property('termUrl', `typeof ${taxonomyName}TermUrl`),
                  ...(hasIndex ? [property('listingIndexes', `typeof ${taxonomyName}ListingIndexes`)] : []),
                  ...(listed.includes(taxonomyName) ? [property('termLists', `typeof ${taxonomyName}TermLists`)] : []),
                ]
              : []),
          ],
        })(writer);
      };
    };

    const collectionDescriptor = (model: CollectionModel): ((writer: CodeBlockWriter) => void) => {
      const { name, type, collection } = model;
      const folderType = pascal(name);
      const hasFolders = withFolders.has(name);
      const hasFolderIndex = hasFolders && collection.folderPages?.index !== undefined;
      const references = referencesOf(collection);

      return Writers.object({
        collection: literal(name),
        base: literal(collection.base),
        index: `${name}Index`,
        findByUrl: `find${type}ByUrl`,
        ...(hasFolders ? { findFolderByUrl: `find${folderType}FolderByUrl` } : {}),
        ...(hasFolderIndex
          ? {
              listingIndexes: `${name}ListingIndexes`,
              folderBatches: `${name}FolderBatches`,
            }
          : {}),
        ...(references.length === 0
          ? {}
          : {
              taxonomies: Writers.object(
                Object.fromEntries(
                  references.map(([field, taxonomyName]) => [
                    literal(taxonomyName),
                    taxonomyDescriptor(taxonomyName, field),
                  ]),
                ),
              ),
            }),
      });
    };

    const collectionType = (model: CollectionModel): ((writer: CodeBlockWriter) => void) => {
      const { name, type, collection } = model;
      const folderType = pascal(name);
      const hasFolders = withFolders.has(name);
      const hasFolderIndex = hasFolders && collection.folderPages?.index !== undefined;
      const references = referencesOf(collection);

      return Writers.objectType({
        properties: [
          property('collection', literal(name)),
          property('base', literal(collection.base)),
          property('index', `typeof ${name}Index`),
          property('findByUrl', `typeof find${type}ByUrl`),
          ...(hasFolders ? [property('findFolderByUrl', `typeof find${folderType}FolderByUrl`)] : []),
          ...(hasFolderIndex
            ? [
                property('listingIndexes', `typeof ${name}ListingIndexes`),
                property('folderBatches', `typeof ${name}FolderBatches`),
              ]
            : []),
          ...(references.length === 0
            ? []
            : [
                property(
                  'taxonomies',
                  Writers.objectType({
                    properties: references.map(([field, taxonomyName]) =>
                      property(literal(taxonomyName), taxonomyType(taxonomyName, field)),
                    ),
                  }),
                ),
              ]),
        ],
      });
    };

    if (exposedTaxonomies.length > 0)
      file.addVariableStatement({
        declarationKind: VariableDeclarationKind.Const,
        declarations: [
          {
            name: 'exposedTermOf',
            type: exposedTermType,
            initializer: (writer) => {
              writer.write('(url) => ').block(() => {
                for (const { name, title, description } of exposedTaxonomies) {
                  // Never the bare name: a taxonomy may be called `class`, or `url` as the parameter.
                  const found = `${name}Term`;
                  const keyOf = (field: string) => `\`taxonomies.${name}.\${${found}.term}.${field}\``;

                  writer.writeLine(`const ${found} = find${pascal(name)}TermByUrl(url);`);
                  writer.writeLine(
                    `if (${found} !== undefined) return { locale: ${found}.locale, title: ${keyOf(title)}, ${description === undefined ? '' : `description: ${keyOf(description)}, `}entries: ${found}.entries.map(({ item }) => item.url) };`,
                  );
                }

                writer.writeLine('return undefined;');
              });
            },
          },
        ],
      });

    file.addVariableStatement({
      declarationKind: VariableDeclarationKind.Const,
      isExported: true,
      docs: [
        'Generated site manifest grouping locales, URLs, navigation and mounted collections (with their folder and taxonomy helpers) by reference.',
      ],
      declarations: [
        {
          name: 'siteManifest',
          type: Writers.objectType({
            properties: [
              property(
                'locales',
                Writers.objectType({
                  properties: [
                    property('list', 'typeof locales'),
                    property('default', 'typeof defaultLocale'),
                    property('info', 'typeof localeInfo'),
                  ],
                }),
              ),
              property(
                'urls',
                Writers.objectType({
                  properties: [
                    property('mounted', 'typeof mountedUrls'),
                    property('findByUrl', 'typeof findByUrl'),
                    property('pageAt', 'typeof pageAt'),
                    property('routeParamsOf', 'typeof routeParamsOf'),
                    property('segmentsOf', 'typeof segmentsOf'),
                    property('urlOf', 'typeof urlOf'),
                    property('metadataFields', 'typeof metadataFields'),
                    property('pageSegment', 'typeof pageSegment'),
                  ],
                }),
              ),
              ...(config.navigation === undefined ? [] : [property('navigationOf', 'typeof navigationOf')]),
              ...(exposedTaxonomies.length === 0 ? [] : [property('exposedTermOf', exposedTermType)]),
              ...(listed.length === 0
                ? []
                : [
                    property(
                      'termLists',
                      `readonly (${listed.map((name) => `(typeof ${name}TermLists)[number]`).join(' | ')})[]`,
                    ),
                  ]),
              ...(config.mdx?.evaluation === undefined
                ? []
                : [
                    property(
                      'evaluation',
                      Writers.objectType({
                        properties: [property('timeoutMs', 'number'), property('memoryLimitMb', 'number')],
                      }),
                    ),
                  ]),
              property(
                'collections',
                Writers.objectType({
                  properties: mounted.map((model) => property(literal(model.name), collectionType(model))),
                }),
              ),
            ],
          }),
          initializer: Writers.object({
            locales: Writers.object({
              list: 'locales',
              default: 'defaultLocale',
              info: 'localeInfo',
            }),
            urls: Writers.object({
              mounted: 'mountedUrls',
              findByUrl: 'findByUrl',
              pageAt: 'pageAt',
              routeParamsOf: 'routeParamsOf',
              segmentsOf: 'segmentsOf',
              urlOf: 'urlOf',
              metadataFields: 'metadataFields',
              pageSegment: 'pageSegment',
            }),
            ...(config.navigation === undefined ? {} : { navigationOf: 'navigationOf' }),
            ...(exposedTaxonomies.length === 0 ? {} : { exposedTermOf: 'exposedTermOf' }),
            ...(listed.length === 0
              ? {}
              : { termLists: `[${listed.map((name) => `...${name}TermLists`).join(', ')}]` }),
            ...(config.mdx?.evaluation === undefined
              ? {}
              : {
                  evaluation: literal({
                    timeoutMs: config.mdx.evaluation.timeoutMs ?? DEFAULT_MDX_EVALUATION.timeoutMs,
                    memoryLimitMb: config.mdx.evaluation.memoryLimitMb ?? DEFAULT_MDX_EVALUATION.memoryLimitMb,
                  }),
                }),
            collections: Writers.object(
              Object.fromEntries(mounted.map((model) => [model.name, collectionDescriptor(model)])),
            ),
          }),
        },
      ],
    });
  });
}
