import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  formatNotGreenLine,
  MACOS_PROOF_STEPS,
  MACOS_RECEIPT_DIR,
  parseNotGreenProofLine,
  runMacosLocalProof,
  sanitizedEnv,
  validateReceipt,
  type MacosProofDeps,
  type MacosProofReceipt,
} from '../macos-local-proof.ts';

const SHA = 'a'.repeat(40);
const NOW = new Date('2026-12-25T18:00:00.000Z');

function makeDeps(overrides: Partial<MacosProofDeps> = {}) {
  const calls: {
    readonly command: string;
    readonly args: readonly string[];
    readonly env: Readonly<Record<string, string | undefined>>;
  }[] = [];

  const written = new Map<string, string>();
  const dirs: string[] = [];

  const deps: MacosProofDeps = {
    platform: 'darwin',
    arch: 'arm64',
    nodeVersion: '26.15.1',
    cwd: '/Users/example/repo',
    env: { PATH: '/usr/bin', TERM: 'dumb', ACCESSIBLE: '1', NO_COLOR: '1', FORCE_COLOR: '1' },
    now: NOW,
    run: (command, args, options) => {
      calls.push({ command, args, env: options.env });

      if (command === 'git' && args[0] === 'status') return { status: 0, stdout: '', stderr: '' };

      if (command === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${SHA}\n`, stderr: '' };

      return { status: 0, stdout: '', stderr: '' };
    },
    mkdir: (path) => {
      dirs.push(path);
    },
    writeFile: (path, content) => {
      written.set(path, content);
    },
    ...overrides,
  };

  return { deps, calls, written, dirs };
}

describe('sanitizedEnv', () => {
  it('sets deterministic CI/terminal variables and clears inherited color and accessibility flags without mutating input', () => {
    const input = { PATH: '/usr/bin', TERM: 'dumb', ACCESSIBLE: '1', NO_COLOR: '1', FORCE_COLOR: '3' };
    const env = sanitizedEnv(input, 26);

    expect(env['TERM']).toBe('xterm-256color');
    expect(env['CI']).toBe('true');
    expect(env['TURBO_FORCE']).toBe('true');
    expect(env['CI_PLATFORM']).toBe('macos-local-node-26');
    expect(env['ACCESSIBLE']).toBeUndefined();
    expect(env['NO_COLOR']).toBeUndefined();
    expect(env['FORCE_COLOR']).toBeUndefined();
    expect(input.TERM).toBe('dumb');
  });
});

describe('formatNotGreenLine and parseNotGreenProofLine', () => {
  it('round-trips every structured field and emits no user home paths', () => {
    const receipt: MacosProofReceipt = {
      schema: 'macos-local-proof/v1',
      sha: SHA,
      runId: '987654321',
      platform: 'darwin-arm64',
      nodeVersion: '26.15.1',
      nodeMajor: 26,
      cleanBefore: true,
      cleanAfter: true,
      steps: { typecheck: 0, test: 0, build: 0, 'test:cli': 0 },
      completedAt: NOW.toISOString(),
    };

    const line = formatNotGreenLine(receipt);

    expect(line).toBe(
      `- \`macos.yml\`: local-proof run=987654321 sha=${SHA} platform=darwin-arm64 node=26.15.1 steps=typecheck:0,test:0,build:0,test:cli:0 clean=true`,
    );
    expect(line).not.toContain('/Users/');
    expect(parseNotGreenProofLine(line)).toEqual({
      runId: '987654321',
      sha: SHA,
      platform: 'darwin-arm64',
      nodeVersion: '26.15.1',
      nodeMajor: 26,
      steps: { typecheck: 0, test: 0, build: 0, 'test:cli': 0 },
      clean: true,
    });
    expect(parseNotGreenProofLine('- `macos.yml`: local-proof broken')).toBeUndefined();
    expect(
      parseNotGreenProofLine(
        `- \`macos.yml\`: local-proof run=LOCAL sha=${SHA.toUpperCase()} platform=DARWIN-ARM64 node=26.15.1 steps=typecheck:0,test:0,build:0,test:cli:0 clean=true`,
      ),
    ).toMatchObject({ runId: null, sha: SHA, platform: 'darwin-arm64' });
    expect(validateReceipt(receipt)).toEqual(receipt);
    expect(validateReceipt({ ...receipt, nodeMajor: 24 })).toBeUndefined();
    expect(validateReceipt({ schema: 'macos-local-proof/v1' })).toBeUndefined();
  });
});

describe('runMacosLocalProof', () => {
  it('runs pre-checks, offline install, all four macos.yml steps with sanitized env, and writes a receipt', () => {
    const { deps, calls, written } = makeDeps();
    const outcome = runMacosLocalProof({ sha: SHA, runId: '555' }, deps);

    expect(outcome.exitCode).toBe(0);
    expect(outcome.line).toContain(`run=555 sha=${SHA} platform=darwin-arm64 node=26.15.1`);
    expect(outcome.line).not.toContain('/Users/');

    const receiptPath = join('/Users/example/repo', MACOS_RECEIPT_DIR, `${SHA}.json`);
    const saved = written.get(receiptPath);

    expect(saved).toBeDefined();
    expect(validateReceipt(JSON.parse(saved ?? '{}'))).toEqual(outcome.receipt);

    const pnpmCalls = calls.filter((call) => call.command === 'pnpm');

    expect(pnpmCalls.map((call) => call.args.join(' '))).toEqual([
      'install --frozen-lockfile --offline',
      ...MACOS_PROOF_STEPS,
    ]);

    for (const call of pnpmCalls) {
      expect(call.env['TERM']).toBe('xterm-256color');
      expect(call.env['CI']).toBe('true');
      expect(call.env['TURBO_FORCE']).toBe('true');
      expect(call.env['CI_PLATFORM']).toBe('macos-local-node-26');
      expect(call.env['ACCESSIBLE']).toBeUndefined();
      expect(call.env['NO_COLOR']).toBeUndefined();
    }
  });

  it('refuses invalid CLI arguments with exit code 2', () => {
    const { deps, written } = makeDeps();

    expect(runMacosLocalProof({ sha: 'not-a-sha' }, deps).exitCode).toBe(2);
    expect(runMacosLocalProof({ sha: SHA, runId: 'abc' }, deps).exitCode).toBe(2);
    expect(written.size).toBe(0);

    const cli = spawnSync(process.execPath, [join(import.meta.dirname, '..', 'macos-local-proof.ts')], {
      encoding: 'utf8',
    });

    expect(cli.status).toBe(2);
    expect(cli.stderr).toContain('Usage:');
  });

  it('refuses non-darwin hosts, dirty trees, SHA mismatches, failing steps, and post-run dirtiness without writing a receipt', () => {
    const linux = makeDeps({ platform: 'linux' });

    expect(runMacosLocalProof({ sha: SHA }, linux.deps)).toMatchObject({ exitCode: 1 });
    expect(linux.written.size).toBe(0);

    const dirtyBefore = makeDeps({
      run: (command, args) =>
        command === 'git' && args[0] === 'status'
          ? { status: 0, stdout: ' M package.json\n', stderr: '' }
          : { status: 0, stdout: `${SHA}\n`, stderr: '' },
    });

    expect(runMacosLocalProof({ sha: SHA }, dirtyBefore.deps)).toMatchObject({ exitCode: 1 });
    expect(dirtyBefore.written.size).toBe(0);

    const wrongSha = makeDeps({
      run: (command, args) =>
        command === 'git' && args[0] === 'rev-parse'
          ? { status: 0, stdout: `${'b'.repeat(40)}\n`, stderr: '' }
          : { status: 0, stdout: '', stderr: '' },
    });

    expect(runMacosLocalProof({ sha: SHA }, wrongSha.deps)).toMatchObject({ exitCode: 1 });
    expect(wrongSha.written.size).toBe(0);

    const failingStep = makeDeps({
      run: (command, args) => {
        if (command === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${SHA}\n`, stderr: '' };

        if (command === 'pnpm' && args[0] === 'test') return { status: 1, stdout: '', stderr: 'failed' };

        return { status: 0, stdout: '', stderr: '' };
      },
    });

    expect(runMacosLocalProof({ sha: SHA }, failingStep.deps)).toMatchObject({ exitCode: 1 });
    expect(failingStep.written.size).toBe(0);

    let statusCount = 0;

    const dirtyAfter = makeDeps({
      run: (command, args) => {
        if (command === 'git' && args[0] === 'status') {
          statusCount += 1;

          return { status: 0, stdout: statusCount === 1 ? '' : '?? left-behind.txt\n', stderr: '' };
        }

        if (command === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: `${SHA}\n`, stderr: '' };

        return { status: 0, stdout: '', stderr: '' };
      },
    });

    expect(runMacosLocalProof({ sha: SHA }, dirtyAfter.deps)).toMatchObject({ exitCode: 1 });
    expect(dirtyAfter.written.size).toBe(0);
  });
});
