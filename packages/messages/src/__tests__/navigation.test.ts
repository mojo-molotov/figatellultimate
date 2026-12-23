import { defineLocales, defineTaxonomy, type TermPages } from '@figatellultimate/core';
import { describe, expect, it } from 'vitest';

import { analyzeMessages, checkNavigationLabels, checkTermListMessages } from '../index.js';

const locales = defineLocales({ list: ['fr', 'en'], default: 'fr' });

const { model } = analyzeMessages({
  locales,
  tree: { content: {}, taxonomies: {} },
  modules: {
    'fr.ts': { nav: { blog: 'Blog', docs: 'Docs' } },
    'en.ts': { nav: { blog: 'Blog', docs: 'Docs' } },
  },
});

describe('checkNavigationLabels', () => {
  it('accepts labels that are messages of the reference locale @allure.label.tag:navigation', () => {
    expect(checkNavigationLabels(model, [{ collection: 'pages', depth: 0, label: 'nav.blog' }], 'fr')).toEqual([]);
    expect(checkNavigationLabels(model, [{ collection: 'pages', depth: 0 }], 'fr')).toEqual([]);
  });

  it('reports an unknown label in the default locale’s module, with suggestions @allure.label.tag:navigation', () => {
    expect(checkNavigationLabels(model, [{ collection: 'pages', depth: 0, label: 'nav.blgo' }], 'fr')).toEqual([
      {
        code: 'unknown-navigation-label',
        severity: 'error',
        file: 'fr.ts',
        key: 'nav.blgo',
        data: { collection: 'pages' },
        suggestions: ['nav.blog'],
      },
    ]);
  });

  it('a group is not a label: it must lead to a message @allure.label.tag:navigation', () => {
    expect(checkNavigationLabels(model, [{ collection: 'pages', depth: 0, label: 'nav' }], 'fr')).toHaveLength(1);
  });
});

describe('checkTermListMessages', () => {
  const check = (root: TermPages['root']) =>
    checkTermListMessages(
      model,
      { tags: defineTaxonomy(['bot'], { pages: { base: 'tags', ...(root === undefined ? {} : { root }) } }) },
      'fr',
    );

  it.each<[string, TermPages['root']]>([
    ['no list', undefined],
    ['a list without a text', 'list'],
    ['a page of the site', 'own'],
    ['texts that are messages', { title: 'nav.blog', description: 'nav.docs' }],
  ])('has nothing to say of %s', (_, root) => {
    expect(check(root)).toEqual([]);
  });

  it('reports each text that is not a message, with suggestions', () => {
    expect(check({ title: 'nav', description: 'nav.dosc' })).toMatchObject([
      { code: 'unknown-term-list-message', key: 'nav', file: 'fr.ts', data: { taxonomy: 'tags', field: 'title' } },
      { key: 'nav.dosc', data: { field: 'description' }, suggestions: ['nav.docs'] },
    ]);
  });
});
