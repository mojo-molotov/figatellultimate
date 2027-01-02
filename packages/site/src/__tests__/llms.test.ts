import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import {
  createLlms,
  exposedMarkdownOf,
  exposedPagesOf,
  isLlmsExposed,
  llmsFullOf,
  llmsTxtOf,
  markdownRouteOf,
  markdownUrlOf,
  pageUrlOfMarkdown,
} from '../index.js';

const site = { origin: 'https://example.dev', defaultLocale: 'fr' };

describe('markdownUrlOf', () => {
  it.each([
    ['a page', '/docs/installation', '/docs/installation.md'],
    ['the home', '/', '/index.md'],
    ['a URL ending with a slash', '/docs/', '/docs/index.md'],
    ['an absolute URL', 'https://example.dev/en/docs/cli', 'https://example.dev/en/docs/cli.md'],
  ])('gives %s its Markdown version, as llms.txt asks', (_, url, markdown) => {
    expect(markdownUrlOf(url)).toBe(markdown);
  });
});

describe('pageUrlOfMarkdown', () => {
  it('gives back the page of every Markdown version: a round trip, the home and a folder’s slash included', () => {
    const segment = fc.stringMatching(/^[a-z0-9-]{1,8}$/).filter((part) => part !== 'index');

    fc.assert(
      fc.property(fc.array(segment, { maxLength: 4 }), fc.boolean(), (segments, slash) => {
        const url = segments.length === 0 ? '/' : `/${segments.join('/')}${slash ? '/' : ''}`;

        expect(pageUrlOfMarkdown(markdownUrlOf(url))).toBe(url);
      }),
      {
        examples: [
          [[], false],
          [['docs'], true],
          [['en', 'docs', 'cli'], false],
        ],
      },
    );
  });

  it.each(['/docs/cli', '/.md', '/docs/.md'])('gives nothing for %j, no Markdown version', (url) => {
    expect(pageUrlOfMarkdown(url)).toBeUndefined();
  });

  it.each([
    '/../secret.md',
    '/docs/%2e%2e/secret.md',
    '/docs/./cli.md',
    '//evil.com/cli.md',
    '/docs//cli.md',
    '/docs\\..\\secret.md',
    '/docs/cli?raw.md',
    '/docs/cli#top.md',
  ])('gives nothing for %j, which leaves the page it names @allure.label.severity:critical', (url) => {
    expect(pageUrlOfMarkdown(url)).toBeUndefined();
  });
});

describe('llmsTxtOf', () => {
  it('writes the H1, the summary, the details, the file lists and the optional ones, in the order the spec gives', () => {
    expect(
      llmsTxtOf({
        title: 'figatellultimate',
        summary: 'Du contenu MDX typé.',
        details: ['Les pages sont en Markdown.', 'Une par lien.'],
        sections: [
          {
            title: 'Documentation',
            links: [
              { title: 'Installation', url: '/docs/installation.md', notes: 'Ajouter les paquets.' },
              { title: 'CLI', url: '/docs/cli.md' },
            ],
          },
        ],
        optional: [{ title: 'Le blog', url: 'https://blog.example.dev/' }],
        site,
      }),
    ).toBe(
      [
        '# figatellultimate',
        '',
        '> Du contenu MDX typé.',
        '',
        'Les pages sont en Markdown.',
        '',
        'Une par lien.',
        '',
        '## Documentation',
        '',
        '- [Installation](https://example.dev/docs/installation.md): Ajouter les paquets.',
        '- [CLI](https://example.dev/docs/cli.md)',
        '',
        '## Optional',
        '',
        '- [Le blog](https://blog.example.dev/)',
        '',
      ].join('\n'),
    );
  });

  it('writes the H1 alone when nothing else is given: the only part the spec requires', () => {
    expect(llmsTxtOf({ title: 'figatellultimate', sections: [], site })).toBe('# figatellultimate\n');
  });

  it('throws on a blank title: the H1, the one part the spec requires, would say nothing', () => {
    expect(() => llmsTxtOf({ title: ' \n', sections: [], site })).toThrow(/title/);
  });

  it('reads with plain spaces, a machine reading it, whatever the typography of its texts', () => {
    const written = llmsTxtOf({
      title: 'Doc\u202f!',
      summary: 'Résumé\u00a0: court.',
      sections: [{ title: 'Pages', links: [{ title: 'Où\u202f?', url: '/a.md', notes: 'Note\u00a0: là.' }] }],
      site,
    });

    expect(written).not.toMatch(/[\u00a0\u202f]/);
    expect(written).toContain('- [Où ?](https://example.dev/a.md): Note : là.');
  });

  // The spec's grammar, line by line: an H1 first, then a summary, free text without headings, H2 file lists.
  const SPEC = [
    /^# \S.*$/,
    /^> \S.*$/,
    /^## \S.*$/,
    /^- \[(?:[^\\\]\n]|\\.)+\]\(\S+\)(?:: \S.*)?$/,
    /^(?!#|> |- \[)\S.*$/,
    /^$/,
  ];

  const line = fc.string({ unit: 'grapheme', minLength: 1, maxLength: 30 });
  // A title says something: a blank one throws (below).
  const named = line.filter((text) => text.trim() !== '');

  it('writes what the spec allows, whatever the titles, notes and texts hold (brackets, newlines, hashes)', () => {
    fc.assert(
      fc.property(
        named,
        fc.option(line, { nil: undefined }),
        fc.array(line, { maxLength: 3 }),
        fc.array(
          fc.record({
            title: named,
            links: fc.array(
              fc.record({
                title: line,
                url: fc.constantFrom('/a.md', '/b c.md'),
                notes: fc.option(line, { nil: undefined }),
              }),
              { maxLength: 3 },
            ),
          }),
          { maxLength: 3 },
        ),
        (title, summary, details, sections) => {
          const lines = llmsTxtOf({ title, summary, details, sections, site }).split('\n');

          // Precondition: the title gives a heading, whatever blank it holds.
          expect(lines[0]).toMatch(/^# /);

          for (const written of lines) expect(SPEC.some((rule) => rule.test(written))).toBe(true);

          expect(lines.filter((written) => written.startsWith('# '))).toHaveLength(1);
        },
      ),
    );
  });
});

describe('llmsFullOf', () => {
  it('writes the H1 and the summary, then every page after its source, in the given order', () => {
    expect(
      llmsFullOf({
        title: 'figatellultimate',
        summary: 'Toute la documentation\u00a0: une page après l’autre.',
        pages: [
          { url: '/docs/installation.md', markdown: '# Installation\n\nAjoutez la CLI.\n' },
          { url: '/docs/cli.md', markdown: '# CLI\n' },
        ],
        site,
      }),
    ).toBe(
      [
        '# figatellultimate',
        '',
        '> Toute la documentation : une page après l’autre.',
        '',
        '---',
        '',
        'Source: https://example.dev/docs/installation.md',
        '',
        '# Installation',
        '',
        'Ajoutez la CLI.',
        '',
        '---',
        '',
        'Source: https://example.dev/docs/cli.md',
        '',
        '# CLI',
        '',
      ].join('\n'),
    );
  });

  it('scopes colliding footnotes per page while leaving code, escapes, comments, URLs and shared citations untouched', () => {
    const output = llmsFullOf({
      title: 'figatellultimate',
      pages: [
        {
          url: '/a.md',
          markdown: [
            'Note[^Map] and `[^map]` and \\[^map] and [x](https://x.com/[^map]) and ![alt [^map]](https://x.com/a.png).',
            '<!-- [^map] -->',
            '```md',
            '[^map]',
            '[^map]: Fenced.',
            '```',
            '    [^map]: Indented code.',
            '    Still indented [^map].',
            '',
            'Shared[^citation-a].',
            '',
            '[^map]: Map of A.',
            '',
            '    Second paragraph citing [^map].',
            '[^p2-map]: Already on page one.',
            '[^citation-a]: Atlas',
          ].join('\n'),
        },
        {
          url: '/b.md',
          markdown: ['Note[^map] and shared[^citation-a].', '', '[^map]: Map of B.', '[^citation-a]: Atlas'].join('\n'),
        },
        {
          url: '/c.md',
          markdown: 'Literal undefined [^map] stays literal.\n',
        },
      ],
      site,
    });

    const [, pageA = '', pageB = '', pageC = ''] = output.split('\n---\n');

    expect(pageA).toContain(
      'Note[^p1-map] and `[^map]` and \\[^map] and [x](https://x.com/[^map]) and ![alt [^map]](https://x.com/a.png).',
    );
    expect(pageA).toContain('<!-- [^map] -->');
    expect(pageA).toContain('```md\n[^map]\n[^map]: Fenced.\n```');
    expect(pageA).toContain('    [^map]: Indented code.\n    Still indented [^map].');
    expect(pageA).toContain('[^p1-map]: Map of A.\n\n    Second paragraph citing [^p1-map].');
    expect(pageA).toContain('[^p2-map]: Already on page one.');
    expect(pageA).toContain('Shared[^citation-a].');
    expect(pageA).toContain('[^citation-a]: Atlas');

    // Page B avoids colliding with page A's pre-existing [^p2-map] and keeps shared bibliography citations.
    expect(pageB).toContain('Note[^p2-2-map] and shared[^citation-a].');
    expect(pageB).toContain('[^p2-2-map]: Map of B.');
    expect(pageB).toContain('[^citation-a]: Atlas');

    // Page C has no definition for [^map], so its literal text is untouched and cannot bind to page A or B.
    expect(pageC).toContain('Literal undefined [^map] stays literal.');
  });

  it('leaves non-colliding footnotes untouched and disambiguates differing citation-* definitions', () => {
    const output = llmsFullOf({
      title: 'figatellultimate',
      pages: [
        {
          url: '/a.md',
          markdown: 'Unique[^solo] and custom[^citation-a].\n\n[^solo]: Solo.\n[^citation-a]: Handwritten.\n',
        },
        { url: '/b.md', markdown: 'Source[^citation-a].\n\n[^citation-a]: Atlas\n' },
      ],
      site,
    });

    expect(output).toContain('Unique[^solo]');
    expect(output).toContain('[^solo]: Solo.');
    expect(output).toContain('custom[^p1-citation-a].');
    expect(output).toContain('[^p1-citation-a]: Handwritten.');
    expect(output).toContain('Source[^p2-citation-a].');
    expect(output).toContain('[^p2-citation-a]: Atlas');
  });

  it('handles tight definitions, code-span lines, reference links/images, nested code, lazy lines and deep quotes linearly', () => {
    const deepQuote = `${'> '.repeat(60)}x`;

    const output = llmsFullOf({
      title: 'figatellultimate',
      pages: [
        {
          url: '/a.md',
          markdown: [
            '`code`',
            '    See [^a] and [x] and ![alt [^a]][img].',
            '`x`[^a]: literal after inline code',
            'Paragraph line',
            '    [^a]: lazy continuation, not a definition',
            deepQuote,
            '',
            '[x]: https://example.com/[^a]',
            '[img]: https://example.com/a.png',
            '[^a]:Note A.',
            '',
            '        [^a]',
          ].join('\n'),
        },
        {
          url: '/b.md',
          markdown: 'See [^a].\n\n[^a]:Note B.\n',
        },
      ],
      site,
    });

    const [, pageA = '', pageB = ''] = output.split('\n---\n');

    expect(pageA).toContain('`code`\n    See [^p1-a] and [x] and ![alt [^a]][img].');
    expect(pageA).toContain('`x`[^p1-a]: literal after inline code');
    expect(pageA).toContain('Paragraph line\n    [^p1-a]: lazy continuation, not a definition');
    expect(pageA).toContain(deepQuote);
    expect(pageA).toContain('[x]: https://example.com/[^a]');
    expect(pageA).toContain('[^p1-a]:Note A.\n\n        [^a]');
    expect(pageB).toContain('See [^p2-a].\n\n[^p2-a]:Note B.');

    // Without a real footnote definition on page 1, inline code prefixes and lazy 4-space lines never become definitions.
    const noDef = llmsFullOf({
      title: 'figatellultimate',
      pages: [
        {
          url: '/a.md',
          markdown: '`x`[^a]: literal text\n\nParagraph line\n    [^a]: Not a def.\n',
        },
        {
          url: '/b.md',
          markdown: 'See [^a].\n\n[^a]: Note B.\n',
        },
      ],
      site,
    });

    const [, noDefA = '', noDefB = ''] = noDef.split('\n---\n');

    expect(noDefA).toContain('`x`[^a]: literal text');
    expect(noDefA).toContain('Paragraph line\n    [^a]: Not a def.');
    expect(noDefB).toContain('See [^p2-a].\n\n[^p2-a]: Note B.');
  });

  it('preserves inline image destinations/titles and rewrites footnotes in [Label]: prose lines', () => {
    const output = llmsFullOf({
      title: 'figatellultimate',
      pages: [
        {
          url: '/a.md',
          markdown: [
            '![alt [^a]](https://x.com/[^a].png "title [^a]") and ![](https://x.com/[^a].png).',
            '[![nested [^a]](https://x.com/[^a].png)](https://x.com/[^a])',
            '[Note]: This explains [^a].',
            'Paragraph line',
            '[Note]: [^a]',
            '',
            '[ref]: https://example.com/[^a] "ref [^a]"',
            '[^a]: Note A.',
          ].join('\n'),
        },
        {
          url: '/b.md',
          markdown: 'See [^a].\n\n[^a]: Note B.\n',
        },
      ],
      site,
    });

    const [, pageA = '', pageB = ''] = output.split('\n---\n');

    expect(pageA).toContain('![alt [^a]](https://x.com/[^a].png "title [^a]") and ![](https://x.com/[^a].png).');
    expect(pageA).toContain('[![nested [^a]](https://x.com/[^a].png)](https://x.com/[^a])');
    expect(pageA).toContain('[Note]: This explains [^p1-a].');
    expect(pageA).toContain('Paragraph line\n[Note]: [^p1-a]');
    expect(pageA).toContain('[ref]: https://example.com/[^a] "ref [^a]"');
    expect(pageA).toContain('[^p1-a]: Note A.');
    expect(pageB).toContain('See [^p2-a].\n\n[^p2-a]: Note B.');

    // A prose [Note]: line mentioning an undefined [^a] still prevents Page 2 from keeping bare [^a].
    const crossPage = llmsFullOf({
      title: 'figatellultimate',
      pages: [
        { url: '/a.md', markdown: '[Note]: Literal [^a] without definition.\n' },
        { url: '/b.md', markdown: 'See [^a].\n\n[^a]: Note B.\n' },
      ],
      site,
    });

    const [, crossA = '', crossB = ''] = crossPage.split('\n---\n');

    expect(crossA).toContain('[Note]: Literal [^a] without definition.');
    expect(crossB).toContain('See [^p2-a].\n\n[^p2-a]: Note B.');
  });
});

describe('isLlmsExposed and exposedPagesOf', () => {
  const urls = [
    { url: '/docs/cli', locale: 'fr', collection: 'pages', key: 'docs/cli', alternates: {}, llms: true },
    { url: '/docs/intro', locale: 'fr', collection: 'pages', key: 'docs/intro', alternates: {}, llms: true },
    { url: '/docs/beta', locale: 'fr', collection: 'pages', key: 'docs/beta', alternates: {}, llms: true },
    { url: '/docs', locale: 'fr', collection: 'pages', key: 'docs', alternates: {}, llms: false },
    { url: '/en/docs/cli', locale: 'en', collection: 'pages', key: 'docs/cli', alternates: {}, llms: true },
  ];

  const entries = new Map([
    ['/docs/cli', { url: '/docs/cli', data: { title: 'CLI', desc: 'Commands', order: 2 }, body: '# CLI' }],
    ['/docs/intro', { url: '/docs/intro', data: { title: 'Intro', order: 1 }, body: '# Intro' }],
    ['/docs/beta', { url: '/docs/beta', data: { title: 'Beta', desc: ' ' }, body: '# Beta' }],
    // Found too, so that what leaves them out is their language and their exposure.
    ['/docs', { url: '/docs', data: { title: 'Docs' }, body: '# Docs' }],
    ['/en/docs/cli', { url: '/en/docs/cli', data: { title: 'CLI' }, body: '# CLI in English' }],
  ]);

  it('checks whether a URL is exposed to LLMs @allure.label.severity:critical', () => {
    expect(isLlmsExposed(urls, '/docs/cli')).toBe(true);
    expect(isLlmsExposed(urls, '/docs')).toBe(false);
    expect(isLlmsExposed(urls, '/unknown')).toBe(false);
  });

  it('collects a locale’s exposed pages sorted by order then title, converting Markdown', async () => {
    const url = '/docs/untitled';
    const untitled = { url, data: { title: '' }, body: 'Text' };

    const pages = await exposedPagesOf({
      urls: [...urls, { url, locale: 'fr', collection: 'pages', key: 'docs/untitled', alternates: {}, llms: true }],
      locale: 'fr',
      find: (asked) => {
        const entry = asked === url ? untitled : entries.get(asked);

        return Promise.resolve(entry === undefined ? undefined : { kind: 'entry', collection: 'pages', entry });
      },
      fields: { pages: { title: 'title', description: 'desc', order: 'order' } },
      toMarkdown: (body) => `${body}\n`,
    });

    // An empty text is no text: the URL names the page, and there is no description.
    expect(pages).toEqual([
      { url: '/docs/intro', title: 'Intro', markdown: '# Intro\n' },
      { url: '/docs/cli', title: 'CLI', description: 'Commands', markdown: '# CLI\n' },
      { url: '/docs/untitled', title: '/docs/untitled', markdown: 'Text\n' },
      { url: '/docs/beta', title: 'Beta', markdown: '# Beta\n' },
    ]);
    expect(Object.isFrozen(pages)).toBe(true);
  });

  it('loads one exposed page’s Markdown and returns undefined when unexposed or absent', async () => {
    const find = (url: string) => {
      const entry = entries.get(url);

      return Promise.resolve(entry === undefined ? undefined : { kind: 'entry' as const, collection: 'pages', entry });
    };

    expect(await exposedMarkdownOf({ urls, url: '/docs/cli', find, toMarkdown: (body) => `${body}\n` })).toBe(
      '# CLI\n',
    );

    const bound = createLlms({
      urls,
      find,
      fields: { pages: { title: 'title', description: 'desc', order: 'order' } },
      toMarkdown: (body) => `${body}\n`,
    });

    expect(bound.isExposed('/docs/cli')).toBe(true);
    expect(await bound.exposedMarkdownOf('/docs/cli')).toBe('# CLI\n');
    expect((await bound.exposedPagesOf('fr')).map((page) => page.url)).toEqual([
      '/docs/intro',
      '/docs/cli',
      '/docs/beta',
    ]);
    expect(await exposedMarkdownOf({ urls, url: '/docs', find, toMarkdown: (body) => `${body}\n` })).toBeUndefined();
    expect(await exposedMarkdownOf({ urls, url: '/unknown', find, toMarkdown: (body) => `${body}\n` })).toBeUndefined();
  });

  it('exposes nothing of a term found without its texts, as the generated lookup gives it', async () => {
    const options = {
      urls: [{ url: '/tags/a', locale: 'fr', collection: 'tags', key: 'a', alternates: {}, llms: true }],
      find: () => Promise.resolve({ kind: 'term', term: { term: 'a', entries: [{ item: { url: '/docs/cli' } }] } }),
      toMarkdown: (body: string) => body,
    };

    expect(await exposedMarkdownOf({ ...options, url: '/tags/a' })).toBeUndefined();
    expect(await exposedPagesOf({ ...options, locale: 'fr', fields: {} })).toEqual([]);
  });

  it('writes an exposed term’s page as the list of its entries, after the entries themselves', async () => {
    const tag = { url: '/tags/a', locale: 'fr', collection: 'tags', key: 'a', alternates: {}, llms: true };

    const bound = createLlms({
      urls: [tag, ...urls],
      find: (url) => {
        const entry = entries.get(url);

        if (url === tag.url)
          return Promise.resolve({
            kind: 'term',
            term: { title: 'A tag', description: '# About it', entries: ['/docs/cli', '/docs/hidden', '/docs/gone'] },
          });

        if (url === '/docs/hidden')
          return Promise.resolve({
            kind: 'entry',
            collection: 'pages',
            entry: { url, data: { title: 'Hidden [x]' }, body: '' },
          });

        return Promise.resolve(entry === undefined ? undefined : { kind: 'entry', collection: 'pages', entry });
      },
      fields: { pages: { title: 'title', description: 'desc', order: 'order' } },
      toMarkdown: (body) => body,
    });

    // The entry exposed is linked by its Markdown, the other by its page; one not found is left out.
    const markdown = '# A tag\n\n\\# About it\n\n- [CLI](/docs/cli.md): Commands\n- [Hidden \\[x\\]](/docs/hidden)\n';

    expect(await bound.exposedMarkdownOf(tag.url)).toBe(markdown);

    // A description left empty is no paragraph.
    const undescribed = { title: 'A tag', description: ' ', entries: [] };

    expect(
      await exposedMarkdownOf({
        urls: [tag],
        url: tag.url,
        find: () => Promise.resolve({ kind: 'term', term: undescribed }),
        toMarkdown: (body) => body,
      }),
    ).toBe('# A tag\n\n\n');

    const pages = await bound.exposedPagesOf('fr');

    expect(pages.map((page) => page.url)).toEqual(['/docs/intro', '/docs/cli', '/docs/beta', '/tags/a']);
    expect(pages.at(-1)).toEqual({ url: '/tags/a', title: 'A tag', description: '# About it', markdown });
  });

  it('writes an exposed list of terms as its terms, each by its Markdown when it is exposed too', async () => {
    const at = { locale: 'fr', collection: 'tags', key: '', alternates: {}, llms: true };

    const options = {
      urls: [
        { ...at, url: '/tags' },
        { ...at, url: '/tags/a', key: 'a' },
      ],
      find: (url: string) =>
        Promise.resolve(
          url === '/tags'
            ? {
                kind: 'terms',
                list: {
                  title: 'Tags',
                  terms: [
                    { title: 'A', url: '/tags/a' },
                    { title: 'B', url: '/tags/b' },
                  ],
                },
              }
            : undefined,
        ),
      toMarkdown: (body: string) => body,
    };

    const markdown = '# Tags\n\n- [A](/tags/a.md)\n- [B](/tags/b)\n';

    expect(await exposedMarkdownOf({ ...options, url: '/tags' })).toBe(markdown);
    expect(await exposedPagesOf({ ...options, locale: 'fr', fields: {} })).toEqual([
      { url: '/tags', title: 'Tags', markdown },
    ]);
  });

  it('maps a page URL to its internal locale-prefixed Markdown route', () => {
    const options = { locales: ['fr', 'en'], defaultLocale: 'fr' };

    expect(markdownRouteOf('/docs/cli', options)).toBe('/fr/llms/docs/cli');
    expect(markdownRouteOf('/', options)).toBe('/fr/llms');
    expect(markdownRouteOf('/en/docs/cli', options)).toBe('/en/llms/docs/cli');
    expect(markdownRouteOf('/en', options)).toBe('/en/llms');
    expect(markdownRouteOf('/docs/cli', { ...options, base: '/md/' })).toBe('/fr/md/docs/cli');
    expect(markdownRouteOf('/docs/cli', { ...options, base: '/' })).toBe('/fr/docs/cli');
  });
});
