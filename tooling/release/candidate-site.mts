/**
 * Build a real starter against the same temporary registry and tarballs as the package smoke tests.
 *
 * A partial release gets unchanged packages from npm. Compare the installed lockfile integrity with each
 * candidate that the starter uses, so a stale scaffolder or a public copy cannot silently stand in for it.
 * The creator and site are siblings so the build cannot import a package from the creator's node_modules.
 *
 * Key design decisions:
 *     - The lines a healthy candidate prints are known one by one (`REVIEWED`), read in a trial on Linux and Windows,
 *       with Node 24 and 26. A new line, or one that changed, holds the publication until someone reads it.
 *     - Of a dependency's install script, the package and its command are reviewed, not its version: a patch of esbuild
 *       published overnight must not stop a release, another command must.
 *     - A release without the scaffolder meets the published one, which pins the versions of its own time. The site is
 *       then moved to the candidates, as a user who updates does.
 *
 * Invariants, checked by ../__tests__/github-actions.test.ts:
 *     - Diagnostics can fail a successful command.
 *     - A different tarball at the same version cannot pass.
 */
import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { stripVTControlCharacters } from 'node:util';

import { redactText } from '../bug-report.ts';
import { readPublicWorkspacePackages } from './verify-published.mts';
import { NPM_CLI } from './npm-cli.mts';

/** The package that knows which versions a new site gets. */
const SCAFFOLDER = '@figatellultimate/scaffold';

/** One step at most, in milliseconds: an install takes three minutes on Windows. */
const STEP_LIMIT = 15 * 60 * 1000;

interface Candidate {
  readonly name: string;
  readonly version: string;
  readonly integrity: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The dependencies of the starter that install or compile their own binary, with the command each runs. */
const INSTALL_SCRIPTS: readonly (readonly [name: string, kind: string, command: string])[] = [
  ['@parcel/watcher', 'install', 'node scripts/build-from-source.js'],
  ['@swc/core', 'postinstall', 'node postinstall.js'],
  ['esbuild', 'postinstall', 'node install.js'],
  [
    'isolated-vm',
    'install',
    "node-gyp-build 'node-gyp rebuild -j 4 --release -v' || node-gyp rebuild --release -j max",
  ],
];

/** What a healthy candidate prints, each line read and known to be harmless. */
const REVIEWED: ReadonlySet<string> = new Set([
  // An old major, still working, that a dependency asks for.
  'npm warn deprecated uuid@9.0.1: uuid@10 and below is no longer supported.  For ESM codebases, update to uuid@latest.  For CommonJS codebases, use uuid@11 (but be aware this version will likely be deprecated in 2028).',
  // npm tells of the scripts above, and how to allow them one by one.
  'npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:',
  'npm warn install-scripts',
  'npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.',
  ...INSTALL_SCRIPTS.flatMap(([name, kind, command]) => [
    `> ${name}@<version> ${kind}`,
    `> ${command}`,
    `npm warn install-scripts   ${name}@<version> (${kind}: ${command})`,
  ]),
  // A site built for the first time has no cache.
  '⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache',
]);

/** figatellultimate's own summary, when it found nothing wrong. */
const NOTHING_WRONG = /^0 errors, 0 warnings, \d+ info in \d+ files?$/;

function isReviewed(line: string): boolean {
  const known = INSTALL_SCRIPTS.reduce(
    (text, [name]) => text.replace(new RegExp(`(?<= )${name}@\\d+\\.\\d+\\.\\d+(?= )`), `${name}@<version>`),
    line.trimEnd(),
  );

  return REVIEWED.has(known) || NOTHING_WRONG.test(known);
}

/** Find diagnostics even when npm or the framework reports success. */
export function diagnostics(stdout: string, stderr: string, install: boolean): string[] {
  return [
    ...stripVTControlCharacters(stderr).split(/\r?\n/),
    ...stripVTControlCharacters(stdout)
      .split(/\r?\n/)
      .filter((line) =>
        install
          ? !/^(?:added \d+ packages?|up to date) in [\d.]+(?:ms|s|m)$/.test(line.trim())
          : /⚠|\b(?:warn(?:ings?)?|errors?|deprecated|deprecation|notice|ignored scripts?|blocked scripts?)\b/i.test(
              line,
            ),
      ),
  ].filter((line) => line.trim() !== '' && !isReviewed(line));
}

/** Check every occurrence, including nested copies, against the bytes from the pack job. */
export function verifyInstalled(packages: unknown, candidates: readonly Candidate[]): void {
  if (!isRecord(packages) || Object.keys(packages).length === 0)
    throw new Error('Missing installed packages in lockfile');
  for (const [path, installed] of Object.entries(packages)) {
    const candidate = candidates.find(
      ({ name }) => path === 'node_modules/' + name || path.endsWith('/node_modules/' + name),
    );
    if (
      candidate &&
      (!isRecord(installed) ||
        installed['version'] !== candidate.version ||
        installed['integrity'] !== candidate.integrity)
    ) {
      throw new Error(`Expected the packed ${candidate.name}@${candidate.version} in ${path}`);
    }
  }
}

/**
 * Moves a site's dependencies to the candidates, for a release that leaves the scaffolder out.
 *
 * @param manifest - The site's `package.json`, parsed.
 * @param candidates - The packages about to be released.
 * @returns The manifest, each candidate it depends on at its new version.
 */
export function withCandidates(manifest: unknown, candidates: readonly Pick<Candidate, 'name' | 'version'>[]): unknown {
  if (!isRecord(manifest)) throw new Error("The site's package.json is not an object");

  const versions = new Map(candidates.map(({ name, version }) => [name, version]));

  const moved = (dependencies: unknown): unknown =>
    isRecord(dependencies)
      ? Object.fromEntries(Object.entries(dependencies).map(([name, range]) => [name, versions.get(name) ?? range]))
      : dependencies;

  return {
    ...manifest,
    dependencies: moved(manifest['dependencies']),
    devDependencies: moved(manifest['devDependencies']),
  };
}

/** Run only inside local-registry.mts, before the release job receives publication rights. */
export function buildCandidateSite(
  tarballs: readonly string[],
  manifests: readonly { name: string; version: string }[],
): void {
  const candidates = manifests.map(({ name, version }, index) => {
    const file = tarballs[index];
    if (!file) throw new Error(`Missing tarball for ${name}`);
    const digest = createHash('sha512').update(readFileSync(file)).digest('base64');
    return { name, version, integrity: `sha512-${digest}` };
  });
  const creator = 'create-figatellultimate';
  const version =
    candidates.find(({ name }) => name === creator)?.version ??
    readPublicWorkspacePackages(join(import.meta.dirname, '../../packages')).find(({ name }) => name === creator)
      ?.version;
  if (!version) throw new Error('Cannot determine the scaffolder version.');
  const findings: string[] = [];
  const root = mkdtempSync(join(tmpdir(), 'candidate-'));
  const bootstrap = join(root, 'creator');
  const site = join(root, 'site');
  const env = { ...process.env, npm_config_cache: join(root, 'cache'), NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1' };
  const run = (cwd: string, ...args: string[]): void => {
    const result = spawnSync(process.execPath, args, {
      cwd,
      env,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: STEP_LIMIT,
    });
    const clean = (text: string) =>
      redactText(
        stripVTControlCharacters(text).replaceAll(root, '<candidate>').replaceAll(process.cwd(), '<checkout>'),
      );
    const stdout = clean(result.stdout);
    const stderr = clean(result.stderr);
    for (const line of [stdout, stderr].join('\n').split(/\r?\n/)) {
      if (line) console.log(`[candidate] ${line}`);
    }
    // After its output, which says how far a step that hung had gone.
    if (result.error)
      throw new Error(`Could not finish candidate step ${String(args[1])}: ${clean(result.error.message)}`);
    if (result.status !== 0) throw new Error(`Candidate step ${String(args[1])} exited ${String(result.status)}`);
    findings.push(...diagnostics(stdout, stderr, args[1] === 'install'));
  };
  const install = (cwd: string, ...specs: string[]): void => {
    run(cwd, NPM_CLI, 'install', '--no-fund', '--no-audit', '--foreground-scripts', ...specs);
    const lock: unknown = JSON.parse(readFileSync(join(cwd, 'package-lock.json'), 'utf8'));
    verifyInstalled(isRecord(lock) ? lock['packages'] : undefined, candidates);
  };
  try {
    mkdirSync(bootstrap);
    writeFileSync(join(bootstrap, 'package.json'), '{"private":true}');
    install(bootstrap, `${creator}@${version}`);
    run(
      root,
      join(bootstrap, 'node_modules', creator, 'dist', 'bin.js'),
      'site',
      '--yes',
      '--no-install',
      '--package-manager',
      'npm',
    );
    if (!candidates.some(({ name }) => name === SCAFFOLDER)) {
      const path = join(site, 'package.json');

      writeFileSync(path, JSON.stringify(withCandidates(JSON.parse(readFileSync(path, 'utf8')), candidates), null, 2));
    }
    install(site);
    run(site, NPM_CLI, 'run', 'build');
    if (findings.length)
      throw new Error(`Review ${String(findings.length)} unexpected lines in the candidate log before publishing.`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
