import { readFileSync } from 'node:fs';

export interface BenchmarkDistribution {
  readonly runs: number;
  readonly mean: number;
  readonly stddev: number | undefined;
  readonly cvPct: number | undefined;
  readonly median: number;
  readonly iqr: number;
  readonly min: number;
  readonly max: number;
  readonly values: readonly number[];
}

export interface BenchmarkTiming {
  readonly runs: number;
  readonly meanMs: number;
  readonly stddevMs: number | undefined;
  readonly cvPct: number | undefined;
  readonly medianMs: number;
  readonly iqrMs: number;
  readonly minMs: number;
  readonly maxMs: number;
  readonly timesMs: readonly number[];
}

export interface HyperfineResults {
  readonly timing: BenchmarkTiming;
  readonly cpuPerRun?: BenchmarkDistribution | undefined;
  readonly peakRssPerRun?: BenchmarkDistribution | undefined;
}

const quote = (value: string): string => {
  if (/^[\w@%+=:,./-]+$/.test(value)) return value;

  if (process.platform === 'win32') return `"${value.replaceAll('"', '\\"')}"`;

  return `'${value.replaceAll("'", `'"'"'`)}'`;
};

function quantile(sorted: readonly number[], probability: number): number {
  if (sorted.length === 0) return 0;

  if (sorted.length === 1) return sorted[0] ?? 0;

  const position = (sorted.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  const lowValue = sorted[lower] ?? 0;
  const highValue = sorted[upper] ?? lowValue;

  return lowValue + (highValue - lowValue) * (position - lower);
}

/** Computes mean, sample stddev, CV (%), median, IQR, min and max for a non-empty list of numeric samples. */
export function summarizeDistribution(values: readonly number[]): BenchmarkDistribution {
  if (values.length === 0) throw new TypeError('Distribution requires at least one measurement');

  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const median = quantile(sorted, 0.5);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);

  const variance =
    values.length < 2 ? undefined : values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);

  const stddev = variance === undefined ? undefined : Math.sqrt(variance);
  const cvPct = stddev !== undefined && mean > 0 ? (stddev / mean) * 100 : undefined;

  return {
    runs: values.length,
    mean,
    stddev,
    cvPct,
    median,
    iqr: q3 - q1,
    min: sorted[0] ?? mean,
    max: sorted.at(-1) ?? mean,
    values: [...values],
  };
}

export function hyperfineArguments(
  command: string,
  args: readonly string[],
  runs: number,
  output: string,
  shell: boolean,
  prepare?: string,
  warmup?: number,
): readonly string[] {
  return [
    '--runs',
    String(runs),
    ...(warmup !== undefined && warmup > 0 ? ['--warmup', String(warmup)] : []),
    '--metrics=time_wall_clock,time_cpu,memory_peak_resident',
    shell ? '--shell=default' : '--shell=none',
    ...(prepare === undefined ? [] : ['--prepare', prepare]),
    '--show-output',
    '--export-json',
    output,
    [command, ...args].map(quote).join(' '),
  ];
}

function field(value: unknown, name: string): unknown {
  if (typeof value !== 'object' || value === null) return undefined;

  const result: unknown = Reflect.get(value, name);

  return result;
}

function seconds(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError('Invalid hyperfine wall-clock value');

  return value * 1000;
}

function optionalBytes(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined;
}

export function readHyperfineResults(path: string): HyperfineResults {
  const document: unknown = JSON.parse(readFileSync(path, 'utf8'));
  const results = field(document, 'results');

  if (!Array.isArray(results)) throw new TypeError(`Hyperfine did not return results: ${path}`);

  const measurements = field(results[0], 'measurements');

  if (!Array.isArray(measurements) || measurements.length === 0)
    throw new TypeError(`Hyperfine did not return measurements: ${path}`);

  const timesMs = measurements.map((measurement: unknown) =>
    seconds(field(field(measurement, 'time_wall_clock'), 'value')),
  );

  const timeStats = summarizeDistribution(timesMs);

  const memoryValues = measurements.map((measurement: unknown) =>
    optionalBytes(field(field(measurement, 'memory_peak_resident'), 'value')),
  );

  // Every thread of the process and of those it started: what a build costs the machine, however long it lasts.
  const cpuValues = measurements.flatMap((measurement: unknown) => {
    const value = field(field(measurement, 'time_cpu'), 'value');

    return value === undefined ? [] : [seconds(value)];
  });

  const allMemory = memoryValues.every((value): value is number => value !== undefined) ? memoryValues : undefined;

  return {
    timing: {
      runs: timeStats.runs,
      meanMs: timeStats.mean,
      stddevMs: timeStats.stddev,
      cvPct: timeStats.cvPct,
      medianMs: timeStats.median,
      iqrMs: timeStats.iqr,
      minMs: timeStats.min,
      maxMs: timeStats.max,
      timesMs: timeStats.values,
    },
    ...(cpuValues.length === measurements.length ? { cpuPerRun: summarizeDistribution(cpuValues) } : {}),
    ...(allMemory === undefined ? {} : { peakRssPerRun: summarizeDistribution(allMemory) }),
  };
}

export function readHyperfineTiming(path: string): BenchmarkTiming {
  return readHyperfineResults(path).timing;
}
