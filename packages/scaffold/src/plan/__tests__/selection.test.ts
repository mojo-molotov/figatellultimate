import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { defineFeature, defineFeatures } from '../../features/define.js';
import { PALETTES, PLACEHOLDER_ORIGIN, readSelection, THEMES, type SelectionInput } from '../selection.js';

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
      value: {
        name: 'my-site',
        features: ['blog', 'search'],
        locales: ['fr', 'en'],
        defaultLocale: 'fr',
        origin: PLACEHOLDER_ORIGIN,
        theme: 'centered',
        palette: 'maquis',
        notation: 'implicit',
      },
      warnings: [],
    });
  });

  it('reports every problem at once, each with its fix', () => {
    const result = readSelection(REGISTRY, {
      name: 'My Site',
      features: ['blgo', 'search'],
      locales: ['fr', 'EN'],
      defaultLocale: 'fe',
      origin: 'my-site.dev',
      theme: 'ful',
      palette: 'calanques',
      notation: 'explicite',
    });

    expect(result.ok).toBe(false);
    expect(result.ok ? [] : result.errors).toEqual([
      { code: 'invalid-project-name', data: { name: 'My Site' }, suggestions: ['my-site'] },
      { code: 'unknown-feature', data: { feature: 'blgo', known: ['pages', 'blog', 'search'] }, suggestions: ['blog'] },
      { code: 'invalid-locale', data: { locale: 'EN' }, suggestions: ['en'] },
      { code: 'unknown-default-locale', data: { locale: 'fe', locales: ['fr', 'EN'] }, suggestions: ['fr'] },
      { code: 'invalid-origin', data: { origin: 'my-site.dev' }, suggestions: ['https://my-site.dev'] },
      { code: 'unknown-theme', data: { theme: 'ful', known: THEMES }, suggestions: ['full'] },
      { code: 'unknown-palette', data: { palette: 'calanques', known: PALETTES }, suggestions: ['calanque'] },
      {
        code: 'unknown-notation',
        data: { notation: 'explicite', known: ['implicit', 'explicit'] },
        suggestions: ['explicit'],
      },
    ]);
  });

  it.each<[string, SelectionInput, string]>([
    ['maquis as a layout', { ...VALID, theme: 'maquis' }, 'unknown-theme'],
    ['scandola as a layout', { ...VALID, theme: 'scandola' }, 'unknown-theme'],
    ['no section', { ...VALID, features: ['search'] }, 'no-section'],
    ['no locale', { ...VALID, locales: [] }, 'no-locale'],
    ['a name npm refuses', { ...VALID, name: '_private' }, 'invalid-project-name'],
    ['a name too long for npm', { ...VALID, name: 'a'.repeat(215) }, 'invalid-project-name'],
    ['an origin with a path', { ...VALID, origin: 'https://my-site.dev/blog' }, 'invalid-origin'],
    ['an origin other than http or https', { ...VALID, origin: 'ftp://my-site.dev' }, 'invalid-origin'],
  ])('refuses %s', (_, input, code) => {
    const result = readSelection(REGISTRY, input);

    expect(result.ok ? [] : result.errors.map((error) => error.code)).toEqual([code]);
  });

  it('takes the theme’s own palette when none is given', () => {
    const result = readSelection(REGISTRY, { ...VALID, theme: 'full' });

    expect(result.ok ? [result.value.theme, result.value.palette] : []).toEqual(['full', 'scandola']);
  });

  it('keeps an origin as its bare form, without the trailing slash', () => {
    const result = readSelection(REGISTRY, { ...VALID, origin: 'https://My-Site.dev/' });

    expect(result.ok ? result.value.origin : undefined).toBe('https://my-site.dev');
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
          origin: fc.option(fc.oneof(fc.webUrl(), fc.string()), { nil: undefined }),
          theme: fc.option(fc.oneof(fc.constantFrom(...THEMES), fc.string()), { nil: undefined }),
          palette: fc.option(fc.oneof(fc.constantFrom(...PALETTES), fc.string()), { nil: undefined }),
          notation: fc.option(fc.oneof(fc.constantFrom('implicit', 'explicit'), fc.string()), { nil: undefined }),
        }),
        (input) => {
          const result = readSelection(REGISTRY, input);

          if (!result.ok) return result.errors.length > 0;

          const { value } = result;

          return (
            value.locales.length > 0 &&
            value.locales.includes(value.defaultLocale) &&
            value.features.some((id) => id === 'pages' || id === 'blog') &&
            new Set(value.features).size === value.features.length &&
            new URL(value.origin).origin === value.origin &&
            THEMES.includes(value.theme) &&
            PALETTES.includes(value.palette)
          );
        },
      ),
      {
        examples: [
          [
            {
              name: '',
              features: [],
              locales: [],
              defaultLocale: undefined,
              origin: undefined,
              theme: undefined,
              palette: undefined,
              notation: undefined,
            },
          ],
        ],
      },
    );
  });
});
