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

/** Each mounted collection's folder in the repository, as `content-collections.ts` declares it (`example:verify`). */
const CONTENT_DIRECTORIES: Readonly<Partial<Record<string, string>>> = {
  pages: 'examples/next/content/pages',
  blog: 'examples/next/content/blog',
  landingPages: 'examples/next/content/landing-pages',
};

/**
 * Where an entry's source is edited on GitHub.
 *
 * @param collection - Its collection.
 * @param sourcePath - Its path in its collection's folder (generated: `sourcePath`).
 * @returns GitHub's editor of its file on `main`, or `undefined` for a collection without a folder here.
 */
export function editUrlOf(collection: string, sourcePath: string): string | undefined {
  const directory = CONTENT_DIRECTORIES[collection];

  return directory === undefined ? undefined : `${REPOSITORY_URL}/edit/main/${directory}/${sourcePath}`;
}
