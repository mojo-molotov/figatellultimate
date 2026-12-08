/**
 * The versions a scaffolded project installs, written next to `@figatellultimate/scaffold`'s build.
 *
 *     node ../../tooling/scaffold-versions.ts dist/versions.json
 *
 *     packages/<name>/package.json ──> @figatellultimate/* at their own version ─┐
 *     examples/next/package.json ────> the other packages at the example's ─────┴─> dist/versions.json
 *
 * Key design decisions:
 *     - Baked at build, never committed: a release builds after its versions are bumped, so a published scaffolder
 *       installs the packages released with it.
 *     - Exact versions, the example's for third parties: a scaffolded project starts on the versions the example is
 *       built and tested with.
 *
 * Invariants (`packages/scaffold/src/__tests__/versions.test.ts`): workspace packages at their version, private ones left out,
 * the others at the example's; every package a feature of the catalog needs has a version.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The fields of a `package.json` read here. */
export interface Manifest {
  readonly name?: unknown;
  readonly version?: unknown;
  readonly private?: unknown;
  readonly dependencies?: unknown;
  readonly devDependencies?: unknown;
}

/**
 * The versions table of the scaffolder.
 *
 * @param workspace - The workspace's packages.
 * @param example - The example app's `package.json`.
 * @returns Each package's exact version, by name.
 *
 * @example
 * versionsOf([{ name: '@figatellultimate/core', version: '1.0.0' }], { dependencies: { next: '16.4.6' } });
 * // { '@figatellultimate/core': '1.0.0', next: '16.4.6' }
 */
export function versionsOf(workspace: readonly Manifest[], example: Manifest): Record<string, string> {
  const own = workspace.flatMap(({ name, version, private: unpublished }): [string, string][] =>
    typeof name === 'string' && typeof version === 'string' && unpublished !== true ? [[name, version]] : [],
  );
  const third = [example.dependencies, example.devDependencies].flatMap((group) =>
    Object.entries(recordOf(group)).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && !entry[1].startsWith('workspace:'),
    ),
  );

  return Object.fromEntries([...third, ...own].sort(([one], [other]) => (one < other ? -1 : 1)));
}

function recordOf(value: unknown): Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null ? { ...value } : {};
}

function readManifest(path: string): Manifest {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));

  return typeof parsed === 'object' && parsed !== null ? parsed : {};
}

/**
 * Writes the versions table, read from the repository.
 *
 * @param out - The file to write.
 */
function writeVersions(out: string): void {
  const root = join(import.meta.dirname, '..');
  const workspace = readdirSync(join(root, 'packages')).map((folder) =>
    readManifest(join(root, 'packages', folder, 'package.json')),
  );
  const versions = versionsOf(workspace, readManifest(join(root, 'examples', 'next', 'package.json')));

  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(resolve(out), `${JSON.stringify(versions, null, 2)}\n`);
}

const main = process.argv[1];
const [out] = process.argv.slice(2);

if (main !== undefined && out !== undefined && import.meta.url === pathToFileURL(resolve(main)).href) {
  writeVersions(out);
}
