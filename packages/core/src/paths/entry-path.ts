/**
 * An entry's source path, from its locale, segments and slug: the inverse of `parseEntryPath`, for the moves of a
 * migration and the file a missing translation expects.
 *
 * Invariants, checked by `migration.test.ts`:
 *     - `entryPathOf` is the inverse of `parseEntryPath` under any default locale and notation.
 */
import type { Collection } from '../declarations/collection.js';
import type { Locales } from '../declarations/locales.js';

/** What a source path is made of: what `parseEntryPath` reads from it. */
export interface EntryPathParts {
  readonly locale: string;
  readonly segments: Readonly<Record<string, string>>;
  /** The file name without its extension; `'index'` for an index file. */
  readonly slug: string;
  /** Its path now, whose extension it keeps (a `.md` file stays one); `.mdx` without it. */
  readonly sourcePath?: string | undefined;
}

/**
 * A path's extension: what follows its file name's last dot.
 *
 * @param sourcePath - A source path.
 * @returns Its extension (`.mdx`, `.md`), `.mdx` without one.
 */
export const extensionOfPath = (sourcePath: string): string => /\.[^./]+$/.exec(sourcePath)?.[0] ?? '.mdx';

/**
 * The source path of an entry under a locale declaration: `parseEntryPath`'s inverse.
 *
 * @param collection - The entry's collection.
 * @param locales - The locale declaration (default locale, notation).
 * @param entry - The entry's locale, segments and slug.
 * @returns Its path: the locale folder where the grammar places it, left out only for the default locale of an
 *   optional locale part in the implicit notation; the extension of its current path, `.mdx` without one.
 *
 * @example
 * entryPathOf(blog, defineLocales({ list: ['fr', 'en'], default: 'en' }), { locale: 'en', segments, slug: 'v0-1-0' });
 * // 'release-notes/core/v0-1-0.mdx'
 */
export function entryPathOf(collection: Collection, locales: Locales, entry: EntryPathParts): string {
  const folders = collection.grammar.flatMap((part): string[] => {
    switch (part.kind) {
      case 'segment':
        return [entry.segments[part.name] ?? ''];
      case 'rest':
        return (entry.segments[part.name] ?? '').split('/').filter((folder) => folder !== '');
      case 'locale':
        return part.optional && locales.notation === 'implicit' && entry.locale === locales.default
          ? []
          : [entry.locale];
      case 'slug':
        return [];
    }
  });

  return [
    ...folders,
    `${entry.slug}${entry.sourcePath === undefined ? '.mdx' : extensionOfPath(entry.sourcePath)}`,
  ].join('/');
}
