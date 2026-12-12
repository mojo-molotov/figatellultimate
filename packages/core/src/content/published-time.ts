/**
 * The single reading of an entry's configured publication date, shared by folders, taxonomy pages and related entries.
 * Invalid or missing dates sort after every real moment.
 */
import type { Collection } from '../declarations/collection.js';
import { parseContentDate } from '../shared/dates.js';
import type { Entry } from './assemble.js';

/**
 * Reads an entry's publication instant through its collection's configured field.
 *
 * @param entry - The entry and its frontmatter.
 * @param collection - Its collection, when declared.
 * @returns The UTC instant in milliseconds, or negative infinity when no valid publication date exists.
 *
 * @example
 * publishedTimeOf(entry, collection); // 1786060800000
 */
export function publishedTimeOf(entry: Pick<Entry, 'descriptor' | 'data'>, collection: Collection | undefined): number {
  const field = collection?.metadata.publishedTime;
  const value = field === undefined ? undefined : entry.data[field];
  const date = typeof value === 'string' ? parseContentDate(value) : undefined;

  return date?.getTime() ?? Number.NEGATIVE_INFINITY;
}
