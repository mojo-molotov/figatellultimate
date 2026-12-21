import { describe, expect, it } from 'vitest';

import {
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
  });
});
