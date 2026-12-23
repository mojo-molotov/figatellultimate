/**
 * What a release would change for the users of the packages (`pnpm package:report`): the weight and the public API of
 * each published package against its latest version on npm, and the changesets that announce too little.
 *
 *     packages/<dir> (built) ──────────┐
 *                                      ├──> entrySizesOf, compareApis ──┐
 *     npm pack <name>@latest ──> .tmp ─┘                                ├──> report (JSON, summary)
 *     .changeset/*.md ──> the bump each package announces ──────────────┘
 *
 * Key design decisions:
 *     - It informs and never fails on what it finds: a break can be wanted, and the comparison is young. It fails only
 *       when it could not compare: npm out of reach is an error, never "nothing published".
 *     - The published side is npm's own tarball, not a tag built again: it is what users have.
 *     - What is announced is a package's changesets and its own version: between a release prepared and npm, the
 *       changesets are gone and the version says it.
 *     - Below 1.0.0 a minor may break, as npm's ranges read it (`^0.1.0` excludes `0.2.0`); a major from then on.
 *
 * Invariants, checked by `__tests__/package-report.test.ts`:
 *     - A breaking change announced by less than its version asks is flagged, and so is one that nothing announces.
 *     - A package absent from npm is new; any other failure of npm stops the report.
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs, promisify } from 'node:util';

import { compareApis, type ApiChange } from './api-diff.ts';
import { entrySizesOf, packageSizeOf, type EntrySize } from './bundle-size.ts';
import { BROTLI_LABEL, type Sizes } from './sizes.ts';

const run = promisify(execFile);
const ROOT = resolve(import.meta.dirname, '..');
const BUMPS = ['patch', 'minor', 'major'] as const;

/** What a changeset announces. */
export type Bump = (typeof BUMPS)[number];

/** A package of the repository that npm receives. */
export interface PublishedPackage {
  readonly name: string;
  readonly version: string;
  readonly dir: string;
}

/** One package of the report. */
export interface PackageReport {
  readonly name: string;
  readonly version: string;
  /** Its latest version on npm, `undefined` when it has none. */
  readonly published?: string | undefined;
  readonly announced?: Bump | undefined;
  /** The bump its breaking changes ask, when what is announced is less. */
  readonly expected?: Bump | undefined;
  /** The whole package, each file counted once: its entries share some. */
  readonly total: { readonly now: Sizes; readonly npm?: Sizes | undefined };
  readonly sizes: readonly { readonly now?: EntrySize | undefined; readonly npm?: EntrySize | undefined }[];
  readonly changes: readonly ApiChange[];
}

function manifestOf(dir: string): { readonly name: string; readonly version: string; readonly isPrivate: boolean } {
  const manifest: unknown = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));

  const read = (key: string): unknown =>
    typeof manifest === 'object' && manifest !== null ? Reflect.get(manifest, key) : undefined;

  return { name: String(read('name')), version: String(read('version')), isPrivate: read('private') === true };
}

/**
 * The packages npm receives.
 *
 * @param packagesDir - The folder that holds them.
 * @returns Those that are not private, by folder.
 *
 * @example
 * publishedPackagesOf('packages').map(({ name }) => name);
 */
export function publishedPackagesOf(packagesDir: string): readonly PublishedPackage[] {
  return readdirSync(packagesDir)
    .sort()
    .map((entry) => join(packagesDir, entry))
    .filter((dir) => existsSync(join(dir, 'package.json')))
    .map((dir) => ({ dir, ...manifestOf(dir) }))
    .filter(({ isPrivate }) => !isPrivate)
    .map(({ name, version, dir }) => ({ name, version, dir }));
}

/**
 * The largest bump the changesets announce for each package.
 *
 * @param changesets - The text of each changeset.
 * @returns The bump by package name; a package none names is absent.
 *
 * @example
 * announcedBumpsOf(["---\n'@figatellultimate/core': minor\n---\n\nText."]).get('@figatellultimate/core'); // 'minor'
 */
export function announcedBumpsOf(changesets: readonly string[]): ReadonlyMap<string, Bump> {
  const bumps = new Map<string, Bump>();

  for (const text of changesets) {
    const front = /^---\r?\n([\s\S]*?)\r?\n?---/.exec(text)?.[1] ?? '';

    for (const [, name = '', announced] of front.matchAll(/^['"]?([^'":\s]+)['"]?:\s*(\w+)\s*$/gm)) {
      const bump = BUMPS.find((known) => known === announced);
      const known = bumps.get(name);

      if (bump !== undefined && (known === undefined || BUMPS.indexOf(bump) > BUMPS.indexOf(known)))
        bumps.set(name, bump);
    }
  }

  return bumps;
}

/** The larger of two announcements. */
const largerOf = (a: Bump | undefined, b: Bump | undefined): Bump | undefined =>
  [...BUMPS].reverse().find((bump) => bump === a || bump === b);

/** What the repository's version announces over npm's: the changesets become it when a release is prepared. */
function bumpBetween(published: string, version: string): Bump | undefined {
  const [old, next] = [published, version].map((text) => text.split(/[.+-]/, 3).map(Number));
  const at = [0, 1, 2].find((index) => old?.[index] !== next?.[index]);

  if (at === undefined || (next?.[at] ?? 0) < (old?.[at] ?? 0)) return undefined;

  return (['major', 'minor', 'patch'] as const)[at];
}

/**
 * The bump that breaking changes ask, when what is announced is less.
 *
 * @param changes - The changes of one package.
 * @param published - Its version on npm.
 * @param announced - What its changesets announce, `undefined` for nothing.
 * @returns The bump to announce, `undefined` when nothing breaks for certain or enough is announced.
 *
 * @example
 * missingBumpOf(changes, '0.1.0', 'patch'); // 'minor' when one of them breaks
 */
export function missingBumpOf(
  changes: readonly ApiChange[],
  published: string,
  announced: Bump | undefined,
): Bump | undefined {
  if (!changes.some(({ verdict }) => verdict === 'breaking')) return undefined;

  const expected = published.startsWith('0.') ? 'minor' : 'major';

  return announced !== undefined && BUMPS.indexOf(announced) >= BUMPS.indexOf(expected) ? undefined : expected;
}

/** Runs npm and returns its output: a test gives its own. */
export type Npm = (args: readonly string[], cwd: string) => Promise<string>;

const npm: Npm = async (args, cwd) => (await run('npm', args, { cwd, shell: process.platform === 'win32' })).stdout;

/**
 * Downloads and unpacks the latest version of a package.
 *
 * @param name - Its name on npm.
 * @param into - An empty folder for it, created if needed.
 * @param call - Runs npm.
 * @returns The unpacked folder, `undefined` when npm does not know the package.
 * @throws Error when npm fails for any other reason.
 *
 * @example
 * await downloadLatest('@figatellultimate/core', '.tmp/npm/core');
 */
export async function downloadLatest(name: string, into: string, call: Npm = npm): Promise<string | undefined> {
  mkdirSync(into, { recursive: true });

  try {
    // Not `--silent`, which also hides the code of the error.
    const tarball = (await call(['pack', `${name}@latest`, '--loglevel=error'], into)).trim();

    await run('tar', ['-xzf', tarball], { cwd: into });

    return join(into, 'package');
  } catch (error) {
    if (/\bE404\b/.test(error instanceof Error ? `${error.message}\n${String(Reflect.get(error, 'stderr'))}` : ''))
      return undefined;

    throw new Error(`npm could not give ${name}: nothing was compared.`, { cause: error });
  }
}

/**
 * Compares each package with its version on npm.
 *
 * @param packages - The packages, built.
 * @param npmDirOf - The unpacked published version of a package, `undefined` when it has none.
 * @param bumps - What the changesets announce.
 * @returns One report per package, in the same order.
 *
 * @example
 * reportOf(publishedPackagesOf('packages'), () => undefined, new Map());
 */
export function reportOf(
  packages: readonly PublishedPackage[],
  npmDirOf: (name: string) => string | undefined,
  bumps: ReadonlyMap<string, Bump>,
): readonly PackageReport[] {
  const all = compareApis(packages.map(({ name, dir }) => ({ name, after: dir, before: npmDirOf(name) })));

  return packages.map(({ name, version, dir }) => {
    const before = npmDirOf(name);
    const published = before === undefined ? undefined : manifestOf(before).version;
    const changes = published === undefined ? [] : all.filter(({ pkg }) => pkg === name);
    const [now, old] = [entrySizesOf(dir), before === undefined ? [] : entrySizesOf(before)];
    const announced = largerOf(bumps.get(name), published === undefined ? undefined : bumpBetween(published, version));

    return {
      name,
      version,
      published,
      announced,
      expected: published === undefined ? undefined : missingBumpOf(changes, published, announced),
      total: { now: packageSizeOf(dir), npm: before === undefined ? undefined : packageSizeOf(before) },
      sizes: [...new Set([...now, ...old].map(({ entry }) => entry))].map((entry) => ({
        now: now.find((size) => size.entry === entry),
        npm: old.find((size) => size.entry === entry),
      })),
      changes,
    };
  });
}

/**
 * What the reports' index counts: the packages whose changesets announce enough, and the others.
 *
 * @param reports - The report.
 * @returns The two counts.
 *
 * @example
 * countsOf(reports); // { passed: 20, failed: 1 }
 */
export function countsOf(reports: readonly PackageReport[]): { readonly passed: number; readonly failed: number } {
  const failed = reports.filter(({ expected }) => expected !== undefined).length;

  return { passed: reports.length - failed, failed };
}

/**
 * The report in a few lines.
 *
 * @param reports - The report.
 * @returns One line per package, joined.
 *
 * @example
 * summaryOf(reports); // '@figatellultimate/core (npm 0.1.0): 1 breaking, 2 check, 9 compatible, announce a minor'
 */
export function summaryOf(reports: readonly PackageReport[]): string {
  return reports
    .map(({ name, published, expected, changes }) => {
      if (published === undefined) return `${name}: not on npm yet`;

      const count = (verdict: ApiChange['verdict']): string =>
        `${String(changes.filter((change) => change.verdict === verdict).length)} ${verdict}`;

      const flag = expected === undefined ? '' : `, announce a ${expected}`;

      return `${name} (npm ${published}): ${[count('breaking'), count('check'), count('compatible')].join(', ')}${flag}`;
    })
    .join('\n');
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { out: { type: 'string', default: '.tmp/packages/report' } } });
  const packages = publishedPackagesOf(join(ROOT, 'packages'));
  const download = join(ROOT, '.tmp', 'packages', 'npm');

  rmSync(download, { recursive: true, force: true });

  const dirs = new Map(
    await Promise.all(
      packages.map(
        async ({ name }) => [name, await downloadLatest(name, join(download, name.replace('/', '__')))] as const,
      ),
    ),
  );

  const changesets = readdirSync(join(ROOT, '.changeset'))
    .filter((file) => file.endsWith('.md'))
    .map((file) => readFileSync(join(ROOT, '.changeset', file), 'utf8'));

  const reports = reportOf(packages, (name) => dirs.get(name), announcedBumpsOf(changesets));

  mkdirSync(join(values.out, 'files'), { recursive: true });
  writeFileSync(
    join(values.out, 'files', 'packages.json'),
    `${JSON.stringify({ brotliLabel: BROTLI_LABEL, packages: reports })}\n`,
  );
  writeFileSync(join(values.out, 'counts.json'), `${JSON.stringify(countsOf(reports))}\n`);
  writeFileSync(
    join(values.out, 'report.md'),
    `# Packages against npm\n\n${summaryOf(reports).replace(/^/gm, '- ')}\n`,
  );
  process.stdout.write(`${summaryOf(reports)}\n`);
}
