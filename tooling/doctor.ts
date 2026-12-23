/**
 * One-command development environment check (`pnpm doctor`): verifies the Node.js version, the package manager, and
 * required CLI tools, with actionable cross-platform remediation instructions on failure.
 *
 * Key design decisions:
 *     - Pure check functions take probed tool versions and return structured results so unit tests verify every branch
 *       without spawning processes or mutating the host.
 *     - Only standard Node.js built-ins are used so `node tooling/doctor.ts` runs before `pnpm install`.
 *     - Optional tools (`gh`) emit a warning rather than failing the check.
 *
 * Invariants, checked by `__tests__/doctor.test.ts`:
 *     - Fails when Node.js is below the required major version or when `pnpm` / `git` are missing.
 *     - Every failing or warning check includes remediation commands for macOS, Linux, and Windows.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Severity of one environment check. */
export type CheckStatus = 'ok' | 'warn' | 'fail';

/** Structured result of one environment check. */
export interface CheckResult {
  readonly name: string;
  readonly status: CheckStatus;
  readonly detail: string;
  readonly fix?: {
    readonly macos: string;
    readonly linux: string;
    readonly windows: string;
  };
}

/** Probed versions supplied to the pure environment evaluator. */
export interface EnvironmentProbe {
  readonly nodeVersion: string;
  readonly pnpmVersion: string | undefined;
  readonly gitVersion: string | undefined;
  readonly ghVersion: string | undefined;
}

/** Requirements read from `package.json`. */
export interface EnvironmentRequirements {
  readonly nodeMinMajor: number;
  readonly pnpmVersion: string;
}

/** Parses the leading integer version number (e.g. `v24.3.0` -> `24`). */
export function parseMajor(version: string): number | undefined {
  const match = /^v?(\d+)/.exec(version.trim());

  return match?.[1] === undefined ? undefined : Number.parseInt(match[1], 10);
}

/** Parses requirements from the root `package.json` text. */
export function readRequirements(
  manifestPath = resolve(import.meta.dirname, '../package.json'),
): EnvironmentRequirements {
  const parsed: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const record = typeof parsed === 'object' && parsed !== null ? parsed : {};

  const engines =
    'engines' in record && typeof record.engines === 'object' && record.engines !== null ? record.engines : {};

  const nodeRange = 'node' in engines && typeof engines.node === 'string' ? engines.node : '>=24';

  const packageManager =
    'packageManager' in record && typeof record.packageManager === 'string' ? record.packageManager : '';

  const nodeMajor = parseMajor(nodeRange.replace(/^>=/, '')) ?? 24;
  const pnpmMatch = /^pnpm@(.+)$/.exec(packageManager);

  return {
    nodeMinMajor: nodeMajor,
    pnpmVersion: pnpmMatch?.[1] ?? '12.18.0',
  };
}

/**
 * How to get the pinned pnpm: by npm, which every Node brings. A pnpm already there may be Corepack's, part of Node until
 * version 25: npm refuses to write over it, so it goes first.
 */
function pnpmFix({ nodeVersion, pnpmVersion }: EnvironmentProbe, version: string): NonNullable<CheckResult['fix']> {
  const install = `npm install --global pnpm@${version}`;

  if (pnpmVersion === undefined || (parseMajor(nodeVersion) ?? 0) >= 25)
    return { macos: install, linux: install, windows: install };

  const first = `corepack disable pnpm && ${install}`;

  // PowerShell 5 knows no `&&`.
  return { macos: first, linux: first, windows: `corepack disable pnpm, then ${install}` };
}

/** Evaluates probed tool versions against repository requirements. */
export function checkEnvironment(
  probe: EnvironmentProbe,
  requirements: EnvironmentRequirements,
): readonly CheckResult[] {
  const results: CheckResult[] = [];
  const nodeMajor = parseMajor(probe.nodeVersion);

  if (nodeMajor !== undefined && nodeMajor >= requirements.nodeMinMajor) {
    results.push({ name: 'Node.js', status: 'ok', detail: probe.nodeVersion });
  } else {
    results.push({
      name: 'Node.js',
      status: 'fail',
      detail: `Found ${probe.nodeVersion}; requires >=${String(requirements.nodeMinMajor)}.`,
      fix: {
        macos: `brew install node@${String(requirements.nodeMinMajor)} (or fnm install ${String(requirements.nodeMinMajor)})`,
        linux: `fnm install ${String(requirements.nodeMinMajor)} && fnm use ${String(requirements.nodeMinMajor)}`,
        windows: `winget install OpenJS.NodeJS.LTS (or fnm install ${String(requirements.nodeMinMajor)})`,
      },
    });
  }

  const pnpmMajor = probe.pnpmVersion === undefined ? undefined : parseMajor(probe.pnpmVersion);
  const expectedPnpmMajor = parseMajor(requirements.pnpmVersion);

  if (probe.pnpmVersion !== undefined && pnpmMajor !== undefined && pnpmMajor === expectedPnpmMajor) {
    results.push({
      name: 'pnpm',
      status: probe.pnpmVersion === requirements.pnpmVersion ? 'ok' : 'warn',
      detail:
        probe.pnpmVersion === requirements.pnpmVersion
          ? probe.pnpmVersion
          : `Found ${probe.pnpmVersion}; repository pins pnpm@${requirements.pnpmVersion}.`,
      ...(probe.pnpmVersion === requirements.pnpmVersion
        ? {}
        : {
            fix: pnpmFix(probe, requirements.pnpmVersion),
          }),
    });
  } else {
    results.push({
      name: 'pnpm',
      status: 'fail',
      detail:
        probe.pnpmVersion === undefined
          ? `pnpm is missing; repository expects pnpm@${requirements.pnpmVersion}.`
          : `Found pnpm ${probe.pnpmVersion}; repository expects pnpm@${requirements.pnpmVersion}.`,
      fix: pnpmFix(probe, requirements.pnpmVersion),
    });
  }

  if (probe.gitVersion !== undefined) {
    results.push({ name: 'git', status: 'ok', detail: probe.gitVersion });
  } else {
    results.push({
      name: 'git',
      status: 'fail',
      detail: 'git is missing.',
      fix: {
        macos: 'xcode-select --install (or brew install git)',
        linux: 'sudo apt-get install -y git (or your distribution package manager)',
        windows: 'winget install Git.Git',
      },
    });
  }

  if (probe.ghVersion !== undefined) {
    results.push({ name: 'gh', status: 'ok', detail: probe.ghVersion });
  } else {
    results.push({
      name: 'gh',
      status: 'warn',
      detail: 'GitHub CLI (gh) is optional, but recommended for pull requests and CI checks.',
      fix: {
        macos: 'brew install gh',
        linux: 'sudo apt-get install -y gh (see https://cli.github.com/)',
        windows: 'winget install GitHub.cli',
      },
    });
  }

  return results;
}

/** Formats check results as human-readable terminal lines. */
export function formatReport(results: readonly CheckResult[]): string {
  const lines: string[] = [];

  for (const result of results) {
    const icon = result.status === 'ok' ? '✓' : result.status === 'warn' ? '!' : '✖';

    lines.push(`${icon} ${result.name}: ${result.detail}`);

    if (result.fix !== undefined) {
      lines.push(`    macOS:   ${result.fix.macos}`);
      lines.push(`    Linux:   ${result.fix.linux}`);
      lines.push(`    Windows: ${result.fix.windows}`);
    }
  }

  return lines.join('\n');
}

function probeCommand(command: string, args: readonly string[]): string | undefined {
  const result = spawnSync(command, args, { encoding: 'utf8', shell: process.platform === 'win32' });

  if (result.error !== undefined || result.status !== 0) return undefined;

  return result.stdout.trim().split(/\r?\n/)[0];
}

/**
 * Probes the host for Node.js, `pnpm`, `git`, and `gh` versions without mutating anything.
 *
 * @returns Probed tool versions for `checkEnvironment`.
 */
export function probeEnvironment(): EnvironmentProbe {
  return {
    nodeVersion: process.version,
    pnpmVersion: probeCommand('pnpm', ['--version']),
    gitVersion: probeCommand('git', ['--version']),
    ghVersion: probeCommand('gh', ['--version']),
  };
}

if (import.meta.main) {
  const requirements = readRequirements();
  const probe = probeEnvironment();

  const results = checkEnvironment(probe, requirements);

  process.stdout.write(`${formatReport(results)}\n`);

  if (results.some((result) => result.status === 'fail')) {
    process.exitCode = 1;
  }
}
