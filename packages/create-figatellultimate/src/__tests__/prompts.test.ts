import { PassThrough, Writable } from 'node:stream';

import { describe, expect, it } from 'vitest';

import { clackPrompts } from '../prompts.js';
import { gather } from '../questions.js';

/** Presses a key each time a question waits for one, until `run` ends. */
async function pressing<T>(keys: readonly string[], run: (prompts: ReturnType<typeof clackPrompts>) => Promise<T>) {
  const input = new PassThrough();
  const left = [...keys];
  let shown = '';

  const output = new Writable({
    write(chunk: unknown, _encoding, done) {
      shown += String(chunk);
      done();
    },
  });

  let asked = 0;

  // A question waits for a key when it opens (`◆`), and when it refuses an answer (`▲`).
  const timer = setInterval(() => {
    const questions = shown.split(/[◆▲]/).length - 1;

    if (questions <= asked) return;

    asked = questions;
    input.write(left.shift() ?? '\u0003');
  }, 5);

  try {
    return { result: await run(clackPrompts(output, input)), shown };
  } finally {
    clearInterval(timer);
    input.destroy();
  }
}

const ENTER = '\r';
const ESCAPE = '\u001B';

describe('the questions in a terminal', () => {
  it('gives, with Enter at every question, the site --yes gives', async () => {
    const { result, shown } = await pressing([ENTER, ENTER, ENTER, ENTER, ENTER], (prompts) =>
      gather({ yes: false }, prompts, '/work'),
    );

    const defaults = await gather({ yes: true }, undefined, '/work');

    if (defaults.kind !== 'answers') throw new Error('--yes leaves no question.');

    expect(shown).not.toContain('▲');
    // Asked, the default locale is named; left out, it is the first of the list.
    expect(result).toEqual({ ...defaults, input: { ...defaults.input, defaultLocale: 'fr' } });
  });

  it('refuses a wrong answer, and takes the next one', async () => {
    const erased = '\u007F'.repeat('Français'.length);

    const { result, shown } = await pressing([`Français${ENTER}`, `${erased}en${ENTER}`, ENTER], (prompts) =>
      gather({ directory: 'site', sections: [], yes: false }, prompts, '/work'),
    );

    expect(shown).toContain('"Français" is not a locale code');
    expect(result).toMatchObject({ kind: 'answers', input: { locales: ['en'] } });
  });

  it.each([0, 1, 2, 3, 4])('cancels with Escape after %i answers', async (answered) => {
    const keys = [...Array.from({ length: answered }, () => ENTER), ESCAPE];
    const { result } = await pressing(keys, (prompts) => gather({ yes: false }, prompts, '/work'));

    expect(result).toEqual({ kind: 'cancelled' });
  });
});
