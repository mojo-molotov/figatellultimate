import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { describe, expect, it } from 'vitest';

import type { Printable } from '../code.js';
import { blogTexts, interfaceTexts, mergeTexts } from '../texts.js';

const EXAMPLE = join(import.meta.dirname, '..', '..', '..', '..', '..', 'examples', 'next', 'messages');

/** Texts a scaffolded site words for any site, where the example speaks of its own. */
const OWN_WORDING = new Set([
  'ui.llms.summary',
  'ui.search.unavailable',
  'ui.sort.trigger',
  'ui.feed.title',
  'ui.feed.description',
  'ui.facets.unit',
  'ui.listing.total',
]);

function leaves(value: unknown, path: string): [string, unknown][] {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? Object.entries(value).flatMap(([key, inner]) => leaves(inner, `${path}.${key}`))
    : [[path, value]];
}

describe('the interface texts', () => {
  it.each(['fr', 'en'])('are the example’s where both have a text (%s)', async (locale) => {
    const module: unknown = await import(pathToFileURL(join(EXAMPLE, `${locale}.ts`)).href);
    const example = new Map(leaves(module, '').map(([path, text]) => [path.replace(/^\.default\./, ''), text]));
    const ours: Record<string, Printable> = mergeTexts(interfaceTexts(locale), blogTexts(locale));
    const shared = leaves(ours, 'ui').filter(([path]) => example.has(path) && !OWN_WORDING.has(path));

    expect(shared.length).toBeGreaterThan(100);
    expect(shared.filter(([path, text]) => example.get(path) !== text)).toEqual([]);
  });
});
