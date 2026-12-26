import { describe, expect, it } from 'vitest';

import { collectSessionStart, formatSessionStart, type SessionStartDeps } from '../session-start.ts';

describe('collectSessionStart and formatSessionStart', () => {
  function fakeDeps(overrides: Partial<SessionStartDeps> = {}): SessionStartDeps {
    return {
      cwd: '/repo',
      home: '/home/dev',
      run: (command, args) => {
        if (command === 'git' && args[0] === 'rev-parse' && args[1] === '--abbrev-ref')
          return { status: 0, stdout: 'feature/demo\n', stderr: '' };

        if (command === 'git' && args[0] === 'rev-parse' && args[1] === '--short=12')
          return { status: 0, stdout: '1234567890ab\n', stderr: '' };

        if (command === 'git' && args[0] === 'status') return { status: 0, stdout: '', stderr: '' };

        if (command === 'git' && args[0] === 'rev-list') return { status: 0, stdout: '0\t0\n', stderr: '' };

        if (command === 'git' && args[0] === 'worktree')
          return { status: 0, stdout: 'worktree /repo\nHEAD 1234\n', stderr: '' };

        if (command === 'gh')
          return {
            status: 0,
            stdout: JSON.stringify([
              { number: 99, headRefName: 'feature/demo', baseRefName: 'dev', title: 'feat(tooling): demo' },
            ]),
            stderr: '',
          };

        return { status: 0, stdout: '', stderr: '' };
      },
      exists: (path) => path.endsWith('TODO.md'),
      readText: () => 'Updated 2026-12-25 19:00\n1. ⬜ Secret task that must not be printed\n',
      checkHooks: () => true,
      ...overrides,
    };
  }

  it('collects compact ground-truth state without ever printing TODO.md task text', () => {
    const outcome = collectSessionStart(fakeDeps());

    expect(outcome.exitCode).toBe(0);
    expect(outcome.message).toContain('Branch: feature/demo @ 1234567890ab (clean)');
    expect(outcome.message).toContain('Hooks: ok | AFK: Off');
    expect(outcome.message).toContain('TODO.md: 2026-12-25 19:00');
    expect(outcome.message).toContain('#99 feature/demo -> dev');
    expect(outcome.message).not.toContain('Secret task');
  });

  it('caps open PR display to 5 lines and returns exit 1 on detached HEAD or hook drift', () => {
    const many = formatSessionStart({
      branch: 'dev',
      head: '1234567890ab',
      dirtyFiles: 2,
      devSync: '1/0',
      worktrees: 2,
      hooksOk: true,
      afk: 'On',
      todoUpdated: null,
      openPullRequests: Array.from({ length: 8 }, (_, index) => ({
        number: index + 1,
        head: `feature/p${String(index)}`,
        base: 'dev',
        title: `PR ${String(index)}`,
      })),
      ghError: null,
    });

    expect(many.split('\n').length).toBeLessThanOrEqual(12);
    expect(many).toContain('and 3 more');

    expect(collectSessionStart(fakeDeps({ checkHooks: () => false })).exitCode).toBe(1);
    expect(
      collectSessionStart(
        fakeDeps({
          run: (command, args) =>
            command === 'git' && args[1] === '--abbrev-ref'
              ? { status: 0, stdout: 'HEAD\n', stderr: '' }
              : { status: 0, stdout: '1234567890ab\n', stderr: '' },
        }),
      ).exitCode,
    ).toBe(1);
  });
});
