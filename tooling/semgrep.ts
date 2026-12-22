/**
 * Semgrep's free engine, for `pnpm scan:code`: its pinned image when Docker can build it, or the same release through
 * pipx when Docker or its public registry is unavailable. The public registry supplies the rules, without an account.
 *
 *     Dockerfile ──> docker build ──> image ──> semgrep scan
 *                     │
 *                     └─> Docker/registry unavailable ──> pipx run --spec semgrep==<its version> ──> semgrep scan
 *
 * Key design decisions:
 *     - The image remains the default: its digest fixes the whole runtime, while pipx is only the documented fallback.
 *     - Only an infrastructure error reaches pipx. An invalid Dockerfile fails directly, and a scan that has started
 *       always returns its own exit code, so a finding cannot be hidden by a second engine.
 *     - Both paths run `semgrep scan` with the same rules and options. The fallback reads its release in the
 *       Dockerfile: written here too, it stayed behind when Dependabot moved the image.
 *
 * Invariants, checked by `__tests__/semgrep.test.ts`:
 *     - An image scan's exit code is propagated without a fallback.
 *     - A Docker or registry outage runs Semgrep's pinned release through pipx with the same scan options.
 *     - A recipe error never installs another engine.
 *
 * Limitations:
 *     - The fallback needs Python and pipx available on the runner; its Python dependencies are not locked here.
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const RECIPE = resolve(import.meta.dirname, 'scanners', 'semgrep');

const SCAN = [
  'scan',
  '--error',
  '--quiet',
  '--metrics=off',
  '--config',
  'p/typescript',
  '--config',
  'p/react',
  '--config',
  'p/nextjs',
  '--config',
  'p/security-audit',
  '--exclude',
  '__tests__',
  'packages',
  'examples/next',
  'tooling',
  '.claude',
] as const;

/** The release the image pins. */
function pinnedVersion(): string {
  const version = /^FROM semgrep\/semgrep:([\d.]+)@/m.exec(readFileSync(join(RECIPE, 'Dockerfile'), 'utf8'))?.[1];

  if (version === undefined) throw new Error('tooling/scanners/semgrep/Dockerfile names no semgrep/semgrep release');

  return version;
}

/** The result of one command, with its captured output when it was not inherited by this process. */
export interface CommandResult {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

/** A seam for the two process calls, replaceable by the command's tests. */
export type CommandRunner = (
  command: string,
  args: readonly string[],
  mode: 'capture' | 'inherit',
) => Promise<CommandResult>;

async function execute(command: string, args: readonly string[], mode: 'capture' | 'inherit'): Promise<CommandResult> {
  const child = spawn(command, args, { stdio: mode === 'inherit' ? 'inherit' : 'pipe' });
  let stdout = '';
  let stderr = '';

  child.stdout?.setEncoding('utf8');
  child.stderr?.setEncoding('utf8');
  child.stdout?.on('data', (chunk: string) => {
    stdout += chunk;
  });
  child.stderr?.on('data', (chunk: string) => {
    stderr += chunk;
  });

  return new Promise((resolveCommand) => {
    child.on('error', (error) => {
      stderr += `${error.message}\n`;
    });
    child.on('close', (code) => {
      resolveCommand({ code: code ?? 1, stdout, stderr });
    });
  });
}

const infrastructureFailure = (output: string): boolean =>
  /failed to (?:fetch oauth token|authorize)|\b401 Unauthorized\b|\b429 Too Many Requests\b|authentication required|incorrect username or password|Cannot connect to the Docker daemon|spawn docker ENOENT|docker: command not found|no such host|connection refused|i\/o timeout|TLS handshake timeout/i.test(
    output,
  );

/**
 * Runs the pinned Semgrep scan, through its image or through pipx when Docker's infrastructure cannot provide it.
 *
 * @param run - The process runner, replaced by the tests.
 * @returns The scan's exit code, or the failing Docker build's when no fallback is possible.
 *
 * @example
 * process.exitCode = await scanSemgrep();
 */
export async function scanSemgrep(run: CommandRunner = execute): Promise<number> {
  const built = await run('docker', ['build', '--quiet', RECIPE], 'capture');
  const image = built.stdout.trim();

  if (built.code === 0 && image !== '') {
    const scanned = await run(
      'docker',
      ['run', '--rm', '--volume', `${process.cwd()}:/src:ro`, '--workdir', '/src', image, 'semgrep', ...SCAN],
      'inherit',
    );

    return scanned.code;
  }

  const failure = `${built.stdout}\n${built.stderr}`.trim();

  if (!infrastructureFailure(failure)) {
    console.error(failure || 'Docker could not build the Semgrep image.');

    return built.code || 1;
  }

  console.warn(`Docker could not provide Semgrep's image; pipx will run the pinned release instead.\n${failure}`);

  return (await run('pipx', ['run', '--spec', `semgrep==${pinnedVersion()}`, 'semgrep', ...SCAN], 'inherit')).code;
}

if (import.meta.main) process.exitCode = await scanSemgrep();
