/**
 * The packages' weight, run after run: a few figures per run, kept in the report's own files, since only the latest run
 * is published whole.
 *
 * Invariant, checked by `../__tests__/dashboards.test.ts`: a rerun replaces its point, and the oldest leave.
 */
import { arr, f, num, str } from './kit.ts';

/** One run: the Gzip bytes of each package. */
export interface PackageSnapshot {
  readonly run: string;
  readonly published: string;
  readonly gzip: Readonly<Record<string, number>>;
}

const KEPT = 30;

const namesOf = (value: unknown): readonly string[] =>
  typeof value === 'object' && value !== null ? Object.keys(value) : [];

/**
 * Adds a run to the history.
 *
 * @param recorded - The history already published, as read from its file.
 * @param data - The run's `packages.json`.
 * @param run - Its number.
 * @param published - Its date.
 * @returns The runs, oldest first, thirty at most.
 *
 * @example
 * packageHistory([], data, '12', '2026-12-22T12:00:00.000Z');
 */
export function packageHistory(
  recorded: unknown,
  data: unknown,
  run: string,
  published: string,
): readonly PackageSnapshot[] {
  const earlier = arr(recorded).map((row): PackageSnapshot => {
    const sizes = f(row, 'gzip');

    return {
      run: str(f(row, 'run')),
      published: str(f(row, 'published')),
      gzip: Object.fromEntries(namesOf(sizes).map((name) => [name, num(f(sizes, name))])),
    };
  });

  const current: PackageSnapshot = {
    run,
    published,
    gzip: Object.fromEntries(
      arr(f(data, 'packages')).map((pkg) => [str(f(pkg, 'name')), num(f(f(f(pkg, 'total'), 'now'), 'gzip'))]),
    ),
  };

  return [...earlier.filter((row) => row.run !== run), current]
    .sort((a, b) => Number(a.run) - Number(b.run))
    .slice(-KEPT);
}
