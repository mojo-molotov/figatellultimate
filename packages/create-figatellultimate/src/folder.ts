/**
 * The folder a site is created in: whether one may be, and the package name its own gives.
 *
 * Key design decision: a folder is named as a person likes (`My Site`, `сайт`), a package as npm allows. The package
 * is private and its name seen by nobody, so it is adapted rather than refused: with no flag for it, a person in such
 * a folder had no way to create a site there.
 *
 * Invariants, checked by `main.test.ts`:
 *     - Any folder name gives a package name npm accepts.
 */
import { lstatSync, readdirSync } from 'node:fs';
import { basename, relative, resolve } from 'node:path';

import { catalog, readSelection } from '@figatellultimate/scaffold';

/** The folder proposed, and the package's name when the folder's has no letter npm accepts. */
export const DEFAULT_DIRECTORY = 'my-site';

/**
 * The package name of a site created in a folder.
 *
 * @param folder - The folder's path.
 * @returns Its last segment when npm accepts it, adapted otherwise.
 *
 * @example
 * packageNameOf('/work/My Site'); // 'my-site'
 */
export function packageNameOf(folder: string): string {
  const name = basename(folder);
  const read = readSelection(catalog, { name, features: ['pages'], locales: ['en'] });

  return read.ok ? name : (read.errors[0].suggestions[0] ?? DEFAULT_DIRECTORY);
}

/**
 * Why a site cannot be created in a folder.
 *
 * @param cwd - The working folder.
 * @param directory - The folder, as the user wrote it.
 * @returns What to tell the user, or `undefined` when the folder is new or empty.
 */
export function takenFolder(cwd: string, directory: string): string | undefined {
  const target = resolve(cwd, directory);

  return isEmptyOrMissing(target)
    ? undefined
    : `The folder ${relative(cwd, target) || '.'} is not empty: choose another, or empty it first.`;
}

/** What an empty folder may hold: nothing the site writes. */
const UNSEEN: readonly string[] = ['.git', '.DS_Store'];

function isEmptyOrMissing(folder: string): boolean {
  try {
    return readdirSync(folder).every((name) => UNSEEN.includes(name));
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      try {
        lstatSync(folder);

        // Exists as a dangling symlink.
        return false;
      } catch (statError) {
        return statError instanceof Error && 'code' in statError && statError.code === 'ENOENT';
      }
    }

    return false;
  }
}
