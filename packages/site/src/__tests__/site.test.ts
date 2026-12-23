import { describe, expect, it } from 'vitest';

import { catchAllParamsOf, metadataOf, pageMetadataOf, sitemapOf } from '../index.js';
import type { MetadataFields, Site, SiteEntryWithData } from '../types.js';

const site: Site = { origin: 'https://example.com/', name: 'RTM', defaultLocale: 'fr' };

const fields: MetadataFields = {
  title: 'title',
  description: 'metadescription',
  image: 'featuredPictureUrl',
  publishedTime: 'date',
  tags: 'tags',
  type: 'article',
};

const english: SiteEntryWithData = {
  url: '/en/blog/patch-notes/bot/post-02',
  locale: 'en',
  alternates: { fr: '/blog/patch-notes/bot/post-02', en: '/en/blog/patch-notes/bot/post-02' },
  data: {
    title: 'The bot speaks',
    metadescription: 'What changed',
    featuredPictureUrl: '/img/bot.png',
    date: '2026-11-12',
    tags: ['release', 'bot'],
  },
};

describe('metadataOf', () => {
  it('builds canonical, alternates, x-default and Open Graph from the declared fields, as absolute URLs @allure.label.severity:critical @allure.label.tag:seo', () => {
    expect(metadataOf(english, fields, site)).toEqual({
      title: 'The bot speaks · RTM',
      description: 'What changed',
      canonical: 'https://example.com/en/blog/patch-notes/bot/post-02',
      alternates: {
        fr: 'https://example.com/blog/patch-notes/bot/post-02',
        en: 'https://example.com/en/blog/patch-notes/bot/post-02',
      },
      xDefault: 'https://example.com/blog/patch-notes/bot/post-02',
      openGraph: {
        type: 'article',
        url: 'https://example.com/en/blog/patch-notes/bot/post-02',
        locale: 'en_US',
        alternateLocales: ['fr_FR'],
        title: 'The bot speaks',
        description: 'What changed',
        siteName: 'RTM',
        images: ['https://example.com/img/bot.png'],
        publishedTime: '2026-11-12',
        tags: ['release', 'bot'],
      },
    });
  });

  it.each([
    ['a date with its time', '2026-11-12T10:00:00+02:00', '2026-11-12T08:00:00.000Z'],
    ['a date that is none', 'next tuesday', undefined],
  ])('writes Open Graph’s publication date in W3C form, from %s @allure.label.tag:seo', (_, date, published) => {
    const openGraph = metadataOf({ ...english, data: { ...english.data, date } }, fields, site).openGraph;

    expect(openGraph.publishedTime).toBe(published);
  });

  it('x-default is the default locale’s URL, and absent when that translation does not exist @allure.label.tag:seo', () => {
    const englishOnly: SiteEntryWithData = { ...english, alternates: { en: english.url } };
    const result = metadataOf(englishOnly, fields, site);

    expect(result.xDefault).toBeUndefined();
    expect(result.alternates).toEqual({ en: 'https://example.com/en/blog/patch-notes/bot/post-02' });
    // In the default locale, x-default is the entry itself (not looked up in the current locale).
    const french = { ...english, url: '/blog/patch-notes/bot/post-02', locale: 'fr' };

    expect(metadataOf(french, fields, site).xDefault).toBe('https://example.com/blog/patch-notes/bot/post-02');
  });

  it('returns frozen objects and never mutates the entry or the site @allure.label.tag:seo', () => {
    const snapshot = JSON.stringify([english, fields, site]);
    const first = metadataOf(english, fields, site);

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.openGraph)).toBe(true);
    expect(Object.isFrozen(first.alternates)).toBe(true);
    expect(JSON.stringify([english, fields, site])).toBe(snapshot);
  });

  it('is deterministic, with no state kept between calls @allure.label.tag:seo', () => {
    const calls = [metadataOf(english, fields, site), metadataOf(english, fields, site)];

    expect(calls[1]).toEqual(calls[0]);
    expect(calls[1]).not.toBe(calls[0]);
  });

  it('includes authors in article Open Graph, metadata authors, and WordPress-style preview labels when given @allure.label.tag:seo', () => {
    const result = metadataOf(english, fields, site, {
      authors: [
        { name: 'Igor', url: '/authors/igor' },
        { name: 'Napoléon', url: '/authors/napoleon' },
      ],
      authorLabel: 'Written by',
    });

    expect(result.authors).toEqual([
      { name: 'Igor', url: 'https://example.com/authors/igor' },
      { name: 'Napoléon', url: 'https://example.com/authors/napoleon' },
    ]);
    expect(result.openGraph.authors).toEqual(['Igor', 'Napoléon']);
    expect(result.other).toEqual({ 'twitter:label1': 'Written by', 'twitter:data1': 'Igor, Napoléon' });
    expect(Object.isFrozen(result.authors)).toBe(true);
    expect(Object.isFrozen(result.other)).toBe(true);
  });

  it.each([undefined, '', ' \u00a0'])('reads a text written as %j as left out', (blank) => {
    const names = { title: 'a', metaTitle: 'b', description: 'c', image: 'd' };
    const page = { url: '/about', locale: 'fr', alternates: { fr: '/about' } };
    const result = metadataOf({ ...page, data: { a: blank, b: blank, c: blank, d: blank } }, names, site);

    expect(result).toEqual(metadataOf({ ...page, data: {} }, names, site));
  });

  it.each([
    ['fr', ['en'], 'fr_FR', ['en_US']],
    // A region of several countries, declared or likely, is no territory.
    ['es-419', ['eo'], 'es_ES', ['eo']],
    ['pt-BR', ['pt-PT', 'en-GB'], 'pt_BR', ['pt_PT', 'en_GB']],
    ['zh-Hans', ['zh-Hant'], 'zh_CN', ['zh_TW']],
    // Two languages of the site that Open Graph writes alike: the page is not its own alternate.
    ['en', ['en-US', 'fr'], 'en_US', ['fr_FR']],
  ])('gives Open Graph the territory of %s, and of its translations %j', (locale, others, expected, alternates) => {
    const page: SiteEntryWithData = {
      url: `/${locale}/about`,
      locale,
      alternates: Object.fromEntries([locale, ...others].map((code) => [code, `/${code}/about`])),
      data: {},
    };

    const { openGraph } = metadataOf(page, {}, site);

    expect([openGraph.locale, openGraph.alternateLocales]).toEqual([expected, alternates]);
  });

  it('omits what the entry does not provide, keeps absolute images as they are, and defaults to website @allure.label.tag:seo', () => {
    const page: SiteEntryWithData = {
      url: '/about',
      locale: 'fr',
      alternates: { fr: '/about' },
      data: { featuredPictureUrl: 'https://cdn.example.com/a.png' },
    };

    expect(metadataOf(page, { image: 'featuredPictureUrl' }, site)).toEqual({
      // Untitled: the site's name alone.
      title: 'RTM',
      canonical: 'https://example.com/about',
      alternates: { fr: 'https://example.com/about' },
      xDefault: 'https://example.com/about',
      openGraph: {
        type: 'website',
        url: 'https://example.com/about',
        locale: 'fr_FR',
        alternateLocales: [],
        siteName: 'RTM',
        images: ['https://cdn.example.com/a.png'],
      },
    });
  });
});

describe('metadataOf: the title carries the site’s name', () => {
  it('follows the page’s title with the site’s name; Open Graph keeps the page’s own, the name being site_name @allure.label.tag:seo', () => {
    const result = metadataOf(english, fields, site);

    expect(result.title).toBe('The bot speaks · RTM');
    expect(result.openGraph.title).toBe('The bot speaks');
  });

  it.each([
    ['the default locale', '/', 'fr'],
    ['another locale', '/en', 'en'],
  ])('titles the home page of %s with the site’s name alone @allure.label.tag:seo', (_, url, locale) => {
    const home = { url, locale, alternates: { [locale]: url }, data: { title: 'Home' } };

    expect(metadataOf(home, fields, site).title).toBe('RTM');
  });

  it.each([
    ['the default locale', '/', 'fr'],
    ['another locale', '/en', 'en'],
  ])(
    'gives the home page of %s the site’s name in Open Graph too, never its own label @allure.label.tag:seo',
    (_, url, locale) => {
      const home = { url, locale, alternates: { [locale]: url }, data: { title: 'Home' } };

      // Precondition: the home's own title is a label (the navbar's), not the site's name.
      expect(home.data.title).not.toBe(site.name);
      expect(metadataOf(home, fields, site).openGraph.title).toBe('RTM');
    },
  );

  it('takes a declared meta title as written, on any page: the tab’s and Open Graph’s, never templated @allure.label.tag:seo', () => {
    const withMeta = { ...fields, metaTitle: 'metaTitle' };

    const home = {
      url: '/',
      locale: 'fr',
      alternates: { fr: '/' },
      data: { title: 'Accueil', metaTitle: 'RTM, le bot qui parle' },
    };

    const page = { ...english, data: { ...english.data, metaTitle: 'Bots that speak, a guide' } };

    expect([metadataOf(home, withMeta, site).title, metadataOf(home, withMeta, site).openGraph.title]).toEqual([
      'RTM, le bot qui parle',
      'RTM, le bot qui parle',
    ]);
    expect([metadataOf(page, withMeta, site).title, metadataOf(page, withMeta, site).openGraph.title]).toEqual([
      'Bots that speak, a guide',
      'Bots that speak, a guide',
    ]);
    // Without one, the page keeps its title and the site's template.
    expect(metadataOf(english, withMeta, site).title).toBe('The bot speaks · RTM');
  });

  it('applies the site’s own template, `{title}` standing for the page’s title and `{name}` for the site’s name @allure.label.tag:seo', () => {
    const titled = metadataOf(english, fields, { ...site, titleTemplate: '{title} | {name}, the bot' });

    expect(titled.title).toBe('The bot speaks | RTM, the bot');
  });

  it('rejects an unknown template placeholder with its name and the two valid ones @allure.label.tag:seo', () => {
    expect(() => metadataOf(english, fields, { ...site, titleTemplate: '{pageTitle} | {name}' })).toThrow(
      'Unknown title template placeholder "{pageTitle}": use "{title}" or "{name}".',
    );
  });

  it.each(['$$', '$&', '$`', "$'"])(
    'keeps %s in a title as written, never read as a replacement pattern @allure.label.tag:seo',
    (pattern) => {
      // `%s · RTM` filled by a replacement string once turned « $$$ » into « $$ », and `$&` into `%s`.
      const priced = { ...english, data: { ...english.data, title: `Prix ${pattern} fin` } };

      expect(metadataOf(priced, fields, site).title).toBe(`Prix ${pattern} fin · RTM`);
    },
  );

  it('keeps the page’s title alone when the site has no name @allure.label.tag:seo', () => {
    const nameless: Site = { origin: site.origin, defaultLocale: site.defaultLocale };

    expect(metadataOf(english, fields, nameless).title).toBe('The bot speaks');
  });
});

describe('metadataOf: the description, plain', () => {
  it('turns the French no-break spaces into plain spaces, in the meta description and Open Graph only @allure.label.tag:seo', () => {
    const typeset = 'Tout sur Pietra\u00a0: son habitat, ses attaques\u202f; et son kvas\u202f!';
    const result = metadataOf({ ...english, data: { ...english.data, metadescription: typeset } }, fields, site);

    // Precondition: the source is typeset, so that leaving it as it is cannot pass.
    expect(typeset).toMatch(/[\u00a0\u202f]/);
    expect(result.description).toBe('Tout sur Pietra : son habitat, ses attaques ; et son kvas !');
    expect(result.openGraph.description).toBe(result.description);
  });
});

describe('metadataOf: robots and canonical overrides', () => {
  const seoFields: MetadataFields = { ...fields, robots: 'robots', canonical: 'canonical', modifiedTime: 'updated' };

  it('passes the robots directives on, and replaces the canonical by the declared one @allure.label.severity:critical @allure.label.tag:seo', () => {
    const elsewhere = 'https://other.example.org/the-original';

    const entry = {
      ...english,
      data: { ...english.data, robots: 'max-snippet:50', canonical: elsewhere, updated: '2026-11-15' },
    };

    const computed = metadataOf(english, seoFields, site);
    const result = metadataOf(entry, seoFields, site);

    // Precondition: the declared canonical differs from the computed one.
    expect(computed.canonical).not.toBe(elsewhere);
    expect(result.canonical).toBe(elsewhere);
    expect(result.openGraph.url).toBe(elsewhere);
    expect(result.robots).toBe('max-snippet:50');
    expect(result.openGraph.modifiedTime).toBe('2026-11-15');
  });

  it('announces no translation from a page whose canonical is another one @allure.label.severity:critical @allure.label.tag:seo', () => {
    const at = (canonical: string) => metadataOf({ ...english, data: { ...english.data, canonical } }, seoFields, site);

    const computed = metadataOf(english, seoFields, site);

    // Precondition: without a declared canonical, the page announces its translations.
    expect(Object.keys(computed.alternates)).toEqual(['fr', 'en']);
    expect(computed.xDefault).toBeDefined();

    for (const other of ['https://other.example.org/the-original', '/en/blog/patch-notes/bot/post-01']) {
      const result = at(other);

      expect(result.alternates).toEqual({});
      expect(result.xDefault).toBeUndefined();
      expect(result.openGraph.alternateLocales).toEqual([]);
    }

    // Its own address, written by hand: nothing changes.
    for (const own of [english.url, computed.canonical, `${computed.canonical}/`])
      expect(at(own).alternates).toEqual(computed.alternates);
  });

  it('never sends both signals: a page hidden by noindex is its own canonical @allure.label.severity:critical @allure.label.tag:seo', () => {
    const copy = { ...english, data: { ...english.data, canonical: 'https://other.example.org/the-original' } };
    const own = metadataOf(english, seoFields, site).canonical;

    // Precondition: shown to search engines, the copy gives its original.
    expect(metadataOf(copy, seoFields, site).canonical).not.toBe(own);

    const hidden = [
      metadataOf({ ...copy, data: { ...copy.data, robots: 'noindex' } }, seoFields, site),
      metadataOf(copy, { ...seoFields, indexed: false }, site),
    ];

    for (const result of hidden) {
      expect(result.robots).toBe('noindex');
      expect(result.canonical).toBe(own);
      expect(result.openGraph.url).toBe(own);
    }
  });

  it('reads a canonical written as a path on the site’s origin @allure.label.tag:seo', () => {
    const path = '/en/blog/patch-notes/bot/post-01';
    const result = metadataOf({ ...english, data: { ...english.data, canonical: path } }, seoFields, site);

    expect(result.canonical).toBe(`https://example.com${path}`);
    expect(result.openGraph.url).toBe(`https://example.com${path}`);
  });

  it('adds nothing when the entry declares nothing @allure.label.tag:seo', () => {
    const result = metadataOf(english, seoFields, site);

    expect(result.robots).toBeUndefined();
    expect(result.openGraph.modifiedTime).toBeUndefined();
  });

  it('supports boolean noindex frontmatter and extra default robots @allure.label.severity:critical @allure.label.tag:seo', () => {
    const withNoindex: MetadataFields = { ...seoFields, noindex: 'noindex' };

    expect(metadataOf({ ...english, data: { ...english.data, noindex: true } }, withNoindex, site).robots).toBe(
      'noindex',
    );
    expect(metadataOf(english, withNoindex, site, { robots: 'noindex' }).robots).toBe('noindex');
    expect(
      metadataOf({ ...english, data: { ...english.data, noindex: false } }, withNoindex, site, { robots: 'noindex' })
        .robots,
    ).toBeUndefined();
    expect(
      pageMetadataOf({ url: '/blog', locale: 'fr', alternates: { fr: '/blog' }, robots: 'noindex' }, site).robots,
    ).toBe('noindex');
  });

  it.each([
    [{ robots: 'index, nofollow', noindex: true }, undefined, 'noindex, nofollow'],
    [{ robots: 'nofollow' }, 'noindex', 'noindex, nofollow'],
    [{ robots: 'none', noindex: false }, 'noindex', 'none'],
    [{ robots: 'nofollow', noindex: false }, 'noindex', 'nofollow'],
  ] as const)(
    'combines indexing with the entry’s other robots directives @allure.label.severity:critical @allure.label.tag:seo',
    (data, defaultRobots, expected) => {
      const entry = { ...english, data: { ...english.data, ...data } };

      expect(metadataOf(entry, { ...seoFields, noindex: 'noindex' }, site, { robots: defaultRobots }).robots).toBe(
        expected,
      );
    },
  );

  it('reads the indexing default from generated collection fields and from mounted pages @allure.label.severity:critical @allure.label.tag:seo', () => {
    expect(metadataOf(english, { ...seoFields, indexed: false }, site).robots).toBe('noindex');
    expect(pageMetadataOf({ ...english, indexed: false }, site).robots).toBe('noindex');
  });
});

describe('pageMetadataOf', () => {
  it('gives a page without frontmatter (a folder, a term) the metadata of an entry with those fields @allure.label.tag:seo', () => {
    const page = {
      url: '/en/blog/news',
      locale: 'en',
      alternates: { fr: '/blog/news', en: '/en/blog/news' },
    };

    const metadata = pageMetadataOf(
      { ...page, title: 'News', description: 'What is new', image: '/covers/news.jpeg' },
      site,
    );

    expect(metadata).toEqual(
      metadataOf(
        { ...page, data: { title: 'News', description: 'What is new', image: '/covers/news.jpeg' } },
        { title: 'title', description: 'description', image: 'image' },
        site,
      ),
    );
    // Precondition: the fields made it, so that the comparison means something.
    expect(metadata.title).toBe('News · RTM');
    expect(metadata.openGraph.images).toEqual(['https://example.com/covers/news.jpeg']);
  });

  it('leaves out what it is not given @allure.label.tag:seo', () => {
    const metadata = pageMetadataOf({ url: '/authors/gustave', locale: 'fr', alternates: {}, title: 'Gustave' }, site);

    expect(metadata.description).toBeUndefined();
    expect(metadata.openGraph.images).toBeUndefined();
  });
});

describe('sitemapOf', () => {
  it('lists every URL with its translations and x-default, sorted, absolute @allure.label.severity:critical @allure.label.tag:seo', () => {
    const urls = [
      { url: '/en/docs', locale: 'en', alternates: { fr: '/docs', en: '/en/docs' } },
      { url: '/docs', locale: 'fr', alternates: { fr: '/docs', en: '/en/docs' } },
      { url: '/en/only', locale: 'en', alternates: { en: '/en/only' } },
    ];

    expect(sitemapOf(urls, site)).toEqual([
      {
        url: 'https://example.com/docs',
        alternates: {
          fr: 'https://example.com/docs',
          en: 'https://example.com/en/docs',
          'x-default': 'https://example.com/docs',
        },
      },
      {
        url: 'https://example.com/en/docs',
        alternates: {
          fr: 'https://example.com/docs',
          en: 'https://example.com/en/docs',
          'x-default': 'https://example.com/docs',
        },
      },
      { url: 'https://example.com/en/only', alternates: { en: 'https://example.com/en/only' } },
    ]);
  });
});

describe('sitemapOf: lastmod and noindex', () => {
  it.each([
    ['as its address', '/guide'],
    ['with a trailing slash', '/guide/'],
  ])(
    'leaves a noindex translation out of alternates and x-default, its alternate written %s @allure.label.severity:critical @allure.label.tag:seo',
    (_, written) => {
      const alternates = { fr: written, en: '/en/guide' };

      const urls = [
        { url: '/guide', locale: 'fr', alternates, indexed: false },
        { url: '/en/guide', locale: 'en', alternates, indexed: true },
      ];

      expect(sitemapOf(urls, site)).toEqual([
        { url: 'https://example.com/en/guide', alternates: { en: 'https://example.com/en/guide' } },
      ]);
    },
  );

  it('lists canonical pages only, and no translation whose canonical is elsewhere @allure.label.severity:critical @allure.label.tag:seo', () => {
    const alternates = { fr: '/guide', en: '/en/guide' };

    const urls = [
      { url: '/guide', locale: 'fr', alternates, canonical: 'https://other.example.org/guide' },
      { url: '/en/guide', locale: 'en', alternates, canonical: 'https://example.com/en/guide' },
      { url: '/promo-b', locale: 'fr', alternates: { fr: '/promo-b' }, canonical: '/promo-a' },
      { url: '/promo-a', locale: 'fr', alternates: { fr: '/promo-a' } },
    ];

    expect(sitemapOf(urls, site)).toEqual([
      { url: 'https://example.com/en/guide', alternates: { en: 'https://example.com/en/guide' } },
      {
        url: 'https://example.com/promo-a',
        alternates: { fr: 'https://example.com/promo-a', 'x-default': 'https://example.com/promo-a' },
      },
    ]);
  });

  it('dates the URLs that carry a date, as W3C dates, and leaves out the ones not indexed @allure.label.tag:seo', () => {
    const urls = [
      { url: '/a', locale: 'fr', alternates: { fr: '/a' }, modified: '2026-11-12', indexed: true },
      { url: '/b', locale: 'fr', alternates: { fr: '/b' }, modified: '2019-08-14 21:00', indexed: true },
      { url: '/hidden', locale: 'fr', alternates: { fr: '/hidden' }, modified: '2026-11-13', indexed: false },
      { url: '/undated', locale: 'fr', alternates: { fr: '/undated' } },
    ];

    expect(sitemapOf(urls, site).map((item) => [item.url, item.lastModified])).toEqual([
      ['https://example.com/a', '2026-11-12'],
      // A date without a time zone is read as UTC: the same output on every machine.
      ['https://example.com/b', '2019-08-14T21:00:00.000Z'],
      ['https://example.com/undated', undefined],
    ]);
  });
});

describe('catchAllParamsOf', () => {
  it('gives one params object per URL, as path segments, the root as no segment @allure.label.severity:critical @allure.label.tag:seo', () => {
    const urls = [{ url: '/' }, { url: '/en' }, { url: '/en/docs/setup' }, { url: '/lp/promo-summer' }];

    expect(catchAllParamsOf(urls, 'url')).toEqual([
      { url: [] },
      { url: ['en'] },
      { url: ['en', 'docs', 'setup'] },
      { url: ['lp', 'promo-summer'] },
    ]);
  });

  it('never repeats a URL @allure.label.tag:seo', () => {
    expect(catchAllParamsOf([{ url: '/a' }, { url: '/a' }], 'slug')).toEqual([{ slug: ['a'] }]);
  });
});
