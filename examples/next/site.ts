/** The site's identity: its origin, name and default locale. */
import { defaultLocale } from '#figatellultimate/locales';
import type { Site } from '@figatellultimate/site';

/** The published site, declared once. */
export const site: Site = {
  origin: 'https://figatellultimate.vercel.app',
  name: 'Figatellultimate',
  defaultLocale,
};

/** The project's GitHub repository, linked from the navbar and the footer. */
export const REPOSITORY_URL = 'https://github.com/mojo-molotov/figatellultimate';

/**
 * Where an entry's source is edited on GitHub.
 *
 * @param sourceFile - Its file from the project's root (generated: `sourceFile`), the project being `examples/next`.
 * @returns GitHub's editor of its file on `main`, or `undefined` without one.
 */
export function editUrlOf(sourceFile: string | undefined): string | undefined {
  return sourceFile === undefined ? undefined : `${REPOSITORY_URL}/edit/main/examples/next/${sourceFile}`;
}
