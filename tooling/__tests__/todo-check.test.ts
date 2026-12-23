import { describe, expect, it } from 'vitest';

import { staleLines } from '../../.claude/skills/session-handoff/scripts/todo.mts';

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
    ['not what the user can do now', '**Waiting for the user**\n\n1. ⬜ Settings, General: untick Wikis', []],
  ])('finds %s', (_, todo, reasons) => {
    expect(staleLines(todo, CLOSED).map((line) => line.split(': ').at(-1))).toEqual(reasons);
  });
});
