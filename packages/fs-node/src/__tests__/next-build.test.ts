import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

import { copyIntoOutput, prerenderedSites } from '../next-build.js';

const project = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));
const next = (): string => join(project.basePath, '.next');

const hashedPage = (page: string): string =>
  join('server', 'route-cache', 'APP_PAGE', createHash('sha256').update(page).digest('hex'), '$');

afterEach(() => project.cleanup());

describe('next-build', () => {
  it('reads route keys from Next 16 app-paths-manifest.json including grouped root pages', async () => {
    await project.create(
      join('.next', 'prerender-manifest.json'),
      JSON.stringify({
        routes: {
          '/': { routeType: 'page', srcRoute: '/' },
          '/fr/guide': { routeType: 'page', srcRoute: '/[locale]/[[...url]]' },
        },
      }),
    );
    await project.create(
      join('.next', 'server', 'app-paths-manifest.json'),
      JSON.stringify({
        '/(root)/page': 'app/(root)/page.js',
        '/(site)/[locale]/[[...url]]/page': 'app/(site)/[locale]/[[...url]]/page.js',
      }),
    );
    await project.create(join('.next', hashedPage('/(root)/page'), 'index.html'), '<html></html>');
    await project.create(
      join('.next', hashedPage('/(site)/[locale]/[[...url]]/page'), 'fr', 'guide.html'),
      '<html></html>',
    );

    expect(prerenderedSites({ next: next() })).toEqual([
      join(next(), hashedPage('/(root)/page')),
      join(next(), hashedPage('/(site)/[locale]/[[...url]]/page')),
    ]);
  });

  it('falls back safely when manifests contain malformed JSON', async () => {
    await project.create(join('.next', 'prerender-manifest.json'), '{not json');
    await project.create(join('.next', 'server', 'app-paths-manifest.json'), '{not json');

    expect(prerenderedSites({ next: next() })).toEqual([join(next(), 'server', 'app')]);
  });

  it('replaces the previous copy whole, the other static files kept', async () => {
    await project.create(join('public', 'pagefind', 'new.pf'), 'new');
    await project.create(join('.next', 'output', 'static', 'pagefind', 'old.pf'), 'old');
    await project.create(join('.next', 'output', 'static', 'logo.svg'), '<svg/>');

    const copy = (from: string) =>
      copyIntoOutput({ next: next(), from: join(project.basePath, 'public', from), to: 'pagefind' });

    expect(() => copy('missing')).toThrow(/ENOENT/);
    expect(existsSync(join(next(), 'output', 'static', 'pagefind', 'old.pf'))).toBe(true);

    expect(copy('pagefind')).toBe(true);
    expect(
      ['pagefind/old.pf', 'pagefind/new.pf', 'logo.svg'].map((file) =>
        existsSync(join(next(), 'output', 'static', file)),
      ),
    ).toEqual([false, true, true]);
  });

  it('rejects copyIntoOutput destinations that escape output/static @allure.label.severity:critical @allure.label.tag:security', async () => {
    await project.create(join('public', 'pagefind', 'pagefind.js'), 'search');
    await project.create(join('.next', 'output', 'config.json'), '{}');

    expect(() =>
      copyIntoOutput({ next: next(), from: join(project.basePath, 'public', 'pagefind'), to: '../outside' }),
    ).toThrow(RangeError);
    expect(existsSync(join(next(), 'output', 'outside'))).toBe(false);
  });
});
