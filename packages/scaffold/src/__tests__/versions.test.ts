import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

// The table is built by the repository's tooling, next to the package's build.
import { versionsOf, type Manifest } from '../../../../tooling/scaffold-versions.js';
import { catalog } from '../catalog/registry.js';
import { MissingVersionsError, readVersions } from '../versions.js';

const ROOT = join(import.meta.dirname, '..', '..', '..', '..');

function manifest(path: string): Manifest {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));

  if (typeof parsed !== 'object' || parsed === null) throw new Error(`Precondition: ${path} is a JSON object.`);

  return parsed;
}

describe('the scaffolded projects’ versions', () => {
  it('pins the workspace’s published packages to their version, the others to the example’s', () => {
    const versions = versionsOf(
      [
        { name: '@figatellultimate/core', version: '1.2.3' },
        { name: '@figatellultimate/private-tool', version: '9.9.9', private: true },
      ],
      {
        dependencies: { '@figatellultimate/core': 'workspace:*', next: '16.4.6' },
        devDependencies: { typescript: '6.0.3' },
      },
    );

    expect(versions).toEqual({ '@figatellultimate/core': '1.2.3', next: '16.4.6', typescript: '6.0.3' });
  });

  it('has a version for every package a feature of the catalog needs', () => {
    const packages = readdirSync(join(ROOT, 'packages')).map((folder) =>
      manifest(join(ROOT, 'packages', folder, 'package.json')),
    );
    const versions = versionsOf(packages, manifest(join(ROOT, 'examples', 'next', 'package.json')));
    const needed = catalog.list.flatMap((feature) => [...feature.dependencies, ...feature.devDependencies]);

    expect(needed.length).toBeGreaterThan(0);
    expect(needed.filter((name) => versions[name] === undefined)).toEqual([]);
  });

  it('says to build the package when its table is missing', () => {
    const missing = new URL('missing-versions.json', import.meta.url);

    expect(() => readVersions(missing)).toThrow(
      new MissingVersionsError(`No versions table at ${missing.href}: build the package first.`),
    );
  });
});
