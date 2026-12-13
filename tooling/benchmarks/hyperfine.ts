import { readFileSync } from 'node:fs';

export interface BenchmarkTiming {
  readonly runs: number;
  readonly meanMs: number;
  readonly stddevMs: number | undefined;
  readonly medianMs: number;
  readonly minMs: number;
  readonly maxMs: number;
  readonly timesMs: readonly number[];
}

const quote = (value: string): string => {
  if (/^[\w@%+=:,./-]+$/.test(value)) return value;

  if (process.platform === 'win32') return `"${value.replaceAll('"', '\\"')}"`;

  return `'${value.replaceAll("'", `'"'"'`)}'`;
};

export function hyperfineArguments(
  command: string,
  args: readonly string[],
  runs: number,
  output: string,
  shell: boolean,
  prepare?: string,
): readonly string[] {
  return [
    '--runs',
    String(runs),
    '--metrics=time_wall_clock',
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

export function readHyperfineTiming(path: string): BenchmarkTiming {
  const document: unknown = JSON.parse(readFileSync(path, 'utf8'));
  const results = field(document, 'results');

  if (!Array.isArray(results)) throw new TypeError(`Hyperfine did not return results: ${path}`);

  const measurements = field(results[0], 'measurements');

  if (!Array.isArray(measurements) || measurements.length === 0)
    throw new TypeError(`Hyperfine did not return measurements: ${path}`);

  const timesMs = measurements.map((measurement: unknown) =>
    seconds(field(field(measurement, 'time_wall_clock'), 'value')),
  );

  const sorted = [...timesMs].sort((a, b) => a - b);
  const meanMs = timesMs.reduce((sum, value) => sum + value, 0) / timesMs.length;
  const middle = Math.floor(sorted.length / 2);

  const medianMs =
    sorted.length % 2 === 0 ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2 : (sorted[middle] ?? meanMs);

  const variance =
    timesMs.length < 2
      ? undefined
      : timesMs.reduce((sum, value) => sum + (value - meanMs) ** 2, 0) / (timesMs.length - 1);

  return {
    runs: timesMs.length,
    meanMs,
    stddevMs: variance === undefined ? undefined : Math.sqrt(variance),
    medianMs,
    minMs: sorted[0] ?? meanMs,
    maxMs: sorted.at(-1) ?? meanMs,
    timesMs,
  };
}
