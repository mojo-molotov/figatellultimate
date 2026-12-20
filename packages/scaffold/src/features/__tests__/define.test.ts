import { describe, expect, it } from 'vitest';

import { defineFeature, defineFeatures, InvalidFeatureError } from '../define.js';
import type { Selection, FeatureSpec } from '../define.js';

const section = (id: string, more: Partial<FeatureSpec<string>> = {}): FeatureSpec<string> => ({
  id,
  kind: 'section',
  summary: `The ${id} section`,
  ...more,
});

describe('defineFeature', () => {
  it('fills the optional parts and freezes the feature', () => {
    const feature = defineFeature(section('blog'));

    expect(feature).toMatchObject({ id: 'blog', kind: 'section', requires: [], conflicts: [], dependencies: [] });
    expect(feature.files({ selection: SELECTION, has: () => false })).toEqual([]);
    expect(Object.isFrozen(feature)).toBe(true);
    expect(Object.isFrozen(feature.requires)).toBe(true);
  });

  it.each([
    ['an id that is not kebab-case', section('Blog')],
    ['an empty summary', section('blog', { summary: ' ' })],
    ['a feature requiring itself', section('blog', { requires: ['blog'] })],
    ['a feature conflicting with itself', section('blog', { conflicts: ['blog'] })],
    ['a dependency that is not a package name', section('blog', { dependencies: ['Not A Package'] })],
  ])('throws for %s', (_, spec) => {
    expect(() => defineFeature(spec)).toThrow(InvalidFeatureError);
  });
});

describe('defineFeatures', () => {
  it('keeps the order given and freezes the registry', () => {
    const registry = defineFeatures([defineFeature(section('pages')), defineFeature(section('blog'))]);

    expect(registry.list.map((feature) => feature.id)).toEqual(['pages', 'blog']);
    expect(Object.isFrozen(registry.list)).toBe(true);
  });

  it.each([
    ['two features with one id', [section('blog'), section('blog')]],
    ['a requirement nobody declares', [section('blog', { requires: ['messages'] })]],
    ['a conflict nobody declares', [section('blog', { conflicts: ['wiki'] })]],
    ['a cycle of requirements', [section('a', { requires: ['b'] }), section('b', { requires: ['a'] })]],
    ['a feature requiring what it conflicts with', [section('a', { requires: ['b'], conflicts: ['b'] }), section('b')]],
    [
      'a feature whose requirements conflict with each other',
      [section('a', { requires: ['b', 'c'] }), section('b', { conflicts: ['c'] }), section('c')],
    ],
  ])('throws for %s', (_, specs) => {
    expect(() => defineFeatures(specs.map((spec) => defineFeature(spec)))).toThrow(InvalidFeatureError);
  });
});

const SELECTION = {
  name: 'my-site',
  features: ['blog'],
  locales: ['fr'],
  defaultLocale: 'fr',
  origin: 'https://example.com',
  theme: 'centered',
  palette: 'maquis',
  notation: 'implicit',
} as const satisfies Selection;
