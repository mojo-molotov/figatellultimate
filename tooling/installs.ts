/**
 * What an installation command of the documentation or a README says against the packages it installs: each manifest
 * is the truth, the command written by hand.
 *
 * Invariants, checked by `installs.test.ts`:
 *     - A package that another one of the command brings by itself is a fault: installed twice, it can end up in two
 *       versions.
 *     - A peer that a package of the command requires is missing when the command does not name it; an optional peer
 *       never is.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PACKAGES = join(import.meta.dirname, '..', 'packages');

const record = (value: unknown): Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null ? Object.fromEntries(Object.entries(value)) : {};

const manifests = new Map(
  readdirSync(PACKAGES).map((folder) => {
    const json = record(JSON.parse(readFileSync(join(PACKAGES, folder, 'package.json'), 'utf8')));
    const optional = record(json['peerDependenciesMeta']);

    return [
      json['name'],
      {
        brings: Object.keys(record(json['dependencies'])),
        requires: Object.keys(record(json['peerDependencies'])).filter((peer) => !(peer in optional)),
      },
    ] as const;
  }),
);

/** What is wrong with an installation command. */
export interface InstallFaults {
  /** Named, though a package of figatellultimate in the command brings them; those of figatellultimate aside. */
  readonly brought: readonly string[];
  /** Required by a package of figatellultimate in the command, and not named. */
  readonly missing: readonly string[];
}

/**
 * Compares an installation command with the manifests of the packages it installs.
 *
 * @param command - The command, e.g. `npm install @figatellultimate/ui react react-dom`.
 * @returns The packages it names for nothing, and those it forgets.
 *
 * @example
 * installFaults('npm install @figatellultimate/facets react cmdk'); // { brought: ['cmdk'], missing: [] }
 */
export function installFaults(command: string): InstallFaults {
  const named = command.split(/\s+/).filter((word) => /^@?[a-z][\w./-]*$/.test(word));
  const installed = named.flatMap((name) => manifests.get(name) ?? []);

  return {
    brought: named.filter((name) => !manifests.has(name) && installed.some(({ brings }) => brings.includes(name))),
    missing: [...new Set(installed.flatMap(({ requires }) => requires))].filter((peer) => !named.includes(peer)),
  };
}
