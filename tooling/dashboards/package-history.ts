/**
 * The packages' weight, run after run: a few figures per run, kept in the report's own files, since only the latest run
 * is published whole.
 *
 * Invariant, checked by `../__tests__/dashboards.test.ts`: a rerun replaces its point, and the oldest leave.
 */
import { arr, f, num, str } from './kit.ts';

/** The bytes of each package in one format, by its name. */
type Sizes = Readonly<Record<string, number>>;

/** One run: the bytes of each package in each format. A format without a size was not recorded, never zero. */
export interface PackageSnapshot {
  readonly run: string;
  readonly published: string;
  readonly raw: Sizes;
  readonly gzip: Sizes;
  readonly brotli: Sizes;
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
  const recordedIn = (row: unknown, format: string): Sizes => {
    const sizes = f(row, format);

    return Object.fromEntries(namesOf(sizes).map((name) => [name, num(f(sizes, name))]));
  };

  const earlier = arr(recorded).map((row): PackageSnapshot => ({
    run: str(f(row, 'run')),
    published: str(f(row, 'published')),
    raw: recordedIn(row, 'raw'),
    gzip: recordedIn(row, 'gzip'),
    brotli: recordedIn(row, 'brotli'),
  }));

  const nowIn = (format: string): Sizes =>
    Object.fromEntries(
      arr(f(data, 'packages')).map((pkg) => [str(f(pkg, 'name')), num(f(f(f(pkg, 'total'), 'now'), format))]),
    );

  const current: PackageSnapshot = {
    run,
    published,
    raw: nowIn('raw'),
    gzip: nowIn('gzip'),
    brotli: nowIn('brotli'),
  };

  return [...earlier.filter((row) => row.run !== run), current]
    .sort((a, b) => Number(a.run) - Number(b.run))
    .slice(-KEPT);
}
