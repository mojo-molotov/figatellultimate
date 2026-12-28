import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  classifyTodoLines,
  extractReferences,
  formatTodoReconcile,
  type GitHubRefState,
  reconcileTodo,
  type TodoReconcileDeps,
} from '../todo-reconcile.ts';

const cli = join(import.meta.dirname, '..', 'todo-reconcile.ts');

describe('todo-reconcile', () => {
  it('extracts unique positive #NNN references from task lines', () => {
    expect(extractReferences('- [ ] Finish #1204 (see #1200 and #1204)')).toEqual([1204, 1200]);
    expect(extractReferences('Plain line without refs or #0')).toEqual([]);
    expect(extractReferences('https://example.com/#123 should not match path fragment')).toEqual([]);
  });

  it('flags only lines whose PRs are all merged and issues are all closed', () => {
    const markdown = [
      '# Local tasks',
      '- [ ] Done PR #10',
      '- [ ] Done issue #11 and PR #10',
      '- [ ] Mixed #10 and open #12',
      '- [ ] Open issue #13',
      '- [ ] Closed unmerged PR #14',
      '- [ ] Ghost ref #999',
      '- [x] Already checked #10',
      '- [ ] Plain note',
    ].join('\n');

    const states = new Map<number, GitHubRefState>([
      [10, { kind: 'pr', state: 'MERGED' }],
      [11, { kind: 'issue', state: 'CLOSED' }],
      [12, { kind: 'pr', state: 'OPEN' }],
      [13, { kind: 'issue', state: 'OPEN' }],
      [14, { kind: 'pr', state: 'CLOSED' }],
    ]);

    const result = classifyTodoLines(markdown, states);

    expect(result.staleLines.map((line) => line.lineNumber)).toEqual([2, 3]);
    expect(result.unknownLines).toEqual([{ lineNumber: 7, text: '- [ ] Ghost ref #999', missing: [999] }]);
  });

  it('reconciles a fixture file and surfaces squash-merged branches and worktrees', () => {
    const pulls = [
      {
        number: 10,
        headRefName: 'fix/alpha',
        baseRefName: 'dev',
        headRefOid: 'aaa111',
        state: 'MERGED',
        isCrossRepository: false,
      },
      {
        number: 12,
        headRefName: 'feat/open',
        baseRefName: 'dev',
        headRefOid: 'bbb222',
        state: 'OPEN',
        isCrossRepository: false,
      },
    ];

    const issues = [
      { number: 11, state: 'CLOSED' },
      { number: 13, state: 'OPEN' },
    ];

    const deps: TodoReconcileDeps = {
      cwd: '/repo',
      exists: () => true,
      readText: () => '- [ ] Merged #10 and closed #11\n- [ ] Keep open #12\n- [ ] Missing #404\n',
      run: (command, args) => {
        if (command === 'gh' && args[0] === 'pr') return { status: 0, stdout: JSON.stringify(pulls), stderr: '' };

        if (command === 'gh' && args[0] === 'issue') return { status: 0, stdout: JSON.stringify(issues), stderr: '' };

        if (command === 'git' && args[0] === 'worktree') {
          return {
            status: 0,
            stdout: 'worktree /repo/.worktrees/alpha\nbranch refs/heads/fix/alpha\n\n',
            stderr: '',
          };
        }

        if (command === 'git' && args[0] === 'for-each-ref') {
          return {
            status: 0,
            stdout: 'fix/alpha aaa111\nfeat/open bbb222\ndev ccc333\n',
            stderr: '',
          };
        }

        return { status: 1, stdout: '', stderr: 'unexpected' };
      },
    };

    const report = reconcileTodo('TODO.md', deps);

    expect(report.ghError).toBeNull();
    expect(report.staleLines).toHaveLength(1);
    expect(report.staleLines[0]?.lineNumber).toBe(1);
    expect(report.unknownLines).toHaveLength(1);
    expect(report.unknownLines[0]?.missing).toEqual([404]);
    expect(report.mergedBranches).toEqual([
      {
        name: 'fix/alpha',
        worktree: '/repo/.worktrees/alpha',
        why: 'merged by #10, but checked out in /repo/.worktrees/alpha',
      },
    ]);

    const text = formatTodoReconcile(report);

    expect(text).toContain('L1 [#10 pr:MERGED, #11 issue:CLOSED]');
    expect(text).toContain('fix/alpha — merged by #10, but checked out in /repo/.worktrees/alpha');
    expect(text).toContain('#404');
  });

  it('rejects invalid CLI arguments and missing files deterministically', () => {
    const badFlag = spawnSync(process.execPath, [cli, '--bogus'], { encoding: 'utf8' });

    expect(badFlag.status).toBe(2);
    expect(badFlag.stderr).toContain('Usage:');

    const missing = spawnSync(process.execPath, [cli, 'does-not-exist-todo.md'], { encoding: 'utf8' });

    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain('Task file not found');
  });
});
