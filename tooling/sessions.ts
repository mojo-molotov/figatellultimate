/**
 * What past Claude Code sessions on this repository say of the work itself: what the user asked, which commands keep
 * failing, which skills are read. The `session-lessons` skill draws its lessons from it.
 *
 *     ~/.claude/projects/<repository>/*.jsonl ──> eventsOf ──> signalsOf ──┬──> .tmp/sessions/messages.md
 *                                                                          └──> failures and skills, printed
 *
 *     pnpm sessions                        everything
 *     pnpm sessions --since 2026-12-16     from that day on
 *     pnpm sessions --find 'changeset'     each message of the user that matches, dated: what a note is checked against
 *
 * Key design decisions:
 *     - Read on the machine and kept there: a transcript holds whatever a session saw. The messages go to a folder git
 *       ignores, never to the terminal unless they are searched for, and nothing is sent anywhere.
 *     - The failures are grouped by their text, without its paths and numbers, rather than by a list of known ones,
 *       which would only find what was already noticed.
 *     - No verdict: whether a message corrects something, and what to learn from it, is for the reader to judge.
 *
 * Invariants, checked by `__tests__/sessions.test.ts`:
 *     - A message sent while Claude was working counts as any other, and so does an answer to a question of Claude's:
 *       half of the messages are the first, and many decisions are the second.
 *     - What a hook, a notification or a summary says is never taken for the user's words.
 *     - A resumed session repeats its past: nothing is counted twice.
 *
 * Limitations: the transcripts' format is Claude Code's own and may change; a line that no longer fits is left out, and
 * the first line printed says how many messages were found.
 */
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

const Text = v.object({ type: v.literal('text'), text: v.string() });

const Content = v.union([v.string(), v.array(v.looseObject({ type: v.string() }))]);

const Human = v.object({ kind: v.literal('human') });

const Asked = v.object({
  type: v.literal('user'),
  timestamp: v.string(),
  origin: Human,
  isMeta: v.optional(v.literal(false)),
  message: v.object({ content: Content }),
});

const Queued = v.object({
  type: v.literal('attachment'),
  timestamp: v.string(),
  attachment: v.object({ type: v.literal('queued_command'), origin: Human, prompt: Content }),
});

const Answered = v.object({
  type: v.picklist(['user', 'assistant']),
  timestamp: v.string(),
  message: v.object({ content: v.array(v.unknown()) }),
});

const Chosen = v.object({
  type: v.literal('user'),
  timestamp: v.string(),
  toolUseResult: v.object({ questions: v.array(v.unknown()), answers: v.record(v.string(), v.string()) }),
});

const Failure = v.object({
  type: v.literal('tool_result'),
  tool_use_id: v.string(),
  is_error: v.literal(true),
  content: Content,
});

const Call = v.object({ type: v.literal('tool_use'), id: v.string(), name: v.string(), input: v.unknown() });

/** Something that happened in a session, on a date in ISO 8601. */
export interface SessionEvent {
  readonly kind: 'message' | 'failure' | 'skill';
  readonly at: string;
  /** What tells it from another: a resumed session writes the same event again. */
  readonly id: string;
  /** The message, the failure's text, or the skill's name. */
  readonly text: string;
}

const textOf = (content: v.InferOutput<typeof Content>): string =>
  typeof content === 'string' ? content : content.flatMap((part) => (v.is(Text, part) ? [part.text] : [])).join('\n');

/** The words of a message, without what the program adds to it. */
const wordsOf = (content: v.InferOutput<typeof Content>): string =>
  textOf(content)
    .replaceAll(/<(system-reminder|ide_\w+)>[\s\S]*?<\/\1>/g, '')
    .trim();

const TELLS =
  /error|\bfail|not found|no matches|no such|denied|refused|exists|exception|cannot|unable|illegal|invalid|✖/i;

/**
 * A failure without what changes from one time to the next: its paths, its quotes and its numbers. A chain of commands
 * prints what worked before what failed, so the last line that names an error is the one kept.
 */
const shapeOf = (text: string): string => {
  const lines = text
    .split('\n')
    .flatMap((line) => (/^\s*(?:Exit code \d+|<\w+>)?\s*$/.test(line) ? [] : [line.trim()]));

  return (lines.filter((line) => TELLS.test(line)).at(-1) ?? lines[0] ?? 'nothing printed')
    .replaceAll(/<\/?\w+>/g, '')
    .replaceAll(/'[^']*'|"[^"]*"|`[^`]*`/g, '…')
    .replaceAll(/\S*[/*]\S*/g, '…')
    .replaceAll(/\d+/g, '#')
    .slice(0, 90)
    .trim();
};

/**
 * What one line of a transcript tells.
 *
 * @param line - A line of a session's `.jsonl` file.
 * @returns Its events; none for a line that is not JSON, or of another kind.
 *
 * @example
 * eventsOf('{"type":"user","timestamp":"2026-12-23T10:00:00Z","origin":{"kind":"human"},"message":{"content":"Stop"}}');
 */
export function eventsOf(line: string): readonly SessionEvent[] {
  let entry: unknown;

  try {
    entry = JSON.parse(line);
  } catch {
    return [];
  }

  const asked = v.is(Asked, entry)
    ? { at: entry.timestamp, content: entry.message.content }
    : v.is(Queued, entry)
      ? { at: entry.timestamp, content: entry.attachment.prompt }
      : undefined;

  if (asked !== undefined) {
    const text = wordsOf(asked.content);

    // The same message is written when it is queued, then when it is read: its words tell it, not its date.
    return text === '' ? [] : [{ kind: 'message', at: asked.at, id: text.replaceAll(/\W+/gu, '').slice(0, 300), text }];
  }

  if (v.is(Chosen, entry)) {
    const text = Object.entries(entry.toolUseResult.answers)
      .map(([question, answer]) => `${question}\n=> ${answer}`)
      .join('\n\n');

    return text === '' ? [] : [{ kind: 'message', at: entry.timestamp, id: text, text }];
  }

  if (!v.is(Answered, entry)) return [];

  const at = entry.timestamp;

  return entry.message.content.flatMap((part): SessionEvent[] => {
    if (v.is(Failure, part))
      return [{ kind: 'failure', at, id: part.tool_use_id, text: shapeOf(textOf(part.content)) }];

    if (!v.is(Call, part) || part.name === 'Write' || part.name === 'Edit') return [];

    const input = JSON.stringify(part.input);
    const launched = part.name === 'Skill' ? /"skill":"([\w-]+)"/.exec(input)?.[1] : undefined;
    const read = [...input.matchAll(/skills\/([\w-]+)\/SKILL\.md/g)].map(([, name = '']) => name);
    const names = new Set([...(launched === undefined ? [] : [launched]), ...read]);

    return [...names].map((name) => ({ kind: 'skill', at, id: `${part.id} ${name}`, text: name }));
  });
}

/** A failure or a skill, with how often it came. */
export interface Recurring {
  readonly text: string;
  readonly times: number;
  readonly days: number;
  readonly last: string;
}

/**
 * The user's messages in order, and what recurs, on the most days first.
 *
 * @param events - The events of every session, in any order.
 * @param since - The first day to count, `YYYY-MM-DD`; every day without it.
 *
 * @example
 * signalsOf(events, '2026-12-16').failures.filter(({ days }) => days > 1);
 */
export function signalsOf(events: Iterable<SessionEvent>, since = '') {
  const once = new Map<string, SessionEvent>();

  for (const event of events) {
    const key = `${event.kind} ${event.id}`;
    const known = once.get(key);

    if (known === undefined || event.at < known.at) once.set(key, event);
  }

  const kept = [...once.values()].filter(({ at }) => at >= since).sort((one, other) => one.at.localeCompare(other.at));

  const recurring = (kind: SessionEvent['kind']): readonly Recurring[] => {
    const dates = new Map<string, string[]>();

    for (const event of kept)
      if (event.kind === kind) dates.set(event.text, [...(dates.get(event.text) ?? []), event.at.slice(0, 10)]);

    return [...dates]
      .map(([text, all]) => ({ text, times: all.length, days: new Set(all).size, last: all.at(-1) ?? '' }))
      .sort((one, other) => other.days - one.days || other.times - one.times);
  };

  return {
    messages: kept.filter(({ kind }) => kind === 'message'),
    failures: recurring('failure'),
    skills: recurring('skill'),
  };
}

/** The folder of the main checkout, asked from any worktree: Claude Code names its sessions after it. */
const checkout = (): string =>
  dirname(
    execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).trim(),
  );

if (import.meta.main) {
  const { values } = parseArgs({ options: { since: { type: 'string' }, find: { type: 'string' } } });
  const root = checkout();
  const folder = join(homedir(), '.claude', 'projects', root.replaceAll(/[^a-zA-Z0-9]/g, '-'));
  const files = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.jsonl')) : [];
  const events: SessionEvent[] = [];

  for (const file of files)
    for await (const line of createInterface({ input: createReadStream(join(folder, file)) }))
      // Most lines are answers without a failure nor a skill: parsing them all takes minutes.
      if (/"kind":"human"|"is_error":true|"answers":|SKILL\.md|"name":"Skill"/.test(line))
        events.push(...eventsOf(line));

  const { messages, failures, skills } = signalsOf(events, values.since);

  if (values.find !== undefined) {
    const wanted = new RegExp(values.find, 'iu');

    for (const { at, text } of messages.filter((message) => wanted.test(message.text)))
      process.stdout.write(`${at.slice(0, 16)}  ${text.replaceAll(/\s+/g, ' ').slice(0, 400)}\n`);
  } else {
    const out = join(root, '.tmp', 'sessions');
    const all = readdirSync(join(root, '.claude', 'skills'));

    const row = ({ text, times, days, last }: Recurring) =>
      `${String(times).padStart(5)} times on ${String(days).padStart(2)} days, last ${last}  ${text}\n`;

    mkdirSync(out, { recursive: true });
    writeFileSync(
      join(out, 'messages.md'),
      messages.map(({ at, text }) => `## ${at.slice(0, 16)}\n\n${text}\n`).join('\n'),
    );
    process.stdout.write(
      [
        `${String(messages.length)} messages of the user in ${String(files.length)} sessions: ${join(out, 'messages.md')}\n`,
        '\nFailures met on more than one day\n',
        ...failures
          .filter(({ days }) => days > 1)
          .slice(0, 20)
          .map(row),
        '\nSkills of this repository, the most read first\n',
        ...skills.filter(({ text }) => all.includes(text)).map(row),
        `\nNever read: ${all.filter((name) => !skills.some(({ text }) => text === name)).join(', ') || 'none'}\n`,
      ].join(''),
    );
  }
}
