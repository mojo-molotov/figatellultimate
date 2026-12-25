import { describe, expect, it } from 'vitest';

import {
  evaluateBatchPreflight,
  renderBatchPrBody,
  runBatchPreflight,
  type BatchPreflightDeps,
} from '../batch-preflight.ts';
import { BATCH_WORKFLOWS } from '../main-merge.ts';
import { COLUMNS } from '../train-merge.ts';

const HEAD = 'a'.repeat(40);

describe('evaluateBatchPreflight and renderBatchPrBody', () => {
  it('marks ready only when main is ancestor, all workflows succeeded, zero later: lessons, and zero open dev PRs', () => {
    const green = evaluateBatchPreflight({
      headSha: HEAD,
      mainIsAncestor: true,
      workflows: ['ci.yml', ...BATCH_WORKFLOWS].map((workflow) => ({ workflow, state: 'success' })),
      pendingLessons: [],
      changedTestFiles: ['tooling/__tests__/batch-preflight.test.ts'],
      subjects: ['feat(tooling): add preflight'],
      openPrs: [],
    });

    expect(green.ready).toBe(true);
    expect(green.blockers).toEqual([]);

    const body = renderBatchPrBody(green);

    expect(body).toContain('## Changes');
    expect(body).toContain('## Tests reviewed');
    expect(body).not.toContain('## Lessons');
    expect(body).not.toContain('## Not green');
  });

  it('lists every blocker and populates ## Lessons and ## Not green skeletons when not ready', () => {
    const blocked = evaluateBatchPreflight({
      headSha: HEAD,
      mainIsAncestor: false,
      workflows: [
        { workflow: 'ci.yml', state: 'success' },
        { workflow: 'macos.yml', state: 'cancelled' },
      ],
      pendingLessons: [{ train: '90', lessons: ['add invariant'] }],
      changedTestFiles: [],
      subjects: [],
      openPrs: [{ number: 120, head: 'feature/x', title: 'wip' }],
    });

    expect(blocked.ready).toBe(false);
    expect(blocked.blockers).toHaveLength(4);

    const body = renderBatchPrBody(blocked);

    expect(body).toContain('## Lessons');
    expect(body).toContain('- #90:');
    expect(body).toContain('## Not green');
    expect(body).toContain('`macos.yml`: cancelled');
  });
});

describe('runBatchPreflight', () => {
  function fakeDeps(
    options: { readonly macosState?: string; readonly lesson?: string; readonly mainAncestor?: boolean } = {},
  ): BatchPreflightDeps {
    const { macosState = 'success', lesson = 'none: one-off', mainAncestor = true } = options;

    return {
      git: (args) => {
        if (args[0] === 'rev-parse') return { status: 0, stdout: `${HEAD}\n`, stderr: '' };

        if (args[0] === 'merge-base') return { status: mainAncestor ? 0 : 1, stdout: '', stderr: '' };

        if (args[0] === 'diff')
          return {
            status: 0,
            stdout: 'tooling/batch-preflight.ts\0packages/ui/button.test.tsx\0docs/README.md\0',
            stderr: '',
          };

        if (args[0] === 'log') return { status: 0, stdout: 'feat(tooling): add preflight\n', stderr: '' };

        return { status: 0, stdout: '', stderr: '' };
      },
      gh: (args) => {
        const call = args.join(' ');
        const ok = (val: unknown) => ({ status: 0, stdout: JSON.stringify(val), stderr: '' });

        if (call.includes('/workflows/macos.yml/runs')) return ok([{ status: 'completed', conclusion: macosState }]);

        if (call.includes('/workflows/')) return ok([{ status: 'completed', conclusion: 'success' }]);

        if (call.includes('/compare/main...'))
          return ok({
            status: 'ahead',
            total: 1,
            commits: [{ sha: 'b'.repeat(40), subject: 'Merge pull request #55 from owner/train/2026-12-25' }],
          });

        if (call.startsWith('pr view 55'))
          return ok({
            state: 'MERGED',
            baseRefName: 'dev',
            headRefName: 'train/2026-12-25',
            headRefOid: HEAD,
            isCrossRepository: false,
            body: `## Review\n\n| ${COLUMNS.join(' | ')} |\n| --- | --- | --- | --- | --- | --- |\n| 1 | \`${HEAD.slice(0, 12)}\` | 1 | #1 | #2 | ${lesson} |\n`,
          });

        if (call.startsWith('pr list')) return ok([]);

        return { status: 1, stdout: '', stderr: `unexpected gh call: ${call}` };
      },
    };
  }

  it('returns exit 0 when ready, exit 1 when blockers remain, and exit 2 on invalid ref or git diff failure', () => {
    const ready = runBatchPreflight({ ref: 'origin/dev' }, fakeDeps());

    expect(ready.exitCode).toBe(0);
    expect(ready.report?.changedTestFiles).toContain('packages/ui/button.test.tsx');
    expect(runBatchPreflight({ ref: 'origin/dev' }, fakeDeps({ macosState: 'failure' })).exitCode).toBe(1);
    expect(runBatchPreflight({ ref: 'origin/dev' }, fakeDeps({ lesson: 'later: encode rule' })).exitCode).toBe(1);
    expect(runBatchPreflight({ ref: 'origin/dev' }, fakeDeps({ mainAncestor: false })).exitCode).toBe(1);
    expect(runBatchPreflight({ ref: '--bad' }, fakeDeps()).exitCode).toBe(2);

    const brokenGit = fakeDeps();

    expect(
      runBatchPreflight(
        { ref: 'origin/dev' },
        {
          ...brokenGit,
          git: (args) => (args[0] === 'diff' ? { status: 128, stdout: '', stderr: 'fatal' } : brokenGit.git(args)),
        },
      ).exitCode,
    ).toBe(2);
  });
});
