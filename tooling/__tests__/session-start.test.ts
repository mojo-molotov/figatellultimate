import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { collectSessionStart, formatSessionStart, type SessionStartDeps } from '../session-start.ts';

const ROOT = join(import.meta.dirname, '..', '..');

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

        if (command === 'git' && args[0] === 'rev-parse' && args.includes('--git-common-dir'))
          return { status: 0, stdout: '/repo/.git\n', stderr: '' };

        if (command === 'git' && args[0] === 'worktree')
          return { status: 0, stdout: 'worktree /repo\nHEAD 1234\n', stderr: '' };

        if (command === 'gh' && args[0] === 'api') return { status: 0, stdout: '', stderr: '' };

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
      now: () => new Date('2026-12-25T19:00:00Z'),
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
      dueSkillReviews: [],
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

  it('reminds sessions only when weekly or monthly skill review due dates have passed', () => {
    const todo = [
      '2026-12-27 10:00 CET',
      'Next weekly review of the skills: Monday 2026-12-28 (last: 2026-12-23). Next monthly one: 2027-01-22 (last: 2026-12-22).',
      '1. ⬜ Secret task',
    ].join('\n');

    const beforeBoth = collectSessionStart(
      fakeDeps({
        now: () => new Date('2026-12-27T12:00:00Z'),
        readText: () => todo,
      }),
    );

    expect(beforeBoth.snapshot?.dueSkillReviews).toEqual([]);
    expect(beforeBoth.message).not.toContain('Skill reviews due');

    const weeklyDue = collectSessionStart(
      fakeDeps({
        now: () => new Date('2026-12-29T08:00:00Z'),
        readText: () => todo,
      }),
    );

    expect(weeklyDue.snapshot?.dueSkillReviews).toEqual([{ kind: 'weekly', dueDate: '2026-12-28' }]);
    expect(weeklyDue.message).toContain('Skill reviews due: weekly (due 2026-12-28) (see skill-review)');
    expect(weeklyDue.message).not.toContain('monthly');
    expect(weeklyDue.message).not.toContain('Secret task');

    const bothDue = collectSessionStart(
      fakeDeps({
        now: () => new Date('2027-01-23T08:00:00Z'),
        readText: () => todo,
      }),
    );

    expect(bothDue.snapshot?.dueSkillReviews).toEqual([
      { kind: 'weekly', dueDate: '2026-12-28' },
      { kind: 'monthly', dueDate: '2027-01-22' },
    ]);
    expect(bothDue.message).toContain('Skill reviews due: weekly (due 2026-12-28), monthly (due 2027-01-22)');

    const changelog = '## Reviews\n\n### 2026-12-22, Claude Opus 5.6, 51 → 48\n';

    const beforeFallback = collectSessionStart(
      fakeDeps({
        now: () => new Date('2027-01-21T12:00:00Z'),
        exists: (path) => path.endsWith('changelog.md'),
        readText: () => changelog,
      }),
    );

    expect(beforeFallback.snapshot?.dueSkillReviews).toEqual([]);
    expect(beforeFallback.message).not.toContain('Skill reviews due');

    const afterFallback = collectSessionStart(
      fakeDeps({
        now: () => new Date('2027-01-22T00:00:00Z'),
        exists: (path) => path.endsWith('changelog.md'),
        readText: () => changelog,
      }),
    );

    expect(afterFallback.snapshot?.dueSkillReviews).toEqual([{ kind: 'monthly', dueDate: '2027-01-22' }]);
    expect(afterFallback.message).toContain('Skill reviews due: monthly (due 2027-01-22)');

    const techWatchAndLegacy = [
      '2026-12-27 10:00 CET',
      'Next tech-watch: Monday 2026-12-28 (last: 2026-12-23).',
      'Monthly review of the skills: 2026-12-22, next 2027-01-22.',
    ].join('\n');

    const techWatchDue = collectSessionStart(
      fakeDeps({
        now: () => new Date('2026-12-29T08:00:00Z'),
        readText: () => techWatchAndLegacy,
      }),
    );

    expect(techWatchDue.snapshot?.dueSkillReviews).toEqual([{ kind: 'weekly', dueDate: '2026-12-28' }]);

    const inProgressWeekly = collectSessionStart(
      fakeDeps({
        now: () => new Date('2026-12-29T08:00:00Z'),
        readText: () =>
          '2026-12-29 08:00 CET\nNext weekly review of the skills: in progress (last: 2026-12-23). Next monthly one: 2027-01-22.\n',
      }),
    );

    expect(inProgressWeekly.snapshot?.dueSkillReviews).toEqual([]);
    expect(inProgressWeekly.message).not.toContain('Skill reviews due');

    const skillText = readFileSync(join(ROOT, '.claude', 'skills', 'skill-review', 'SKILL.md'), 'utf8');

    expect(skillText).toContain('pnpm session:start');
  });

  it('prints one line naming issues closed since the last look that still have open or refused boxes', () => {
    const writes: { path: string; content: string }[] = [];
    const lastLook = '2026-12-25T10:00:00.000Z';

    const closedPayload = [
      // Closed before last look: ignored.
      JSON.stringify({
        number: 10,
        body: '## Done when\n- [ ] Older box\n',
        closedAt: '2026-12-24T10:00:00.000Z',
        stateReason: 'completed',
      }),
      // Closed since last look, all settled (met + moved + declined): ignored.
      JSON.stringify({
        number: 11,
        body: '## Done when\n- [x] Done\n- [ ] ~~Split~~ moved to #15: split\n- [ ] ~~Skip~~ declined: out of scope\n',
        closedAt: '2026-12-25T12:00:00.000Z',
        stateReason: 'completed',
      }),
      // Closed as not_planned: ignored.
      JSON.stringify({
        number: 12,
        body: '## Done when\n- [ ] Skipped\n',
        closedAt: '2026-12-25T13:00:00.000Z',
        stateReason: 'not_planned',
      }),
      // Closed since last look with an open box and a refused box: warned!
      JSON.stringify({
        number: 14,
        body: '## Done when\n- [ ] Left open\n- [x] ~~Bad box~~\n',
        closedAt: '2026-12-25T14:00:00.000Z',
        stateReason: 'completed',
      }),
    ].join('\n');

    const warned = collectSessionStart(
      fakeDeps({
        exists: (path) => path.endsWith('session-start-issue-audit.txt'),
        readText: () => lastLook,
        writeText: (path, content) => {
          writes.push({ path, content });
        },
        run: (command, args) => {
          if (command === 'gh' && args[0] === 'api') return { status: 0, stdout: closedPayload, stderr: '' };

          return fakeDeps().run(command, args);
        },
      }),
    );

    expect(warned.exitCode).toBe(0);
    expect(warned.snapshot?.closedWithOpenBoxes).toEqual([{ number: 14, openCount: 2 }]);
    expect(warned.message).toContain('Closed issues with open boxes: #14 (2) (run pnpm issue:audit)');
    // Does not advance the stamp while unsettled issues remain.
    expect(writes).toEqual([]);

    // Once clean, no warning line is printed and the last-look stamp advances.
    const clean = collectSessionStart(
      fakeDeps({
        exists: (path) => path.endsWith('session-start-issue-audit.txt'),
        readText: () => lastLook,
        writeText: (path, content) => {
          writes.push({ path, content });
        },
        run: (command, args) => {
          if (command === 'gh' && args[0] === 'api')
            return {
              status: 0,
              stdout: JSON.stringify({
                number: 14,
                body: '## Done when\n- [x] Done\n- [ ] ~~Split~~ moved to #15: split\n',
                closedAt: '2026-12-25T14:00:00.000Z',
                stateReason: 'completed',
              }),
              stderr: '',
            };

          return fakeDeps().run(command, args);
        },
      }),
    );

    expect(clean.snapshot?.closedWithOpenBoxes).toEqual([]);
    expect(clean.message).not.toContain('Closed issues with open boxes');
    expect(writes).toEqual([
      { path: join('/repo', '.git', 'session-start-issue-audit.txt'), content: '2026-12-25T19:00:00.000Z' },
    ]);
  });
});
