import { describe, expect, it } from 'vitest';

import { planProjectMoves, runProjectMove, type ProjectBoardState } from '../project-move.ts';

const BOARD_A: ProjectBoardState = {
  projectNumber: 3,
  projectId: 'PVT_3',
  statusFieldId: 'PVTF_3',
  statusOptions: [
    { id: 'OPT_TODO', name: 'Todo' },
    { id: 'OPT_PROG', name: 'In Progress' },
    { id: 'OPT_DONE', name: 'Done' },
  ],
  item: { id: 'PVTI_3', status: 'Todo' },
};

const BOARD_B: ProjectBoardState = {
  projectNumber: 7,
  projectId: 'PVT_7',
  statusFieldId: 'PVTF_7',
  statusOptions: [
    { id: 'OPT_B_PROG', name: 'In Progress' },
    { id: 'OPT_B_DONE', name: 'Done' },
  ],
  item: { id: 'PVTI_7', status: 'In Progress' },
};

describe('planProjectMoves', () => {
  it('plans moves across multiple boards matching Status case-insensitively', () => {
    const { moves, errors } = planProjectMoves(42, 'done', [BOARD_A, BOARD_B]);

    expect(errors).toEqual([]);
    expect(moves).toEqual([
      {
        projectNumber: 3,
        projectId: 'PVT_3',
        itemId: 'PVTI_3',
        fieldId: 'PVTF_3',
        optionId: 'OPT_DONE',
        from: 'Todo',
        to: 'Done',
      },
      {
        projectNumber: 7,
        projectId: 'PVT_7',
        itemId: 'PVTI_7',
        fieldId: 'PVTF_7',
        optionId: 'OPT_B_DONE',
        from: 'In Progress',
        to: 'Done',
      },
    ]);
  });

  it('refuses empty boards, missing items, missing Status fields, and unknown options', () => {
    expect(planProjectMoves(42, 'Done', []).errors[0]).toContain('not linked');
    expect(planProjectMoves(42, 'Done', [{ ...BOARD_A, item: undefined }]).errors[0]).toContain('not on project #3');
    expect(planProjectMoves(42, 'Done', [{ ...BOARD_A, statusFieldId: undefined }]).errors[0]).toContain('no "Status"');
    expect(planProjectMoves(42, 'Archived', [BOARD_A]).errors[0]).toContain('no Status option "Archived"');
  });
});

describe('runProjectMove', () => {
  function fakeGh() {
    const mutations: string[] = [];

    const gh = (args: readonly string[]) => {
      const ok = (val: unknown) => ({ status: 0, stdout: JSON.stringify(val), stderr: '' });
      const call = args.join(' ');

      if (call.startsWith('repo view')) return ok({ owner: { login: 'owner' }, name: 'repo' });

      if (call.startsWith('api graphql'))
        return ok({
          data: {
            repository: {
              issue: { projectItems: { nodes: [{ project: { number: 3 } }, { project: { number: 7 } }] } },
            },
          },
        });

      if (call.startsWith('project view 3')) return ok({ id: 'PVT_3' });

      if (call.startsWith('project view 7')) return ok({ id: 'PVT_7' });

      if (call.startsWith('project field-list 3'))
        return ok({ fields: [{ id: 'PVTF_3', name: 'Status', options: BOARD_A.statusOptions }] });

      if (call.startsWith('project field-list 7'))
        return ok({ fields: [{ id: 'PVTF_7', name: 'Status', options: BOARD_B.statusOptions }] });

      if (call.startsWith('project item-list 3'))
        return ok({
          items: [
            { id: 'PVTI_PR', status: 'Todo', content: { number: 42, type: 'PullRequest', repository: 'owner/repo' } },
            { id: 'PVTI_OTHER', status: 'Todo', content: { number: 42, type: 'Issue', repository: 'other/repo' } },
            { id: 'PVTI_3', status: 'Todo', content: { number: 42, type: 'Issue', repository: 'owner/repo' } },
          ],
        });

      if (call.startsWith('project item-list 7'))
        return ok({
          items: [
            { id: 'PVTI_7', status: 'In Progress', content: { number: 42, type: 'Issue', repository: 'owner/repo' } },
          ],
        });

      mutations.push(call);

      return { status: 0, stdout: '', stderr: '' };
    };

    return { gh, mutations };
  }

  it('moves cards across all linked projects and assigns the caller when requested', () => {
    const { gh, mutations } = fakeGh();
    const outcome = runProjectMove({ issue: '42', status: 'Done', assignMe: true }, gh);

    expect(outcome.exitCode).toBe(0);
    expect(outcome.moves).toHaveLength(2);
    expect(outcome.assignee).toBe('assigned');
    expect(mutations).toHaveLength(3);
    expect(mutations[2]).toBe('issue edit 42 --add-assignee @me');
  });

  it('performs zero mutations on --dry-run and on domain refusal', () => {
    const dry = fakeGh();

    expect(runProjectMove({ issue: '42', status: 'Done', dryRun: true }, dry.gh).exitCode).toBe(0);
    expect(dry.mutations).toEqual([]);

    const bad = fakeGh();

    expect(runProjectMove({ issue: '42', status: 'Nonexistent' }, bad.gh).exitCode).toBe(1);
    expect(bad.mutations).toEqual([]);
  });

  it('exits 2 on invalid issue/project numbers or mutually exclusive assignee flags', () => {
    const { gh } = fakeGh();

    expect(runProjectMove({ issue: '0', status: 'Done' }, gh).exitCode).toBe(2);
    expect(runProjectMove({ issue: '42', status: 'Done', project: 'abc' }, gh).exitCode).toBe(2);
    expect(runProjectMove({ issue: '42', status: 'Done', assignMe: true, unassignMe: true }, gh).exitCode).toBe(2);
  });
});
