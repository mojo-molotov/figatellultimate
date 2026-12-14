import { spawn, type SpawnOptions } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { attachCgroup } from './benchmarks/cgroup.ts';
import {
  hyperfineArguments,
  readHyperfineResults,
  type BenchmarkDistribution,
  type BenchmarkTiming,
} from './benchmarks/hyperfine.ts';
import { createMemorySampler, type MemorySource, type MemoryValues } from './benchmarks/memory.ts';
import { collectProfiles, profileEnvironment, waitForProfiles, type BenchmarkProfile } from './benchmarks/profiles.ts';

export {
  currentEnvironment,
  loadPreviousBenchmark,
  mergeBenchmarkReports,
  renderBenchmarkHtml,
  writeBenchmarkArtifacts,
} from './benchmarks/report.ts';
export type { BenchmarkEnvironment, BenchmarkReport } from './benchmarks/report.ts';

interface MemorySample extends MemoryValues {
  readonly atMs: number;
  readonly cgroupBytes?: number | undefined;
}

export interface BenchmarkMeasurement {
  readonly label: string;
  readonly durationMs: number;
  readonly startRssBytes: number;
  readonly endRssBytes: number;
  readonly peakRssBytes: number;
  readonly peakRssPerRun?: BenchmarkDistribution | undefined;
  readonly peakPssBytes?: number | undefined;
  readonly peakPrivateBytes?: number | undefined;
  readonly peakFootprintBytes?: number | undefined;
  readonly peakCgroupBytes?: number | undefined;
  readonly scope: 'process-tree' | 'process';
  readonly memorySource: MemorySource;
  readonly timing: BenchmarkTiming;
  readonly samples: readonly MemorySample[];
  readonly profiles: readonly BenchmarkProfile[];
}

export interface BenchmarkProcessOptions {
  readonly cwd?: string | undefined;
  readonly env?: NodeJS.ProcessEnv | undefined;
  readonly shell?: boolean | undefined;
  readonly runs?: number | undefined;
  readonly warmup?: number | undefined;
  readonly prepare?: string | undefined;
  readonly timing?: 'hyperfine' | 'direct' | undefined;
  readonly profileDirectory?: string | undefined;
}

const SAMPLE_MS = process.platform === 'win32' ? 250 : 100;

const oneTiming = (durationMs: number): BenchmarkTiming => ({
  runs: 1,
  meanMs: durationMs,
  stddevMs: undefined,
  cvPct: undefined,
  medianMs: durationMs,
  iqrMs: 0,
  minMs: durationMs,
  maxMs: durationMs,
  timesMs: [durationMs],
});

const peak = (
  samples: readonly MemorySample[],
  key: 'pssBytes' | 'privateBytes' | 'footprintBytes',
): number | undefined => {
  const values = samples.flatMap((sample) => {
    const value = sample[key];

    return value === undefined ? [] : [value];
  });

  return values.length === 0 ? undefined : Math.max(...values);
};

export async function benchmarkProcess(
  label: string,
  command: string,
  args: readonly string[],
  options: BenchmarkProcessOptions = {},
): Promise<BenchmarkMeasurement> {
  const runs = options.runs ?? 1;

  if (!Number.isInteger(runs) || runs < 1) throw new TypeError(`${label}: runs must be a positive integer`);

  if (options.warmup !== undefined && (!Number.isInteger(options.warmup) || options.warmup < 0))
    throw new TypeError(`${label}: warmup must be a non-negative integer`);

  if (options.profileDirectory !== undefined && runs !== 1)
    throw new TypeError(`${label}: profiling uses a separate run`);

  const profiling = options.profileDirectory !== undefined;
  const useHyperfine = !profiling && (options.timing ?? 'hyperfine') === 'hyperfine';

  if (!useHyperfine && runs !== 1) throw new TypeError(`${label}: multiple runs require hyperfine timing`);

  const started = performance.now();
  const temporary = useHyperfine ? mkdtempSync(join(tmpdir(), 'figatellultimate-benchmark-')) : undefined;
  const hyperfineOutput = temporary === undefined ? undefined : join(temporary, 'hyperfine.json');
  const executable = useHyperfine ? 'hyperfine' : command;

  const executableArgs =
    useHyperfine && hyperfineOutput !== undefined
      ? hyperfineArguments(
          command,
          args,
          runs,
          hyperfineOutput,
          options.shell ?? false,
          options.prepare,
          options.warmup,
        )
      : [...args];

  const baseEnvironment = { ...process.env, ...options.env };
  const environment = profiling ? profileEnvironment(baseEnvironment, options.profileDirectory) : baseEnvironment;

  const spawnOptions: SpawnOptions = {
    cwd: options.cwd,
    env: environment,
    shell: useHyperfine ? false : (options.shell ?? false),
    stdio: ['ignore', 'pipe', 'pipe'],
  };

  const child = spawn(executable, executableArgs, spawnOptions);

  if (child.pid === undefined) throw new TypeError(`${label} did not provide a process ID`);

  const cgroup = attachCgroup(child.pid);
  const samples: MemorySample[] = [];
  let stdout = '';
  let stderr = '';
  let finished = false;
  let finishedAt: number | undefined;

  const record = (values: MemoryValues): void => {
    samples.push({ ...values, atMs: performance.now() - started, cgroupBytes: cgroup?.current() });
  };

  const memory = createMemorySampler(child.pid, record);

  const output = child.stdout;
  const errors = child.stderr;

  if (output === null || errors === null) throw new TypeError(`${label} did not provide stdout and stderr`);

  output.setEncoding('utf8');
  errors.setEncoding('utf8');
  output.on('data', (chunk: string) => {
    stdout += chunk;
  });
  errors.on('data', (chunk: string) => {
    stderr += chunk;
  });

  const sample = (): void => {
    let values: MemoryValues;

    try {
      values = memory.sample();
    } catch {
      values = { rssBytes: 0 };
    }

    record(values);
  };

  sample();
  const timer = setInterval(sample, SAMPLE_MS);

  try {
    const exit = await new Promise<{ readonly code: number | null }>((resolve, reject) => {
      child.once('error', (error) => {
        if (finished) return;

        finished = true;

        const detail =
          useHyperfine && 'code' in error && error.code === 'ENOENT'
            ? 'hyperfine 2 is required (https://github.com/sharkdp/hyperfine)'
            : error.message;

        reject(new Error(`${label} could not start: ${detail}`, { cause: error }));
      });
      child.once('close', (code) => {
        if (finished) return;

        finished = true;
        finishedAt = performance.now();
        memory.close();
        sample();
        resolve({ code });
      });
    });

    if (exit.code !== 0) throw new Error(`${label} failed with code ${String(exit.code)}:\n${stdout}${stderr}`);

    const durationMs = (finishedAt ?? performance.now()) - started;

    const hyperfine = useHyperfine && hyperfineOutput !== undefined ? readHyperfineResults(hyperfineOutput) : undefined;

    const timing = hyperfine === undefined ? oneTiming(durationMs) : hyperfine.timing;
    const peakRssPerRun = hyperfine?.peakRssPerRun;

    const nonEmpty = samples.filter((entry) => entry.rssBytes > 0);
    const final = nonEmpty.at(-1) ?? samples[0];
    const initial = samples[0];

    if (initial === undefined || final === undefined) throw new TypeError(`${label} did not produce a memory sample`);

    const cgroupPeak = cgroup?.peak();

    if (options.profileDirectory !== undefined) await waitForProfiles(options.profileDirectory);

    const profiles =
      options.profileDirectory === undefined
        ? []
        : collectProfiles(label, options.profileDirectory, options.cwd ?? process.cwd());

    const sampledPeakRss = Math.max(0, ...samples.map((entry) => entry.rssBytes));

    return {
      label,
      durationMs: timing.meanMs,
      startRssBytes: initial.rssBytes,
      endRssBytes: final.rssBytes,
      peakRssBytes: Math.max(sampledPeakRss, peakRssPerRun?.max ?? 0),
      ...(peakRssPerRun === undefined ? {} : { peakRssPerRun }),
      peakPssBytes: peak(samples, 'pssBytes'),
      peakPrivateBytes: peak(samples, 'privateBytes'),
      peakFootprintBytes: peak(samples, 'footprintBytes'),
      peakCgroupBytes: cgroupPeak,
      scope: 'process-tree',
      memorySource: memory.source,
      timing,
      samples,
      profiles,
    };
  } finally {
    clearInterval(timer);
    memory.close();
    cgroup?.close();

    if (temporary !== undefined) rmSync(temporary, { recursive: true, force: true });
  }
}
