import { arr, f, num, str } from './kit.ts';

export interface Snapshot {
  readonly run: string;
  readonly published: string;
  readonly posts: number;
  readonly pipeline: string;
  readonly next: string;
  readonly coldMs: number | null;
  readonly nextMs: number | null;
  readonly peakBytes: number | null;
}

function metric(value: unknown): number | null {
  const n = num(value, -1);

  return n >= 0 ? Math.round(n) : null;
}

/** Keep a fixed set of scalar fields. Neither samples nor profile paths belong in the archive. */
export function benchmarkSnapshot(data: unknown, run: string, published: string): Snapshot | undefined {
  const measurements = arr(f(data, 'measurements'));

  if (measurements.length === 0 || !/^\d+$/.test(run)) return undefined;

  const runner = (shard: string): string => {
    const env = f(f(data, 'environments'), shard);
    const model = str(f(env, 'cpuModel'));
    const cores = num(f(env, 'cpuCores'));
    const node = str(f(env, 'nodeVersion'));

    return model && cores > 0 && node ? `${model}, ${String(cores)} cores, ${node}`.slice(0, 128) : '';
  };

  const median = (label: string): number | null => {
    const item = measurements.find((m) => f(m, 'label') === label);

    return metric(f(f(item, 'timing'), 'medianMs'));
  };

  const peaks = measurements
    .map((m) =>
      metric(f(m, 'peakCgroupBytes') ?? f(m, 'peakFootprintBytes') ?? f(m, 'peakPssBytes') ?? f(m, 'peakRssBytes')),
    )
    .filter((v) => v !== null);

  return {
    run,
    published,
    pipeline: runner('pipeline'),
    next: runner('next-attribution'),
    posts: num(f(f(data, 'workload'), 'posts')),
    coldMs: median('figatellultimate build'),
    nextMs: median('next build'),
    peakBytes: peaks.length > 0 ? Math.max(...peaks) : null,
  };
}

/** A rerun replaces its point. Rebuild each row explicitly: the archive is a file of the site, never trusted as is. */
export function benchmarkHistory(recorded: unknown, current: Snapshot | undefined): readonly Snapshot[] {
  const byRun = new Map<string, Snapshot>();

  for (const row of arr(recorded)) {
    const run = str(f(row, 'run'));
    const published = str(f(row, 'published'));

    if (!/^\d{1,16}$/.test(run) || !Number.isFinite(Date.parse(published))) continue;

    byRun.set(run, {
      run,
      published: new Date(published).toISOString(),
      pipeline: str(f(row, 'pipeline')).slice(0, 128),
      next: str(f(row, 'next')).slice(0, 128),
      posts: num(f(row, 'posts')),
      coldMs: metric(f(row, 'coldMs')),
      nextMs: metric(f(row, 'nextMs')),
      peakBytes: metric(f(row, 'peakBytes')),
    });
  }

  if (current !== undefined) byRun.set(current.run, current);

  return [...byRun.values()].sort((a, b) => Number(a.run) - Number(b.run)).slice(-10);
}
