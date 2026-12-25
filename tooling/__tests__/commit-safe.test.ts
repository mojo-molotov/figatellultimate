import { describe, expect, it } from 'vitest';

import {
  formatCommitMessage,
  runCommitSafe,
  stagedProblems,
  wrapCommitBody,
  type CommitSafeDeps,
} from '../commit-safe.ts';

describe('wrapCommitBody and formatCommitMessage', () => {
  it('wraps long prose lines at or below 90 columns while preserving fenced code blocks and URLs', () => {
    const longLine =
      'This is a long explanatory commit body paragraph that exceeds ninety characters and should wrap cleanly onto multiple lines without breaking words.';

    const url = 'https://example.com/' + 'segment/'.repeat(15);
    const fenced = '```sh\n' + 'x'.repeat(110) + '\n```';

    const wrapped = wrapCommitBody(`${longLine}\n\n${url}\n\n${fenced}`, 90);
    const lines = wrapped.split('\n');

    expect((lines[0] ?? '').length).toBeLessThanOrEqual(90);
    expect((lines[1] ?? '').length).toBeLessThanOrEqual(90);
    expect(wrapped).toContain(url);
    expect(wrapped).toContain('x'.repeat(110));

    const message = formatCommitMessage({
      header: 'feat(tooling): add helper',
      body: longLine,
      trailers: ['Refs #10'],
    });

    expect(message.startsWith('feat(tooling): add helper\n\n')).toBe(true);
    expect(message.endsWith('\n\nRefs #10\n')).toBe(true);
  });
});

describe('stagedProblems', () => {
  it('refuses forbidden branches, empty staged sets, and generated AGENTS.md', () => {
    expect(stagedProblems('dev', ['README.md'])[0]).toContain('forbidden');
    expect(stagedProblems('main', ['README.md'])[0]).toContain('forbidden');
    expect(stagedProblems('train/2026-12-25', ['README.md'])[0]).toContain('forbidden');
    expect(stagedProblems('feature/x', [])[0]).toContain('nothing staged');
    expect(stagedProblems('feature/x', ['examples/next/AGENTS.md'])[0]).toContain('forbidden generated file');
    expect(stagedProblems('feature/x', ['tooling/commit-safe.ts'])).toEqual([]);
  });
});

describe('runCommitSafe', () => {
  function fakeDeps(overrides: Partial<Record<string, number>> = {}) {
    const calls: string[] = [];

    const deps: CommitSafeDeps = {
      run: (command, args) => {
        const key = `${command} ${args.slice(0, 2).join(' ')}`;

        calls.push(`${command} ${args.join(' ')}`);

        if (command === 'git' && args[0] === 'rev-parse') return { status: 0, stdout: 'feature/test\n', stderr: '' };

        if (command === 'git' && args[0] === 'diff')
          return { status: 0, stdout: 'tooling/commit-safe.ts\0', stderr: '' };

        const status = overrides[key] ?? 0;

        return { status, stdout: '', stderr: status === 0 ? '' : 'failed' };
      },
    };

    return { deps, calls };
  }

  it('validates staged files, runs commitlint, and commits when not in dry-run', () => {
    const { deps, calls } = fakeDeps();
    const outcome = runCommitSafe({ header: 'feat(tooling): add helper', body: 'Why it matters.' }, deps);

    expect(outcome.exitCode).toBe(0);
    expect(calls.some((call) => call.startsWith('pnpm exec commitlint'))).toBe(true);
    expect(calls.some((call) => call.startsWith('git commit -F -'))).toBe(true);
  });

  it('skips git commit on --dry-run and refuses failing checks or invalid headers', () => {
    const dry = fakeDeps();

    expect(runCommitSafe({ header: 'feat(tooling): dry run', dryRun: true }, dry.deps).exitCode).toBe(0);
    expect(runCommitSafe({ header: 'feat(tooling): dry run', fix: true, dryRun: true }, dry.deps).exitCode).toBe(2);
    expect(dry.calls.some((call) => call.startsWith('git commit'))).toBe(false);

    const lintFail = fakeDeps({ 'pnpm exec eslint': 1 });

    expect(runCommitSafe({ header: 'feat(tooling): fail lint' }, lintFail.deps).exitCode).toBe(1);
    expect(lintFail.calls.some((call) => call.startsWith('git commit'))).toBe(false);

    const commitlintFail = fakeDeps({ 'pnpm exec commitlint': 1 });

    expect(runCommitSafe({ header: 'bad header' }, commitlintFail.deps).exitCode).toBe(1);
    expect(runCommitSafe({ header: '' }, dry.deps).exitCode).toBe(2);
    expect(runCommitSafe({ header: `feat: ${'a'.repeat(100)}` }, dry.deps).exitCode).toBe(1);
  });
});
