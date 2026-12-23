import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { jsonFeedOf, rssOf } from '../index.js';
import type { MetadataFields, Site, SiteEntryWithData } from '../types.js';

const site: Site = { origin: 'https://example.com', name: 'figatellultimate', defaultLocale: 'fr' };

const fields: MetadataFields = {
  title: 'title',
  description: 'description',
  publishedTime: 'date',
  tags: 'tags',
  robots: 'robots',
};

const entry = (slug: string, data: Record<string, unknown>): SiteEntryWithData => ({
  url: `/blog/news/${slug}`,
  locale: 'fr',
  alternates: { fr: `/blog/news/${slug}` },
  data: { title: slug, description: `About ${slug}`, ...data },
});

const channel = { title: 'Blog', description: 'Les nouvelles', url: '/blog', feed: '/feed.xml', locale: 'fr' };

/** The values of a tag, in document order. */
const values = (xml: string, tag: string): string[] =>
  [...xml.matchAll(new RegExp(`<${tag}>([^<]*)</${tag}>`, 'g'))].map((match) => match[1] ?? '');

describe('rssOf', () => {
  const entries = [
    entry('old', { date: '2026-01-01' }),
    entry('new', { date: '2026-03-01', tags: ['release'] }),
    entry('hidden', { date: '2026-04-01', robots: 'noindex' }),
    entry('middle', { date: '2026-02-01' }),
  ];

  it('lists the indexed entries newest first, with absolute links, dates and categories @allure.label.tag:content', () => {
    const xml = rssOf({ channel, entries, fields, site, authors: () => ['Gustave'] });

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"')).toBe(true);
    // The channel's own title first, then each item's.
    expect(values(xml, 'title')).toEqual(['Blog', 'new', 'middle', 'old']);
    expect(values(xml, 'link')).toEqual([
      'https://example.com/blog',
      'https://example.com/blog/news/new',
      'https://example.com/blog/news/middle',
      'https://example.com/blog/news/old',
    ]);
    expect(values(xml, 'pubDate')[0]).toBe('Sun, 01 Mar 2026 00:00:00 GMT');
    expect(values(xml, 'lastBuildDate')).toEqual(['Sun, 01 Mar 2026 00:00:00 GMT']);
    expect(values(xml, 'category')).toEqual(['release']);
    expect(values(xml, 'dc:creator')).toEqual(['Gustave', 'Gustave', 'Gustave']);
    expect(values(xml, 'language')).toEqual(['fr']);
    expect(xml).toContain('<atom:link href="https://example.com/feed.xml" rel="self" type="application/rss+xml"/>');
    expect(xml).not.toContain('hidden');
  });

  it('takes categories from the app, e.g. translated tag labels @allure.label.tag:content', () => {
    const xml = rssOf({
      channel,
      entries,
      fields,
      site,
      categories: (item) => (item.url.endsWith('/new') ? ['Version'] : []),
    });

    expect(values(xml, 'category')).toEqual(['Version']);
  });

  it('keeps the newest ones up to its limit, a whole number, the default one for a limit that is none @allure.label.tag:content', () => {
    expect(values(rssOf({ channel, entries, fields, site, limit: 1 }), 'title')).toEqual(['Blog', 'new']);
    expect(values(rssOf({ channel, entries, fields, site, limit: 1.9 }), 'title')).toEqual(['Blog', 'new']);
    expect(values(rssOf({ channel, entries, fields, site, limit: Number.NaN }), 'title')).toEqual(
      values(rssOf({ channel, entries, fields, site }), 'title'),
    );
    // Precondition: the default limit keeps more than one.
    expect(values(rssOf({ channel, entries, fields, site }), 'title').length).toBeGreaterThan(2);
  });

  it('does not let a newer robots:none entry consume the limit @allure.label.tag:content', () => {
    const xml = rssOf({
      channel,
      entries: [entry('public', { date: '2026-01-01' }), entry('hidden-none', { date: '2026-12-01', robots: 'none' })],
      fields,
      site,
      limit: 1,
    });

    expect(values(xml, 'title')).toEqual(['Blog', 'public']);
  });

  it('escapes every text, so that any title gives a well-formed feed @allure.label.severity:critical @allure.label.tag:security', () => {
    const tricky = 'Q&A <bot> "quotes" ]]> \'s';

    const xml = rssOf({
      channel: { ...channel, title: tricky },
      entries: [entry('a', { title: tricky, date: '2026-01-01' })],
      fields,
      site,
    });

    expect(xml).not.toContain(tricky);
    expect(values(xml, 'title')).toEqual([
      'Q&amp;A &lt;bot&gt; &quot;quotes&quot; ]]&gt; &apos;s',
      'Q&amp;A &lt;bot&gt; &quot;quotes&quot; ]]&gt; &apos;s',
    ]);
  });

  it('escapes a description as the HTML a feed reader takes it for: a tag it names stays text @allure.label.severity:critical @allure.label.tag:security', () => {
    const xml = rssOf({
      channel,
      entries: [entry('a', { title: 'a', description: 'Use <Suspense> & wait', date: '2026-01-01' })],
      fields,
      site,
    });

    expect(values(xml, 'description')).toContain('Use &amp;lt;Suspense&amp;gt; &amp;amp; wait');
  });

  it('keeps only the characters XML 1.0 allows, so that a pasted control character never breaks the feed @allure.label.tag:security', () => {
    // A character outside XML 1.0's `Char`: a C0 control but tab, newline and carriage return, a lone surrogate, U+FFFE
    // or U+FFFF. Pasted from a PDF or a word processor, one made the whole feed invalid for its readers.
    const forbidden =
      // eslint-disable-next-line no-control-regex -- the control characters XML forbids are what it looks for.
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u;

    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (text) => {
        const xml = rssOf({
          channel: { ...channel, description: text },
          entries: [entry('a', { title: text, description: text, date: '2026-01-01' })],
          fields,
          site,
        });

        expect(forbidden.test(xml)).toBe(false);
      }),
      { examples: [['Avant\u0008après'], ['\u000B\u000C\u001F\uFFFE\uFFFF'], ['moitié \uD83D seule']] },
    );
    // The allowed ones stay: tab, newline, an emoji's surrogate pair.
    expect(
      values(
        rssOf({ channel, entries: [entry('a', { title: 'a\tb\nc 🎉', date: '2026-01-01' })], fields, site }),
        'title',
      ),
    ).toContain('a\tb\nc 🎉');
  });

  it('is the same for the same entries, whatever their order @allure.label.tag:content', () => {
    expect(rssOf({ channel, entries: [...entries].reverse(), fields, site })).toBe(
      rssOf({ channel, entries, fields, site }),
    );
  });

  it("keeps the French spacing of each description: a feed reader shows it to a reader, as the page's previews @allure.label.tag:content", () => {
    const typeset = 'Tout sur Pietra\u00a0: son habitat\u202f!';

    const xml = rssOf({
      entries: [entry('typeset', { date: '2026-01-01', description: typeset })],
      fields,
      site,
      channel,
    });

    expect(values(xml, 'description')).toContain(typeset);
  });
});

describe('jsonFeedOf', () => {
  const jsonChannel = {
    title: 'Blog',
    description: 'Les nouvelles',
    url: '/blog',
    feed: '/feed.json',
    locale: 'fr',
  };

  const entries = [
    entry('old', { date: '2026-01-01' }),
    entry('new', { date: '2026-03-01', tags: ['release'] }),
    entry('hidden', { date: '2026-04-01', robots: 'noindex' }),
    entry('middle', { date: '2026-02-01' }),
  ];

  it('produces a deterministic frozen JSON Feed 1.1 document newest first @allure.label.tag:content', () => {
    const feed = jsonFeedOf({ channel: jsonChannel, entries, fields, site, authors: () => ['Gustave'] });

    expect(feed).toEqual({
      version: 'https://jsonfeed.org/version/1.1',
      title: 'Blog',
      home_page_url: 'https://example.com/blog',
      feed_url: 'https://example.com/feed.json',
      description: 'Les nouvelles',
      language: 'fr',
      items: [
        {
          id: 'https://example.com/blog/news/new',
          url: 'https://example.com/blog/news/new',
          title: 'new',
          summary: 'About new',
          content_text: 'About new',
          date_published: '2026-03-01T00:00:00.000Z',
          authors: [{ name: 'Gustave' }],
          tags: ['release'],
          language: 'fr',
        },
        {
          id: 'https://example.com/blog/news/middle',
          url: 'https://example.com/blog/news/middle',
          title: 'middle',
          summary: 'About middle',
          content_text: 'About middle',
          date_published: '2026-02-01T00:00:00.000Z',
          authors: [{ name: 'Gustave' }],
          language: 'fr',
        },
        {
          id: 'https://example.com/blog/news/old',
          url: 'https://example.com/blog/news/old',
          title: 'old',
          summary: 'About old',
          content_text: 'About old',
          date_published: '2026-01-01T00:00:00.000Z',
          authors: [{ name: 'Gustave' }],
          language: 'fr',
        },
      ],
    });
    expect(Object.isFrozen(feed)).toBe(true);
    expect(Object.isFrozen(feed.items)).toBe(true);
    expect(Object.isFrozen(feed.items[0])).toBe(true);
    expect(jsonFeedOf({ channel: jsonChannel, entries: [...entries].reverse(), fields, site })).toEqual(
      jsonFeedOf({ channel: jsonChannel, entries, fields, site }),
    );
  });

  it('preserves French non-breaking spaces in summaries @allure.label.tag:content', () => {
    const typeset = 'Tout sur Pietra\u00a0: son habitat\u202f!';

    const feed = jsonFeedOf({
      channel: jsonChannel,
      entries: [entry('typeset', { date: '2026-01-01', description: typeset })],
      fields,
      site,
    });

    expect(feed.items[0]).toMatchObject({ summary: typeset, content_text: typeset });
  });

  // JSON Feed requires a content of every item, RSS a title or a description.
  it.each([
    ['a title alone', { description: undefined }, 'bare', '<title>bare</title>'],
    ['a description alone', { title: undefined }, 'About bare', '<description>About bare</description>'],
    [
      'neither',
      { title: undefined, description: undefined },
      'https://example.com/blog/news/bare',
      '<title>https://example.com/blog/news/bare</title>',
    ],
  ])('writes a valid item for an entry with %s @allure.label.tag:content', (_, data, content, element) => {
    const input = { channel: jsonChannel, entries: [entry('bare', data)], fields, site };
    const item = /<item>.*<\/item>/s.exec(rssOf(input))?.[0] ?? '';

    expect(jsonFeedOf(input).items[0]?.content_text).toBe(content);
    expect(item.match(/<(title|description)>.*?<\/\1>/g)).toEqual([element]);
  });
});
