import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { validateCanonicalHreflang } from '../../canonical-hreflang.ts';
import {
  buildReaders,
  crawlSitemap,
  startFeedReader,
  validateFeed,
  validateJsonFeed,
  validateSitemap,
  type FeedReader,
} from '../containers.ts';
import { createDisposableSite, type DisposableSite } from '../site.ts';

const FOLDER = 'content/blog/maquis/shepherds';
const ADDRESS = '/blog/maquis/shepherds';

let site: DisposableSite;
let reader: FeedReader | undefined;

/** Writes a post in both languages, the newest of the blog: the feed's twenty last hold it. */
function writePost(slug: string, title: string): void {
  for (const [folder, text] of [
    ['', title],
    ['en/', `${title} (en)`],
  ] as const) {
    site.write(
      `${FOLDER}/${folder}${slug}.mdx`,
      `---
featuredPictureUrl: /covers/placeholder-246.jpeg
title: '${text}'
metadescription: 'Pain & brocciu <frais>, « sans détour ».'
date: 2026-12-01
authors: [igor, napoleon]
tags: [drums]
---

# Un article d’essai

Un article pour les lecteurs.
`,
    );
  }
}

/** The reader `beforeAll` started. */
function feedReader(): FeedReader {
  if (reader === undefined) throw new Error('The feed reader did not start');

  return reader;
}

const articleOf = async (slug: string) =>
  (await feedReader().articles()).filter((article) => article.url === `${site.origin}${ADDRESS}/${slug}`);

beforeAll(async () => {
  site = await createDisposableSite(await buildReaders());
  writePost('kept', 'Premier état : <Suspense> & le four');
  writePost('withdrawn', 'Bientôt retiré');
  await site.publish();
  reader = await startFeedReader(site.host);
});

afterAll(async () => {
  await Promise.all([reader?.dispose(), site.dispose()]);
});

/** Drops the content of every article as the feed is parsed. */
const withoutContent = (key: string, value: unknown): unknown => (key === 'content_text' ? undefined : value);

describe('conformance: the standards', () => {
  it.each(['/feed.xml', '/en/feed.xml'])(
    "the feed %s passes the W3C's validator without a warning @allure.label.tag:content",
    async (path) => {
      expect(await validateFeed(`${site.origin}${path}`)).toContain('No errors or warnings');
    },
  );

  it.each(['/feed.json', '/en/feed.json', '/feed.json?authors=igor&tags=drums'])(
    'the feed %s follows the JSON Feed schema @allure.label.tag:content',
    async (path) => {
      const json = await site.read(path);

      // Precondition: there are articles, and the schema refuses one without content.
      expect(json).toContain('"content_text"');
      expect(await validateJsonFeed(JSON.stringify(JSON.parse(json, withoutContent)))).toContain('items/0: anyOf');
      expect(await validateJsonFeed(json)).toBe('');
    },
  );

  it('the sitemap follows the official schema @allure.label.severity:critical @allure.label.tag:seo', async () => {
    const xml = await site.read('/sitemap.xml');
    const misplaced = xml.replace(/(<lastmod>.*<\/lastmod>)\n((?:<xhtml:link.*\n)+)/, '$2$1\n');

    expect(await validateSitemap(xml)).toBe('');
    // Precondition: the schema refuses a date written after the translations.
    expect(misplaced).not.toBe(xml);
    expect(await validateSitemap(misplaced)).toContain('lastmod');
  });
});

describe('interoperability: the feed in FreshRSS', () => {
  it('is found from the home page of each language @allure.label.severity:critical @allure.label.tag:content', async () => {
    expect(await feedReader().subscribe(site.origin)).toBe(`${site.origin}/feed.xml`);
    expect(await feedReader().subscribe(`${site.origin}/en`)).toBe(`${site.origin}/en/feed.xml`);
    expect(await feedReader().articles()).toHaveLength(40);
  });

  it('shows an article with its title, summary, date, authors and categories @allure.label.severity:critical @allure.label.tag:content', async () => {
    expect(await articleOf('kept')).toEqual([
      {
        url: `${site.origin}${ADDRESS}/kept`,
        // FreshRSS's API gives a title's markup characters in full width: the text is whole.
        title: 'Premier état : ＜Suspense＞ ＆ le four',
        summary: 'Pain &amp; brocciu &lt;frais&gt;, « sans détour ».',
        author: 'Igor; Napoléon',
        date: '2026-12-01',
        categories: ['Batterie', 'Le maquis', 'Bergers'],
      },
    ]);
  });

  it('follows the blog: an edited post changes in place, a new one arrives, a withdrawn one stays read @allure.label.severity:critical @allure.label.tag:content', async () => {
    const before = (await feedReader().articles()).length;

    await feedReader().refresh();

    // Nothing was published: nothing new to read.
    expect(await feedReader().articles()).toHaveLength(before);

    writePost('kept', 'Second état : le four éteint');
    writePost('arrived', 'Tout juste arrivé');
    site.remove(`${FOLDER}/withdrawn.mdx`);
    site.remove(`${FOLDER}/en/withdrawn.mdx`);
    await site.publish();
    await feedReader().refresh();

    expect((await articleOf('kept')).map(({ title }) => title)).toEqual(['Second état : le four éteint']);
    expect((await articleOf('arrived')).map(({ title }) => title)).toEqual(['Tout juste arrivé']);
    expect(await articleOf('withdrawn')).toHaveLength(1);
    // One new article per language, and no other: the edited one was not read as another.
    expect(await feedReader().articles()).toHaveLength(before + 2);
  });

  // Last: the articles of this subscription would change what the others count.
  it("finds an author's own feed from their page, which announces the site's too @allure.label.tag:navigation", async () => {
    expect(await feedReader().subscribe(`${site.origin}/authors/igor`)).toBe(`${site.origin}/feed.xml?authors=igor`);
  });
});

describe('interoperability: the sitemap in a crawler', () => {
  it('gives a crawler starting from robots.txt every page, with the dates of the posts @allure.label.severity:critical @allure.label.tag:seo', async () => {
    const pages = await crawlSitemap(site.origin);
    const urls = pages.map(({ url }) => url);

    expect(urls).toHaveLength((await site.read('/sitemap.xml')).split('<loc>').length - 1);
    expect(urls).toEqual(expect.arrayContaining([`${site.origin}/docs`, `${site.origin}/en/docs`]));
    expect(pages.find(({ url }) => url === `${site.origin}${ADDRESS}/kept`)?.modified).toMatch(/^2026-12-01/);
  });

  it('only leads it to pages that answer, open to search engines, each its own canonical @allure.label.severity:critical @allure.label.tag:seo', async () => {
    const pages = await crawlSitemap(site.origin);
    const faults: string[] = [];
    const localized: { url: string; locale: string; canonical?: string; alternates: Record<string, string> }[] = [];

    // Precondition: there are pages to open.
    expect(pages.length).toBeGreaterThan(40);

    for (const { url } of pages) {
      const { status, html } = await site.open(url);
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
      const locale = /<html[^>]*\blang="([^"]+)"/.exec(html)?.[1] ?? '';

      const alternates = Object.fromEntries(
        [...html.matchAll(/<link[^>]*rel="alternate"[^>]*hrefLang="([^"]+)"[^>]*href="([^"]+)"/gi)].map((match) => [
          match[1] ?? '',
          match[2] ?? '',
        ]),
      );

      if (status !== 200) faults.push(`${url} answers ${String(status)}`);
      else if (canonical !== url) faults.push(`${url} names ${canonical ?? 'no page'} as its canonical`);
      else if (/<meta name="robots" content="[^"]*noindex/.test(html)) faults.push(`${url} is noindex`);

      if (locale !== '') {
        localized.push({ url, locale, ...(canonical === undefined ? {} : { canonical }), alternates });
      }
    }

    expect(faults).toEqual([]);
    expect(validateCanonicalHreflang(localized)).toEqual([]);
  });
});
