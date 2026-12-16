/**
 * The tests' resolution of workspace packages to their sources: Vite aliases read from each manifest's
 * `@figatellultimate/source` export, in place of a resolve condition.
 *
 *     test ── import '@figatellultimate/core' ──> Vite (an alias) ──> packages/core/src/index.ts
 *     tool from node_modules (Content Collections) ── import ──> Node ──> packages/…/dist   (built by Turborepo)
 *
 * Key design decisions:
 *     - Aliases rather than `ssr.resolve.conditions`: vitest passes those conditions on to Node (`--conditions`), so a
 *       third-party tool loading a disposable project's config (Content Collections, from `node_modules`) would get
 *       TypeScript sources Node cannot run (their imports end in `.js`). Here Vite alone sees the sources, and such a
 *       tool gets the built package, as a user's project does; the tests that need it build it first (`turbo.json`).
 *     - Read from the manifests, never a list kept by hand: a new package or entry resolves at once, and so does a
 *       package's own `imports` (`#kit/lists`), whose names are then unique in the workspace.
 *
 * Invariants, checked by `__tests__/sources.test.ts`:
 *     - A package and each of its entries resolve to their `@figatellultimate/source` file; anything else is left to
 *       Vite's resolver.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Every workspace entry (`@figatellultimate/core`, `@figatellultimate/next16/kit`) and its source file. */
export function workspaceSources(root: string): ReadonlyMap<string, string> {
  const sources = new Map<string, string>();

  for (const entry of readdirSync(join(root, 'packages'), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const directory = join(root, 'packages', entry.name);
    const manifest: unknown = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));

    if (typeof manifest !== 'object' || manifest === null || !('name' in manifest) || !('exports' in manifest))
      continue;

    const { name, exports } = manifest;
    const internal = 'imports' in manifest ? manifest.imports : undefined;

    if (typeof name !== 'string' || typeof exports !== 'object' || exports === null) continue;

    const entries: [string, unknown][] = [
      ...Object.entries(exports),
      ...Object.entries(typeof internal === 'object' && internal !== null ? internal : {}),
    ];

    for (const [subpath, conditions] of entries) {
      const source: unknown =
        typeof conditions === 'object' && conditions !== null && '@figatellultimate/source' in conditions
          ? conditions['@figatellultimate/source']
          : undefined;

      if (typeof source === 'string')
        sources.set(
          subpath === '.' ? name : subpath.startsWith('#') ? subpath : `${name}${subpath.slice(1)}`,
          join(directory, source),
        );
    }
  }

  return sources;
}

/** An exact Vite alias: a workspace entry and its source file. */
export interface SourceAlias {
  readonly find: RegExp;
  readonly replacement: string;
}

/**
 * Vite's aliases of the workspace entries to their sources, in tests: exact, so that a deeper path (a package's
 * `package.json`) is left to Vite.
 *
 * @param root - The repository's root.
 * @returns One alias per workspace entry, resolved by Vite before its own resolver; Node never sees them.
 *
 * @example
 * defineConfig({ resolve: { alias: workspaceSourceAliases(import.meta.dirname) } });
 */
export function workspaceSourceAliases(root: string): SourceAlias[] {
  return [...workspaceSources(root)].map(([id, source]) => ({
    find: new RegExp(`^${id.replaceAll(/[.*+?^${}()|[\]\\/]/g, '\\$&')}$`),
    replacement: source,
  }));
}
