/**
 * Message edits: a feature's texts added to every locale's messages, and their holes to the schema.
 *
 * Key design decisions:
 *     - One edit per text (`ui.sort.trigger`), not per group: features that share a group (`ui.sort`, `nav`) add their
 *       own keys to it without conflicting, and the objects on the way are created when missing.
 *     - The schema receives the same keys as holes (`_`), so a feature's texts and their declaration never drift.
 *     - Interface texts go to each locale's `ui` constant and the schema's `ui`; the others (`nav`, `content`,
 *       `taxonomies`) to the `messages` constant, and only `nav` to the schema: `content` and `taxonomies` come from
 *       the skeleton derived from the content.
 */
import type { Selection } from '../features/define.js';
import type { SourceEdit } from '../features/edits.js';

import { printValue, type Printable } from './code.js';

/** Texts as nested objects of strings. */
export type Texts = { readonly [key: string]: Printable };

/**
 * Edits adding interface texts (`ui.*`) to every locale and to the schema.
 *
 * @param selection - The locales.
 * @param textsOf - The texts of a locale.
 * @returns One edit per text and locale, then one per hole of the schema.
 */
export function interfaceEdits(selection: Selection, textsOf: (locale: string) => Texts): SourceEdit[] {
  return [
    ...selection.locales.flatMap((locale) => leafEdits(`messages/${locale}.ts`, 'ui', [], textsOf(locale), false)),
    ...leafEdits('messages/schema.ts', 'schema', ['ui'], textsOf(selection.defaultLocale), true),
  ];
}

/**
 * Edits adding top-level texts (`nav`, `content`, `taxonomies`) to every locale, and `nav`'s holes to the schema.
 *
 * @param selection - The locales.
 * @param textsOf - The texts of a locale, keyed by their group.
 * @returns One edit per text and locale, then one per hole of `nav` in the schema.
 */
export function messageEdits(selection: Selection, textsOf: (locale: string) => Texts): SourceEdit[] {
  const nav = textsOf(selection.defaultLocale)['nav'];

  return [
    ...selection.locales.flatMap((locale) =>
      leafEdits(`messages/${locale}.ts`, 'messages', [], textsOf(locale), false),
    ),
    ...(nav === undefined ? [] : leafEdits('messages/schema.ts', 'schema', [], { nav }, true)),
  ];
}

function leafEdits(file: string, root: string, path: readonly string[], texts: Texts, hole: boolean): SourceEdit[] {
  return Object.entries(texts).flatMap(([key, value]): SourceEdit[] =>
    isTexts(value)
      ? leafEdits(file, root, [...path, key], value, hole)
      : [
          {
            kind: 'entry',
            file,
            root: { kind: 'const', name: root },
            path,
            key,
            value: hole ? '_' : printValue(value),
          },
        ],
  );
}

/**
 * Whether a printable value is a group of texts.
 *
 * @param value - A text, or a group of them.
 * @returns Whether it is an object of texts.
 */
export function isTexts(value: Printable): value is Texts {
  return typeof value === 'object' && !Array.isArray(value);
}
