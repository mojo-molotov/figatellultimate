/**
 * How long the processor worked on something, for the tests of speed. A clock also counts the time when a busy machine
 * did something else: 1035 ms were read once for some fifteen. Comparing a long text with a short one was no better,
 * for a pause falls on the long one: up to 18 times longer was read for four times the length.
 *
 * Limitation: the whole process is counted, its other threads included.
 */

/** Node's own, which this package has no types for: its code never reads it. */
declare const process: {
  readonly cpuUsage: (since?: Usage) => Usage;
};

/** Microseconds, in the program and in the system. */
interface Usage {
  readonly user: number;
  readonly system: number;
}

/**
 * The processor's time for a run.
 *
 * @param run - What to measure.
 * @returns Milliseconds.
 *
 * @example
 * expect(processorTime(() => withoutCode(text))).toBeLessThan(1_000);
 */
export function processorTime(run: () => void): number {
  const start = process.cpuUsage();

  run();

  const { user, system } = process.cpuUsage(start);

  return (user + system) / 1000;
}
