/**
 * Prints a redacted Markdown bug-report bundle (`pnpm bug:report`) containing OS, architecture, Node.js, pnpm, git
 * revision/branch, and workspace package versions so bug reports arrive ready to reproduce.
 *
 * Key design decisions:
 *     - Pure formatting and redaction helpers (`redactText`, `formatBugReport`) allow unit tests to verify secrets and
 *       home-directory paths are stripped without touching the host environment.
 *     - Uses only Node.js built-ins so it runs even when dependencies are partially broken.
 *
 * Invariants, checked by `__tests__/bug-report.test.ts`:
 *     - Home directory paths and common secret env values are replaced with placeholders before output.
 *     - Reports OS, Node, pnpm, git commit, and package versions in paste-ready Markdown.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir, platform, arch, release } from 'node:os';
import { join, resolve } from 'node:path';

/** Collected environment details for a bug report. */
export interface BugReportInfo {
  readonly os: string;
  readonly node: string;
  readonly pnpm: string;
  readonly gitBranch: string;
  readonly gitCommit: string;
  readonly packages: readonly { readonly name: string; readonly version: string }[];
}

/** Replaces home directory paths and inline token patterns with safe placeholders. */
export function redactText(text: string, home = homedir()): string {
  let result = text;

  if (home.length > 0) {
    result = result.replaceAll(home, '<HOME>');
  }

  return result
    .replaceAll(/gh[pousr]_[A-Za-z0-9_]{20,}/g, '<REDACTED_TOKEN>')
    .replaceAll(/npm_[A-Za-z0-9]{20,}/g, '<REDACTED_TOKEN>');
}

/** Formats collected info as paste-ready Markdown for a GitHub bug report. */
export function formatBugReport(info: BugReportInfo, home = homedir()): string {
  const pkgLines = info.packages.map((pkg) => `- \`${pkg.name}\`: \`${pkg.version}\``);

  const lines = [
    '## Environment',
    '',
    `- **OS:** \`${info.os}\``,
    `- **Node.js:** \`${info.node}\``,
    `- **pnpm:** \`${info.pnpm}\``,
    `- **Git:** \`${info.gitBranch}\` @ \`${info.gitCommit}\``,
    '',
    '## Workspace packages',
    '',
    ...(pkgLines.length > 0 ? pkgLines : ['- (none found)']),
  ];

  return redactText(lines.join('\n'), home);
}

function run(command: string, args: readonly string[]): string {
  const result = spawnSync(command, args, { encoding: 'utf8', shell: process.platform === 'win32' });

  if (result.error !== undefined || result.status !== 0) return 'unknown';

  return result.stdout.trim().split(/\r?\n/)[0] ?? 'unknown';
}

function readPackages(packagesDir = resolve(import.meta.dirname, '../packages')): readonly {
  readonly name: string;
  readonly version: string;
}[] {
  if (!existsSync(packagesDir)) return [];

  const list: { name: string; version: string }[] = [];

  for (const dir of readdirSync(packagesDir).sort()) {
    const manifestPath = join(packagesDir, dir, 'package.json');

    if (!existsSync(manifestPath)) continue;

    const parsed: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));

    if (typeof parsed !== 'object' || parsed === null) continue;

    const name: unknown = Reflect.get(parsed, 'name');
    const version: unknown = Reflect.get(parsed, 'version');

    if (typeof name === 'string' && typeof version === 'string') {
      list.push({ name, version });
    }
  }

  return list;
}

if (import.meta.main) {
  const info: BugReportInfo = {
    os: `${platform()} ${release()} (${arch()})`,
    node: process.version,
    pnpm: run('pnpm', ['--version']),
    gitBranch: run('git', ['rev-parse', '--abbrev-ref', 'HEAD']),
    gitCommit: run('git', ['rev-parse', '--short', 'HEAD']),
    packages: readPackages(),
  };

  process.stdout.write(`${formatBugReport(info)}\n`);
}
