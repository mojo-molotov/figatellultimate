import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { workspaceSourceAliases, workspaceSources } from '../sources.ts';

const ROOT = join(import.meta.dirname, '..', '..');

describe('the workspace sources of the tests', () => {
  it.each([
    ['@figatellultimate/core', join('packages', 'core', 'src', 'index.ts')],
    ['@figatellultimate/next16/kit', join('packages', 'next16', 'src', 'kit', 'index.ts')],
    ['#kit/lists', join('packages', 'next16', 'src', 'kit', 'lists.ts')],
    ['@figatellultimate/content-collections/config', join('packages', 'content-collections', 'src', 'config.ts')],
  ])('resolves %s to its source', (id, source) => {
    expect(workspaceSources(ROOT).get(id)).toBe(join(ROOT, source));
  });

  it('leaves to Vite what is not a workspace entry: a dependency, a relative path, a manifest', () => {
    const aliases = workspaceSourceAliases(ROOT);
    const ids = ['valibot', './index.js', '@figatellultimate/core/package.json', '@figatellultimate/corex'];

    // Precondition: the aliases match the entries themselves.
    expect(aliases.some(({ find }) => find.test('@figatellultimate/core'))).toBe(true);

    for (const id of ids) expect(aliases.filter(({ find }) => find.test(id))).toEqual([]);
  });
});
