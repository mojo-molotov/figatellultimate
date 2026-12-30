/**
 * Who works on an issue or a pull request now, read from its comments:
 *
 *     comments ──> marked ones, by who may write here ──> replayed in GitHub's order ──> the session that holds it
 *
 * Key design decisions:
 *     - Every agent signs in with the same GitHub account, so an assignee cannot tell two sessions apart. A claim names
 *       the session, by a hash: its identifier stays on the machine.
 *     - Comments are only added. GitHub gives them their order and their time, so that two sessions that claim at once
 *       replay the same list and find the same holder.
 *     - A claim ends by itself: a session that stopped cannot release anything.
 *
 * Invariants, checked by `__tests__/work-claims.test.ts`:
 *     - A claim made while another session holds the work changes nothing, then or once that one ends.
 *     - Only the holder renews or releases.
 *     - A stranger's comment, a quoted marker and a malformed one count for nothing.
 *
 * Limitations:
 *     - Nothing stops a session that never asks from editing files. `train.ts` and `train-merge.ts` ask first.
 *     - A maintainer frees the work of a lost session by deleting its claim comment.
 */
import { createHash } from 'node:crypto';

import * as v from 'valibot';

/** The longest a claim lasts without being renewed. */
export const MAX_CLAIM_HOURS = 24;

const MARKER = '<!-- work-claim/v1 ';
const HOUR = 60 * 60 * 1000;
const WRITERS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);

const eventSchema = v.variant('action', [
  v.object({
    action: v.literal('claim'),
    holder: v.pipe(v.string(), v.regex(/^[0-9a-f]{12}$/)),
    hours: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(MAX_CLAIM_HOURS)),
  }),
  v.object({ action: v.literal('release'), holder: v.pipe(v.string(), v.regex(/^[0-9a-f]{12}$/)) }),
]);

/** What a session writes: that it takes the work, or leaves it. */
export type ClaimEvent = v.InferOutput<typeof eventSchema>;

const commentSchema = v.object({
  id: v.number(),
  body: v.nullish(v.string(), ''),
  at: v.pipe(v.string(), v.isoTimestamp()),
  association: v.string(),
});

/** A comment as GitHub dates and orders it. */
export type ClaimComment = v.InferOutput<typeof commentSchema>;

/** The session that holds the work, and until when (milliseconds since the epoch). */
export interface ActiveClaim {
  readonly holder: string;
  readonly until: number;
}

/**
 * Names the session that runs this process, the same for each command it starts.
 *
 * @param env - The environment. `WORK_CLAIM_SESSION` names a session of a tool that gives no identifier.
 * @returns A hash of the session's identifier; `undefined` when nothing identifies it.
 *
 * @example
 * sessionOf({}); // undefined
 */
export function sessionOf(env: Readonly<Record<string, string | undefined>>): string | undefined {
  const id = [env['WORK_CLAIM_SESSION'], env['CODEX_THREAD_ID'], env['CLAUDE_CODE_SESSION_ID']].find(
    (value) => value !== undefined && value.trim() !== '',
  );

  return id === undefined ? undefined : createHash('sha256').update(id.trim()).digest('hex').slice(0, 12);
}

/**
 * Writes the comment that records an event.
 *
 * @param event - What the session does.
 * @param text - What a person reads under the hidden marker.
 * @returns The comment's body.
 */
export const claimBody = (event: ClaimEvent, text: string): string => `${MARKER}${JSON.stringify(event)} -->\n${text}`;

function eventOf({ body, association }: ClaimComment): ClaimEvent | undefined {
  if (!WRITERS.has(association) || !body.startsWith(MARKER)) return undefined;

  const end = body.indexOf(' -->');

  if (end === -1) return undefined;

  try {
    const parsed = v.safeParse(eventSchema, JSON.parse(body.slice(MARKER.length, end)));

    return parsed.success ? parsed.output : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Replays the claims of an issue or a pull request.
 *
 * @param comments - Its comments, in any order.
 * @param now - The time to answer for, in milliseconds since the epoch.
 * @returns The session that holds it; `undefined` when it is free.
 *
 * @example
 * activeClaim([], Date.now()); // undefined
 */
export function activeClaim(comments: readonly ClaimComment[], now: number): ActiveClaim | undefined {
  let held: ActiveClaim | undefined;

  for (const comment of [...comments].sort((a, b) => a.id - b.id)) {
    const event = eventOf(comment);

    if (event === undefined) continue;

    const at = Date.parse(comment.at);

    const standing = held !== undefined && held.until > at ? held : undefined;

    if (standing !== undefined && standing.holder !== event.holder) continue;

    // A renewal never shortens a claim: the holder releases it for that.
    held =
      event.action === 'claim'
        ? { holder: event.holder, until: Math.max(standing?.until ?? 0, at + event.hours * HOUR) }
        : undefined;
  }

  return held !== undefined && held.until > now ? held : undefined;
}

/**
 * Reads the comments of an issue or a pull request.
 *
 * @param read - Runs GitHub's command line and returns what it printed.
 * @param number - The issue's or the pull request's.
 * @returns Every comment.
 * @throws When GitHub cannot be read.
 */
export const claimCommentsOf = (read: (args: readonly string[]) => string, number: string): readonly ClaimComment[] =>
  read([
    'api',
    '--paginate',
    `repos/{owner}/{repo}/issues/${number}/comments?per_page=100`,
    '--jq',
    '.[] | {id, body, at: .created_at, association: .author_association}',
  ])
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
    .map((line) => v.parse(commentSchema, JSON.parse(line)));

/**
 * Says who holds the work and what the others can do.
 *
 * @param number - The issue's or the pull request's.
 * @param claim - The claim that stands in the way.
 * @returns One sentence for a terminal.
 */
export const heldMessage = (number: string, { holder, until }: ActiveClaim): string =>
  `Session ${holder} holds #${number} until ${new Date(until).toISOString()}: wait, take other work, or ask the maintainer.`;

/**
 * Why this session may not act on a pull request: another one holds it. Work that nobody claimed is free.
 *
 * @param read - Runs GitHub's command line and returns what it printed.
 * @param number - The pull request's.
 * @param session - This session, as `sessionOf` names it.
 * @returns The reason to stop; none when the way is free.
 * @throws When GitHub cannot be read.
 */
export function claimProblems(
  read: (args: readonly string[]) => string,
  number: string,
  session: string | undefined,
): readonly string[] {
  const held = activeClaim(claimCommentsOf(read, number), Date.now());

  return held === undefined || held.holder === session ? [] : [heldMessage(number, held)];
}
