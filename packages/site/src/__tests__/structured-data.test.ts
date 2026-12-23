import { describe, expect, it } from 'vitest';

import {
  breadcrumbListOf,
  collectionPageOf,
  creativeWorkSeriesOf,
  jsonLd,
  personOf,
  seriesOf,
  structuredDataOf,
} from '../index.js';
import type { MetadataFields, Site, SiteEntryWithData } from '../types.js';

const site: Site = { origin: 'https://example.com', name: 'figatellultimate', defaultLocale: 'fr' };

const fields: MetadataFields = {
  title: 'title',
  description: 'description',
  image: 'cover',
  publishedTime: 'date',
  modifiedTime: 'updated',
  canonical: 'canonical',
  schema: 'BlogPosting',
};

const post: SiteEntryWithData = {
  url: '/en/blog/news/launch',
  locale: 'en',
  alternates: { fr: '/blog/news/launch', en: '/en/blog/news/launch' },
  data: {
    title: 'Launch',
    description: 'It is out',
    cover: '/covers/launch.jpeg',
    date: '2026-11-01',
    updated: '2026-11-15',
  },
};

describe('structuredDataOf', () => {
  it("describes an entry with its collection's schema.org type, absolute URLs and its authors @allure.label.tag:seo", () => {
    expect(
      structuredDataOf(post, fields, site, {
        authors: [{ name: 'Gustave', url: '/en/authors/gustave' }, { name: 'Arnaud' }],
      }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Launch',
      description: 'It is out',
      image: ['https://example.com/covers/launch.jpeg'],
      datePublished: '2026-11-01',
      dateModified: '2026-11-15',
      author: [
        { '@type': 'Person', name: 'Gustave', url: 'https://example.com/en/authors/gustave' },
        { '@type': 'Person', name: 'Arnaud' },
      ],
      url: 'https://example.com/en/blog/news/launch',
      mainEntityOfPage: 'https://example.com/en/blog/news/launch',
      inLanguage: 'en',
      publisher: { '@type': 'Organization', name: 'figatellultimate' },
    });
  });

  it("gives an article its length: its words and its reading time as an ISO 8601 duration, a page's left out @allure.label.tag:seo", () => {
    const read = { ...post, reading: { words: 812, minutes: 4 } };

    expect(structuredDataOf(read, fields, site)).toMatchObject({ wordCount: 812, timeRequired: 'PT4M' });
    expect(structuredDataOf(read, { ...fields, schema: 'WebPage' }, site)).not.toHaveProperty('wordCount');
    expect(structuredDataOf(post, fields, site)).not.toHaveProperty('timeRequired');
  });

  it('is a WebPage with a name by default, and leaves out what the entry does not give @allure.label.tag:seo', () => {
    const page: SiteEntryWithData = {
      url: '/about',
      locale: 'fr',
      alternates: { fr: '/about' },
      data: { title: 'À propos' },
    };

    expect(structuredDataOf(page, { title: 'title' }, { origin: 'https://example.com', defaultLocale: 'fr' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'À propos',
      url: 'https://example.com/about',
      inLanguage: 'fr',
    });
  });

  it('dates the modification by the publication when nothing else is declared, and keeps a declared canonical @allure.label.tag:seo', () => {
    const canonical = 'https://elsewhere.example.org/launch';

    const data = Object.fromEntries([
      ...Object.entries(post.data).filter(([key]) => key !== 'updated'),
      ['canonical', canonical],
    ]);

    const result = structuredDataOf({ ...post, data }, fields, site);

    expect(result['dateModified']).toBe('2026-11-01');
    expect(result['url']).toBe(canonical);
    // Hidden from search engines, the page speaks for itself, as its metadata does.
    expect(structuredDataOf({ ...post, data }, { ...fields, indexed: false }, site)['url']).toBe(
      structuredDataOf(post, fields, site)['url'],
    );
  });

  it('is frozen and leaves the entry untouched @allure.label.tag:seo', () => {
    const copy: unknown = JSON.parse(JSON.stringify(post));
    const result = structuredDataOf(post, fields, site);

    expect(Object.isFrozen(result)).toBe(true);
    expect(post).toEqual(copy);
  });
});

describe('breadcrumbListOf', () => {
  it('numbers the steps, with absolute links; a step without a page has none @allure.label.tag:seo', () => {
    expect(
      breadcrumbListOf(
        [{ label: 'Accueil', url: '/' }, { label: 'Blog', url: '/blog' }, { label: 'Section' }, { label: 'Lancement' }],
        site,
      ),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://example.com/' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://example.com/blog' },
        { '@type': 'ListItem', position: 3, name: 'Section' },
        { '@type': 'ListItem', position: 4, name: 'Lancement' },
      ],
    });
  });
});

describe('structuredDataOf and personOf: descriptions, plain', () => {
  const typeset = 'Tout sur Pietra\u00a0: son habitat\u202f; son kvas\u202f!';

  it('turn the French no-break spaces into plain spaces, as the meta description @allure.label.tag:seo', () => {
    // Precondition: the source is typeset, so that leaving it as it is cannot pass.
    expect(typeset).toMatch(/[\u00a0\u202f]/);
    expect(
      structuredDataOf({ ...post, data: { ...post.data, description: typeset } }, fields, site)['description'],
    ).toBe('Tout sur Pietra : son habitat ; son kvas !');
    expect(personOf({ name: 'Gustave', url: '/authors/gustave', description: typeset }, site)['description']).toBe(
      'Tout sur Pietra : son habitat ; son kvas !',
    );
  });
});

describe('personOf', () => {
  it('describes a term page as a person @allure.label.tag:seo', () => {
    expect(
      personOf(
        {
          name: 'Gustave',
          url: '/authors/gustave',
          image: '/authors/gustave.svg',
          description: 'Writes the core',
          sameAs: ['https://github.com/gustave'],
        },
        site,
      ),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Gustave',
      url: 'https://example.com/authors/gustave',
      image: 'https://example.com/authors/gustave.svg',
      description: 'Writes the core',
      sameAs: ['https://github.com/gustave'],
    });
  });
});

describe('collectionPageOf', () => {
  it('describes a collection page with plain-space description and ordered ItemList @allure.label.tag:seo', () => {
    const result = collectionPageOf(
      {
        name: 'Blog',
        url: '/en/blog',
        description: 'Latest news\u00a0: notes\u202f!',
        locale: 'en',
        items: [
          { name: 'Launch', url: '/en/blog/launch' },
          { name: 'Release', url: '/en/blog/release', position: 4 },
        ],
      },
      site,
    );

    expect(result).toEqual({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Blog',
      url: 'https://example.com/en/blog',
      description: 'Latest news : notes !',
      inLanguage: 'en',
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: 2,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Launch', url: 'https://example.com/en/blog/launch' },
          { '@type': 'ListItem', position: 4, name: 'Release', url: 'https://example.com/en/blog/release' },
        ],
      },
    });
    expect(Object.isFrozen(result)).toBe(true);
  });

  it('omits empty optional properties including mainEntity when items are empty @allure.label.tag:seo', () => {
    expect(collectionPageOf({ name: 'Docs', url: '/docs' }, site)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Docs',
      url: 'https://example.com/docs',
    });
  });
});

describe('jsonLd', () => {
  it('can never close its script, and parses back to the same data @allure.label.severity:critical @allure.label.tag:security', () => {
    const data = personOf({ name: '</script><script>alert(1)</script>', url: '/a' }, site);
    const json = jsonLd([data]);

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual([data]);
  });
});

describe('seriesOf and CreativeWorkSeries structured data', () => {
  it('computes 1-based position, parts list, and previous/next neighbors for an ordered series @allure.label.tag:seo', () => {
    const items = [
      { url: '/blog/a', title: 'Part One', order: 1 },
      { url: '/blog/b', title: 'Part Two', order: 2 },
      { url: '/blog/c', title: 'Part Three', order: 3 },
    ];

    expect(seriesOf(items, '/blog/b')).toEqual({
      parts: [
        { url: '/blog/a', title: 'Part One', order: 1, current: false },
        { url: '/blog/b', title: 'Part Two', order: 2, current: true },
        { url: '/blog/c', title: 'Part Three', order: 3, current: false },
      ],
      position: 2,
      total: 3,
      previous: { url: '/blog/a', title: 'Part One' },
      next: { url: '/blog/c', title: 'Part Three' },
    });
    expect(seriesOf(items, '/blog/a')?.previous).toBeUndefined();
    expect(seriesOf(items, '/blog/c')?.next).toBeUndefined();
    expect(seriesOf(items, '/blog/other')).toBeUndefined();
  });

  it('adds isPartOf (CreativeWorkSeries) and position to structuredDataOf when series is provided @allure.label.tag:seo', () => {
    const result = structuredDataOf(post, fields, site, {
      series: { name: 'Launch Saga', url: '/en/series/launch-saga', position: 2 },
    });

    expect(result['isPartOf']).toEqual({
      '@type': 'CreativeWorkSeries',
      name: 'Launch Saga',
      url: 'https://example.com/en/series/launch-saga',
    });
    expect(result['position']).toBe(2);
  });

  it('describes a series term page as CreativeWorkSeries with ordered hasPart items @allure.label.tag:seo', () => {
    expect(
      creativeWorkSeriesOf(
        {
          name: 'Launch Saga',
          url: '/en/series/launch-saga',
          description: 'Step by step\u00a0!',
          locale: 'en',
          parts: [
            { name: 'Part One', url: '/en/blog/a', position: 1 },
            { name: 'Part Two', url: '/en/blog/b', position: 2 },
            // Without a position of its own, its place in the list.
            { name: 'Part Three', url: '/en/blog/c' },
          ],
        },
        site,
      ),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'CreativeWorkSeries',
      name: 'Launch Saga',
      url: 'https://example.com/en/series/launch-saga',
      description: 'Step by step !',
      inLanguage: 'en',
      hasPart: [
        { '@type': 'CreativeWork', position: 1, name: 'Part One', url: 'https://example.com/en/blog/a' },
        { '@type': 'CreativeWork', position: 2, name: 'Part Two', url: 'https://example.com/en/blog/b' },
        { '@type': 'CreativeWork', position: 3, name: 'Part Three', url: 'https://example.com/en/blog/c' },
      ],
    });
  });

  it('uses extra.lastModified for dateModified when frontmatter omits modifiedTime, without overriding frontmatter @allure.label.tag:seo', () => {
    const base = {
      url: '/en/blog/git-dated',
      locale: 'en',
      alternates: { en: '/en/blog/git-dated' },
      data: { title: 'Git dated', date: '2026-01-10' },
    };

    const fields: {
      readonly title: string;
      readonly publishedTime: string;
      readonly modifiedTime: string;
      readonly schema: 'Article';
    } = { title: 'title', publishedTime: 'date', modifiedTime: 'updated', schema: 'Article' };

    expect(structuredDataOf(base, fields, site, { lastModified: '2026-12-20T10:00:00Z' })['dateModified']).toBe(
      '2026-12-20T10:00:00.000Z',
    );
    expect(
      structuredDataOf({ ...base, data: { ...base.data, updated: '2026-06-01' } }, fields, site, {
        lastModified: '2026-12-20T10:00:00Z',
      })['dateModified'],
    ).toBe('2026-06-01');
  });
});
