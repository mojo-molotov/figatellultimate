/**
 * Asks SafeDep about the packages a pull request adds to the lockfile, for `ci.yml`'s security scan:
 *
 *     node tooling/new-packages.ts <base revision>
 *
 *     lockfile, base ──┐
 *     lockfile, head ──┴─> new packages ──┬─ none ──> nothing is asked
 *                                         └─ some ──> vet ──> a verdict each ──> then its test package, known as bad
 *
 * Key design decisions:
 *     - Beside Socket's firewall, not instead of it: two sources that watch the registry apart, and a malicious version
 *       lives a few hours.
 *     - Only what is new is asked: SafeDep's free service needs no account, and limits its requests without saying to
 *       how many. A pull request that adds no package, nearly all of them, asks nothing.
 *     - `safedep-test-pkg`, which SafeDep lists as malicious on purpose, is asked last. Once the limit is reached, vet
 *       writes it in its log and succeeds: without that proof, a scan that checked nothing would be green.
 *     - vet's image and not `safedep/vet-action`: the action passes when it cannot list the changed files, and it
 *       downloads a program whose hash it does not check. The image sees the list of packages, never the repository
 *       nor a token.
 *     - Read each YAML document as a tree so comments cannot hide packages. Never expand aliases.
 *     - It looks a verdict up: no model and no agent runs here.
 *
 * Invariants, checked by `__tests__/new-packages.test.ts`:
 *     - A malicious package fails, and so does a service that does not recognize its own test package.
 *     - A package without a verdict is named, never counted as safe.
 *
 * Limitations:
 *     - SafeDep knows the versions it has analyzed: one published minutes ago may have no verdict yet.
 *     - A suspicion nobody confirmed at SafeDep, and a package from elsewhere than the registry, are warnings.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import * as v from 'valibot';
import { isMap, isScalar, parseAllDocuments } from 'yaml';

const LOCKFILE = 'pnpm-lock.yaml';
const RECIPE = 'tooling/scanners/vet';

/** What makes this scan: when it changes, it is tried on a few packages, though none is new. */
const ITSELF = ['tooling/new-packages.ts', RECIPE];

/** A few packages are enough to see that verdicts are read. */
const SAMPLE = 5;

/** SafeDep's harmless package, listed as malicious so that a scanner can be tried. */
export const TEST_PACKAGE: Package = { name: 'safedep-test-pkg', version: '0.1.3' };

/** A package of the lockfile. */
export interface Package {
  readonly name: string;
  /** Its version on npm's registry, or the address it comes from. */
  readonly version: string;
}

/** SafeDep's answer about a package; none when it gave none. */
export type Verdict = 'SAFE' | 'SUSPICIOUS' | 'MALICIOUS';

/** Asks for the verdicts, by `name@version`. */
export type Ask = (packages: readonly Package[]) => ReadonlyMap<string, Verdict>;

const keyOf = ({ name, version }: Package): string => `${name}@${version}`;
const isFromRegistry = ({ version }: Package): boolean => /^\d+\.\d+\.\d+[\w.+-]*$/.test(version);

/**
 * The packages of a lockfile of pnpm, its two documents included.
 *
 * @param lockfile - Its text.
 * @returns Each package once.
 * @throws When YAML is malformed or a package key cannot be read.
 *
 * @example
 * packagesOf("packages:\n\n  '@a/b@1.0.0':\n    resolution: {}\n"); // [{ name: '@a/b', version: '1.0.0' }]
 */
export function packagesOf(lockfile: string): readonly Package[] {
  const packages = new Map<string, Package>();
  const invalid = new Error(`${LOCKFILE} has a package this scan cannot read`);

  for (const document of parseAllDocuments(lockfile, { keepSourceTokens: true })) {
    if (document.errors.length > 0 || !isMap(document.contents)) throw invalid;

    if (!document.has('packages')) continue;

    const entries = document.get('packages', true);

    if (!isMap(entries)) throw invalid;

    for (const { key, srcToken } of entries.items) {
      if (
        !isScalar(key) ||
        typeof key.value !== 'string' ||
        srcToken?.start.some((token) => token.type === 'explicit-key-ind')
      )
        throw invalid;

      const [, name, version] = /^((?:@[\w.~-]+\/)?[\w.~-]+)@([^\s']+)$/.exec(key.value) ?? [];

      if (name === undefined || version === undefined) throw invalid;

      packages.set(key.value, { name, version });
    }
  }

  return [...packages.values()];
}

/** The part of vet's report that is read; Go leaves out what is empty. */
const REPORT = v.object({
  packages: v.optional(
    v.array(
      v.object({
        package: v.object({ name: v.string(), version: v.string() }),
        malware_info: v.optional(v.array(v.object({ type: v.optional(v.string()) })), []),
      }),
    ),
    [],
  ),
});

/**
 * The verdicts of vet's JSON report.
 *
 * @param report - Its text.
 * @returns A verdict by `name@version`; a package that got no answer is absent.
 * @throws When it is not a report.
 */
export function verdictsOf(report: string): ReadonlyMap<string, Verdict> {
  const verdicts = new Map<string, Verdict>();

  for (const { package: found, malware_info: answers } of v.parse(REPORT, JSON.parse(report)).packages)
    for (const verdict of ['SAFE', 'SUSPICIOUS', 'MALICIOUS'] as const)
      if (answers.some(({ type }) => type === verdict)) verdicts.set(keyOf(found), verdict);

  return verdicts;
}

/** What the scan says, and whether it lets the pull request through. */
export interface Outcome {
  readonly passes: boolean;
  readonly lines: readonly string[];
}

const list = (packages: readonly Package[]): string => packages.map(keyOf).join(', ');

/**
 * Asks about new packages, then about the one known as bad.
 *
 * @param packages - The new packages.
 * @param ask - Asks SafeDep: a seam for the tests.
 * @returns What to print.
 *
 * @example
 * judge([], ask); // { passes: true, lines: ['No new package: nothing to ask SafeDep.'] }
 */
export function judge(packages: readonly Package[], ask: Ask): Outcome {
  if (packages.length === 0) return { passes: true, lines: ['No new package: nothing to ask SafeDep.'] };

  const known = packages.filter(isFromRegistry);
  const elsewhere = packages.filter((one) => !isFromRegistry(one));
  const verdicts = known.length === 0 ? new Map<string, Verdict>() : ask(known);

  const with_ = (verdict: Verdict | undefined): Package[] =>
    known.filter((one) => verdicts.get(keyOf(one)) === verdict);

  const malicious = with_('MALICIOUS');
  const suspicious = with_('SUSPICIOUS');
  const unanswered = with_(undefined);

  const lines = [
    `${String(packages.length)} new package(s), ${String(with_('SAFE').length)} known as safe by SafeDep.`,
  ];

  if (suspicious.length > 0)
    lines.push(`::warning::Suspicious for SafeDep, which nobody confirmed there: read ${list(suspicious)}`);

  if (unanswered.length > 0) lines.push(`::warning::SafeDep has no verdict on: ${list(unanswered)}`);

  if (elsewhere.length > 0)
    lines.push(
      `::warning::From elsewhere than npm's registry, which no scan covers: read ${elsewhere.map(({ name }) => name).join(', ')}`,
    );

  if (malicious.length > 0)
    lines.push(`::error::Malicious for SafeDep: ${list(malicious)}. Install nothing of this pull request.`);

  const proof = ask([TEST_PACKAGE]).get(keyOf(TEST_PACKAGE));
  const answers = proof === 'MALICIOUS' || proof === 'SUSPICIOUS';

  if (answers) lines.push(`SafeDep control ${keyOf(TEST_PACKAGE)} returned ${proof}.`);
  else
    lines.push(
      `::error::SafeDep did not recognize ${keyOf(TEST_PACKAGE)}, its own test package: it is down, or its free limit is reached, and this scan proves nothing. Run the job again later.`,
    );

  return { passes: answers && malicious.length === 0, lines };
}

/** Runs a command, and gives what it prints. */
function run(command: string, args: readonly string[]): string {
  const { status, stdout, stderr, error } = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

  if (error !== undefined) throw error;

  if (status !== 0) throw new Error(`${command} ${args.slice(0, 2).join(' ')} failed: ${stderr.trim()}`);

  return stdout;
}

/** Asks through vet's image, which is given the list of the packages and nothing else. */
function askVet(image: string): Ask {
  return (packages) => {
    const folder = mkdtempSync(join(tmpdir(), 'new-packages-'));

    try {
      const lockPackages: Record<string, { name: string; version: string }> = {
        '': { name: 'new-packages', version: '1.0.0' },
      };

      for (const [index, { name, version }] of packages.entries())
        lockPackages[`node_modules/_${String(index)}/node_modules/${name}`] = { name, version };

      // A synthetic package-lock.json (not CycloneDX): vet v1.20.0 maps bom-cyclonedx manifests to
      // ECOSYSTEM_UNSPECIFIED, so SafeDep replies NotFound for every package.
      writeFileSync(
        join(folder, 'package-lock.json'),
        JSON.stringify({
          name: 'new-packages',
          version: '1.0.0',
          lockfileVersion: 3,
          requires: true,
          packages: lockPackages,
        }),
      );

      const vetLog = run('docker', [
        'run',
        '--rm',
        '--volume',
        `${folder}:/scan`,
        '--env',
        'VET_COMMUNITY_MODE=true',
        '--env',
        'VET_DISABLE_TELEMETRY=true',
        image,
        '--no-banner',
        '--log',
        '-',
        'scan',
        '--silent',
        '--lockfiles',
        '/scan/package-lock.json',
        '--lockfile-as',
        'package-lock.json',
        '--report-summary=false',
        '--report-json',
        '/scan/report.json',
      ]);

      const raw = readFileSync(join(folder, 'report.json'), 'utf8');
      const verdicts = verdictsOf(raw);

      if (verdicts.size === 0) {
        const parsed = v.parse(REPORT, JSON.parse(raw));

        const seen = parsed.packages.map(
          ({ package: found, malware_info: info }) => `${keyOf(found)}=${JSON.stringify(info)}`,
        );

        process.stderr.write(
          `vet returned no verdicts for ${String(packages.length)} package(s); report had ${String(parsed.packages.length)}: ${seen.join(', ') || '(none)'}\n`,
        );

        const interesting = vetLog
          .split(/\r?\n/)
          .filter((line) => /warn|error|quota|malware|fail/i.test(line))
          .slice(-20)
          .map((line) => line.slice(0, 240));

        if (interesting.length > 0) process.stderr.write(`vet log:\n${interesting.join('\n')}\n`);
      }

      return verdicts;
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  };
}

if (import.meta.main) {
  const [base] = process.argv.slice(2);

  if (base === undefined) {
    process.stderr.write('Usage: node tooling/new-packages.ts <base revision>\n');
    process.exitCode = 2;
  } else {
    const before = new Set(packagesOf(run('git', ['show', `${base}:${LOCKFILE}`])).map(keyOf));
    const now = packagesOf(readFileSync(LOCKFILE, 'utf8'));
    const added = now.filter((one) => !before.has(keyOf(one)));
    const changed = run('git', ['diff', '--name-only', '--no-renames', '-z', base, '--', ...ITSELF]) !== '';
    const isTrial = added.length === 0 && changed;

    if (isTrial)
      process.stdout.write(`This scan changed: it is tried on ${String(SAMPLE)} packages of the lockfile.\n`);

    const packages = isTrial ? now.slice(0, SAMPLE) : added;

    const image =
      packages.length === 0 ? '' : run('docker', ['build', '--quiet', resolve(import.meta.dirname, 'scanners/vet')]);

    const { passes, lines } = judge(packages, askVet(image.trim()));

    process.stdout.write(`${lines.join('\n')}\n`);

    if (!passes) process.exitCode = 1;
  }
}
