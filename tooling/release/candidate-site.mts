/**
 * Build a real starter against the same temporary registry and tarballs as the package smoke tests.
 *
 * A partial release gets unchanged packages from npm. Compare the installed lockfile integrity with each
 * candidate that the starter uses, so a stale scaffolder or a public copy cannot silently stand in for it.
 * The creator and site are siblings so the build cannot import a package from the creator's node_modules.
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

interface Candidate {
  readonly name: string;
  readonly version: string;
  readonly integrity: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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
  ].filter((line) => line.trim() !== '');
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
    const result = spawnSync(process.execPath, args, { cwd, env, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    const clean = (text: string) =>
      redactText(
        stripVTControlCharacters(text).replaceAll(root, '<candidate>').replaceAll(process.cwd(), '<checkout>'),
      );
    if (result.error)
      throw new Error(`Could not run candidate step ${String(args[1])}: ${clean(result.error.message)}`);
    const stdout = clean(result.stdout);
    const stderr = clean(result.stderr);
    for (const line of [stdout, stderr].join('\n').split(/\r?\n/)) {
      if (line) console.log(`[candidate] ${line}`);
    }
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
    install(site);
    run(site, NPM_CLI, 'run', 'build');
    if (findings.length)
      throw new Error(`Review ${String(findings.length)} unexpected lines in the candidate log before publishing.`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
