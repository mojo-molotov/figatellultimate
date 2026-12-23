import { describe, expect, it } from 'vitest';

import { breaksOf, unseenBreaks, type Break } from '../break-code.ts';

const SOURCE = `
/** Says true && false. */
interface Kept { readonly on: true }
type Also = false | 'a === b';
const text = 'x < 1 && true';
export function last(items: readonly string[], on = true): boolean | undefined {
  const names = items.map((item) => item.trim()).sort((a, b) => (a < b ? -1 : 1));

  if (names.length - 1 >= Math.max(0, items.length) || !on) return undefined;

  return names.some((name) => name !== '') && (on ?? false);
}
`;

const written = (source: string, { start, end, to }: Break): string =>
  `${source.slice(0, start)}${to}${source.slice(end)}`;

describe('breaksOf', () => {
  it('breaks what runs, and leaves types, comments and texts alone', () => {
    expect(breaksOf('a.ts', SOURCE).map(({ line, from, to }) => [line, from, to])).toEqual([
      [6, 'true', 'false'],
      [7, '.trim()', ''],
      [7, '.sort((a, b) => (a < b ? -1 : 1))', ''],
      [7, '<', '<='],
      [9, '-', '+'],
      [9, '>=', '>'],
      [9, 'max', 'min'],
      [9, '||', '&&'],
      [11, 'some', 'every'],
      [11, '!==', '==='],
      [11, '&&', '||'],
      [11, '??', '&&'],
      [11, 'false', 'true'],
    ]);
  });

  it('gives other code each time, that still parses', () => {
    const found = breaksOf('a.ts', SOURCE);
    const texts = found.map((one) => written(SOURCE, one));

    expect(new Set([SOURCE, ...texts]).size).toBe(found.length + 1);

    // The same places are found in it, but for the one taken out and what it held.
    for (const text of texts) expect(breaksOf('a.ts', text).length).toBeGreaterThanOrEqual(found.length - 2);
  });

  it('reads JSX', () => {
    expect(breaksOf('a.tsx', 'const a = <p hidden={x === 1}>true && false</p>;').map(({ from }) => from)).toEqual([
      '===',
    ]);
  });
});

describe('unseenBreaks', () => {
  /** A file in memory, and tests that notice only what `sees` says. */
  const run = async (sees: (text: string) => boolean | Error, stopAfter = Number.POSITIVE_INFINITY) => {
    let text = SOURCE;
    const tried: string[] = [];
    const unseen: Break[] = [];

    const all = unseenBreaks(breaksOf('a.ts', SOURCE), {
      read: () => text,
      write: (_file, next) => {
        text = next;
      },
      passes: () => {
        tried.push(text);
        const seen = sees(text);

        return seen instanceof Error ? Promise.reject(seen) : Promise.resolve(!seen);
      },
      stopped: () => tried.length >= stopAfter,
    });

    const failure = await (async () => {
      for await (const one of all) unseen.push(one);
    })().catch((error: unknown) => error);

    return { text, tried, unseen, failure };
  };

  it('lists the breaks the tests let pass, each tried alone, the file put back', async () => {
    const { text, tried, unseen } = await run((broken) => broken.includes('.trim()'));

    expect(tried).toEqual(breaksOf('a.ts', SOURCE).map((one) => written(SOURCE, one)));
    expect(unseen.map(({ from }) => from)).toEqual(['.trim()']);
    expect(text).toBe(SOURCE);
  });

  it('puts the file back when a run throws, and when it is stopped, which accuses no test', async () => {
    const thrown = await run(() => new Error('no vitest'));

    expect(thrown.failure).toEqual(new Error('no vitest'));
    expect(thrown.text).toBe(SOURCE);

    const stopped = await run(() => false, 1);

    expect([stopped.tried.length, stopped.unseen, stopped.text]).toEqual([1, [], SOURCE]);
  });
});
