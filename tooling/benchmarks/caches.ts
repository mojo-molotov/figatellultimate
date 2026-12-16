/**
 * What the benchmarks know of the caches: where each one lives, the builds timed with and without it, and what each
 * saves once the report is written.
 *
 *     CACHES ──> load-test.ts: what "cold" erases, and the caches' sizes
 *     STEPS ──> load-test.ts: each one timed ──> report.ts: `cacheRows`, against the cold build
 *
 * Key design decisions:
 *     - A cold build starts without any cache, wherever it is kept: one forgotten, and every run after the first is
 *       partly warm while the report calls it cold.
 *     - Each cache is also taken away alone, the others kept: the time lost is what that cache is worth.
 *     - The next build is compared with its own cold run, on the same machine: two shards never share a processor.
 *
 * Invariant, checked by `benchmarks.test.ts`:
 *     - The list holds every folder the command line keeps a cache in.
 */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import type { BenchmarkMeasurement } from './measurement.ts';

/** The steps timed, named once for the script that runs them and the report that compares them. */
export const STEPS = {
  cold: 'figatellultimate build',
  withoutWorkers: 'figatellultimate build (--no-workers)',
  unchanged: 'figatellultimate build (warm, no-op)',
  post: 'figatellultimate build (warm, 1-file edit)',
  added: 'figatellultimate build (warm, 1 post added)',
  app: 'figatellultimate build (warm, 1 component edited)',
  restored: 'figatellultimate build (caches restored, no output)',
  withoutPages: 'figatellultimate build (without the compiled pages)',
  withoutBuildCache: 'figatellultimate build (without the build cache)',
  typecheckCold: 'typecheck (tsc)',
  typecheckWarm: 'typecheck (tsc, incremental)',
  nextCold: 'next build',
  nextWarm: 'next build (warm, no-op)',
} as const;

/** A cache kept between two builds: its name in the report, its folder in the app, the step run without it. */
export interface BenchmarkCache {
  readonly name: string;
  readonly path: string;
  readonly without: string;
}

/** A cache's size on disk once the content is built. */
export interface BenchmarkCacheSize {
  readonly name: string;
  readonly path: string;
  readonly bytes: number;
  readonly files: number;
}

/** Every cache a build of the content reads: Content Collections' compiled pages, then the command line's own. */
export const CACHES: readonly BenchmarkCache[] = [
  { name: 'Compiled pages', path: '.content-collections', without: STEPS.withoutPages },
  {
    name: 'Reading times and message keys',
    path: 'node_modules/.cache/figatellultimate',
    without: STEPS.withoutBuildCache,
  },
];

interface Scenario {
  readonly step: string;
  readonly cold: string;
  readonly situation: string;
}

/** What each warm step stands for, and the cold step it is compared with. */
const SCENARIOS: readonly Scenario[] = [
  { step: STEPS.unchanged, cold: STEPS.cold, situation: 'Nothing changed' },
  { step: STEPS.post, cold: STEPS.cold, situation: 'One post edited' },
  { step: STEPS.added, cold: STEPS.cold, situation: 'One post added, or removed' },
  { step: STEPS.app, cold: STEPS.cold, situation: 'One component of the app edited' },
  { step: STEPS.restored, cold: STEPS.cold, situation: 'A CI that restores the caches, nothing generated yet' },
  ...CACHES.map(({ path, without }) => ({ step: without, cold: STEPS.cold, situation: `Without \`${path}\`` })),
  { step: STEPS.typecheckWarm, cold: STEPS.typecheckCold, situation: 'Typecheck, nothing changed' },
  { step: STEPS.nextWarm, cold: STEPS.nextCold, situation: 'Next build, nothing changed' },
];

/** A warm step beside its cold one. */
export interface CacheRow {
  readonly situation: string;
  readonly coldMs: number;
  readonly warmMs: number;
  readonly speedup: number;
  readonly warm: BenchmarkMeasurement;
  readonly cold: BenchmarkMeasurement;
}

/**
 * Each warm step measured, beside the cold step it spares.
 *
 * @param measurements - The report's steps.
 * @returns A row per scenario whose two steps were measured, medians compared.
 *
 * @example
 * cacheRows(report.measurements)[0]?.speedup; // 6.2
 */
export function cacheRows(measurements: readonly BenchmarkMeasurement[]): readonly CacheRow[] {
  const byLabel = new Map(measurements.map((measurement) => [measurement.label, measurement]));

  return SCENARIOS.flatMap(({ step, cold: coldStep, situation }) => {
    const warm = byLabel.get(step);
    const cold = byLabel.get(coldStep);

    if (warm === undefined || cold === undefined || warm.timing.medianMs <= 0) return [];

    const coldMs = cold.timing.medianMs;
    const warmMs = warm.timing.medianMs;

    return [{ situation, coldMs, warmMs, speedup: coldMs / warmMs, warm, cold }];
  });
}

/**
 * What each cache is worth: the time a build loses when that one alone is missing.
 *
 * @param measurements - The report's steps.
 * @returns The milliseconds saved, by the cache's folder; a cache not measured alone is left out.
 *
 * @example
 * cacheWorth(report.measurements).get('.content-collections'); // 31_000
 */
export function cacheWorth(measurements: readonly BenchmarkMeasurement[]): ReadonlyMap<string, number> {
  const medianOf = (label: string): number | undefined =>
    measurements.find((measurement) => measurement.label === label)?.timing.medianMs;

  const unchanged = medianOf(STEPS.unchanged);
  const worth = new Map<string, number>();

  if (unchanged === undefined) return worth;

  for (const cache of CACHES) {
    const without = medianOf(cache.without);

    if (without !== undefined) worth.set(cache.path, without - unchanged);
  }

  return worth;
}

/**
 * The size of each cache of an app, read on disk.
 *
 * @param app - The app's folder.
 * @returns Every cache, an absent one with no file.
 *
 * @example
 * cacheSizesOf('.tmp/load-2500');
 */
export function cacheSizesOf(app: string): readonly BenchmarkCacheSize[] {
  return CACHES.map(({ name, path }) => {
    const directory = join(app, path);

    const sizes = existsSync(directory)
      ? readdirSync(directory, { recursive: true, withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) => statSync(join(entry.parentPath, entry.name)).size)
      : [];

    return { name, path, bytes: sizes.reduce((total, size) => total + size, 0), files: sizes.length };
  });
}
