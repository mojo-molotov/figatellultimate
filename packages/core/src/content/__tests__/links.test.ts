import { describe, expect, it } from 'vitest';

import { locales } from '../../__tests__/scenarios/collections.js';
import { defineCollection } from '../../declarations/collection.js';
import { locale, segment, slug } from '../../declarations/grammar.js';
import { defineTaxonomy } from '../../declarations/taxonomy.js';
import { analyze } from '../../paths/analyze.js';
import { createUrlBuilder, type UrlOptions } from '../../paths/url.js';
import { deadLinks } from '../links.js';
import { processorTime } from './processor-time.js';

const collections = {
  blog: defineCollection({
    entry: 'blogPost',
    base: 'blog',
    grammar: [segment('category'), locale(), slug()],
    references: { authors: 'authors' },
    folderPages: { root: true, levels: ['category'], perPage: { category: 1 } },
  }),
  notes: defineCollection({ entry: 'note', base: 'notes', grammar: [locale(), slug()], mounted: false }),
};

const taxonomies = { authors: defineTaxonomy(['gustave'], { pages: { base: 'authors', root: 'list' } }) };

/** The addresses reported for a small blog whose post `news/launch` has this body. */
function reported(body: string, options: UrlOptions = {}, fragments = false, mdxHrefs?: string[]) {
  const paths = ['news/launch.mdx', 'news/beta.mdx', 'news/en/beta.mdx'];

  const { entries } = analyze({
    locales,
    collections,
    sources: [
      ...paths.map((sourcePath) => ({ collection: 'blog', sourcePath })),
      { collection: 'notes', sourcePath: 'todo.mdx' },
    ],
  });

  expect(entries).toHaveLength(4);

  return deadLinks({
    locales,
    collections,
    taxonomies,
    urls: createUrlBuilder(locales, options),
    entries: entries.map((descriptor) => ({
      descriptor,
      data:
        fragments && descriptor.locale !== 'en'
          ? {
              mdxHrefs: descriptor.sourcePath === 'news/launch.mdx' ? mdxHrefs : undefined,
              mdxIds:
                descriptor.sourcePath === 'news/launch.mdx'
                  ? ['local', 'literal%20id', 'appendix']
                  : ['café-1', 'written', 'legacy'],
            }
          : {},
      terms: descriptor.collection === 'blog' ? { authors: ['gustave'] } : {},
      body: descriptor.sourcePath === 'news/launch.mdx' ? body : '',
    })),
  });
}

const linksOf = (body: string, options?: UrlOptions) => reported(body, options).map(({ data }) => data.link);

describe('deadLinks', () => {
  it('checks known ids once per target and fragment, including local links and aliases', () => {
    const warnings = reported(
      [
        '[here](#locl) [again](#locl) [ok](#local) [top](#top) [empty](#)',
        '[there](/fr/blog/news/beta?x#writen) [ok](/blog/news/beta#caf%C3%A9-1)',
        '[unknown](/en/blog/news/beta#missing) [folder](/blog#missing)',
        '<a href="#loca" />',
        '[ref]: #loc',
      ].join('\n'),
      {},
      true,
    );

    expect(warnings.map(({ sourcePath, data, suggestions }) => [sourcePath, data.link, suggestions])).toEqual([
      ['news/launch.mdx', '#locl', ['#local']],
      ['news/launch.mdx', '/fr/blog/news/beta?x#writen', ['#written']],
      ['news/launch.mdx', '#loc', ['#local']],
      ['news/launch.mdx', '#loca', ['#local']],
    ]);
  });

  it('accepts named anchors in the same post and another post', () => {
    expect(reported('[here](#appendix) [there](/blog/news/beta#legacy)', {}, true)).toEqual([]);
  });

  it('accepts a literal percent-encoded id before decoding the fragment', () => {
    expect(reported('[ok](#literal%20id)', {}, true)).toEqual([]);
  });

  it('uses the parsed attributes instead of href text inside another attribute', () => {
    const warnings = reported(`<Card title='see href="#wrong"' href="#actual" />`, {}, true, ['#actual']);

    expect(warnings.map(({ data }) => data.link)).toEqual(['#actual']);
  });

  it('ignores data attributes that end in href', () => {
    expect(reported('<div data-href="#missing" />', {}, true)).toEqual([]);
  });

  it('names the entry and the link as written, once, and suggests the closest page', () => {
    expect(reported('[Beta](/blog/news/bta#why), [again](/blog/news/bta) and [it](/blog/news/beta).')).toEqual([
      {
        code: 'dead-link',
        severity: 'warning',
        collection: 'blog',
        sourcePath: 'news/launch.mdx',
        data: { link: '/blog/news/bta#why' },
        suggestions: ['/blog/news/beta'],
      },
    ]);
  });

  it.each(['[a](/blog/gone)', '[a](</blog/gone> "Title")', '[a][b]\n\n[b]: /blog/gone', '<Card href="/blog/gone" />'])(
    'reads a link written as %s',
    (body) => {
      expect(linksOf(body)).toEqual(['/blog/gone']);
    },
  );

  it.each([
    ['a page, a folder, a further page, a term', '/blog/news/beta /blog /blog/news /blog/news/page/2 /authors/gustave'],
    ['another language', '/en/blog/news/beta /en/blog'],
    ['a query, a fragment, a trailing slash, an encoded letter', '/blog?tags=a /blog#top /blog/news/ /blog/new%73'],
    ['a file', '/feed.xml /guide.pdf /blog/news/beta.md'],
    ['the default language with its prefix', '/fr/blog /fr/blog/news/beta'],
    ['another site', 'https://example.com/gone //example.com/gone'],
  ])('accepts %s', (_, links) => {
    const body = links.split(' ').map((link) => `[a](${link})`);

    expect(linksOf(body.join('\n'))).toEqual([]);
    expect(linksOf(body.join('\n'), { defaultLocale: 'explicit', trailingSlash: true })).toEqual([]);
  });

  it('checks the whole destination around an image, keeping its own address out', () => {
    const body = '[See ![Map [1]](/maps/a_(1).png "Map") here](/guide_(a_(b)) "Guide") and [Next](/next)';

    expect(linksOf(String.raw`[More](/guide\(2\))`)).toEqual(['/guide(2)']);
    expect(linksOf(String.raw`[More][ref]` + '\n\n' + String.raw`[ref]: /guide\(2\)`)).toEqual(['/guide(2)']);
    expect(linksOf(body)).toEqual(['/guide_(a_(b))', '/next']);
    expect(linksOf('[Map](/maps/a_(1).png) [![Photo](/image)](/blog/news/beta)')).toEqual([]);
  });

  it('keeps image and link syntax inside a destination intact', () => {
    expect(linksOf('[Visit](/blog/news/beta?preview=[map](/missing)&size=2)')).toEqual([]);
    expect(linksOf('[Visit](/missing?preview=![map](/img.png)&size=2)')).toEqual([
      '/missing?preview=![map](/img.png)&size=2',
    ]);
  });

  it('leaves code and images out, and knows no page of an unmounted collection', () => {
    expect(linksOf('`[a](/gone)`\n\n```mdx\n[a](/gone)\n```\n\n![a](/gone)\n\n[a](/notes/todo)')).toEqual([
      '/notes/todo',
    ]);
  });

  it('reads an escaped bracket as text, in a label as before one', () => {
    const lines = [String.raw`[a \[b](/gone)`, String.raw`\[a](/text)`, String.raw`[a \[b]: /nowhere`];

    expect(linksOf(lines.join('\n\n'))).toEqual(['/gone', '/nowhere']);
  });

  // From two seconds to over forty when each opening was read to the end of the text; some thirty milliseconds now.
  it.each(['[x](/', '[![x](/img)', '[', '[\n', String.raw`\\[`, String.raw`[\\`])(
    'reads a long text of “%s” at once',
    (opening) => {
      const text = opening.repeat(400_000 / opening.length);

      const time = processorTime(() => {
        expect(reported(text)).toEqual([]);
      });

      expect(time).toBeLessThan(1_000);
    },
  );
});
