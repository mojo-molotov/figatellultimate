// The build's own files, as `next build` writes them: generated in a disposable folder.
import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

import { copyIntoOutput, prerenderedSites } from '../build.js';

const ROOT = '/[locale]/[[...url]]';
const OWN = '/[locale]/blog/news/launch';

const hashedPage = (page: string): string =>
  join('server', 'route-cache', 'APP_PAGE', createHash('sha256').update(page).digest('hex'), '$');

const hashed = (route: string): string => hashedPage(route === '/' ? '/page' : `${route}/page`);

const project = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));
const next = (): string => join(project.basePath, '.next');
const PLAIN = join('server', 'app');

/** Next's prerender manifest: the root route's pages, an app's own page, and a feed (a route handler). */
async function manifest(): Promise<void> {
  await project.create(
    join('.next', 'prerender-manifest.json'),
    JSON.stringify({
      routes: {
        '/fr': { routeType: 'page', srcRoute: ROOT },
        '/fr/docs': { routeType: 'page', srcRoute: ROOT },
        '/fr/blog/news/launch': { routeType: 'page', srcRoute: OWN },
        '/fr/feed.xml': { routeType: 'route', srcRoute: '/[locale]/feed.xml' },
      },
    }),
  );
}

afterEach(() => project.cleanup());

describe('prerenderedSites', () => {
  it('finds every page in one folder without a deployment adapter @allure.label.tag:build', async () => {
    await manifest();
    await project.create(join('.next', PLAIN, 'fr.html'), '<html></html>');
    await project.create(join('.next', PLAIN, 'fr', 'blog', 'news', 'launch.html'), '<html></html>');

    expect(prerenderedSites({ next: next() })).toEqual([join(next(), PLAIN)]);
  });

  it('finds each route’s folder under one, an app’s own page at an entry’s URL included @allure.label.tag:build', async () => {
    await manifest();
    await project.create(join('.next', hashed(ROOT), 'fr.html'), '<html></html>');
    await project.create(join('.next', hashed(OWN), 'fr', 'blog', 'news', 'launch.html'), '<html></html>');

    expect(prerenderedSites({ next: next() })).toEqual([join(next(), hashed(ROOT)), join(next(), hashed(OWN))]);
  });

  it('takes the folder holding the pages, never a hashed one left over from an earlier build @allure.label.tag:build', async () => {
    await manifest();
    await project.create(join('.next', hashed(ROOT), 'en.html'), '<html></html>');
    await project.create(join('.next', PLAIN, 'fr.html'), '<html></html>');

    expect(prerenderedSites({ next: next() })).toEqual([join(next(), PLAIN)]);
  });

  it('finds the root, route groups and trailing-slash pages with Next’s app paths @allure.label.tag:build', async () => {
    const grouped = '/(marketing)/[locale]/[[...url]]';

    await project.create(
      join('.next', 'prerender-manifest.json'),
      JSON.stringify({
        routes: {
          '/': { routeType: 'page', srcRoute: '/' },
          '/fr/': { routeType: 'page', srcRoute: ROOT },
          '/fr/docs/': { routeType: 'page', srcRoute: ROOT },
        },
      }),
    );
    // Real Next 16 app-paths-manifest.json format: route key -> app/.../page.js bundle path.
    await project.create(
      join('.next', 'server', 'app-paths-manifest.json'),
      JSON.stringify({
        '/(root)/page': 'app/(root)/page.js',
        [`${grouped}/page`]: `app${grouped}/page.js`,
      }),
    );
    await project.create(join('.next', hashedPage('/(root)/page'), 'index.html'), '<html></html>');
    await project.create(join('.next', hashedPage(`${grouped}/page`), 'fr.html'), '<html></html>');
    await project.create(join('.next', hashedPage(`${grouped}/page`), 'fr', 'docs.html'), '<html></html>');

    expect(prerenderedSites({ next: next() })).toEqual([
      join(next(), hashedPage('/(root)/page')),
      join(next(), hashedPage(`${grouped}/page`)),
    ]);
  });

  it('answers the plain folder when none holds the pages, for the search to report them @allure.label.tag:build', () => {
    expect(prerenderedSites({ next: next() })).toEqual([join(next(), PLAIN)]);
  });
});

describe('copyIntoOutput', () => {
  it('copies a folder into the adapter’s static output, which the deployment serves @allure.label.tag:build', async () => {
    await project.create(join('public', 'pagefind', 'pagefind.js'), 'search');
    await project.create(join('.next', 'output', 'config.json'), '{}');

    expect(copyIntoOutput({ next: next(), from: join(project.basePath, 'public', 'pagefind'), to: 'pagefind' })).toBe(
      true,
    );
    expect(existsSync(join(next(), 'output', 'static', 'pagefind', 'pagefind.js'))).toBe(true);
  });

  it('copies nothing without an adapter: `public/` is served as is @allure.label.tag:build', async () => {
    await project.create(join('public', 'pagefind', 'pagefind.js'), 'search');
    await project.create(join('.next', 'server', 'app', 'fr.html'), '<html></html>');

    expect(copyIntoOutput({ next: next(), from: join(project.basePath, 'public', 'pagefind'), to: 'pagefind' })).toBe(
      false,
    );
    expect(existsSync(join(next(), 'output'))).toBe(false);
  });
});
