import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { scanSemgrep, type CommandResult, type CommandRunner } from '../semgrep.ts';

const recipe = readFileSync(join(import.meta.dirname, '..', 'scanners', 'semgrep', 'Dockerfile'), 'utf8');

const result = (code: number, stdout = '', stderr = ''): CommandResult => ({ code, stdout, stderr });

function runnerFor(results: readonly CommandResult[]): {
  readonly run: CommandRunner;
  readonly calls: readonly { command: string; args: readonly string[]; mode: 'capture' | 'inherit' }[];
} {
  const calls: { command: string; args: readonly string[]; mode: 'capture' | 'inherit' }[] = [];

  const run: CommandRunner = (command, args, mode) => {
    calls.push({ command, args, mode });
    const next = results[calls.length - 1];

    if (next === undefined) throw new Error('Unexpected command');

    return Promise.resolve(next);
  };

  return { run, calls };
}

afterEach(() => vi.restoreAllMocks());

describe('scanSemgrep', () => {
  it('runs the pinned image and propagates its scan failure without a fallback', async () => {
    const { run, calls } = runnerFor([result(0, 'sha256:image\n'), result(2)]);

    expect(await scanSemgrep(run)).toBe(2);
    expect(calls.map((call) => call.command)).toEqual(['docker', 'docker']);
    expect(calls[1]?.args).toContain('sha256:image');
    expect(calls[1]?.args).toContain('semgrep');
    expect(calls[1]?.args).toContain('--error');
    expect(calls[1]?.mode).toBe('inherit');
  });

  it.each([
    'failed to fetch oauth token: 401 Unauthorized',
    '429 Too Many Requests',
    'Cannot connect to the Docker daemon',
  ])('falls back to the same pinned Semgrep through pipx when Docker reports %j', async (problem) => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { run, calls } = runnerFor([result(1, '', problem), result(0)]);

    expect(await scanSemgrep(run)).toBe(0);
    expect(calls.map((call) => call.command)).toEqual(['docker', 'pipx']);
    expect(calls[1]?.args).toEqual([
      'run',
      '--spec',
      `semgrep==${recipe.split('semgrep/semgrep:')[1]?.split('@')[0] ?? 'no release'}`,
      'semgrep',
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
    ]);
  });

  it('does not hide an image recipe error by installing another engine', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { run, calls } = runnerFor([result(1, '', 'Dockerfile parse error: unknown instruction')]);

    expect(await scanSemgrep(run)).toBe(1);
    expect(calls.map((call) => call.command)).toEqual(['docker']);
  });

  it('fails non-zero when docker build exits 0 with an empty image id', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { run, calls } = runnerFor([result(0, '')]);

    expect(await scanSemgrep(run)).toBe(1);
    expect(calls.map((call) => call.command)).toEqual(['docker']);
  });
});
