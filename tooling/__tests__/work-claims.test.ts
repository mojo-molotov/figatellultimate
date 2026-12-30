/** Who holds an issue or a pull request, and what a session may do about it (`../work-claims.ts`, `../claim.ts`). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { runClaim, type ClaimRequest } from '../claim.ts';
import { board } from '../train.ts';
import { mergeTrain } from '../train-merge.ts';
import {
  activeClaim,
  claimBody,
  claimProblems,
  sessionOf,
  type ClaimComment,
  type ClaimEvent,
} from '../work-claims.ts';

const ANN = 'a'.repeat(12);
const BOB = 'b'.repeat(12);
const START = Date.parse('2026-12-30T10:00:00Z');
const MINUTE = 60_000;

const comment = (id: number, minutes: number, event: ClaimEvent, association = 'OWNER'): ClaimComment => ({
  id,
  body: claimBody(event, 'text'),
  at: new Date(START + minutes * MINUTE).toISOString(),
  association,
});

const claim = (holder: string, hours = 2): ClaimEvent => ({ action: 'claim', holder, hours });
const release = (holder: string): ClaimEvent => ({ action: 'release', holder });

const holderAt = (minutes: number, ...comments: ClaimComment[]) =>
  activeClaim(comments, START + minutes * MINUTE)?.holder;

beforeEach(() => {
  vi.useFakeTimers({ now: START, toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('sessionOf', () => {
  it('tells sessions apart without publishing what identifies them', () => {
    const claude = sessionOf({ CLAUDE_CODE_SESSION_ID: 'secret-1' });

    expect(claude).toMatch(/^[0-9a-f]{12}$/);
    expect(sessionOf({ CLAUDE_CODE_SESSION_ID: 'secret-1' })).toBe(claude);
    expect(sessionOf({ CLAUDE_CODE_SESSION_ID: 'secret-2' })).not.toBe(claude);
    expect(sessionOf({ CODEX_THREAD_ID: 'secret-2' })).not.toBe(claude);
    expect(sessionOf({ WORK_CLAIM_SESSION: 'other', CLAUDE_CODE_SESSION_ID: 'secret-1' })).not.toBe(claude);
    expect(sessionOf({ WORK_CLAIM_SESSION: ' ' })).toBeUndefined();
  });
});

describe('activeClaim', () => {
  it('gives the work to the first of two claims, whatever order they are listed in', () => {
    const first = comment(1, 0, claim(ANN));
    const second = comment(2, 0, claim(BOB));

    expect(holderAt(1, first, second)).toBe(ANN);
    expect(holderAt(1, second, first)).toBe(ANN);
  });

  it('ends a claim at its hour, and never revives one refused before', () => {
    const comments = [comment(1, 0, claim(ANN, 1)), comment(2, 30, claim(BOB, 5))];

    expect(holderAt(59, ...comments)).toBe(ANN);
    expect(holderAt(60, ...comments)).toBeUndefined();
    expect(holderAt(61, ...comments, comment(3, 60, claim(BOB)))).toBe(BOB);
  });

  it('lets the holder alone renew and release', () => {
    const held = comment(1, 0, claim(ANN));

    expect(holderAt(150, held, comment(2, 60, claim(ANN)))).toBe(ANN);
    expect(holderAt(10, held, comment(2, 5, release(BOB)))).toBe(ANN);
    expect(holderAt(10, held, comment(2, 5, release(ANN)))).toBeUndefined();
  });

  it('ignores strangers, quotes and malformed markers, and still reads the claim after them @allure.label.tag:security', () => {
    const valid = comment(9, 1, claim(ANN));
    const { body } = valid;

    const ignored: ClaimComment[] = [
      comment(1, 0, claim(BOB), 'NONE'),
      comment(2, 0, claim(BOB), 'CONTRIBUTOR'),
      { ...valid, id: 3, body: `> ${body}` },
      { ...valid, id: 4, body: '<!-- work-claim/v1 {"action":"claim" -->' },
      { ...valid, id: 5, body: '<!-- work-claim/v1 {}' },
      comment(6, 0, claim(BOB, 9000)),
      comment(7, 0, claim('../../etc')),
    ];

    expect(holderAt(2, ...ignored)).toBeUndefined();
    expect(holderAt(2, ...ignored, valid)).toBe(ANN);
  });
});

/** GitHub with issue or pull request 7, its comments, and a rival that can claim just before this session's comment. */
function github({
  comments = [],
  pull = false,
  state = 'open',
  closing = [],
  rival = false,
  listed = true,
  board: onBoard = true,
  called = [],
}: {
  comments?: readonly ClaimComment[];
  pull?: boolean;
  state?: string;
  closing?: readonly { number: number; state: string; isCrossRepository: boolean }[];
  rival?: boolean;
  listed?: boolean;
  board?: boolean;
  /** When the issue was given `help wanted`. */
  called?: readonly string[];
} = {}) {
  const list = [...comments];
  const writes: string[] = [];

  const gh = (args: readonly string[]) => {
    const ok = (value: unknown) => ({ status: 0, stdout: JSON.stringify(value), stderr: '' });
    const call = args.join(' ');
    const body = args.find((arg) => arg.startsWith('body='))?.slice('body='.length);

    if (body !== undefined) {
      if (rival) list.push(comment(100, 0, claim(BOB)));

      writes.push(body);

      if (listed) list.push({ id: 101, body, at: new Date(Date.now()).toISOString(), association: 'OWNER' });

      return ok(101);
    }

    if (call.includes('/issues/7/comments'))
      return { status: 0, stdout: list.map((entry) => JSON.stringify(entry)).join('\n'), stderr: '' };

    if (call.includes('/issues/7 '))
      return ok({ state, pull, labels: called.length > 0 ? ['bug', 'help wanted'] : ['bug'] });

    if (call.includes('/issues/7/events')) return { status: 0, stdout: `${called.join('\n')}\n`, stderr: '' };

    if (call.includes('closedByPullRequestsReferences'))
      return ok({ data: { repository: { issue: { closedByPullRequestsReferences: { nodes: closing } } } } });

    if (call.startsWith('repo view')) return ok({ owner: { login: 'owner' }, name: 'repo' });

    if (call.startsWith('api graphql'))
      return ok({
        data: { repository: { issue: { projectItems: { nodes: onBoard ? [{ project: { number: 3 } }] : [] } } } },
      });

    if (call.startsWith('project view')) return ok({ id: 'PVT_3' });

    if (call.startsWith('project field-list'))
      return ok({ fields: [{ id: 'F', name: 'Status', options: [{ id: 'O', name: 'In Progress' }] }] });

    if (call.startsWith('project item-list'))
      return ok({
        items: [{ id: 'I', status: 'Todo', content: { number: 7, type: 'Issue', repository: 'owner/repo' } }],
      });

    if (call.startsWith('project item-edit') || call.startsWith('issue edit')) {
      writes.push(call);

      return ok({});
    }

    throw new Error(`unexpected gh call: ${call}`);
  };

  const run = (request: Partial<ClaimRequest> = {}) =>
    runClaim({ number: '7', action: 'claim', session: ANN, branch: 'feature/x', ...request }, gh);

  return { gh, run, writes };
}

describe('runClaim', () => {
  it('holds an issue against another session, and moves its card again on a renewal', () => {
    const { run, writes } = github();

    expect(run()).toMatchObject({ exitCode: 0 });
    expect(writes).toHaveLength(3);
    expect(writes[0]).toContain('`feature/x`');
    expect(writes[1]).toContain('project item-edit');
    expect(writes[2]).toBe('issue edit 7 --add-assignee @me');

    for (const action of ['claim', 'release', 'status'] as const) {
      const refused = run({ session: BOB, action });

      expect(refused.exitCode).toBe(1);
      expect(refused.message).toContain(ANN);
    }

    expect(writes).toHaveLength(3);
    expect(run({ hours: 3 }).message).toContain('2026-12-30T13:00');
    expect(writes.slice(4)).toEqual(writes.slice(1, 3));
    expect(run().message).toContain('2026-12-30T13:00');
  });

  it('releases what it holds, and says so when there is nothing to release', () => {
    const { run, writes } = github({ comments: [comment(1, 0, claim(ANN))] });

    expect(run({ action: 'release' })).toMatchObject({ exitCode: 0 });
    expect(run({ action: 'status', session: BOB })).toEqual({ exitCode: 0, message: 'Nobody holds #7.' });
    expect(run({ action: 'release' }).message).toContain('nothing to release');
    expect(writes).toHaveLength(1);
  });

  it('loses to a session whose claim GitHub ordered first, and moves no card', () => {
    const { run, writes } = github({ rival: true });

    const lost = run();

    expect(lost.exitCode).toBe(1);
    expect(lost.message).toContain(BOB);
    expect(writes).toHaveLength(1);
  });

  it('claims a pull request without touching a card or naming the branch checked out here', () => {
    const { run, writes } = github({ pull: true });

    expect(run()).toMatchObject({ exitCode: 0 });
    expect(writes).toHaveLength(1);
    expect(writes[0]).not.toContain('feature/x');
  });

  it.each<[string, Parameters<typeof github>[0], Partial<ClaimRequest>, number, string]>([
    ['a closed issue', { state: 'closed' }, {}, 1, 'closed'],
    [
      'an issue that an open pull request closes',
      { closing: [{ number: 12, state: 'OPEN', isCrossRepository: false }] },
      {},
      1,
      'claim 12',
    ],
    [
      'an issue that a pull request from a fork closes',
      { closing: [{ number: 12, state: 'OPEN', isCrossRepository: true }] },
      {},
      1,
      'ask the maintainer',
    ],
    [
      'an issue called again to people from outside less than 7 days ago',
      { called: ['2026-12-01T10:00:00Z', '2026-12-23T10:00:01Z'] },
      {},
      1,
      'until 2026-12-30T10:00:01',
    ],
    ['a session nothing identifies', {}, { session: undefined }, 2, 'WORK_CLAIM_SESSION'],
    ['too many hours', {}, { hours: 25 }, 2, 'Usage'],
    ['hours that are no number', {}, { hours: Number('x') }, 2, 'Usage'],
    ['what is no number', {}, { number: '7/../8' }, 2, 'Usage'],
  ])('writes nothing for %s', (_, answers, request, exitCode, reason) => {
    const { run, writes } = github(answers);

    const refused = run(request);

    expect(refused.exitCode).toBe(exitCode);
    expect(refused.message).toContain(reason);
    expect(writes).toEqual([]);
  });

  it('claims an issue nobody from outside took in 7 days', () => {
    expect(github({ called: ['2026-12-23T10:00:00Z'] }).run()).toMatchObject({ exitCode: 0 });
  });

  it('claims an issue whose pull request was closed', () => {
    expect(github({ closing: [{ number: 12, state: 'CLOSED', isCrossRepository: false }] }).run()).toMatchObject({
      exitCode: 0,
    });
  });

  it('never reports as held a claim GitHub does not list, nor hides a card that did not move', () => {
    const unlisted = github({ listed: false }).run();

    expect(unlisted.exitCode).toBe(2);
    expect(unlisted.message).toContain('again');

    const { run } = github({ board: false });

    const stuck = run();

    expect(stuck.exitCode).toBe(2);
    expect(stuck.message).toMatch(/holds #7.*\n.*did not move/);
    expect(run({ session: BOB })).toMatchObject({ exitCode: 1 });
  });
});

describe('the commands that board and merge', () => {
  it('stop for another session alone, while its claim lasts', () => {
    const { gh } = github({ comments: [comment(1, 0, claim(ANN))] });
    const reads = (args: readonly string[]) => gh(args).stdout;

    expect(claimProblems(reads, '7', ANN)).toEqual([]);
    expect(claimProblems(reads, '7', BOB)).toEqual([expect.stringContaining(ANN)]);
    expect(claimProblems(reads, '7', undefined)).toHaveLength(1);
    vi.setSystemTime(START + 120 * MINUTE);
    expect(claimProblems(reads, '7', BOB)).toEqual([]);
  });

  it.each([
    ['train.ts', 'fix/feed', (gh: Parameters<typeof mergeTrain>[2]) => board('7', 'train/2026-12-30', undefined, gh)],
    ['train-merge.ts', 'train/2026-12-30', (gh: Parameters<typeof mergeTrain>[2]) => mergeTrain('7', [], gh)],
  ])('%s refuses a pull request that another session holds', (_, head, act) => {
    const held = github({ comments: [comment(1, 0, claim(ANN))] });
    const sha = 'c'.repeat(40);

    const gh = (args: readonly string[]) => {
      const call = args.join(' ');
      const ok = (stdout: string) => ({ status: 0, stdout, stderr: '' });

      if (call.startsWith('pr view'))
        return ok(
          JSON.stringify({
            state: 'OPEN',
            baseRefName: 'dev',
            headRefName: head,
            headRefOid: sha,
            isCrossRepository: false,
            title: 'fix: keep the feed',
            body: '',
          }),
        );

      if (call.startsWith('pr checks') || call.startsWith('pr list')) return ok('[]');

      if (call.startsWith('api graphql')) return ok(JSON.stringify(['pull', sha, '254146703', 'someone', '', 0]));

      if (call.includes('/reviews') || call.includes('/compare/')) return ok('');

      if (call.includes('/issues/7/comments') && call.includes('association')) return held.gh(args);

      if (call.includes('/issues/7/comments')) return ok('');

      throw new Error(`unexpected gh call: ${call}`);
    };

    expect(act(gh).join('\n')).toContain(`Session ${ANN} holds #7`);
  });

  it('board nothing on a train that another session holds', () => {
    const held = github({ comments: [comment(1, 0, claim(ANN))] });

    // Pull request 7 is the train's own, 12 a fork's under the same name; nothing is asked about the passenger.
    const gh = (args: readonly string[]) =>
      args.join(' ').startsWith('pr list --head train/2026-12-30 ')
        ? {
            status: 0,
            stdout: '[{"number":12,"isCrossRepository":true},{"number":7,"isCrossRepository":false}]',
            stderr: '',
          }
        : held.gh(args);

    expect(board('8', 'train/2026-12-30', undefined, gh)).toEqual([expect.stringContaining(`Session ${ANN} holds #7`)]);
  });
});
