import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { defineFeature, defineFeatures, type Feature, type FeatureSpec } from '../../features/define.js';
import { InvalidPlanError, resolve } from '../resolve.js';
import type { SelectionInput } from '../selection.js';

const VERSIONS = { '@figatellultimate/site': '0.1.0', 'next-intl': '4.15.1', pagefind: '1.5.0', valibot: '1.5.0' };

const REGISTRY = defineFeatures([
  defineFeature({
    id: 'messages',
    kind: 'addon',
    summary: 'Translated interface texts',
    dependencies: ['next-intl'],
    files: ({ selection }) => selection.locales.map((locale) => ({ path: `messages/${locale}.ts`, content: '{}' })),
  }),
  defineFeature({
    id: 'blog',
    kind: 'section',
    summary: 'A blog',
    requires: ['messages'],
    dependencies: ['@figatellultimate/site'],
    devDependencies: ['valibot'],
    files: ({ has }) => [{ path: 'content/blog/hello.mdx', content: has('search') ? 'searchable' : 'plain' }],
    edits: () => [{ kind: 'statement', file: 'messages/fr.ts', code: '// blog' }],
  }),
  defineFeature({ id: 'wiki', kind: 'section', summary: 'A wiki', conflicts: ['blog'] }),
  defineFeature({
    id: 'search',
    kind: 'addon',
    summary: 'Local search',
    dependencies: ['pagefind', 'valibot'],
    scripts: () => ({ search: 'node scripts/search.ts' }),
  }),
]);

const INPUT: SelectionInput = { name: 'my-site', features: ['search', 'blog'], locales: ['fr', 'en'] };

describe('resolve', () => {
  it('adds what the chosen features require, before them, and gathers their files and dependencies', () => {
    const result = resolve(REGISTRY, INPUT, VERSIONS);

    expect(result.ok).toBe(true);
    expect(result.ok ? result.value : undefined).toEqual({
      selection: {
        name: 'my-site',
        features: ['blog', 'search'],
        locales: ['fr', 'en'],
        defaultLocale: 'fr',
        origin: 'https://example.com',
        theme: 'centered',
        palette: 'maquis',
        notation: 'implicit',
      },
      features: ['messages', 'blog', 'search'],
      implied: [{ feature: 'messages', by: 'blog' }],
      // a package both features need is a dependency, never also a dev dependency
      dependencies: { '@figatellultimate/site': '0.1.0', 'next-intl': '4.15.1', pagefind: '1.5.0', valibot: '1.5.0' },
      devDependencies: {},
      files: [
        { path: 'content/blog/hello.mdx', content: 'searchable', feature: 'blog' },
        { path: 'messages/en.ts', content: '{}', feature: 'messages' },
        { path: 'messages/fr.ts', content: '{}', feature: 'messages' },
      ],
      edits: [{ kind: 'statement', file: 'messages/fr.ts', code: '// blog', feature: 'blog' }],
      scripts: [{ name: 'search', command: 'node scripts/search.ts', feature: 'search' }],
    });
  });

  it('reports two chosen features that conflict', () => {
    const result = resolve(REGISTRY, { ...INPUT, features: ['blog', 'wiki'] }, VERSIONS);

    expect(result.ok ? [] : result.errors).toEqual([
      { code: 'conflicting-features', data: { feature: 'wiki', other: 'blog' }, suggestions: [] },
    ]);
  });

  it('reports the selection’s problems before resolving anything', () => {
    const result = resolve(REGISTRY, { ...INPUT, name: 'My Site', features: ['blog', 'wiki'] }, VERSIONS);

    expect(result.ok ? [] : result.errors.map((error) => error.code)).toEqual(['invalid-project-name']);
  });

  it.each<[string, Feature, Readonly<Record<string, string>>]>([
    ['a file path outside the project', file('../outside.ts'), VERSIONS],
    ['an absolute file path', file('/etc/hosts'), VERSIONS],
    ['a Windows file path', file('app\\page.tsx'), VERSIONS],
    [
      'an edit outside the project',
      defineFeature({ ...base('extra'), edits: () => [{ kind: 'statement', file: '../outside.ts', code: '' }] }),
      VERSIONS,
    ],
    ['a dependency without a version', defineFeature({ ...base('extra'), dependencies: ['left-pad'] }), VERSIONS],
  ])('throws for %s, a mistake of the registry', (_, extra, versions) => {
    const registry = defineFeatures([...REGISTRY.list, extra]);

    expect(() => resolve(registry, { ...INPUT, features: ['blog', 'extra'] }, versions)).toThrow(InvalidPlanError);
  });

  it('throws when two features declare one script, a mistake of the registry', () => {
    const registry = defineFeatures([
      ...REGISTRY.list,
      defineFeature({ ...base('extra'), scripts: () => ({ search: 'pagefind' }) }),
    ]);

    expect(() => resolve(registry, { ...INPUT, features: ['blog', 'search', 'extra'] }, VERSIONS)).toThrow(
      InvalidPlanError,
    );
  });

  it('throws when two features write one file, a mistake of the registry', () => {
    const registry = defineFeatures([...REGISTRY.list, file('messages/fr.ts')]);

    expect(() => resolve(registry, { ...INPUT, features: ['blog', 'extra'] }, VERSIONS)).toThrow(InvalidPlanError);
  });

  it('gives a plan honoring every requirement and conflict, with edits in the features’ order, for any choice', () => {
    fc.assert(
      fc.property(registries, fc.array(fc.nat()), (registry, picks) => {
        const ids = registry.list.map((feature) => feature.id);
        const features = picks.map((pick) => ids[pick % ids.length] ?? '');
        const result = resolve(registry, { name: 'site', features, locales: ['fr'] }, versionsOf(registry));

        if (!result.ok) {
          return result.errors.every((error) => error.code === 'conflicting-features' || error.code === 'no-section');
        }

        const plan = result.value;
        const position = new Map(plan.features.map((id, index) => [id, index]));
        const byId = new Map(registry.list.map((feature) => [feature.id, feature]));

        return (
          features.every((id) => position.has(id)) &&
          plan.features.every((id) =>
            (byId.get(id)?.requires ?? []).every(
              (required) => (position.get(required) ?? Infinity) < (position.get(id) ?? -1),
            ),
          ) &&
          plan.features.every((id) => (byId.get(id)?.conflicts ?? []).every((other) => !position.has(other))) &&
          plan.implied.every(({ feature, by }) => !features.includes(feature) && position.has(by)) &&
          plan.implied.length === plan.features.filter((id) => !features.includes(id)).length &&
          plan.files.every((planned, index) => index === 0 || (plan.files[index - 1]?.path ?? '') < planned.path) &&
          plan.edits.map((edit) => edit.feature).join() === plan.features.join()
        );
      }),
    );
  });
});

function base(id: string): FeatureSpec<string> {
  return { id, kind: 'addon', summary: `The ${id} feature` };
}

function file(path: string): Feature {
  return defineFeature({ ...base('extra'), files: () => [{ path, content: '' }] });
}

/** Registries of up to eight features: requirements point to earlier ones (no cycle), conflicts keep every feature choosable. */
const registries = fc
  .array(
    fc.record({
      kind: fc.constantFrom<'section' | 'addon'>('section', 'addon'),
      requires: fc.uniqueArray(fc.nat({ max: 7 }), { maxLength: 3 }),
      conflicts: fc.uniqueArray(fc.nat({ max: 7 }), { maxLength: 2 }),
      dependencies: fc.uniqueArray(fc.constantFrom('a', 'b', 'c', 'd'), { maxLength: 2 }),
    }),
    { minLength: 1, maxLength: 8 },
  )
  .map((drafts) => {
    const id = (index: number): string => `f${String(index)}`;
    const requires = drafts.map((draft, index) => draft.requires.filter((target) => target < index));

    const closure = (index: number): Set<number> => {
      const seen = new Set<number>([index]);
      const stack = [index];

      while (stack.length > 0) {
        for (const next of requires[stack.pop() ?? 0] ?? []) {
          if (!seen.has(next)) {
            seen.add(next);
            stack.push(next);
          }
        }
      }

      return seen;
    };

    const closures = drafts.map((_, index) => closure(index));

    // A conflict is kept only when no feature needs both ends: otherwise that feature could never be chosen.
    const conflicts = drafts.map((draft, index) =>
      draft.conflicts.filter(
        (other) =>
          other !== index && other < drafts.length && !closures.some((reach) => reach.has(index) && reach.has(other)),
      ),
    );

    return defineFeatures(
      drafts.map((draft, index) =>
        defineFeature({
          id: id(index),
          kind: draft.kind,
          summary: `Feature ${String(index)}`,
          requires: (requires[index] ?? []).map(id),
          conflicts: (conflicts[index] ?? []).map(id),
          dependencies: draft.dependencies,
          files: () => [{ path: `${id(index)}/index.ts`, content: id(index) }],
          edits: () => [{ kind: 'statement', file: 'index.ts', code: `// ${id(index)}` }],
        }),
      ),
    );
  });

function versionsOf(registry: { readonly list: readonly Feature[] }): Record<string, string> {
  return Object.fromEntries(registry.list.flatMap((feature) => feature.dependencies.map((name) => [name, '1.0.0'])));
}
