/**
 * Whether a value given to `own()` is already one of the site's entries, loaded by a generated getter: its page is then
 * rendered without looking its URL up, which would miss a reserved entry (it has no route of its own).
 *
 * Key design decisions:
 *     - One reading for the site, its sections and its blog: the three receive the same entries.
 *     - Read field by field, without a cast: what `own()` receives is typed by its URL alone.
 *
 * Invariants, checked by `contracts.test.tsx`:
 *     - A reserved entry given by its getter has its page, on the site, in a section and in the blog.
 *     - An entry of a collection the site does not know is never taken as loaded.
 */
import type { NextSiteEntry } from './routes.js';

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

/**
 * Whether a value is an entry of the site, with its body and its data.
 *
 * @param value - What a getter gave.
 * @returns Whether it is a loaded entry.
 */
export function isLoadedEntry<L extends string>(value: unknown): value is NextSiteEntry<L> {
  return (
    isObject(value) &&
    typeof Reflect.get(value, 'locale') === 'string' &&
    typeof Reflect.get(value, 'url') === 'string' &&
    typeof Reflect.get(value, 'body') === 'string' &&
    isObject(Reflect.get(value, 'alternates')) &&
    isObject(Reflect.get(value, 'data'))
  );
}

/**
 * Whether a value is a loaded entry that names its collection, one of the site's.
 *
 * @param value - What a getter gave.
 * @param collections - The site's collections, as the keys of a record.
 * @returns Whether it is a loaded entry of one of them.
 */
export function isLoadedEntryOf<L extends string, C extends string>(
  value: unknown,
  collections: Readonly<Record<C, unknown>>,
): value is NextSiteEntry<L> & { readonly collection: C } {
  if (!isLoadedEntry<L>(value)) return false;

  const collection: unknown = Reflect.get(value, 'collection');

  return typeof collection === 'string' && Object.hasOwn(collections, collection);
}
