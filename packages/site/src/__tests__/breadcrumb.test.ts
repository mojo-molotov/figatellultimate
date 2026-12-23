import { describe, expect, it } from 'vitest';

import { breadcrumbOf, formatTrail, parseTrail, translatedBreadcrumbListOf, type NavigationNode } from '../index.js';

const ITEMS: readonly NavigationNode[] = [
  { kind: 'entry', url: '/', title: 'Accueil', key: '' },
  {
    kind: 'section',
    label: 'content.pages.docs.$.title',
    url: '/docs',
    children: [{ kind: 'entry', url: '/docs/setup', title: 'Installation', key: 'docs/setup' }],
  },
  {
    kind: 'section',
    label: 'nav.blog',
    children: [
      {
        kind: 'section',
        label: 'content.blog.news.$.title',
        children: [{ kind: 'section', label: 'content.blog.news.bot.$.title', url: '/blog/news/bot', children: [] }],
      },
    ],
  },
];

const picture = (crumbs: ReturnType<typeof breadcrumbOf>): string[] =>
  crumbs.map((c) => `${c.label}${c.url === undefined ? '' : ` → ${c.url}`}${c.current ? ' (current)' : ''}`);

describe('breadcrumbOf', () => {
  it('goes from the home down to a listed page @allure.label.tag:navigation', () => {
    expect(picture(breadcrumbOf(ITEMS, '/docs/setup'))).toEqual([
      'Accueil → /',
      'content.pages.docs.$.title → /docs',
      'Installation → /docs/setup (current)',
    ]);
  });

  it('a section page is the last step, sections without a page are text @allure.label.tag:navigation', () => {
    expect(picture(breadcrumbOf(ITEMS, '/blog/news/bot'))).toEqual([
      'Accueil → /',
      'nav.blog',
      'content.blog.news.$.title',
      'content.blog.news.bot.$.title → /blog/news/bot (current)',
    ]);
  });

  it('hangs a page the navigation does not list from the deepest section holding it, then its title @allure.label.tag:navigation', () => {
    expect(picture(breadcrumbOf(ITEMS, '/blog/news/bot/post-01', 'Le bot démarre'))).toEqual([
      'Accueil → /',
      'nav.blog',
      'content.blog.news.$.title',
      'content.blog.news.bot.$.title → /blog/news/bot',
      'Le bot démarre → /blog/news/bot/post-01 (current)',
    ]);
  });

  it('is the home alone on the home page, and never matches a section by a mere prefix of its name @allure.label.tag:navigation', () => {
    expect(picture(breadcrumbOf(ITEMS, '/'))).toEqual(['Accueil → / (current)']);
    // `/docsy` is not under `/docs`.
    expect(picture(breadcrumbOf(ITEMS, '/docsy', 'Docsy'))).toEqual(['Accueil → /', 'Docsy → /docsy (current)']);
    expect(picture(breadcrumbOf(ITEMS, '/tags/guide', 'Guide', { url: '/tags', title: 'Tags' }))).toEqual([
      'Accueil → /',
      'Tags → /tags',
      'Guide → /tags/guide (current)',
    ]);
  });

  it('matches unlisted descendants when section URLs carry a trailing slash @allure.label.tag:navigation', () => {
    const slashed = [
      { kind: 'entry' as const, url: '/', title: 'Accueil', key: '' },
      { kind: 'section' as const, label: 'nav.blog', url: '/blog/', children: [] },
    ];

    expect(picture(breadcrumbOf(slashed, '/blog/post-01/', 'Post 1'))).toEqual([
      'Accueil → /',
      'nav.blog → /blog/',
      'Post 1 → /blog/post-01/ (current)',
    ]);
  });
});

describe('formatTrail and parseTrail', () => {
  const labels: Readonly<Record<string, string>> = {
    'nav.blog': 'Blog',
    'content.blog.news.$.title': 'Actualités',
    'content.blog.news.bot.$.title': 'Bot',
  };

  const t = (key: string): string => labels[key] ?? key;

  it('drops the home and current step, translates message keys, and round-trips in LTR and RTL @allure.label.tag:navigation', () => {
    const crumbs = breadcrumbOf(ITEMS, '/blog/news/bot/post-01', 'Le bot démarre');
    const ltr = formatTrail(crumbs, t, 'ltr');
    const rtl = formatTrail(crumbs, t, 'rtl');

    expect(ltr).toBe('Blog › Actualités › Bot');
    expect(rtl).toBe('Blog ‹ Actualités ‹ Bot');
    expect(parseTrail(ltr)).toEqual(['Blog', 'Actualités', 'Bot']);
    expect(parseTrail(rtl)).toEqual(['Blog', 'Actualités', 'Bot']);
  });

  it('returns undefined when no intermediate step remains or when parsing an empty trail @allure.label.tag:navigation', () => {
    expect(formatTrail(breadcrumbOf(ITEMS, '/'), t)).toBeUndefined();
    expect(formatTrail(breadcrumbOf(ITEMS, '/docs'), t)).toBeUndefined();
    expect(parseTrail(undefined)).toBeUndefined();
    expect(parseTrail('')).toBeUndefined();
  });

  it('builds a translated BreadcrumbList JSON-LD directly from a navigation tree @allure.label.tag:navigation', () => {
    const data = translatedBreadcrumbListOf(
      ITEMS,
      '/blog/news/bot/post-01',
      t,
      { origin: 'https://example.com', defaultLocale: 'fr' },
      'Le bot démarre',
    );

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://example.com/' },
        { '@type': 'ListItem', position: 2, name: 'Blog' },
        { '@type': 'ListItem', position: 3, name: 'Actualités' },
        { '@type': 'ListItem', position: 4, name: 'Bot', item: 'https://example.com/blog/news/bot' },
        { '@type': 'ListItem', position: 5, name: 'Le bot démarre', item: 'https://example.com/blog/news/bot/post-01' },
      ],
    });
  });
});
