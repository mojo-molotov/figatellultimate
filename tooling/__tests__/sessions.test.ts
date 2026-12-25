/** What the past sessions tell: the user's own words, once each, and the failures that come back. */
import { describe, expect, it } from 'vitest';

import { eventsOf, signalsOf } from '../sessions.ts';

const at = (day: number, hour = 10, seconds = 0) =>
  `2026-12-${String(day).padStart(2, '0')}T${String(hour)}:${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}.000Z`;

const typed = (text: string, timestamp = at(1), more: object = {}) =>
  JSON.stringify({ type: 'user', timestamp, origin: { kind: 'human' }, message: { content: text }, ...more });

const queued = (prompt: unknown, timestamp = at(1), kind = 'human') =>
  JSON.stringify({ type: 'attachment', timestamp, attachment: { type: 'queued_command', origin: { kind }, prompt } });

const failed = (content: unknown, id = 'call-1', timestamp = at(1)) =>
  JSON.stringify({
    type: 'user',
    timestamp,
    message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: true, content }] },
  });

const called = (name: string, input: object, id = 'call-1', timestamp = at(1)) =>
  JSON.stringify({ type: 'assistant', timestamp, message: { content: [{ type: 'tool_use', id, name, input }] } });

const signals = (lines: readonly string[], since?: string) => signalsOf(lines.flatMap(eventsOf), since);

const said = (...lines: readonly string[]) => signals(lines).messages.map(({ text }) => text);

describe('the user’s messages', () => {
  it.each([
    ['typed', typed('Add some air')],
    ['sent while Claude was working', queued('Add some air')],
    [
      'sent with a picture',
      queued([
        { type: 'image', source: {} },
        { type: 'text', text: 'Add some air' },
      ]),
    ],
    ['followed by a reminder', typed('Add some air\n<system-reminder>Be brief</system-reminder>')],
    ['after a slash command', typed('<command-name>/review</command-name><command-args></command-args>Add some air')],
  ])('keeps a message %s', (_, line) => {
    expect(said(line)).toEqual(['Add some air']);
  });

  it('keeps the words given to a slash command, after its name', () => {
    const line = typed(
      '<command-message>loop</command-message>\n<command-name>/loop</command-name>\n<command-args>5m check the deploy</command-args>',
    );

    expect(said(line)).toEqual(['/loop 5m check the deploy']);
  });

  it('keeps an answer with its question', () => {
    const answered = { questions: [{}], answers: { 'Which register?': 'Address the reader' } };
    const line = JSON.stringify({ type: 'user', timestamp: at(9), toolUseResult: answered, message: { content: [] } });

    expect(said(line)).toEqual(['Which register?\n=> Address the reader']);
  });

  it.each([
    ['a notification', queued('A task ended', at(1), 'task-notification')],
    ['a continuation Claude Code sends', queued('Continue the task', at(1), 'auto-continuation')],
    ['a note of a hook', typed('Session context', at(1), { isMeta: true })],
    ['a reminder alone', typed('<system-reminder>Be brief</system-reminder>')],
    ['what a local command printed', typed('<local-command-stdout>Compacted</local-command-stdout>')],
    [
      'a summary of a compacted conversation',
      typed('This session is being continued', at(1), { isCompactSummary: true }),
    ],
    ['a line cut short', typed('Add some air').slice(0, -4)],
  ])('leaves out %s', (_, line) => {
    expect(said(typed('Stop'), line)).toEqual(['Stop']);
  });

  it('counts once a message written when typed, then when read, then copied by a resumed session', () => {
    const { messages } = signals([typed('Stop', at(2)), queued('Stop', at(2, 10, 13)), typed('Stop', at(2))]);

    expect(messages.map((message) => [message.at, message.text])).toEqual([[at(2), 'Stop']]);
  });

  it.each([
    ['minutes later', at(1, 10, 180)],
    ['on another day', at(9)],
  ])('counts again the same words asked %s', (_, again) => {
    const lines = [typed('Answer my question first', at(1)), typed('Answer my question first', again)];

    expect(signals(lines).messages.map(({ at: when }) => when)).toEqual([at(1), again]);
  });

  it('counts nothing before the day asked, and refuses a day written another way', () => {
    const lines = [typed('Delete the merged branches', at(1)), typed('Go on', at(9)), failed('Error', 'a', at(3))];
    const { messages, failures } = signals(lines, '2026-12-08');

    expect(messages.map(({ text }) => text)).toEqual(['Go on']);
    expect(failures).toEqual([]);
    expect(() => signals(lines, '16/12/2026')).toThrow(/YYYY-MM-DD/);
  });

  it('tells apart messages written in another script', () => {
    expect(said(typed('Удали ветки', at(1)), typed('Слей поезд', at(1, 11)))).toEqual(['Удали ветки', 'Слей поезд']);
  });
});

describe('what comes back', () => {
  it('groups failures that differ by a path or a number, the ones met on the most days first', () => {
    const { failures } = signals([
      failed('Traceback of 3 calls', 'a', at(1)),
      failed('Traceback of 5 calls', 'b', at(1, 11)),
      failed('Traceback of 8 calls', 'c', at(1, 12)),
      failed('Exit code 1\n(eval):4: no matches found: src/*.css', 'd', at(1)),
      failed([{ type: 'text', text: '(eval):9: no matches found: D:\\tmp\\a\\x.md' }], 'e', at(2)),
      failed([{ type: 'text', text: '(eval):9: no matches found: D:\\tmp\\a\\x.md' }], 'e', at(2)),
    ]);

    expect(failures.map(({ times, days, last }) => ({ times, days, last }))).toEqual([
      { times: 2, days: 2, last: '2026-12-02' },
      { times: 3, days: 1, last: '2026-12-01' },
    ]);
    expect(failures[0]?.text).toContain('no matches found');
  });

  it('names a failure by the line that tells it, not by what a chain printed before', () => {
    const { failures } = signals([failed('Exit code 1\n12 files changed\n(eval):3: file exists: notes.txt\ndone')]);

    expect(failures.map(({ text }) => text)).toEqual(['(eval):#: file exists: notes.txt']);
  });

  it('strips wrapper tags, nested ones included, from a failure shape', () => {
    const { failures } = signals([
      failed('<scr<script>ipt>error: cannot read</script>'),
      failed('<<script>error: cannot write', 'call-2', at(1, 11)),
      failed('<a<b>>error: cannot open', 'call-3', at(1, 12)),
    ]);

    expect(failures.map(({ text }) => text)).toEqual([
      'error: cannot read',
      '<error: cannot write',
      'error: cannot open',
    ]);
  });

  it('strips thousands of unclosed or nested tag openers linearly', () => {
    const unclosed = '<a'.repeat(50_000);
    const nested = `${'<a'.repeat(25_000)}${'>'.repeat(25_000)}error: failed`;
    const { failures } = signals([failed(unclosed, 'call-1', at(1)), failed(nested, 'call-2', at(1, 11))]);

    expect(failures.map(({ text }) => text)).toEqual([unclosed.slice(0, 90), 'error: failed']);
  });

  it('counts a skill when it is launched or read, never when it is written', () => {
    const { skills } = signals([
      called('Skill', { skill: 'gitflow' }, 'a'),
      called('Bash', { command: 'cat .claude/skills/gitflow/SKILL.md .claude/skills/commits/SKILL.md' }, 'b', at(2)),
      called('Edit', { file_path: '.claude/skills/experiments/SKILL.md' }, 'c'),
      called('Read', { file_path: 'D:\\repo\\.claude\\skills\\gitflow\\SKILL.md' }, 'd', at(3)),
    ]);

    expect(skills.map(({ text, times }) => [text, times])).toEqual([
      ['gitflow', 3],
      ['commits', 1],
    ]);
  });
});
