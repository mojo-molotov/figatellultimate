import { describe, expect, it } from 'vitest';

import {
  fetchClosedNumbers,
  lostLines,
  referencedNumbers,
  staleLines,
} from '../../.claude/skills/session-handoff/scripts/todo.mts';

const CLOSED = new Set([12, 13]);

describe('the lines of the todolist that are no longer true', () => {
  it.each([
    ['a task whose pull requests are all closed', '1. 🔄 Menus, #12 then #13', ['all it names is closed']],
    ['not a task with one still open', '1. 🔄 Menus, #12 then #14', []],
    ['not a task that names none', '1. ⬜ Menus', []],
    ['not a task marked done', '1. ✅ Menus, #12', []],
    [
      'what the user cannot do yet',
      '**Waiting for the user**\n\n1. ⬜ Right after the batch: tick a box',
      ['not doable now, it belongs to its task'],
    ],
    ['what the user has done', '**Waiting for the user**\n\n1. ✅ Tick a box', ['done, the user need not read it']],
    [
      'a try, which the conversation asks',
      '**Waiting for the user**\n\n1. ⬜ Try the new command',
      ['a try, asked in the conversation'],
    ],
    [
      'a line without a number, on a pull request merged',
      '**Waiting for the user**\n\nReviews you can start: train #12',
      ['all it names is closed'],
    ],
    ['not an empty list', '**Waiting for the user**\n\nNothing right now.\n', []],
    ['not a step for their return', '**Waiting for the user**\n\n1. ⬜ When you are back: type /plugin', []],
    [
      'a step for their return which waits for something else',
      '**Waiting for the user**\n\n1. ⬜ When you are back: once merged, tick a box',
      ['not doable now, it belongs to its task'],
    ],
    [
      'a command too long to copy, and not a short one',
      '**Waiting for the user**\n\nType `! sh .tmp/afk.sh`\nType `! cp /home/me/project/.tmp/hook/switch.py ~/.tool/hook/switch.py && tool update`',
      ['too long to copy, put it in a script'],
    ],
    ['not what the user can do now', '**Waiting for the user**\n\n1. ⬜ Settings, General: untick Wikis', []],
  ])('finds %s', (_, todo, reasons) => {
    expect(staleLines(todo, CLOSED).map((line) => line.split(': ').at(-1))).toEqual(reasons);
  });
});

describe('what an edit of the todolist loses', () => {
  it.each([
    ['an open task taken away', '1. ⬜ Menus\n2. 🔄 Tabs', '1. ⬜ Menus', ['2. 🔄 Tabs: open in the last copy, gone']],
    ['not a task that was done', '1. ✅ Menus\n2. ⬜ Tabs', '2. ⬜ Tabs', []],
    ['not a task whose state or words changed', '1. ⬜ Menus', '1. 🔄 The menus, #14', []],
    [
      'a link of a raw note that no task took',
      '1. ⬜ Menus\nRead https://example.com/scan.',
      '1. ⬜ Menus',
      ['https://example.com/scan: named in the last copy, gone'],
    ],
    [
      'not a link that a task took',
      'Read https://example.com/scan, then tell me',
      '3. ⬜ Learn from (https://example.com/scan)',
      [],
    ],
    ['a number given to two tasks', '', '7. ⬜ Menus\n7. ⬜ Tabs', ['7: given to two tasks']],
    [
      'a task whose number went to the next one, and not the next one',
      '3. ⬜ Tabs\n4. ⬜ Search',
      '3. ⬜ Search',
      ['3. ⬜ Tabs: open in the last copy, gone'],
    ],
    [
      'a task whose number went to one that shares a word',
      '3. ⬜ Compare the menus with Radix',
      '3. ⬜ Start a page with search',
      ['3. ⬜ Compare the menus with Radix: open in the last copy, gone'],
    ],
    [
      'a task whose number went to a new one',
      '3. ⬜ Tabs',
      '3. ⬜ Search',
      ['3. ⬜ Tabs: open in the last copy, gone'],
    ],
  ])('finds %s', (_, before, now, lost) => {
    expect(lostLines(before, now)).toEqual(lost);
  });

  it('looks for a finished task among those taken out, where a number may come back', () => {
    const done = '7. ✅ Menus, #12\n7. ✅ Tabs, #13';

    expect(lostLines('7. 🔄 Tabs', '7. ⬜ Search', done)).toEqual([]);
    expect(lostLines('7. 🔄 Colors', '7. ⬜ Search', done)).toEqual(['7. 🔄 Colors: open in the last copy, gone']);
  });
});

describe('narrowed GitHub lookups in todo.mts', () => {
  it('extracts only unique positive #N references and queries only those numbers via GraphQL', () => {
    expect(referencedNumbers('1. 🔄 Fix #42 and #7, duplicate #42, ignore #0')).toEqual([7, 42]);
    expect(referencedNumbers('1. ⬜ No numbers here')).toEqual([]);

    const calls: string[] = [];

    expect(
      fetchClosedNumbers([], (args) => {
        calls.push(args.join(' '));

        return '';
      }),
    ).toEqual(new Set());
    expect(calls).toEqual([]);

    const closed = fetchClosedNumbers([7, 42, 99], (args) => {
      calls.push(args.join(' '));

      if (args[0] === 'repo') return JSON.stringify({ owner: { login: 'owner' }, name: 'repo' });

      return JSON.stringify({
        data: {
          repository: {
            n7: { state: 'CLOSED' },
            n42: { state: 'OPEN' },
            n99: { state: 'MERGED' },
          },
        },
      });
    });

    expect(closed).toEqual(new Set([7, 99]));
    expect(calls.some((call) => call.includes('--limit 3000'))).toBe(false);
    expect(calls.some((call) => call.includes('issueOrPullRequest(number: 7)'))).toBe(true);
    expect(calls.some((call) => call.includes('issueOrPullRequest(number: 42)'))).toBe(true);

    // Nonexistent #999999 returns GraphQL NOT_FOUND alongside valid data and does not abort the batch.
    const partial = fetchClosedNumbers([7, 999999], (args) => {
      if (args[0] === 'repo')
        return { status: 0, stdout: JSON.stringify({ owner: { login: 'owner' }, name: 'repo' }), stderr: '' };

      return {
        status: 1,
        stdout: JSON.stringify({
          data: { repository: { n7: { state: 'CLOSED' }, n999999: null } },
          errors: [{ type: 'NOT_FOUND', message: 'Could not resolve' }],
        }),
        stderr: 'gh: Could not resolve',
      };
    });

    expect(partial).toEqual(new Set([7]));
  });
});
