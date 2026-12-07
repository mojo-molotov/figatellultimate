import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { defineFeature, defineFeatures } from '../../features/define.js';
import { readSelection, type SelectionInput } from '../selection.js';

const REGISTRY = defineFeatures([
  defineFeature({ id: 'pages', kind: 'section', summary: 'Free pages' }),
  defineFeature({ id: 'blog', kind: 'section', summary: 'A blog' }),
  defineFeature({ id: 'search', kind: 'addon', summary: 'Local search' }),
]);

const VALID: SelectionInput = { name: 'my-site', features: ['blog'], locales: ['fr', 'en'] };

describe('readSelection', () => {
  it('takes the first locale as the default, drops duplicates and keeps the registry order', () => {
    const result = readSelection(REGISTRY, {
      ...VALID,
      features: ['search', 'blog', 'search'],
      locales: ['fr', 'en', 'fr'],
    });

    expect(result).toEqual({
      ok: true,
      value: { name: 'my-site', features: ['blog', 'search'], locales: ['fr', 'en'], defaultLocale: 'fr' },
      warnings: [],
    });
  });

  it('reports every problem at once, each with its fix', () => {
    const result = readSelection(REGISTRY, {
      name: 'My Site',
      features: ['blgo', 'search'],
      locales: ['fr', 'EN'],
      defaultLocale: 'fe',
    });

    expect(result.ok).toBe(false);
    expect(result.ok ? [] : result.errors).toEqual([
      { code: 'invalid-project-name', data: { name: 'My Site' }, suggestions: ['my-site'] },
      { code: 'unknown-feature', data: { feature: 'blgo', known: ['pages', 'blog', 'search'] }, suggestions: ['blog'] },
      { code: 'invalid-locale', data: { locale: 'EN' }, suggestions: ['en'] },
      { code: 'unknown-default-locale', data: { locale: 'fe', locales: ['fr', 'EN'] }, suggestions: ['fr'] },
    ]);
  });

  it.each<[string, SelectionInput, string]>([
    ['no section', { ...VALID, features: ['search'] }, 'no-section'],
    ['no locale', { ...VALID, locales: [] }, 'no-locale'],
    ['a name npm refuses', { ...VALID, name: '_private' }, 'invalid-project-name'],
    ['a name too long for npm', { ...VALID, name: 'a'.repeat(215) }, 'invalid-project-name'],
  ])('refuses %s', (_, input, code) => {
    const result = readSelection(REGISTRY, input);

    expect(result.ok ? [] : result.errors.map((error) => error.code)).toEqual([code]);
  });

  it('accepts a scoped package name', () => {
    expect(readSelection(REGISTRY, { ...VALID, name: '@acme/site' }).ok).toBe(true);
  });

  it('answers any input with a valid selection or diagnostics, never a throw', () => {
    fc.assert(
      fc.property(
        fc.record({
          name: fc.string(),
          features: fc.array(fc.oneof(fc.constantFrom('pages', 'blog', 'search'), fc.string())),
          locales: fc.array(fc.oneof(fc.constantFrom('fr', 'en', 'pt-br'), fc.string())),
          defaultLocale: fc.option(fc.string(), { nil: undefined }),
        }),
        (input) => {
          const result = readSelection(REGISTRY, input);

          if (!result.ok) return result.errors.length > 0;

          const { value } = result;

          return (
            value.locales.length > 0 &&
            value.locales.includes(value.defaultLocale) &&
            value.features.some((id) => id === 'pages' || id === 'blog') &&
            new Set(value.features).size === value.features.length
          );
        },
      ),
      { examples: [[{ name: '', features: [], locales: [], defaultLocale: undefined }]] },
    );
  });
});
