/** What the past sessions tell: the user's own words, once each, and the failures that come back. */
import { describe, expect, it } from 'vitest';

import { eventsOf, signalsOf } from '../sessions.ts';

const at = (day: number, hour = 10) => `2026-12-${String(day).padStart(2, '0')}T${String(hour)}:00:00.000Z`;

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

  it('counts once what a resumed session repeats, at its first time', () => {
    const { messages } = signals([typed('Stop', at(2, 11)), queued('Stop', at(2)), typed('Stop', at(2, 11))]);

    expect(messages.map((message) => [message.at.slice(0, 13), message.text])).toEqual([['2026-12-02T10', 'Stop']]);
  });

  it('counts again the same words asked on another day, after the day asked too', () => {
    const lines = [typed('Delete the merged branches', at(1)), typed('Delete the merged branches', at(9))];

    expect(signals(lines).messages.map(({ at: when }) => when.slice(0, 10))).toEqual(['2026-12-01', '2026-12-09']);
    expect(signals(lines, '2026-12-08').messages.map(({ text }) => text)).toEqual(['Delete the merged branches']);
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
      failed([{ type: 'text', text: '(eval):9: no matches found: docs/*.md' }], 'e', at(2)),
      failed([{ type: 'text', text: '(eval):9: no matches found: docs/*.md' }], 'e', at(2)),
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

  it('counts nothing before the day asked', () => {
    const { messages, failures } = signals(
      [typed('Stop', at(3)), typed('Go on', at(8)), failed('Error', 'a', at(3))],
      '2026-12-08',
    );

    expect(messages.map(({ text }) => text)).toEqual(['Go on']);
    expect(failures).toEqual([]);
  });
});
