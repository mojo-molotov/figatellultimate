import { describe, expect, it } from 'vitest';

import { analyze, hasErrors, type SourceInput } from '../analyze.js';
import { defineCollection, type Collection } from '../../declarations/collection.js';
import { segment, slug } from '../../declarations/grammar.js';
import { blog, landingPages, locales, pages } from '../../__tests__/scenarios/collections.js';
import { defineLocales } from '../../declarations/locales.js';
import { createUrlBuilder, type UrlBuilder, type UrlOptions } from '../url.js';

/** The three scenario collections, `pages` reserving `lp/sign-up`. */
const reservingSignUp: Readonly<Record<string, Collection>> = { pages, blog, landingPages };

/** Same, without the reservation: focused tests then only see the diagnostics they are about. */
const focused: Readonly<Record<string, Collection>> = {
  ...reservingSignUp,
  pages: defineCollection({ ...pages, reserved: [] }),
};

const src = (collection: string, ...paths: string[]): SourceInput[] =>
  paths.map((sourcePath) => ({ collection, sourcePath }));

const run = (sources: readonly SourceInput[], urls?: UrlBuilder, collections = focused) =>
  analyze({ locales, collections, sources, urls });

const runReserving = (sources: readonly SourceInput[], urls?: UrlBuilder) => run(sources, urls, reservingSignUp);

/** A valid content tree of demo content. */
const demoContent: SourceInput[] = [
  ...src('pages', 'index.mdx', 'en/index.mdx', 'lp/sign-up.mdx', 'en/lp/sign-up.mdx'),
  ...src('pages', 'nesting-1/page-00.mdx', 'nesting-1/nesting-2/page-00.mdx', 'en/nesting-1/nesting-2/page-00.mdx'),
  ...src('pages', 'testing-pages-root/fake-nesting/index.mdx'),
  ...src('blog', 'patch-notes/dashboard/post-01.mdx', 'patch-notes/dashboard/en/post-01.mdx'),
  ...src('blog', 'patch-notes/dashboard/post-02.mdx', 'patch-notes/discord-bot/post-01.mdx'),
  ...src('landingPages', 'dummy-category/lp-00.mdx', 'dummy-category/en/lp-00.mdx', 'dummy-category/index.mdx'),
];

const codesOf = (sources: readonly SourceInput[], urls?: UrlBuilder) =>
  run(sources, urls).diagnostics.map((d) => [d.collection, d.sourcePath, d.code]);

describe('analyze', () => {
  it('accepts the demo content without any diagnostic', () => {
    const analysis = runReserving(demoContent);

    expect(analysis.diagnostics).toEqual([]);
    expect(analysis.entries).toHaveLength(demoContent.length);
    expect(hasErrors(analysis)).toBe(false);
  });

  it('landing pages whose concatenated routes collide produce url-collision', () => {
    const analysis = run(src('landingPages', 'a-b/c.mdx', 'a/b-c.mdx'));

    expect(analysis.diagnostics.map((d) => [d.sourcePath, d.code, d.data])).toEqual([
      [
        'a-b/c.mdx',
        'url-collision',
        { url: '/lp/a-b-c', others: [{ collection: 'landingPages', sourcePath: 'a/b-c.mdx' }] },
      ],
      [
        'a/b-c.mdx',
        'url-collision',
        { url: '/lp/a-b-c', others: [{ collection: 'landingPages', sourcePath: 'a-b/c.mdx' }] },
      ],
    ]);
    expect(analysis.entries).toEqual([]);
  });

  it('detects URL collisions across collections', () => {
    expect(codesOf([...src('pages', 'blog/x/y/z.mdx'), ...src('blog', 'x/y/z.mdx')])).toEqual([
      ['blog', 'x/y/z.mdx', 'url-collision'],
      ['pages', 'blog/x/y/z.mdx', 'url-collision'],
    ]);
  });

  it('an implicit and an explicit default-locale version of the same entry are an error', () => {
    const analysis = run(src('pages', 'x.mdx', 'fr/x.mdx'));

    expect(analysis.diagnostics.map((d) => [d.sourcePath, d.code])).toEqual([
      ['fr/x.mdx', 'duplicate-default-locale'],
      ['x.mdx', 'duplicate-default-locale'],
    ]);
    expect(analysis.entries).toEqual([]);
  });

  it('reports `foo.mdx` and `foo/index.mdx` as a key collision (and not as an ugly index)', () => {
    expect(codesOf(src('pages', 'foo.mdx', 'foo/index.mdx'))).toEqual([
      ['pages', 'foo.mdx', 'key-collision'],
      ['pages', 'foo/index.mdx', 'key-collision'],
    ]);
  });

  it('ignores a `.md` file unless the project reads `.md` files, then reads it like a `.mdx` one', () => {
    const sources = src('pages', 'guide/setup.md', 'guide/index.md');

    expect(analyze({ locales, collections: focused, sources }).entries).toEqual([]);
    const read = analyze({ locales, collections: focused, sources, extensions: ['.mdx', '.md'] });

    expect(read.diagnostics).toEqual([]);
    expect(read.entries.map((entry) => [entry.sourcePath, entry.route])).toEqual([
      ['guide/index.md', '/guide'],
      ['guide/setup.md', '/guide/setup'],
    ]);
  });

  it('reports `foo.md` and `foo.mdx` as a key collision: one page, two files', () => {
    expect(
      analyze({
        locales,
        collections: focused,
        sources: src('pages', 'foo.md', 'foo.mdx'),
        extensions: ['.mdx', '.md'],
      }).diagnostics.map((d) => [d.sourcePath, d.code]),
    ).toEqual([
      ['foo.md', 'key-collision'],
      ['foo.mdx', 'key-collision'],
    ]);
  });

  it('refuses a content extension in another case, which would leave the file out, and nothing about other files', () => {
    const { diagnostics, entries } = run(src('pages', 'Été.MDX', 'a/b.Mdx', 'ok.mdx', 'photo.PNG'));

    expect(diagnostics.map((d) => [d.sourcePath, d.code, d.suggestions])).toEqual([
      ['a/b.Mdx', 'invalid-name', ['b.mdx']],
      ['Été.MDX', 'invalid-name', ['ete.mdx']],
    ]);
    expect(entries.map((e) => e.sourcePath)).toEqual(['ok.mdx']);
  });

  it('reports case-only collisions, for case-insensitive file systems, each naming the others', () => {
    const { diagnostics } = run(src('pages', 'Foo.mdx', 'foo.mdx'));

    expect(diagnostics.flatMap((d) => (d.code === 'case-collision' ? [d.data.others] : []))).toEqual([
      ['foo.mdx'],
      ['Foo.mdx'],
    ]);
    expect(codesOf(src('pages', 'Foo.mdx', 'foo.mdx'))).toEqual([
      ['pages', 'Foo.mdx', 'case-collision'],
      ['pages', 'Foo.mdx', 'invalid-name'],
      ['pages', 'foo.mdx', 'case-collision'],
    ]);
  });

  it('warns about an ugly index and keeps the entry', () => {
    const analysis = run(src('pages', 'foo.mdx', 'foo/bar.mdx'));

    expect(analysis.diagnostics).toEqual([
      expect.objectContaining({ code: 'ugly-index', sourcePath: 'foo.mdx', suggestions: ['foo/index.mdx'] }),
    ]);
    expect(analysis.entries).toHaveLength(2);
    expect(hasErrors(analysis)).toBe(false);
  });

  it('warns about a doubled or trailing dash, a folder once, and keeps the entries at their addresses', () => {
    const analysis = run(src('pages', 'my--page.mdx', 'guides-/a.mdx', 'guides-/b-.mdx', 'en/x---y/c-d.mdx'));

    expect(analysis.diagnostics.map((d) => [d.sourcePath, d.code, d.severity, d.data, d.suggestions])).toEqual([
      ['en/x---y/c-d.mdx', 'untidy-name', 'warning', { name: 'x---y', part: 'folder' }, ['x-y']],
      ['guides-/a.mdx', 'untidy-name', 'warning', { name: 'guides-', part: 'folder' }, ['guides']],
      ['guides-/b-.mdx', 'untidy-name', 'warning', { name: 'b-', part: 'slug' }, ['b']],
      ['my--page.mdx', 'untidy-name', 'warning', { name: 'my--page', part: 'slug' }, ['my-page']],
    ]);
    expect(analysis.entries.map((entry) => entry.route)).toEqual([
      '/guides-/a',
      '/guides-/b-',
      '/my--page',
      '/x---y/c-d',
    ]);
    expect(hasErrors(analysis)).toBe(false);
  });

  it.each(['test---article', 'test-article---', 'test---article-', 'test---article---'])(
    'warns once about %s, however many dashes it has, and suggests the tidy name',
    (name) => {
      expect(run(src('pages', `${name}.mdx`)).diagnostics).toEqual([
        expect.objectContaining({ code: 'untidy-name', data: { name, part: 'slug' }, suggestions: ['test-article'] }),
      ]);
    },
  );

  it('warns about a reservation that matches nothing, with suggestions', () => {
    const analysis = runReserving(src('pages', 'lp/sign-in.mdx'));

    expect(analysis.diagnostics).toEqual([
      expect.objectContaining({
        code: 'unused-reservation',
        severity: 'warning',
        collection: 'pages',
        sourcePath: null,
        data: { pattern: 'lp/sign-up' },
        suggestions: ['lp/sign-in'],
      }),
    ]);
  });

  it('never loses successes: valid entries are kept when other sources fail', () => {
    const analysis = runReserving([...demoContent, ...src('blog', 'patch-notes/index.mdx', 'x/y/drafts/z.mdx')]);

    expect(analysis.entries).toHaveLength(demoContent.length);
    expect(analysis.diagnostics.map((d) => d.code)).toEqual(['index-forbidden', 'unknown-locale']);
    expect(hasErrors(analysis)).toBe(true);
  });

  it('is deterministic: the output does not depend on the input order', () => {
    const inputs = [...demoContent, ...src('pages', 'foo.mdx', 'foo/bar.mdx', 'Foo.mdx'), ...src('blog', 'a/b.mdx')];
    const reversed = [...inputs].reverse();
    const rotated = [...inputs.slice(5), ...inputs.slice(0, 5)];

    // Precondition: the permutations differ from the original order.
    expect(reversed).not.toEqual(inputs);
    expect(rotated).not.toEqual(inputs);
    expect(runReserving(reversed)).toEqual(runReserving(inputs));
    expect(runReserving(rotated)).toEqual(runReserving(inputs));
  });

  it('detects URL collisions according to the URL strategy', () => {
    // A collection without locale part: `en/x.mdx` is the default-locale (fr) route `/en/x`.
    const docs = defineCollection({ entry: 'doc', base: '', grammar: [segment('section'), slug()] });
    const sources = [...src('docs', 'en/x.mdx'), ...src('pages', 'en/x.mdx')];

    const codes = (urls: UrlBuilder) =>
      analyze({ locales, collections: { ...focused, docs }, sources, urls }).diagnostics.map((d) => d.code);

    // Implicit default locale: fr `/en/x` and en `/x` both give `/en/x`.
    expect(codes(createUrlBuilder(locales))).toEqual(['url-collision', 'url-collision']);
    // Explicit default locale: `/fr/en/x` and `/en/x` no longer collide.
    expect(codes(createUrlBuilder(locales, { defaultLocale: 'explicit' }))).toEqual([]);
  });

  it('throws when the URL builder was created with other locales (broken caller contract)', () => {
    // One locale only, another default, another locale: each alone is enough. A copy of the same ones is not another.
    for (const [list, by] of [
      [['en'], 'en'],
      [['fr', 'en'], 'en'],
      [['fr', 'de'], 'fr'],
    ] as const) {
      const other = createUrlBuilder(defineLocales({ list, default: by }));

      expect(() => run(src('pages', 'x.mdx'), other)).toThrow(TypeError);
    }

    const copy = createUrlBuilder(defineLocales({ list: ['fr', 'en'], default: 'fr' }));

    expect(run(src('pages', 'x.mdx'), copy).diagnostics).toEqual([]);
  });

  it('ignores non-.mdx paths silently and throws on an unknown collection (broken caller contract)', () => {
    expect(run(src('pages', 'image.png', 'notes.md'))).toEqual({ entries: [], diagnostics: [] });
    expect(() => run(src('nope', 'x.mdx'))).toThrow(TypeError);
  });

  describe('strict translations', () => {
    const strictLocales = defineLocales({ list: ['fr', 'en'], default: 'fr', strict: true });

    const strictRun = (sources: readonly SourceInput[], collections = focused) =>
      analyze({ locales: strictLocales, collections, sources }).diagnostics.map((d) => [d.sourcePath, d.code, d.data]);

    it('reports each entry missing in a locale, on its default-locale version, with the file expected', () => {
      expect(
        strictRun([
          ...src('pages', 'index.mdx', 'en/index.mdx', 'guide/setup.md', 'en/only.mdx'),
          ...src('blog', 'patch-notes/bot/post-01.mdx'),
        ]),
      ).toEqual([
        [
          'patch-notes/bot/post-01.mdx',
          'missing-translation',
          { key: 'patch-notes/bot/post-01', locale: 'en', expected: 'patch-notes/bot/en/post-01.mdx' },
        ],
        ['en/only.mdx', 'missing-translation', { key: 'only', locale: 'fr', expected: 'only.mdx' }],
      ]);
    });

    it('keeps the versions that exist as entries', () => {
      const analysis = analyze({ locales: strictLocales, collections: focused, sources: src('pages', 'a.mdx') });

      expect(analysis.entries.map((e) => e.sourcePath)).toEqual(['a.mdx']);
      expect(hasErrors(analysis)).toBe(true);
    });

    it.each([
      ['lenient locales', locales, focused],
      [
        'a collection opting out',
        strictLocales,
        { ...focused, pages: defineCollection({ ...pages, reserved: [], strict: false }) },
      ],
    ])('reports nothing with %s', (_, declared, collections) => {
      expect(analyze({ locales: declared, collections, sources: src('pages', 'a.mdx') }).diagnostics).toEqual([]);
    });

    it('a collection opting in is strict under lenient locales', () => {
      const collections = { ...focused, pages: defineCollection({ ...pages, reserved: [], strict: true }) };

      expect(run(src('pages', 'a.mdx'), undefined, collections).diagnostics.map((d) => d.code)).toEqual([
        'missing-translation',
      ]);
    });
  });

  it('returns frozen data', () => {
    const analysis = runReserving([...demoContent, ...src('pages', 'foo.mdx', 'foo/bar.mdx')]);

    expect(Object.isFrozen(analysis)).toBe(true);
    expect(Object.isFrozen(analysis.entries)).toBe(true);
    expect(Object.isFrozen(analysis.diagnostics)).toBe(true);
    expect(analysis.diagnostics.every((d) => Object.isFrozen(d))).toBe(true);
  });

  it.each([{}, { defaultLocale: 'explicit' }, { trailingSlash: true }] as const)(
    'round trip path → descriptor → URL → descriptor, for %j @allure.label.severity:critical',
    (options: UrlOptions) => {
      const urls = createUrlBuilder(locales, options);
      const { entries } = runReserving(demoContent, urls);
      const byUrl = new Map(entries.map((entry) => [urls.url(entry), entry]));

      // URLs are unique, so the URL index resolves every entry back to itself.
      expect(byUrl.size).toBe(entries.length);

      for (const entry of entries) expect(byUrl.get(urls.url(entry))).toBe(entry);

      // Generator guarantee: some entries are not in the default locale and some routes differ from their path.
      expect(entries.some((entry) => entry.locale !== locales.default)).toBe(true);
      expect(entries.some((entry) => entry.route !== `/${entry.sourcePath.replace(/\.mdx$/, '')}`)).toBe(true);
    },
  );
});
