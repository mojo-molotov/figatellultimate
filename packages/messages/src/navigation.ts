/**
 * The messages the config names, checked against the reference at build time: the navigation's labels, and the texts of
 * the lists of terms. No call of the app reaches them, so its types cannot catch a typo there.
 */
import { suggest, termListOptionsOf, type NavigationItem, type Taxonomy } from '@figatellultimate/core';

import type { UnknownNavigationLabelDiagnostic, UnknownTermListMessageDiagnostic } from './diagnostics.js';
import type { MessagesModel, ShapeNode } from './model.js';

/** Every message key of a reference shape, as dot paths. */
function messageKeys(node: ShapeNode, path: readonly string[] = []): string[] {
  if (node.kind === 'message') return [path.join('.')];

  return Object.entries(node.children).flatMap(([key, child]) => messageKeys(child, [...path, key]));
}

/**
 * Checks the `navigation` labels the config declares: a navbar never shows a raw key.
 *
 * @param model - The analyzed messages.
 * @param navigation - The config's navigation items.
 * @param defaultLocale - The reference locale.
 * @returns One diagnostic per label that is not a message of the reference locale, with suggestions.
 *
 * @example
 * checkNavigationLabels(model, [{ collection: 'blog', depth: 2, label: 'nav.blgo' }], 'fr'); // did you mean nav.blog
 */
export function checkNavigationLabels(
  model: MessagesModel,
  navigation: readonly NavigationItem[],
  defaultLocale: string,
): readonly UnknownNavigationLabelDiagnostic[] {
  const keys = messageKeys(model.reference);
  const known = new Set(keys);

  return navigation.flatMap((item): UnknownNavigationLabelDiagnostic[] =>
    item.label === undefined || known.has(item.label)
      ? []
      : [
          {
            code: 'unknown-navigation-label',
            severity: 'error',
            file: model.files[defaultLocale] ?? `${defaultLocale}.ts`,
            key: item.label,
            data: { collection: item.collection },
            suggestions: suggest(item.label, keys),
          },
        ],
  );
}

/**
 * Checks the texts the config gives to the lists of terms (`pages.root`): a list never shows a raw key.
 *
 * @param model - The analyzed messages.
 * @param taxonomies - The config's taxonomies.
 * @param defaultLocale - The reference locale.
 * @returns One diagnostic per text that is not a message of the reference locale, with suggestions.
 *
 * @example
 * checkTermListMessages(model, { tags: defineTaxonomy(['bot'], { pages: { base: 'tags', root: { title: 'ui.tgas' } } }) }, 'fr');
 * // did you mean ui.tags
 */
export function checkTermListMessages(
  model: MessagesModel,
  taxonomies: Readonly<Record<string, Pick<Taxonomy, 'pages'>>>,
  defaultLocale: string,
): readonly UnknownTermListMessageDiagnostic[] {
  const keys = messageKeys(model.reference);
  const known = new Set(keys);

  return Object.entries(taxonomies).flatMap(([taxonomy, { pages }]) => {
    const texts = termListOptionsOf(pages);

    return (['title', 'description'] as const).flatMap((field): UnknownTermListMessageDiagnostic[] => {
      const key = texts?.[field];

      return key === undefined || known.has(key)
        ? []
        : [
            {
              code: 'unknown-term-list-message',
              severity: 'error',
              file: model.files[defaultLocale] ?? `${defaultLocale}.ts`,
              key,
              data: { taxonomy, field },
              suggestions: suggest(key, keys),
            },
          ];
    });
  });
}
