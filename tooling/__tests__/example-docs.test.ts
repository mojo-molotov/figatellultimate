/**
 * The example's documentation (the `docs` folders of `examples/next/content/pages`, in every language) stays true to
 * the code it describes. Every package, entry, export, generated module and command it names exists (`namedApi`,
 * `tooling/named-api.ts`, shared with the agent skills). Every meta description stays within 160 characters, the length
 * search engines show before cutting it.
 *
 * Key design decisions:
 *     - No page links another page of the documentation: each stands alone, saying the one fact it needs where a
 *       link would send the reader elsewhere. Code blocks aside, which show code, not links.
 *     - Every snippet of a file opens on a comment naming that file with its path (`// lib/site.ts`, `# content/…`
 *       under an MDX frontmatter's `---`): a reader copies it into the right file without guessing. Commands,
 *       terminal views and trees (`sh`, `text`) are no file and name none.
 *
 * Limitations: what the prose says of an option or a behavior is not checked; the names alone are.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { namedApi } from '../named-api.ts';

const EXAMPLE = join(import.meta.dirname, '..', '..', 'examples', 'next');
const PAGES = join(EXAMPLE, 'content', 'pages');

/** The example's collections: each has its generated module (`#figatellultimate/blog`). */
const configSource = readFileSync(join(EXAMPLE, 'figatellultimate.config.ts'), 'utf8');

const collections = [
  ...new Set([
    ...[...configSource.matchAll(/^ {4}(\w+): (?:defineCollection|pagesCollection|landingPagesCollection)\(/gm)].map(
      ([, name]) => name ?? '',
    ),
    ...(configSource.includes('blogPreset(') ? ['blog'] : []),
  ]),
];

const pages = readdirSync(PAGES, { recursive: true, encoding: 'utf8' })
  .filter((path) => /(^|\/)docs\/[^/]+\.mdx$/.test(path.split('\\').join('/')))
  .map((path) => ({ path: path.split('\\').join('/'), text: readFileSync(join(PAGES, path), 'utf8') }));

describe("the example's documentation", () => {
  it('has its pages in every language: the documentation read', () => {
    // Precondition: the pages and the collections were found.
    expect(pages.filter((page) => page.path.startsWith('docs/')).length).toBeGreaterThan(5);
    expect(pages.filter((page) => page.path.startsWith('en/docs/')).length).toBeGreaterThan(5);
    expect(collections).toContain('blog');
  });

  it.each(pages)('$path: its meta description fits in 160 characters', ({ text }) => {
    const description = /^metadescription: '(.*)'$/m.exec(text)?.[1];

    expect(description).toBeDefined();
    expect((description ?? '').length).toBeLessThanOrEqual(160);
  });

  it.each(pages)('$path: every package, entry, export, generated module and command it names exists', ({ text }) => {
    // `#figatellultimate/*` is the alias itself.
    expect(namedApi(text, [...collections, '*']).missing).toEqual([]);
  });

  it.each(pages)('$path: names the file of every snippet on its first line, with its path', ({ text }) => {
    const unnamed = [...text.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].flatMap(([, language = '', body = '']) => {
      if (['', 'sh', 'bash', 'text'].includes(language)) return [];

      const lines = body.split('\n');
      const first = (lines[0] === '---' ? lines[1] : lines[0]) ?? '';

      return /^(?:\/\/|\/\*|\{\/\*|#|<!--) ?[\w@.[\]-]+(?:\/[\w@.[\]-]+)*\.\w+/.test(first) ? [] : [first];
    });

    expect(unnamed).toEqual([]);
  });

  it.each(pages)('$path: links no other page of the documentation', ({ text }) => {
    const prose = text.replace(/^```[\s\S]*?^```/gm, '');

    expect(prose.match(/\]\((?:\.{1,2}\/|\/(?:en\/)?docs)[^)]*\)|href="\/(?:en\/)?docs[^"]*"/g) ?? []).toEqual([]);
  });
});
