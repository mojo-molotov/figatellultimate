import { describe, expect, it } from 'vitest';

import {
  formatProjectSyncMarkdown,
  parseSyncBoard,
  parseSyncSources,
  planProjectSync,
  type ProjectSyncPlan,
  type SyncBoardItem,
  type SyncSourceItem,
  type SyncUpdate,
} from '../project-sync-plan.ts';

describe('project-sync-plan', () => {
  it('is idempotent when board items already match repository state', () => {
    const sources: readonly SyncSourceItem[] = [
      { number: 10, kind: 'issue', title: 'Fix bug', status: 'Todo', milestone: 'DX' },
    ];

    const board: readonly SyncBoardItem[] = [{ number: 10, kind: 'issue', status: 'Todo', milestone: 'DX' }];
    const plan: ProjectSyncPlan = planProjectSync(sources, board);

    expect(plan.ok).toBe(true);
    expect(plan.toAdd).toEqual([]);
    expect(plan.toUpdate).toEqual([]);
    expect(plan.unchanged).toEqual([10]);
  });

  it('distinguishes additions, status/milestone updates, and unchanged items', () => {
    const sources: readonly SyncSourceItem[] = [
      { number: 2, kind: 'pr', title: 'Ship CLI', status: 'In Progress', milestone: 'DX' },
      { number: 1, kind: 'issue', title: 'Add tests', status: 'Todo', milestone: 'Test' },
      { number: 3, kind: 'issue', title: 'Done item', status: 'Done', milestone: 'DX' },
    ];

    const board: readonly SyncBoardItem[] = [
      { number: 2, kind: 'pr', status: 'Todo', milestone: 'DX' },
      { number: 3, kind: 'issue', status: 'Done', milestone: 'DX' },
    ];

    const plan: ProjectSyncPlan = planProjectSync(sources, board);
    const update: SyncUpdate | undefined = plan.toUpdate[0];

    expect(plan.ok).toBe(false);
    expect(plan.toAdd.map((item) => item.number)).toEqual([1]);
    expect(update).toEqual({
      number: 2,
      kind: 'pr',
      fromStatus: 'Todo',
      toStatus: 'In Progress',
      fromMilestone: 'DX',
      toMilestone: 'DX',
    });
    expect(plan.unchanged).toEqual([3]);

    const md = formatProjectSyncMarkdown(plan);

    expect(md).toContain('## To add');
    expect(md).toContain('- issue #1: Add tests (status: Todo; milestone: Test)');
    expect(md).toContain('- pr #2: status: Todo -> In Progress');
    expect(md).toContain('Unchanged: 1 item(s).');
  });

  it('parses valid sync sources and board snapshots and rejects malformed inputs', () => {
    expect(parseSyncSources([{ number: 1, kind: 'issue', title: 'T', status: 'Todo' }])).toHaveLength(1);
    expect(parseSyncBoard([{ number: 1, kind: 'issue', status: 'Todo' }])).toHaveLength(1);
    expect(() => parseSyncSources({})).toThrow(TypeError);
    expect(() => parseSyncBoard([{ number: 1, kind: 'epic', status: 'Todo' }])).toThrow(TypeError);
  });
});
