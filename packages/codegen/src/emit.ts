/**
 * The list of generated files: one model per collection, then every module derived from the models, the folder and
 * term pages, and the analyzed messages.
 *
 * Key design decision: each entry's module is yielded as soon as it is built, the other modules then, sorted by path.
 * Entry modules are most of the output (~15 kB of compiled MDX each): held until the end to be sorted, 10,000 entries
 * needed more than 384 MB of heap; yielded as built, they fit in 384 MB. The order still writes every entry before the
 * index that imports it, so that a bundler watching the output never sees an import of a file not written yet.
 *
 * Invariants, checked by `emit.test.ts`:
 *     - Each file once, every entry module before its collection's index, the same output whatever the order of the
 *       documents.
 */
import {
  createUrlBuilder,
  folderPagesOf,
  termListsOf,
  termPagesOf,
  type Assembly,
  type FigatellultimateConfig,
} from '@figatellultimate/core';
import type { MessagesModel } from '@figatellultimate/messages';

import { entryFile } from './files/entry.js';
import { folderData } from './folders.js';
import { pageSeo } from './seo.js';
import { indexFile, type ReadingMemo } from './files/index-module.js';
import { localesFile } from './files/locales.js';
import { mdxFiles } from './files/mdx.js';
import { navigationFile } from './files/navigation.js';
import { siteFile } from './files/site.js';
import { taxonomiesFile } from './files/taxonomies.js';
import { termData, termsFile } from './files/terms.js';
import { messageIndexFile, messageTypesFile } from './files/messages.js';
import { urlsFile } from './files/urls.js';
import { collectionModel, compareText, type CollectionModel } from './model.js';
import { createProject, type GeneratedFile } from './render.js';
import { termListData } from './term-lists.js';
import { typesFile } from './files/types.js';

/**
 * What the code generator needs: the config, the assembled content, the output folder and the analyzed messages.
 *
 */
export interface EmitInput {
  readonly config: FigatellultimateConfig;
  readonly assembly: Assembly;
  /** Absolute output folder: only used to let the content source compute relative type imports; never emitted. */
  readonly outputDirectory: string;
  /** The analyzed messages: `messages/` is emitted when the config declares them and they are given. */
  readonly messages?: MessagesModel | undefined;
  /** What a previous generation counted, kept by a watch: the output is the same without it. */
  readonly readings?: ReadingMemo | undefined;
  /** Optional fallback modification dates keyed by `${collection}\u0000${sourcePath}` (e.g. Git history). */
  readonly lastModified?: ReadonlyMap<string, string> | undefined;
}

/**
 * Pure codegen: the files of `.figatellultimate/`, built as ts-morph declarations in memory, byte-identical for the
 * same input.
 *
 * @param input - The config, the assembly (`loadContent`), the absolute output folder (only to compute relative
 *   type imports, never emitted), and the analyzed messages when the config declares them.
 * @returns Every file of `.figatellultimate/` once, byte-identical for the same input. Each entry's module comes as
 *   soon as it is built, before its collection's index, then the other modules sorted by path. Pass them to a writer
 *   that takes each as it comes.
 *
 * @example
 * const result = await createNodeFileWriter(out).commit(emit({ config, assembly, outputDirectory: out, messages }));
 */
export function* emit(input: EmitInput): Generator<GeneratedFile, void, undefined> {
  const { config, assembly, outputDirectory } = input;
  const project = createProject();
  const urls = createUrlBuilder(config.locales, config.urls);
  const files: GeneratedFile[] = [...localesFile(project, config)];
  const models: CollectionModel[] = [];

  const folders = folderPagesOf({
    locales: config.locales,
    collections: config.collections,
    urls,
    entries: assembly.entries.map((entry) => entry.descriptor),
  });

  const messageKeys = config.messages !== undefined && input.messages !== undefined;

  for (const [name, collection] of Object.entries(config.collections)) {
    const model = collectionModel(
      name,
      collection,
      assembly.entries.filter((e) => e.descriptor.collection === name),
    );

    models.push(model);
    files.push(
      ...typesFile(project, model, config, outputDirectory),
      ...indexFile(
        project,
        model,
        urls,
        config.locales.list,
        folderData(name, collection, model.entries, folders, (entry) => urls.url(entry.descriptor)),
        messageKeys,
        config.taxonomies ?? {},
        input.readings,
        assembly.entries,
      ),
    );

    // Yielded one by one: the writer takes each file as it comes, and the output is never held whole.
    for (const entry of model.entries) yield* entryFile(model, entry);
  }

  const content = {
    locales: config.locales,
    collections: config.collections,
    taxonomies: config.taxonomies ?? {},
    urls,
    entries: assembly.entries,
  };

  const terms = termPagesOf(content);

  const url = (entry: (typeof assembly.entries)[number]): string => urls.url(entry.descriptor);
  const termPages = termData(config, assembly.entries, terms, url);
  const seo = pageSeo(config, assembly.entries, folders, termPages, url, input.lastModified);
  const lists = termListData(config, termListsOf(content, terms, folders), seo);

  files.push(...termsFile(project, config, models, termPages, messageKeys, lists));
  files.push(...urlsFile(project, config, models, folders, terms, seo));
  files.push(...navigationFile(project, config, assembly.entries, folders, messageKeys));
  files.push(...taxonomiesFile(project, config));
  files.push(...siteFile(project, config, models, messageKeys));

  if (config.mdx !== undefined) files.push(...mdxFiles(project, config.mdx, config.output ?? '.figatellultimate'));

  if (config.messages !== undefined && input.messages !== undefined) {
    files.push(
      ...messageTypesFile(project, config, input.messages),
      ...messageIndexFile(project, config, input.messages),
    );
  }

  yield* files.sort((a, b) => compareText(a.path, b.path));
}
