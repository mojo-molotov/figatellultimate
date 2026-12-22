import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { setImmediate } from 'node:timers/promises';

import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import { indexableText, indexSite, type SearchPage } from '../index.js';

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

afterAll(() => folder.cleanup());

const page = (
  url: string,
  locale: string,
  collection: string,
  title: string,
  text: string,
  body = true,
): SearchPage => ({
  url,
  locale,
  collection,
  html: `<html><head><title>${title}</title></head><body><nav>Menu Accueil Home</nav><main${body ? ' data-pagefind-body' : ''}><h1>${title}</h1><p>${text}</p></main></body></html>`,
});

describe('indexSite, with the real Pagefind', () => {
  it('writes one bundle per locale, with its language and only its pages @allure.label.severity:critical', async () => {
    const out = join(folder.basePath, 'pagefind');

    const result = await indexSite({
      outputDirectory: out,
      pages: [
        page('/docs/setup', 'fr', 'pages', 'Installation', 'Les billets du blog parlent de robots.'),
        page('/blog/a', 'fr', 'blog', 'Le bot', 'Un billet sur le robot.'),
        page('/en/docs/setup', 'en', 'pages', 'Setup', 'Blog posts talk about robots.'),
      ],
    });

    expect(result.problems).toEqual([]);
    expect(result.locales['fr']?.pages).toBe(2);
    expect(result.locales['en']?.pages).toBe(1);
    const fr: unknown = JSON.parse(await folder.contents('pagefind/fr/pagefind-entry.json'));
    const en: unknown = JSON.parse(await folder.contents('pagefind/en/pagefind-entry.json'));

    // One language per bundle: `languages` holds that locale only.
    expect(fr).toMatchObject({ languages: { fr: { page_count: 2 } } });
    expect(fr).not.toHaveProperty(['languages', 'en']);
    expect(en).toMatchObject({ languages: { en: { page_count: 1 } } });
    expect(en).not.toHaveProperty(['languages', 'fr']);
    expect(await folder.exists('pagefind/fr/pagefind.js')).toBe(true);

    // The collection filter is indexed.
    const filters = (await folder.readDir('pagefind/fr'))
      .map((entry) => entry.path)
      .filter((path) => path.includes('filter'));

    expect(filters.length).toBeGreaterThan(0);
  });

  it.each(['../escape', '/escape', '..'])(
    'refuses a locale (%j) that would write its bundle outside the output folder @allure.label.severity:critical @allure.label.tag:security',
    async (locale) => {
      const site = join(folder.basePath, 'contained', randomUUID());

      const indexing = indexSite({
        outputDirectory: join(site, 'pagefind'),
        pages: [page('/a', locale, 'pages', 'Titre', 'Les chevaux galopent.')],
      });

      await expect(indexing).rejects.toThrow(/escapes its output directory/);
      expect(existsSync(join(site, 'escape'))).toBe(false);
    },
  );

  it('reads the pages given as functions one at a time', async () => {
    const reading: string[] = [];
    let held = 0;

    const lazy = (url: string): SearchPage => ({
      ...page(url, 'fr', 'pages', 'Guide', 'Les chevaux galopent.'),
      html: async () => {
        held += 1;
        reading.push(`${url} with ${String(held)} being read`);
        await setImmediate();
        held -= 1;

        return `<html><body><main data-pagefind-body><p>Les chevaux galopent vers ${url}.</p></main></body></html>`;
      },
    });

    const result = await indexSite({
      outputDirectory: join(folder.basePath, 'lazy'),
      pages: [lazy('/a'), lazy('/b'), lazy('/c')],
    });

    expect(result.problems).toEqual([]);
    expect(result.locales['fr']?.pages).toBe(3);
    expect(reading).toEqual(['/a with 1 being read', '/b with 1 being read', '/c with 1 being read']);
  });

  it('writes the same files from one build to the next, however long each page takes to read', async () => {
    const filesWith = async (out: string, turnsOf: (n: number) => number): Promise<readonly string[]> => {
      const pages = Array.from({ length: 12 }, (_, n): SearchPage => ({
        ...page(`/${String(n)}`, 'fr', 'pages', 'Guide', ''),
        html: async () => {
          for (let turn = 0; turn < turnsOf(n); turn += 1) await setImmediate();

          return `<html><body><main data-pagefind-body><p>${'Les chevaux galopent. '.repeat(n + 1)}</p></main></body></html>`;
        },
      }));

      expect((await indexSite({ outputDirectory: join(folder.basePath, out), pages })).problems).toEqual([]);

      return (await folder.readDir(`${out}/fr`)).map((entry) => entry.path).sort();
    };

    const quick = await filesWith('steady-quick', () => 0);

    expect(quick.some((path) => path.includes('pf_index'))).toBe(true);
    expect(await filesWith('steady-slow', (n) => (n % 4 === 0 ? 40 : 0))).toEqual(quick);
  });

  it('fails with the error of a page that cannot be read, those sent before it left to finish', async () => {
    const pages = Array.from({ length: 6 }, (_, n) => page(`/${String(n)}`, 'fr', 'pages', 'Guide', 'Du contenu.'));

    const unreadable: SearchPage = {
      ...page('/broken', 'fr', 'pages', 'Guide', ''),
      html: () => Promise.reject(new Error('EIO: broken page')),
    };

    await expect(
      indexSite({ outputDirectory: join(folder.basePath, 'unreadable'), pages: [...pages, unreadable] }),
    ).rejects.toThrow('EIO: broken page');
  });

  it('reports a page without data-pagefind-body instead of indexing its navigation (the safety net of static generation)', async () => {
    const result = await indexSite({
      outputDirectory: join(folder.basePath, 'unmarked'),
      pages: [
        page('/ok', 'fr', 'pages', 'Bien', 'Du contenu.'),
        page('/unmarked', 'fr', 'pages', 'Sans corps', 'Du contenu.', false),
        page('/empty', 'fr', 'pages', '', ''),
      ],
    });

    expect(result.problems.map((p) => [p.code, p.url])).toEqual([
      ['empty-search-content', '/unmarked'],
      ['empty-search-content', '/empty'],
    ]);
    expect(result.locales['fr']?.pages).toBe(1);
    expect(await folder.exists('unmarked/fr/pagefind.js')).toBe(false);
  });

  it('preserves an existing valid bundle on disk when a subsequent indexing run reports errors', async () => {
    const out = join(folder.basePath, 'preserve');

    const first = await indexSite({
      outputDirectory: out,
      pages: [page('/ok', 'fr', 'pages', 'Bien', 'Du contenu valide.')],
    });

    expect(first.problems).toEqual([]);
    const before = await folder.contents('preserve/fr/pagefind-entry.json');

    const failed = await indexSite({
      outputDirectory: out,
      pages: [page('/broken', 'fr', 'pages', 'Vide', '', false)],
    });

    expect(failed.problems).toHaveLength(1);
    expect(await folder.contents('preserve/fr/pagefind-entry.json')).toBe(before);
  });

  it.each([
    ['no page', []],
    ['pages', [page('/ok', 'fr', 'pages', 'Bien', 'Du contenu.')]],
  ])(
    'refuses a folder holding other files, left as it is, with %s @allure.label.severity:critical',
    async (name, pages) => {
      const out = `foreign-${name.replace(' ', '-')}`;

      await folder.create(`${out}/index.html`, '<p>Mine</p>');
      await folder.create(`${out}/fonts/a.woff2`, 'font');
      await folder.create(`${out}/.DS_Store`, '');

      const result = await indexSite({ outputDirectory: join(folder.basePath, out), pages });

      expect(result.problems).toEqual([{ code: 'foreign-output', url: null, message: 'fonts, index.html' }]);
      expect((await folder.readDir(out)).map((entry) => entry.path.replaceAll('\\', '/')).sort()).toEqual([
        '.DS_Store',
        'fonts/a.woff2',
        'index.html',
      ]);
    },
  );

  it('removes stale locale bundles when a language or the entire site drops to zero indexable pages', async () => {
    const out = join(folder.basePath, 'prune-locales');

    const initial = await indexSite({
      outputDirectory: out,
      pages: [
        page('/en/docs/setup', 'en', 'pages', 'Setup', 'English documentation content.'),
        page('/docs/setup', 'fr', 'pages', 'Installation', 'Contenu de documentation en français.'),
      ],
    });

    expect(initial.problems).toEqual([]);
    expect(await folder.exists('prune-locales/en/pagefind.js')).toBe(true);
    expect(await folder.exists('prune-locales/fr/pagefind.js')).toBe(true);

    const englishOnly = await indexSite({
      outputDirectory: out,
      pages: [page('/en/docs/setup', 'en', 'pages', 'Setup', 'English documentation content.')],
    });

    expect(englishOnly.problems).toEqual([]);
    expect(await folder.exists('prune-locales/en/pagefind.js')).toBe(true);
    expect(await folder.exists('prune-locales/fr/pagefind.js')).toBe(false);

    const empty = await indexSite({ outputDirectory: out, pages: [] });

    expect(empty.problems).toEqual([]);
    expect(await folder.exists('prune-locales/en/pagefind.js')).toBe(false);
  });
});

describe('indexableText', () => {
  it('reads the marked element only, nested tags balanced, scripts and styles removed', () => {
    const html =
      '<html><body><nav>Menu</nav><main data-pagefind-body><div>Un <b>billet</b></div><div>sur <i>le bot</i></div><script>var x = 1;</script></main><footer>Pied</footer></body></html>';

    expect(indexableText(html)).toBe('Un billet sur le bot');
  });

  it("reads from the body's very first tag, its attribute last and without a value", () => {
    // The attribute once ended the pattern on the next tag's `>`: the body's first tag was swallowed.
    expect(indexableText('<main data-pagefind-body><script>var x = 1;</script>Texte</main>')).toBe('Texte');
  });

  it('leaves code blocks out, as Pagefind does: a page of code only is empty', () => {
    expect(
      indexableText('<main data-pagefind-body><p>Un texte</p><pre class="x"><code>du code</code></pre></main>'),
    ).toBe('Un texte');
    expect(indexableText('<main data-pagefind-body><pre><code>du code</code></pre></main>')).toBe('');
  });

  it.each([
    [
      'a table of code only as nothing, its headings included',
      '<table><tr><th>Paquet</th></tr><tr><td><code>a</code>, <code>b</code></td></tr></table>',
      'Un texte',
    ],
    [
      'a table mixing code and words whole',
      '<table><tr><td><code>a</code></td><td>des mots</td></tr></table>',
      'Un texte a des mots',
    ],
    ['a table of words whole', '<table><tr><td>des mots</td></tr></table>', 'Un texte des mots'],
  ])('reads %s', (_, table, text) => {
    expect(indexableText(`<main data-pagefind-body><p>Un texte</p>${table}</main>`)).toBe(text);
  });

  it('is undefined without a marked element, and empty for an empty one', () => {
    expect(indexableText('<html><body><main>Texte</main></body></html>')).toBeUndefined();
    expect(indexableText('<html><body><main data-pagefind-body><h1></h1></main></body></html>')).toBe('');
  });
});
