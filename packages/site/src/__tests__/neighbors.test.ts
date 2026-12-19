import { describe, expect, it } from 'vitest';

import { neighborsOf, sectionPagesOf, type NavigationNode } from '../index.js';

const entry = (url: string, title: string): NavigationNode => ({ kind: 'entry', url, title, key: url.slice(1) });

const ITEMS: readonly NavigationNode[] = [
  entry('/', 'Accueil'),
  {
    kind: 'section',
    label: 'content.pages.docs.$.title',
    url: '/docs',
    children: [
      entry('/docs/quick-start', 'Démarrage rapide'),
      entry('/docs/installation', 'Installation'),
      {
        kind: 'section',
        label: 'content.pages.docs.deep.$.title',
        url: '/docs/deep',
        children: [entry('/docs/deep/inner', 'Au fond')],
      },
      entry('/docs/configuration', 'Configuration'),
    ],
  },
];

describe('neighborsOf', () => {
  it('gives the entries around a page in its section and its place among them, in the navigation order, subsections skipped @allure.label.tag:navigation', () => {
    expect(neighborsOf(ITEMS, '/docs/installation')).toEqual({
      previous: { url: '/docs/quick-start', title: 'Démarrage rapide' },
      next: { url: '/docs/configuration', title: 'Configuration' },
      progress: { position: 2, total: 3 },
    });
    expect(neighborsOf(ITEMS, '/docs/configuration').progress).toEqual({ position: 3, total: 3 });
  });

  it('gives nothing past either end, nor a neighbor from another section @allure.label.tag:navigation', () => {
    expect(neighborsOf(ITEMS, '/docs/quick-start')).toEqual({
      previous: undefined,
      next: { url: '/docs/installation', title: 'Installation' },
      progress: { position: 1, total: 3 },
    });
    expect(neighborsOf(ITEMS, '/docs/configuration').next).toBeUndefined();
    expect(neighborsOf(ITEMS, '/docs/deep/inner')).toEqual({
      previous: undefined,
      next: undefined,
      progress: { position: 1, total: 1 },
    });
  });

  it('gives nothing for a page the navigation does not list @allure.label.tag:navigation', () => {
    expect(neighborsOf(ITEMS, '/elsewhere')).toEqual({ previous: undefined, next: undefined, progress: undefined });
  });
});

describe('sectionPagesOf', () => {
  it('gives the section holding a page: its label, its URL and its pages in reading order, subsections skipped @allure.label.tag:navigation', () => {
    expect(sectionPagesOf(ITEMS, '/docs/installation')).toEqual({
      label: 'content.pages.docs.$.title',
      url: '/docs',
      pages: [
        { url: '/docs/quick-start', title: 'Démarrage rapide' },
        { url: '/docs/installation', title: 'Installation' },
        { url: '/docs/configuration', title: 'Configuration' },
      ],
    });
    expect(sectionPagesOf(ITEMS, '/docs/deep/inner')).toEqual({
      label: 'content.pages.docs.deep.$.title',
      url: '/docs/deep',
      pages: [{ url: '/docs/deep/inner', title: 'Au fond' }],
    });
  });

  it('gives nothing for a page outside every section, or one the navigation does not list @allure.label.tag:navigation', () => {
    expect(sectionPagesOf(ITEMS, '/')).toBeUndefined();
    expect(sectionPagesOf(ITEMS, '/docs')).toBeUndefined();
    expect(sectionPagesOf(ITEMS, '/elsewhere')).toBeUndefined();
  });
});
