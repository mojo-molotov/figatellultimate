/** Whether a reading follows the length of its text, whatever the machine: compared with itself, never with a clock. */

/** The shorter text; the longer one holds it four times. */
const SHORT = 50_000;
const TIMES = 4;

/** The best of a few runs: a busy machine only ever adds time. */
function fastest(run: () => void): number {
  const times = Array.from({ length: 5 }, () => {
    const start = Date.now();

    run();

    return Date.now() - start;
  });

  return Math.min(...times);
}

/**
 * Says whether a text four times longer takes about four times longer to read, and not sixteen.
 *
 * @param read - Reads a text.
 * @param written - What the text repeats, or how to write one of a given length.
 * @returns `true` between the two, nearer to four; `true` as well for a long text read in a blink, too short to compare.
 *
 * @example
 * expect(followsLength((text) => withoutCode(text), '[')).toBe(true);
 */
export function followsLength(read: (text: string) => void, written: string | ((length: number) => string)): boolean {
  const textOf = (length: number): string =>
    typeof written === 'string' ? written.repeat(length / written.length) : written(length);

  const long = fastest(() => {
    read(textOf(SHORT * TIMES));
  });

  if (long < 50) return true;

  const short = fastest(() => {
    read(textOf(SHORT));
  });

  return long / short < TIMES * 2.5;
}
