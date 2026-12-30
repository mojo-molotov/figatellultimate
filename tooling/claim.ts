/**
 * Claims an issue or a pull request for this session, or says who has it:
 *
 *     pnpm claim <number> [--hours <1-24>]     claim it, or renew a claim
 *     pnpm claim <number> --release            leave it
 *     pnpm claim <number> --status             only look
 *
 *     read the claims ──┬─ another session ──> refused, nothing written
 *                       └─ free ──> comment ──> read again ──┬─ another came first ──> refused
 *                                                            └─ held ──> an issue's card moves to In Progress
 *
 * A renewal moves the card too: the command says to run it again when a step failed, and that step may be this one.
 *
 * Exit codes: `0` held, released or free; `1` not free: another session or a pull request has the work, it is kept for
 * people from outside, or it is closed; `2` wrong arguments, or GitHub could not be read or changed.
 *
 * Invariants, checked by `__tests__/work-claims.test.ts`:
 *     - Success means that the claim was read back from GitHub and stands.
 *     - An issue that an open pull request closes is not claimed: the pull request is.
 *     - An issue labeled `help wanted` is left to people from outside for its first 7 days with that label.
 *     - A card that does not move is reported, and the claim that succeeded is kept.
 *
 * Limitations:
 *     - The rules of a claim are in `work-claims.ts`. Two sessions are told apart only once GitHub lists both comments.
 */
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { runProjectMove } from './project-move.ts';
import { read, runGh, type Gh } from './train.ts';
import {
  activeClaim,
  claimBody,
  claimCommentsOf,
  heldMessage,
  MAX_CLAIM_HOURS,
  sessionOf,
  type ClaimEvent,
} from './work-claims.ts';

const DEFAULT_HOURS = 2;

/** The label that keeps an issue for people from outside, and for how long. */
const OPEN_CALL = 'help wanted';
const OPEN_CALL_DAYS = 7;

const USAGE = `Usage: pnpm claim <issue or pull request> [--hours <1-${String(MAX_CLAIM_HOURS)}> | --release | --status]`;

const targetSchema = v.object({ state: v.string(), pull: v.boolean(), labels: v.array(v.string()) });

const closingSchema = v.object({
  data: v.object({
    repository: v.object({
      issue: v.object({
        closedByPullRequestsReferences: v.object({
          nodes: v.array(v.object({ number: v.number(), state: v.string(), isCrossRepository: v.boolean() })),
        }),
      }),
    }),
  }),
});

/** What to do, for which session. */
export interface ClaimRequest {
  readonly number: string;
  readonly action: 'claim' | 'release' | 'status';
  readonly hours?: number | undefined;
  /** This session, as `sessionOf` names it. */
  readonly session: string | undefined;
  /** The branch an issue's work is on, for the people who read the comment. A pull request has its own. */
  readonly branch?: string | undefined;
}

/** How the command ends. */
export interface ClaimOutcome {
  readonly exitCode: 0 | 1 | 2;
  readonly message: string;
}

function openPullRequestsOf(
  gh: Gh,
  issue: string,
): readonly { readonly number: number; readonly isCrossRepository: boolean }[] {
  const query =
    'query($owner: String!, $name: String!, $number: Int!) { repository(owner: $owner, name: $name) { issue(number: $number) { closedByPullRequestsReferences(first: 20) { nodes { number state isCrossRepository } } } } }';

  const answer = v.parse(
    closingSchema,
    JSON.parse(
      read(gh, [
        'api',
        'graphql',
        '-f',
        `query=${query}`,
        '-F',
        'owner={owner}',
        '-F',
        'name={repo}',
        '-F',
        `number=${issue}`,
      ]),
    ),
  );

  return answer.data.repository.issue.closedByPullRequestsReferences.nodes.filter(({ state }) => state === 'OPEN');
}

/** Until when an issue waits for someone from outside: from the last time it was given the label. */
function reservedUntil(gh: Gh, issue: string): number {
  const given = read(gh, [
    'api',
    '--paginate',
    `repos/{owner}/{repo}/issues/${issue}/events?per_page=100`,
    '--jq',
    `.[] | select(.event == "labeled" and .label.name == "${OPEN_CALL}") | .created_at`,
  ])
    .split(/\r?\n/)
    .filter((line) => line !== '')
    .map((line) => Date.parse(line));

  return Math.max(...given) + OPEN_CALL_DAYS * 24 * 60 * 60 * 1000;
}

/**
 * Claims, renews, releases or looks at the work on an issue or a pull request.
 *
 * @param request - What to do, for which session.
 * @param gh - Runs GitHub's command line: a seam for the tests.
 * @returns The exit code, and what to tell the session.
 * @throws When GitHub cannot be read, or refuses the comment.
 *
 * @example
 * runClaim({ number: '319', action: 'status', session: undefined }).exitCode; // 0
 */
export function runClaim(
  { number, action, hours = DEFAULT_HOURS, session, branch }: ClaimRequest,
  gh: Gh = runGh,
): ClaimOutcome {
  if (!/^[1-9]\d*$/.test(number) || !Number.isInteger(hours) || hours < 1 || hours > MAX_CLAIM_HOURS)
    return { exitCode: 2, message: USAGE };

  const comments = () => claimCommentsOf((args) => read(gh, args), number);

  const post = (event: ClaimEvent, text: string): number =>
    v.parse(
      v.number(),
      JSON.parse(
        read(gh, [
          'api',
          `repos/{owner}/{repo}/issues/${number}/comments`,
          '-f',
          `body=${claimBody(event, text)}`,
          '--jq',
          '.id',
        ]),
      ),
    );

  const held = activeClaim(comments(), Date.now());

  if (held !== undefined && held.holder !== session) return { exitCode: 1, message: heldMessage(number, held) };

  if (action === 'status')
    return {
      exitCode: 0,
      message:
        held === undefined
          ? `Nobody holds #${number}.`
          : `This session holds #${number} until ${new Date(held.until).toISOString()}.`,
    };

  if (session === undefined)
    return { exitCode: 2, message: 'Nothing identifies this session: set WORK_CLAIM_SESSION to a name of its own.' };

  if (action === 'release') {
    if (held === undefined) return { exitCode: 0, message: `Nobody holds #${number}: nothing to release.` };

    post({ action: 'release', holder: session }, `Session \`${session}\` released this.`);

    return { exitCode: 0, message: `#${number} is free.` };
  }

  const target = v.parse(
    targetSchema,
    JSON.parse(
      read(gh, [
        'api',
        `repos/{owner}/{repo}/issues/${number}`,
        '--jq',
        '{state, pull: (.pull_request != null), labels: [.labels[].name]}',
      ]),
    ),
  );

  if (target.state !== 'open') return { exitCode: 1, message: `#${number} is ${target.state}: nothing to claim.` };

  if (!target.pull && held === undefined) {
    const reserved = target.labels.includes(OPEN_CALL) ? reservedUntil(gh, number) : 0;

    if (reserved > Date.now())
      return {
        exitCode: 1,
        message: `#${number} is kept for people from outside until ${new Date(reserved).toISOString()}. If it cannot wait, the maintainer removes "${OPEN_CALL}".`,
      };

    const [pull] = openPullRequestsOf(gh, number);

    if (pull !== undefined)
      return {
        exitCode: 1,
        message: pull.isCrossRepository
          ? `#${String(pull.number)}, from a fork, is open for #${number}: help it land, or ask the maintainer who goes on.`
          : `#${String(pull.number)} is open for #${number}: claim it instead, pnpm claim ${String(pull.number)}`,
      };
  }

  const place = target.pull || branch === undefined || branch === '' ? '' : ` on \`${branch.replaceAll('`', '')}\``;

  const id = post(
    { action: 'claim', holder: session, hours },
    `Session \`${session}\` works on this${place}. The claim lasts ${String(hours)} h from this comment, longer if the one it renews does.`,
  );

  const after = comments();
  const own = after.find((comment) => comment.id === id);

  if (own === undefined)
    return { exitCode: 2, message: `GitHub does not list the claim of #${number} yet: run the command again.` };

  const holder = activeClaim(after, Date.parse(own.at));

  if (holder?.holder !== session)
    return {
      exitCode: 1,
      message: holder === undefined ? `The claim of #${number} does not stand.` : heldMessage(number, holder),
    };

  const message = `This session holds #${number} until ${new Date(holder.until).toISOString()}.`;

  if (target.pull) return { exitCode: 0, message };

  const stuck = (reason: string): ClaimOutcome => ({
    exitCode: 2,
    message: `${message}\nIts card did not move: ${reason}`,
  });

  try {
    const moved = runProjectMove({ issue: number, status: 'In Progress', assignMe: true }, gh);

    return moved.exitCode === 0 ? { exitCode: 0, message: `${message}\n${moved.message}` } : stuck(moved.message);
  } catch (error) {
    return stuck(error instanceof Error ? error.message : String(error));
  }
}

if (import.meta.main) {
  try {
    const { positionals, values } = parseArgs({
      allowPositionals: true,
      options: { hours: { type: 'string' }, release: { type: 'boolean' }, status: { type: 'boolean' } },
    });

    const chosen = [values.hours, values.release, values.status].filter((value) => value !== undefined);
    const branch = spawnSync('git', ['branch', '--show-current'], { encoding: 'utf8' });

    const { exitCode, message } =
      positionals.length !== 1 || chosen.length > 1
        ? { exitCode: 2, message: USAGE }
        : runClaim({
            number: positionals[0] ?? '',
            action: values.release === true ? 'release' : values.status === true ? 'status' : 'claim',
            hours: values.hours === undefined ? undefined : Number(values.hours),
            session: sessionOf(process.env),
            branch: branch.status === 0 ? branch.stdout.trim() : undefined,
          });

    (exitCode === 0 ? process.stdout : process.stderr).write(`${message}\n`);
    process.exitCode = exitCode;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 2;
  }
}
