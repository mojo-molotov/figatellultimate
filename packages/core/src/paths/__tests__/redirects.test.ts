import { describe, expect, it } from 'vitest';

import {
  findUnredirectedRenames,
  formatRedirectsFile,
  formatVercelRedirects,
  validateRedirects,
} from '../redirects.js';

describe('validateRedirects', () => {
  it('accepts valid internal and external redirects targeting live URLs', () => {
    expect(
      validateRedirects(
        [
          { from: '/old', to: '/new' },
          { from: '/docs', to: 'https://example.org/docs' },
        ],
        ['/new'],
      ),
    ).toEqual([]);
  });

  it.each([
    ['a page sent to itself without its slash', [['/about/', '/about']], ['loop']],
    ['a page sent to itself with a slash', [['/about', '/about/']], ['loop']],
    ['a page sent to itself with a query', [['/about', '/about?from=old']], ['loop']],
    [
      'a loop through a slash',
      [
        ['/a', '/b/'],
        ['/b', '/a/'],
      ],
      ['loop', 'loop'],
    ],
    [
      'a chain through a slash',
      [
        ['/a', '/b/'],
        ['/b', '/ok'],
      ],
      ['chain'],
    ],
    [
      'a source written with and without its slash',
      [
        ['/old', '/ok'],
        ['/old/', '/ok/'],
      ],
      ['duplicate'],
    ],
    ['a source with a query', [['/?p=123', '/ok']], ['invalid']],
    ['a source with a fragment', [['/old#part', '/ok']], ['invalid']],
    ['a target with a query', [['/old', '/ok?from=old']], []],
  ] as const)('compares addresses as a host matches them: %s', (_case, table, kinds) => {
    const issues = validateRedirects(
      table.map(([from, to]) => ({ from, to })),
      ['/ok', '/about'],
    );

    expect(issues.map(({ kind }) => kind)).toEqual(kinds);
  });

  it('detects invalid paths, duplicate sources, self-loops, multi-hop cycles, chains, and missing targets', () => {
    const issues = validateRedirects(
      [
        { from: 'no-slash', to: '/ok' },
        { from: '/dup', to: '/ok' },
        { from: '/dup', to: '/other' },
        { from: '/self', to: '/self' },
        { from: '/a', to: '/b' },
        { from: '/b', to: '/a' },
        { from: '/start', to: '/mid' },
        { from: '/mid', to: '/ok' },
        { from: '/broken', to: '/missing' },
      ],
      ['/ok'],
    );

    expect(issues.map((issue) => [issue.kind, issue.from])).toEqual([
      ['invalid', 'no-slash'],
      ['duplicate', '/dup'],
      ['loop', '/self'],
      ['loop', '/a'],
      ['loop', '/b'],
      ['chain', '/start'],
      ['missing-target', '/broken'],
    ]);
    expect(Object.isFrozen(issues)).toBe(true);
  });
});

describe('findUnredirectedRenames', () => {
  it('reports only actual renames absent from the redirect table', () => {
    const missing = findUnredirectedRenames(
      [
        { from: '/same', to: '/same' },
        { from: '/covered', to: '/new-covered' },
        { from: '/slashed/', to: '/new-slashed/' },
        { from: '/old-post', to: '/new-post' },
      ],
      [
        { from: '/covered', to: '/new-covered' },
        { from: '/slashed', to: '/new-slashed/' },
      ],
    );

    expect(missing).toEqual([{ from: '/old-post', to: '/new-post' }]);
    expect(Object.isFrozen(missing)).toBe(true);
  });
});

describe('redirect hosting formatters', () => {
  const table = [
    { from: '/old-a', to: '/new-a' },
    { from: '/old-b', to: '/new-b' },
  ];

  it('formats Netlify / Cloudflare _redirects text', () => {
    expect(formatRedirectsFile([])).toBe('');
    expect(formatRedirectsFile(table)).toBe('/old-a /new-a 301\n/old-b /new-b 301\n');
    expect(formatRedirectsFile(table, 308)).toBe('/old-a /new-a 308\n/old-b /new-b 308\n');
  });

  it('formats vercel.json redirects entries', () => {
    const rules = formatVercelRedirects(table);

    expect(rules).toEqual([
      { source: '/old-a', destination: '/new-a', permanent: true },
      { source: '/old-b', destination: '/new-b', permanent: true },
    ]);
    expect(Object.isFrozen(rules)).toBe(true);
  });
});
