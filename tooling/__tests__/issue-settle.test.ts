import { describe, expect, it } from 'vitest';

import {
  buildFollowUpBody,
  findExistingFollowUp,
  parseSettleArgs,
  rewriteBoxInBody,
  settleIssue,
} from '../issue-settle.ts';
import { extractDoneWhenBoxes } from '../evidence-check.ts';

interface FakeIssue {
  number: number;
  title: string;
  body: string;
  state: string;
  labels: { name: string }[];
  milestone: { number: number; title: string } | null;
  pull_request?: unknown;
}

function fakeGitHub(initialIssues: readonly FakeIssue[], options: { readonly editOnSecondRead?: string } = {}) {
  const issues = new Map<number, FakeIssue>(initialIssues.map((issue) => [issue.number, structuredClone(issue)]));
  const creates: { args: readonly string[]; number: number }[] = [];
  const patches: { number: number; body: string }[] = [];
  let nextNumber = Math.max(0, ...initialIssues.map((issue) => issue.number)) + 1;
  let readsOfMain = 0;

  return {
    issues,
    creates,
    patches,
    gh: (args: readonly string[]) => {
      const ok = (stdout: string) => ({ status: 0, stdout, stderr: '' });
      const call = args.join(' ');

      if (args[0] === 'api' && args[1] === '-X' && args[2] === 'POST' && args[3] === 'repos/{owner}/{repo}/issues') {
        const title = args.find((arg) => arg.startsWith('title='))?.slice('title='.length) ?? '';
        const body = args.find((arg) => arg.startsWith('body='))?.slice('body='.length) ?? '';
        const milestoneArg = args.find((arg) => arg.startsWith('milestone='))?.slice('milestone='.length);
        const labels = args.filter((arg) => arg.startsWith('labels[]=')).map((arg) => ({ name: arg.slice(9) }));

        const created: FakeIssue = {
          number: nextNumber++,
          title,
          body,
          state: 'open',
          labels,
          milestone: milestoneArg === undefined ? null : { number: Number.parseInt(milestoneArg, 10), title: 'M' },
        };

        issues.set(created.number, created);
        creates.push({ args, number: created.number });

        return ok(`${String(created.number)}\n`);
      }

      const patchMatch =
        args[0] === 'api' && args[1] === '-X' && args[2] === 'PATCH'
          ? /^repos\/\{owner\}\/\{repo\}\/issues\/(\d+)$/.exec(args[3] ?? '')
          : null;

      if (patchMatch?.[1] !== undefined) {
        const number = Number.parseInt(patchMatch[1], 10);
        const body = args.find((arg) => arg.startsWith('body='))?.slice('body='.length) ?? '';
        const existing = issues.get(number);

        if (existing === undefined) return { status: 1, stdout: '', stderr: 'not found' };

        existing.body = body;
        patches.push({ number, body });

        return ok(`${String(number)}\n`);
      }

      if (call.includes('issues?state=all&sort=created')) {
        const list = [...issues.values()]
          .filter((issue) => issue.pull_request === undefined)
          .sort((a, b) => b.number - a.number)
          .map(({ number, title, body }) => ({ number, title, body }));

        return ok(JSON.stringify(list));
      }

      const getMatch = args[0] === 'api' ? /^repos\/\{owner\}\/\{repo\}\/issues\/(\d+)$/.exec(args[1] ?? '') : null;

      if (getMatch?.[1] !== undefined) {
        const number = Number.parseInt(getMatch[1], 10);
        const existing = issues.get(number);

        if (existing === undefined) return { status: 1, stdout: '', stderr: '404' };

        if (args.includes('--jq') && args.includes('.pull_request == null')) {
          return ok(existing.pull_request === undefined ? 'true\n' : 'false\n');
        }

        readsOfMain += 1;

        if (options.editOnSecondRead !== undefined && readsOfMain === 2) {
          existing.body = options.editOnSecondRead;
        }

        return ok(JSON.stringify(existing));
      }

      throw new Error(`Unexpected gh call: ${call}`);
    },
  };
}

const sampleIssue: FakeIssue = {
  number: 50,
  title: 'Ship check table',
  body: [
    '## Scope',
    '',
    'Build the check table.',
    '',
    '## Done when',
    '',
    '- [x] Linux machine was checked',
    '- [ ] A table lists each tool',
    '  and machine',
    '- [x] ~~Legacy mode supported~~',
  ].join('\r\n'),
  state: 'open',
  labels: [{ name: 'area:agents' }, { name: 'effort:S' }],
  milestone: { number: 7, title: 'Workflow' },
};

describe('parseSettleArgs', () => {
  it('parses list, move, and decline commands and rejects malformed combinations', () => {
    expect(parseSettleArgs(['50'])).toEqual({ action: 'list', issue: 50 });
    expect(parseSettleArgs(['50', '2', '--move', 'Check macOS', '--why', 'only Linux ran'])).toEqual({
      action: 'move',
      issue: 50,
      box: 2,
      title: 'Check macOS',
      why: 'only Linux ran',
    });
    expect(parseSettleArgs(['50', '3', '--decline', 'out of scope'])).toEqual({
      action: 'decline',
      issue: 50,
      box: 3,
      reason: 'out of scope',
    });

    expect(parseSettleArgs([])).toBeUndefined();
    expect(parseSettleArgs(['0'])).toBeUndefined();
    expect(parseSettleArgs(['50', '--decline', 'reason'])).toBeUndefined();
    expect(parseSettleArgs(['50', '2', '--move', 'Only title'])).toBeUndefined();
    expect(parseSettleArgs(['50', '2', '--move', 'Title', '--why', 'Reason', '--decline', 'Both'])).toBeUndefined();
    expect(parseSettleArgs(['50', '2', '--decline', '   '])).toBeUndefined();
  });
});

describe('settleIssue', () => {
  it('lists all Done when boxes with their classified states when no box number is passed', () => {
    const { gh, creates, patches } = fakeGitHub([sampleIssue]);
    const outcome = settleIssue({ action: 'list', issue: 50 }, gh);

    expect(outcome.exitCode).toBe(0);
    expect(outcome.message).toContain('1. [met] Linux machine was checked');
    expect(outcome.message).toContain('2. [open] A table lists each tool and machine');
    expect(outcome.message).toContain('3. [refused] Legacy mode supported');
    expect(creates).toEqual([]);
    expect(patches).toEqual([]);
  });

  it('creates the follow-up issue first with milestone and labels (no assignee), then strikes the box unticked', () => {
    const { gh, issues, creates, patches } = fakeGitHub([sampleIssue]);

    const outcome = settleIssue(
      { action: 'move', issue: 50, box: 2, title: 'Check remaining machines', why: 'only Linux was checked' },
      gh,
    );

    expect(outcome).toMatchObject({ exitCode: 0, createdIssue: 51 });
    expect(creates).toHaveLength(1);
    expect(creates[0]?.args.join(' ')).toContain('milestone=7');
    expect(creates[0]?.args.join(' ')).toContain('labels[]=area:agents');
    expect(creates[0]?.args.join(' ')).toContain('labels[]=effort:S');
    expect(creates[0]?.args.join(' ')).not.toContain('assignee');

    const followUp = issues.get(51);

    expect(followUp?.body).toContain('## Done when\n\n- [ ] A table lists each tool and machine');
    expect(followUp?.body).toContain('Linux machine was checked');
    expect(followUp?.body).toContain('only Linux was checked');
    expect(followUp?.body).toContain('Related to #50');

    expect(patches).toHaveLength(1);
    expect(patches[0]?.body).toContain(
      '\r\n- [ ] ~~A table lists each tool and machine~~ moved to #51: only Linux was checked\r\n',
    );
    expect(extractDoneWhenBoxes(patches[0]?.body ?? '')[1]).toMatchObject({
      state: 'moved',
      settled: true,
      checked: false,
      movedTo: 51,
      reason: 'only Linux was checked',
    });
  });

  it('declines a refused box by leaving it unticked and struck through with the reason', () => {
    const { gh, patches } = fakeGitHub([sampleIssue]);
    const outcome = settleIssue({ action: 'decline', issue: 50, box: 3, reason: 'legacy mode removed' }, gh);

    expect(outcome.exitCode).toBe(0);
    expect(patches).toHaveLength(1);
    expect(patches[0]?.body).toContain('- [ ] ~~Legacy mode supported~~ declined: legacy mode removed');
    expect(extractDoneWhenBoxes(patches[0]?.body ?? '')[2]).toMatchObject({
      state: 'declined',
      settled: true,
      checked: false,
      reason: 'legacy mode removed',
    });
  });

  it('stops without editing when the body changed meanwhile, and reuses the created issue on a second run', () => {
    const editedMeanwhile = sampleIssue.body.replace('Build the check table.', 'Build the check table (edited).');
    const mock = fakeGitHub([sampleIssue], { editOnSecondRead: editedMeanwhile });

    const first = settleIssue(
      { action: 'move', issue: 50, box: 2, title: 'Check remaining machines', why: 'only Linux was checked' },
      mock.gh,
    );

    expect(first).toMatchObject({ exitCode: 1, createdIssue: 51 });
    expect(first.message).toContain('edited meanwhile');
    expect(first.message).toContain('#51');
    expect(mock.creates).toHaveLength(1);
    expect(mock.patches).toHaveLength(0);
    expect(mock.issues.get(50)?.body).toBe(editedMeanwhile);

    // Second run against the updated state must reuse the already-created issue without duplicating it.
    const second = settleIssue(
      { action: 'move', issue: 50, box: 2, title: 'Check remaining machines', why: 'only Linux was checked' },
      mock.gh,
    );

    expect(second).toMatchObject({ exitCode: 0, reusedIssue: 51 });
    expect(mock.creates).toHaveLength(1);
    expect(mock.patches).toHaveLength(1);
    expect(mock.patches[0]?.body).toContain('Build the check table (edited).');
    expect(mock.patches[0]?.body).toContain(
      '- [ ] ~~A table lists each tool and machine~~ moved to #51: only Linux was checked',
    );
  });

  it('stops without patching on concurrent edit during --decline and rejects pull requests', () => {
    const editedMeanwhile = `${sampleIssue.body}\r\nExtra note`;
    const mock = fakeGitHub([sampleIssue], { editOnSecondRead: editedMeanwhile });

    const declined = settleIssue({ action: 'decline', issue: 50, box: 2, reason: 'not needed' }, mock.gh);

    expect(declined.exitCode).toBe(1);
    expect(declined.message).toContain('edited meanwhile');
    expect(mock.patches).toHaveLength(0);

    const prMock = fakeGitHub([{ ...sampleIssue, number: 60, pull_request: { url: 'https://example.com' } }]);

    expect(settleIssue({ action: 'list', issue: 60 }, prMock.gh).exitCode).toBe(2);
  });

  it('matches existing follow-up issues by Related to #<n> boundary and pure helpers preserve formatting', () => {
    const boxes = extractDoneWhenBoxes(sampleIssue.body);
    const secondBox = boxes[1];

    expect(secondBox).toBeDefined();

    if (secondBox === undefined) throw new Error('Expected second box');

    const body = buildFollowUpBody({ number: 50, title: sampleIssue.title }, secondBox, boxes, 'only Linux checked');

    expect(
      findExistingFollowUp(
        [
          { number: 50, title: 'Check remaining machines', body },
          {
            number: 52,
            title: 'Unrelated',
            body: '## Notes\n- Related to #500\n## Done when\n- [ ] A table lists each tool and machine',
          },
          { number: 53, title: 'Different title', body },
        ],
        50,
        'Check remaining machines',
        'A table lists each tool and machine',
      ),
    ).toBe(53);

    const rewritten = rewriteBoxInBody(sampleIssue.body, secondBox, { mode: 'decline', reason: 'not needed' });

    expect(rewritten).toContain('- [ ] ~~A table lists each tool and machine~~ declined: not needed');
    expect(rewritten).not.toContain('  and machine');
  });
});
