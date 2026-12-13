/**
 * `<collection>/entries/<locale>/<key>.js`: one entry's data and body, plain JavaScript, imported lazily by its
 * index.
 */
import { GENERATED_HEADER, type Entry } from '@figatellultimate/core';

import { entryModule, literal, type CollectionModel } from '../model.js';
import type { GeneratedFile } from '../render.js';

/**
 * `<collection>/entries/<locale>/<key>.js`: one entry's data and body, imported lazily by the index. Plain
 * JavaScript, no declaration: the index's types describe it, and an app's typecheck never reaches it.
 *
 * @param model - The entry's collection.
 * @param entry - The entry.
 * @returns The generated file, built in memory; nothing is written.
 */
export function entryFile(model: CollectionModel, entry: Entry): GeneratedFile[] {
  return [
    {
      path: `${model.name}/${entryModule(entry)}.js`,
      contents: `${GENERATED_HEADER} Do not edit: run \`figatellultimate build\` instead.\nexport const data = ${literal(entry.data)};\nexport const body = ${literal(entry.body)};\n`,
    },
  ];
}
