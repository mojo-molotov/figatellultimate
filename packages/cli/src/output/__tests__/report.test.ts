import type { Diagnostic } from '@figatellultimate/core';
import type { MessageDiagnostic } from '@figatellultimate/messages';
import { describe, expect, it } from 'vitest';

import { countDiagnostics, explain, explainMessage, fresh, problemsOf, reported, reportLines } from '../report.js';

const base = { severity: 'error', collection: 'blog', suggestions: [] } as const;

const missingTitle = (sourcePath: string): Diagnostic => ({
  ...base,
  code: 'missing-frontmatter-field',
  sourcePath,
  data: { field: 'title' },
});

describe('report', () => {
  it('distinguishes a missing anchor from a missing page', () => {
    expect(
      explain({
        code: 'dead-link',
        severity: 'warning',
        collection: 'blog',
        sourcePath: 'news.mdx',
        data: { link: '/docs#instal', fragment: 'instal' },
        suggestions: ['#install'],
      }),
    ).toEqual({
      message: 'the link to "/docs#instal" points to a missing anchor',
      hint: 'did you mean "#install"?',
    });
  });

  it('explains a diagnostic with where, why and how to fix it', () => {
    expect(
      explain({
        ...base,
        code: 'unknown-locale',
        sourcePath: 'a/b/drafts/x.mdx',
        data: { folder: 'drafts', locales: ['fr', 'en'] },
      }),
    ).toEqual({
      message: 'folder "drafts" is not a declared locale (fr, en)',
      hint: 'move the file out of it; drafts are marked with `draft: true`, not with a folder',
    });
    expect(
      explain({
        ...base,
        code: 'unknown-taxonomy-term',
        sourcePath: 'x.mdx',
        data: { field: 'tags', taxonomy: 'tags', term: 'cell' },
        suggestions: ['cello'],
      }).hint,
    ).toBe('did you mean "cello"?');
    // It holds only letters and dashes: reciting the rule would not say what is wrong.
    expect(
      explain({
        ...base,
        code: 'invalid-name',
        sourcePath: '-start.mdx',
        data: { name: '-start', part: 'slug' },
        suggestions: ['start'],
      }),
    ).toEqual({
      message: 'file name "-start" starts with a dash: a letter or a digit comes first',
      hint: 'rename it to "start"',
    });
  });

  it.each([
    ['series', 'references', '`references` names the field "series", which files write and the schema leaves out'],
    [
      'draft',
      'draft',
      '`draft` names the field "draft", which files write and the schema leaves out: drafts are published',
    ],
  ])('explains a field the schema leaves out, and where to declare it: %s', (field, option, message) => {
    expect(
      explain({ ...base, severity: 'warning', code: 'stripped-field', sourcePath: null, data: { option, field } }),
    ).toEqual({ message, hint: `declare "${field}" in the collection's schema, in content-collections.ts` });
  });

  it("names the file of the tags' list, whatever ends the site's addresses", () => {
    for (const url of ['/tags', '/tags/'])
      expect(
        explain({
          ...base,
          severity: 'warning',
          code: 'own-root',
          sourcePath: null,
          data: { url, taxonomy: 'tags', base: 'tags', declared: 'list', found: null },
        }).hint,
      ).toContain('`app/[locale]/tags/page.tsx`');
  });

  it("explains a page another route's prefix takes: where it is served, by which route, and the two ways out", () => {
    const shadowed = explain({
      ...base,
      collection: 'pages',
      code: 'route-shadowed',
      sourcePath: 'blog/about.mdx',
      data: { url: '/blog/about', route: '', shadowedBy: 'blog' },
    });

    expect(shadowed.message).toBe(
      'this file is served at /blog/about, under the prefix of the "blog" route: that route answers it, and does not know it (a 404)',
    );
    expect(shadowed.hint).toBe(
      'move this file out of "/blog", or give its collection another base; with one route serving every page, set `splitRoutes: false`',
    );

    // The tags' pages come with `blogPreset`, asked for by nobody: how to have none, or move them.
    expect(
      explain({
        ...base,
        collection: 'pages',
        code: 'route-shadowed',
        sourcePath: 'tags.mdx',
        data: { url: '/tags', route: '', shadowedBy: 'tags' },
      }).hint,
    ).toContain("the blog's tag pages: `pages: { base: '…' }` in `blogPreset`'s `tags` moves them, `pages: false`");
  });

  it.each([
    [
      'one page written in two formats, side by side: choose one',
      'docs/tailwind.md',
      ['docs/tailwind.mdx'],
      'this page is written twice, side by side: tailwind.md and tailwind.mdx',
      'choose one of the two formats and remove the other file, or rename it if it is another page',
    ],
    [
      'a file and the index of the folder of its name: the same entry',
      'docs/tailwind.md',
      ['docs/tailwind/index.mdx'],
      'this file and docs/tailwind/index.mdx are the same entry',
      'rename or remove one of them',
    ],
  ])('explains two files giving one entry, %s', (_, sourcePath, others, message, hint) => {
    expect(
      explain({ ...base, code: 'key-collision', sourcePath, data: { key: 'docs/tailwind', locale: 'fr', others } }),
    ).toEqual({ message, hint });
  });

  it('explains a migration target that changes the entry’s identity', () => {
    expect(
      explain({
        ...base,
        code: 'migration-identity',
        sourcePath: 'en/guide.mdx',
        data: {
          expected: { locale: 'fr', key: 'en/guide', route: '/en/guide', segments: { path: 'en' } },
          found: { locale: 'en', key: 'guide', route: '/guide', segments: { path: '' } },
        },
      }),
    ).toEqual({
      message: 'the migrated file reparses as "en/guide" instead of "fr/en/guide"',
      hint: 'rename the file or adjust the locale notation so migration preserves its identity',
    });
  });

  it('explains a missing translation: the locale missing, the file to write, and how to opt out', () => {
    expect(
      explain({
        ...base,
        code: 'missing-translation',
        sourcePath: 'tech/ts/intro.mdx',
        data: { key: 'tech/ts/intro', locale: 'en', expected: 'tech/ts/en/intro.mdx' },
      }),
    ).toEqual({
      message: 'this entry has no "en" version, and translations are strict',
      hint: 'write tech/ts/en/intro.mdx, or set `strict: false` on the collection',
    });
  });

  it('explains how to fix an explicit related entry missing from the target locale', () => {
    expect(
      explain({
        ...base,
        code: 'unknown-related-entry',
        sourcePath: 'en/a.mdx',
        data: { field: 'related', key: 'cat/sub/b', locale: 'en', target: 'blog', reason: 'untranslated' },
      }),
    ).toEqual({
      message: 'related entry "cat/sub/b" has no "en" version in this build',
      hint: 'add its en version, or choose another key',
    });
  });

  it.each([
    ['content/pages/blog', 'content/pages', 'is inside the one of "pages"', '"content/blog" next to "content/pages"'],
    ['content/pages/pages', 'content/pages', 'is inside the one of "pages"', 'its own folder, side by side'],
    ['content/pages', 'content/pages', 'read the same folder, "content/pages"', 'its own folder, side by side'],
  ])('explains two collections whose folders hold one another: %s in %s', (directory, otherDirectory, why, fix) => {
    const { message, hint } = explain({
      ...base,
      code: 'nested-directories',
      collection: 'blog',
      sourcePath: null,
      data: { directory, other: 'pages', otherDirectory },
    });

    expect(message).toContain(why);
    expect(hint).toContain(fix);
  });

  it('names the missing MDX component module and where to fix it', () => {
    expect(
      explain({
        ...base,
        collection: 'mdx',
        code: 'missing-mdx-component',
        sourcePath: null,
        data: { component: 'Questions', from: './components/missing' },
      }),
    ).toEqual({
      message: 'MDX component "Questions" points to missing module "./components/missing"',
      hint: 'create the module, or fix `mdx.clientComponents.Questions` in figatellultimate.config.ts',
    });
  });

  it('explains how to replace MDX ESM and computed component props', () => {
    expect(
      explain({
        ...base,
        code: 'unsupported-mdx-esm',
        sourcePath: 'a.mdx',
        data: { kind: 'import' },
      }),
    ).toEqual({
      message: 'MDX imports are not supported: content must stay static',
      hint: 'declare components in `mdx.clientComponents` and use their tags directly',
    });
    expect(
      explain({
        ...base,
        code: 'unsupported-mdx-prop',
        sourcePath: 'a.mdx',
        data: { component: 'Chart', property: 'value' },
      }).message,
    ).toBe('prop "value" of <Chart> must evaluate to JSON data or undefined');
  });

  it('summarizes a problem repeated in many files once, and groups the others by file', () => {
    const diagnostics: Diagnostic[] = [
      missingTitle('a.mdx'),
      missingTitle('b.mdx'),
      missingTitle('c.mdx'),
      { ...base, code: 'index-forbidden', sourcePath: 'cat/index.mdx', data: { under: 'category' } },
      { ...base, code: 'invalid-draft-flag', sourcePath: 'cat/index.mdx', data: { field: 'draft' } },
    ];

    expect(reportLines(diagnostics, { blog: 'content/blog' })).toEqual([
      '✖ 3 files: required frontmatter field "title" is missing  [missing-frontmatter-field]',
      '    → add `title:` to the frontmatter',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#missing-frontmatter-field',
      '    · content/blog/a.mdx',
      '    · content/blog/b.mdx',
      '    · content/blog/c.mdx',
      'content/blog/cat/index.mdx',
      '  ✖ index.mdx is not allowed directly under a category  [index-forbidden]',
      '    → give the file a regular name',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#index-forbidden',
      '  ✖ field "draft" must be true or false  [invalid-draft-flag]',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#invalid-draft-flag',
    ]);
    expect(countDiagnostics(diagnostics)).toEqual({ errors: 5, warnings: 0, infos: 0, files: 4 });
  });

  it('shows again every error, and only the warnings and infos the previous run did not report', () => {
    const error = missingTitle('a.mdx');

    const unusedReservation = (pattern: string): Diagnostic => ({
      ...base,
      severity: 'warning',
      code: 'unused-reservation',
      sourcePath: null,
      data: { pattern },
    });

    const warning = unusedReservation('pricing');
    const seen = unusedReservation('lp/*');
    const previous = reported([error, seen], []);

    // Precondition: the previous run reported the error as well, and its warning is remembered.
    expect(previous.size).toBe(1);
    expect(fresh([error, warning, seen], previous)).toEqual([error, warning]);
  });
});

describe('report: messages', () => {
  const missing = (file: string): MessageDiagnostic => ({
    code: 'missing-message',
    severity: 'error',
    file,
    key: 'content.blog.patch-notes.dashboard',
    data: { expected: 'group' },
    suggestions: [],
  });

  it('marks an info apart from the problems, counted on its own: a folder shows its newest entry’s image', () => {
    const info = (path: string, fallback: 'newest-entry' | 'none'): Diagnostic => ({
      code: 'folder-image-fallback',
      severity: 'info',
      collection: 'blog',
      sourcePath: null,
      data: { path, fallback },
      suggestions: [],
    });

    const diagnostics = [info('maquis/corsicamon', 'newest-entry'), info('news', 'none')];

    expect(reportLines(diagnostics, { blog: 'content/blog' })).toEqual([
      'blog (collection)',
      '  ℹ the folder "maquis/corsicamon" shows its newest entry\'s image: none declared in folderPages.images  [folder-image-fallback]',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#folder-image-fallback',
      '  ℹ the folder "news" shows no image: none declared in folderPages.images, and its entries have no image field  [folder-image-fallback]',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#folder-image-fallback',
    ]);
    expect(countDiagnostics(diagnostics)).toEqual({ errors: 0, warnings: 0, infos: 2, files: 1 });
  });

  it('reports noindex info reminders for collections, taxonomies and entries', () => {
    const diagnostics: Diagnostic[] = [
      {
        code: 'taxonomy-noindex',
        severity: 'info',
        collection: 'authors',
        sourcePath: null,
        data: { base: 'authors' },
        suggestions: [],
      },
      {
        code: 'collection-noindex',
        severity: 'info',
        collection: 'blog',
        sourcePath: null,
        data: { entries: 4, optedIn: 1 },
        suggestions: [],
      },
      {
        code: 'entry-noindex',
        severity: 'info',
        collection: 'pages',
        sourcePath: 'archive.mdx',
        data: { directives: 'noindex' },
        suggestions: [],
      },
      {
        code: 'indexing-mismatch',
        severity: 'warning',
        collection: 'pages',
        sourcePath: 'en/about.mdx',
        data: { indexed: ['fr'], noindex: ['en'] },
        suggestions: [],
      },
    ];

    expect(reportLines(diagnostics, { blog: 'content/blog', pages: 'content/pages' })).toEqual([
      'authors (taxonomy)',
      '  ℹ taxonomy pages under /authors have indexed: false — marked noindex and omitted from sitemap  [taxonomy-noindex]',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#taxonomy-noindex',
      'blog (collection)',
      '  ℹ "blog" has indexed: false: search engines are asked not to index 4 of its entries, left out of the sitemap and llms.txt (1 indexed all the same, with noindex: false)  [collection-noindex]',
      '    → to have an entry indexed, write noindex: false in its frontmatter (the field the collection declares in metadata.noindex)',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#collection-noindex',
      'content/pages/archive.mdx',
      '  ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]',
      '    → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#entry-noindex',
      'content/pages/en/about.mdx',
      '  ▲ search engines may index this page in fr, but not in en  [indexing-mismatch]',
      '    → give every language the same noindex, or the same robots',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#indexing-mismatch',
    ]);
    expect(countDiagnostics(diagnostics)).toEqual({ errors: 0, warnings: 1, infos: 3, files: 4 });
  });

  it('says which of two treatments a page with its original elsewhere gets, and how to choose the other', () => {
    const at = { collection: 'blog', sourcePath: 'news/launch.mdx', suggestions: [] };

    const diagnostics: readonly Diagnostic[] = [
      { ...at, code: 'canonical-elsewhere', severity: 'info', data: { treatment: 'canonical' } },
      { ...at, code: 'canonical-elsewhere', severity: 'info', data: { treatment: 'noindex' } },
      {
        ...at,
        code: 'unknown-canonical',
        severity: 'error',
        data: { field: 'canonical', url: '/blog/news/lanch' },
        suggestions: ['/blog/news/launch'],
      },
    ];

    expect(reportLines(diagnostics, { blog: 'content/blog' })).toEqual([
      'content/blog/news/launch.mdx',
      '  ℹ names another address as its original — search engines are sent there, the sitemap leaves it out  [canonical-elsewhere]',
      '    → they may ignore this hint: to keep the page out of their results for certain, mark it noindex',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#canonical-elsewhere',
      '  ℹ names another address as its original — hidden by noindex, so its canonical is not announced  [canonical-elsewhere]',
      '    → to send search engines to the original instead, remove noindex',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#canonical-elsewhere',
      '  ✖ field "canonical" names "/blog/news/lanch" as the original, but no page of this site has this address  [unknown-canonical]',
      '    → did you mean "/blog/news/launch"?',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#unknown-canonical',
    ]);
  });

  it('names what a problem is about: a collection, a taxonomy, or neither when it is the configuration', () => {
    const at = { sourcePath: null, suggestions: [] };

    const diagnostics: readonly Diagnostic[] = [
      { ...at, code: 'taxonomy-noindex', severity: 'info', collection: 'authors', data: { base: 'authors' } },
      {
        ...at,
        code: 'own-root',
        severity: 'warning',
        collection: 'tags',
        data: { url: '/tags', taxonomy: 'tags', base: 'tags', declared: 'own', found: null },
      },
      {
        ...at,
        code: 'route-shadowed',
        severity: 'error',
        collection: 'series',
        data: {
          url: '/series',
          route: '',
          shadowedBy: 'series',
          folder: '[locale]/series/[[...url]]',
          taxonomy: 'series',
        },
      },
      {
        ...at,
        code: 'route-shadowed',
        severity: 'error',
        collection: 'genres',
        data: { url: '/genres/jazz', route: 'genres', shadowedBy: 'genres/jazz', taxonomy: 'genres' },
      },
      {
        ...at,
        code: 'missing-mdx-component',
        severity: 'error',
        collection: 'mdx',
        data: { component: 'Questions', from: './missing' },
      },
      {
        ...at,
        code: 'invalid-redirect',
        severity: 'error',
        collection: 'redirects',
        sourcePath: 'redirects.json',
        data: { problem: 'loop', from: '/a', to: '/a', end: null },
      },
      { ...at, code: 'collection-noindex', severity: 'info', collection: 'blog', data: { entries: 4, optedIn: 0 } },
      {
        ...at,
        code: 'invalid-draft-flag',
        severity: 'error',
        collection: 'blog',
        sourcePath: 'x.mdx',
        data: { field: 'draft' },
      },
    ];

    expect(problemsOf(diagnostics, {}).map(({ code, collection, taxonomy }) => [code, collection, taxonomy])).toEqual([
      ['taxonomy-noindex', undefined, 'authors'],
      ['own-root', undefined, 'tags'],
      ['route-shadowed', undefined, 'series'],
      ['route-shadowed', undefined, 'genres'],
      ['missing-mdx-component', undefined, undefined],
      ['invalid-redirect', undefined, undefined],
      ['collection-noindex', 'blog', undefined],
      ['invalid-draft-flag', 'blog', undefined],
    ]);

    expect(reportLines(diagnostics, {}).filter((line) => !line.startsWith(' '))).toEqual([
      'authors (taxonomy)',
      'tags (taxonomy)',
      'series (taxonomy)',
      'genres (taxonomy)',
      'the configuration',
      'redirects.json',
      'blog (collection)',
      'blog/x.mdx',
    ]);
  });

  it('explains message diagnostics, with content-specific advice', () => {
    expect(explainMessage(missing('en.ts'))).toEqual({
      message: '"content.blog.patch-notes.dashboard" is missing (a group of messages)',
      hint: 'the content requires it in every locale: translate the folder or term',
    });
    expect(
      explainMessage({
        code: 'unknown-message',
        severity: 'error',
        file: 'en.ts',
        key: 'home.welcom',
        data: { against: 'reference' },
        suggestions: ['home.welcome'],
      }).hint,
    ).toBe('did you mean "home.welcome"?');
  });

  it('reports message diagnostics next to content ones, located in the messages folder', () => {
    const content: Diagnostic = { ...base, code: 'invalid-draft-flag', sourcePath: 'x.mdx', data: { field: 'draft' } };
    const messages = { diagnostics: [missing('fr.ts'), missing('en.ts'), missing('ar.ts')], directory: 'i18n' };

    expect(reportLines([content], { blog: 'content/blog' }, undefined, messages)).toEqual([
      '✖ 3 files: "content.blog.patch-notes.dashboard" is missing (a group of messages)  [missing-message]',
      '    → the content requires it in every locale: translate the folder or term',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#missing-message',
      '    · i18n/fr.ts',
      '    · i18n/en.ts',
      '    · i18n/ar.ts',
      'content/blog/x.mdx',
      '  ✖ field "draft" must be true or false  [invalid-draft-flag]',
      '    https://figatellultimate.vercel.app/en/docs/diagnostics#invalid-draft-flag',
    ]);
    expect(countDiagnostics([content], messages.diagnostics)).toEqual({ errors: 4, warnings: 0, infos: 0, files: 4 });
  });
});
