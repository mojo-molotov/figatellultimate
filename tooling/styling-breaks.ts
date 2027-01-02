/**
 * The breaking changes to the packages' styling API a pull request makes: the slots and the tokens it takes away from
 * `styling-surface.json`, each one a name an app or a theme may target. A released package that loses one needs a
 * changeset bumping it as a break does.
 *
 *     styling-surface.json at the base ──┐
 *     styling-surface.json now ──────────┼──> names gone ──> their packages ──> released? ──> enough bump? ──> findings
 *     packages/<name>/package.json ──────┤                                     (version)     (.changeset/*.md)
 *     .changeset/*.md ───────────────────┘
 *
 *     node tooling/styling-breaks.ts <base ref>   (CI, on a pull request)
 *
 * Key design decisions:
 *     - A break is a name gone from the surface altogether: what an app or a theme targets is the name, whichever
 *       package sets it. A package that stops setting a name another one still sets breaks nothing to require.
 *     - The bump a break needs follows semver as changesets applies it: major from 1.0.0, minor before (`0.x`).
 *       A package never released (`0.0.0`) needs none: until the first release, the check holds without a changeset.
 *     - The surface itself is kept by a test (`__tests__/slots.test.ts`), so the file compared here is the code's.
 *     - The base's surface missing (the file's first pull request) is an empty one: nothing taken away.
 *     - Expected failures are returned; only the entry point prints them and sets the exit code.
 *
 * Invariants, checked by `__tests__/styling-breaks.test.ts`:
 *     - A removed name requires a minor bump before 1.0.0 and a major one after; a lower bump is refused.
 *     - A name another package still sets is no break.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { StylingSurface } from './slots.ts';

type Bump = 'major' | 'minor' | 'patch';

const SURFACE = 'tooling/styling-surface.json';

const RANK: Readonly<Record<Bump, number>> = { patch: 0, minor: 1, major: 2 };

function isBump(value: string): value is Bump {
  return value === 'major' || value === 'minor' || value === 'patch';
}

/**
 * The bump a break needs in a package at a version, as semver and changesets have it.
 *
 * @param version - The package's version.
 * @returns `major` from 1.0.0, `minor` before, none for a package never released (`0.0.0`).
 *
 * @example
 * requiredBump('0.3.1'); // 'minor'
 */
export function requiredBump(version: string): 'major' | 'minor' | undefined {
  if (version === '0.0.0') return undefined;

  return version.startsWith('0.') ? 'minor' : 'major';
}

/**
 * The bumps pending changesets give each package, read from their front matter (`"@scope/name": minor`).
 *
 * @param changesets - The text of each changeset file.
 * @returns Each package's bumps.
 *
 * @example
 * changesetBumps(['---\n"@figatellultimate/ui": minor\n---\n\nRenames a slot.\n']); // { '@figatellultimate/ui': ['minor'] }
 */
export function changesetBumps(changesets: readonly string[]): Record<string, Bump[]> {
  const bumps: Record<string, Bump[]> = {};

  for (const text of changesets) {
    const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';

    for (const line of front.split(/\r?\n/)) {
      const match = /^\s*(["']?)([^"':]+)\1\s*:\s*(\w+)\s*$/.exec(line);
      const name = match?.[2];
      const bump = match?.[3];

      if (name !== undefined && bump !== undefined && isBump(bump)) (bumps[name] ??= []).push(bump);
    }
  }

  return bumps;
}

/** What `stylingBreaks` compares. */
export interface StylingChange {
  /** The surface at the pull request's base. */
  readonly before: StylingSurface;
  /** The surface now. */
  readonly after: StylingSurface;
  readonly versions: Readonly<Record<string, string>>;
  /** The bumps pending changesets give each package. */
  readonly bumps: Readonly<Record<string, readonly Bump[]>>;
}

/**
 * The packages that take a slot or a token away without the bump a break needs.
 *
 * @param change - Both surfaces, the packages' versions and the pending bumps.
 * @returns One message per package, saying what it takes away and the changeset it needs; none when all is bumped.
 *
 * @example
 * stylingBreaks({ before, after, versions, bumps }); // [] when nothing is taken away
 */
export function stylingBreaks({ before, after, versions, bumps }: StylingChange): string[] {
  const gone = new Map<string, string[]>();

  for (const kind of ['slots', 'tokens'] as const)
    for (const [name, owners] of Object.entries(before[kind])) {
      if (after[kind][name] !== undefined) continue;

      const label = kind === 'slots' ? `the slot \`${name}\`` : `the token \`${name}\``;

      for (const owner of owners) gone.set(owner, [...(gone.get(owner) ?? []), label]);
    }

  return [...gone].flatMap(([owner, names]) => {
    const version = versions[owner] ?? '0.0.0';
    const required = requiredBump(version);
    const given = Math.max(-1, ...(bumps[owner] ?? []).map((bump) => RANK[bump]));

    if (required === undefined || given >= RANK[required]) return [];

    return [
      `${owner} (${version}) takes ${names.join(', ')} away from its styling API, which an app or a theme may ` +
        `target: a breaking change. Add a changeset bumping it ${required} (pnpm changeset), or keep the name.`,
    ];
  });
}

/** The surface a JSON text holds, an empty one when it holds none. */
function surfaceOf(text: string | undefined): StylingSurface {
  const value: unknown = text === undefined ? undefined : JSON.parse(text);

  const part = (key: string): Record<string, string[]> => {
    const entries: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;

    if (typeof entries !== 'object' || entries === null) return {};

    return Object.fromEntries(
      Object.entries(entries).map(([name, owners]: [string, unknown]) => [
        name,
        Array.isArray(owners) ? owners.filter((owner) => typeof owner === 'string') : [],
      ]),
    );
  };

  return { slots: part('slots'), tokens: part('tokens') };
}

/** Reads the baseline styling surface from `base`, returning `undefined` only when the file does not exist there. */
export function readBaseSurface(base: string, surface: string = SURFACE, cwd?: string): string | undefined {
  const options = { encoding: 'utf8' as const, stdio: 'pipe' as const, ...(cwd === undefined ? {} : { cwd }) };

  execFileSync('git', ['cat-file', '-e', `${base}^{commit}`], options);

  const tree = execFileSync('git', ['ls-tree', '--name-only', '-z', base, '--', surface], options);

  if (!tree.split('\0').some((entry) => entry !== '')) return undefined;

  return execFileSync('git', ['show', `${base}:${surface}`], options);
}

if (import.meta.main) {
  const [base] = process.argv.slice(2);

  if (base === undefined) {
    process.stderr.write('Usage: node tooling/styling-breaks.ts <base ref>\n');
    process.exitCode = 2;
  } else {
    let previous: string | undefined;

    try {
      previous = readBaseSurface(base);
    } catch (error) {
      const stderr =
        typeof error === 'object' && error !== null && 'stderr' in error ? String(Reflect.get(error, 'stderr')) : '';

      const message = error instanceof Error ? error.message : String(error);

      process.stderr.write(`Could not read ${SURFACE} at ${base}:\n${stderr || message}\n`);
      process.exitCode = 1;
    }

    if (process.exitCode !== 1) {
      const versions = Object.fromEntries(
        readdirSync('packages', { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .flatMap((entry) => {
            const manifest: unknown = JSON.parse(readFileSync(join('packages', entry.name, 'package.json'), 'utf8'));

            const name: unknown =
              typeof manifest === 'object' && manifest !== null ? Reflect.get(manifest, 'name') : '';

            const version: unknown =
              typeof manifest === 'object' && manifest !== null ? Reflect.get(manifest, 'version') : '';

            return typeof name === 'string' && typeof version === 'string' ? [[name, version]] : [];
          }),
      );

      const changesets = readdirSync('.changeset')
        .filter((file) => file.endsWith('.md') && file !== 'README.md')
        .map((file) => readFileSync(join('.changeset', file), 'utf8'));

      const findings = stylingBreaks({
        before: surfaceOf(previous),
        after: surfaceOf(readFileSync(SURFACE, 'utf8')),
        versions,
        bumps: changesetBumps(changesets),
      });

      for (const finding of findings) process.stderr.write(`${finding}\n`);

      if (findings.length > 0) process.exitCode = 1;
    }
  }
}
