import type { BenchmarkDistribution, BenchmarkTiming } from './hyperfine.ts';
import type { MemorySource, MemoryValues } from './memory.ts';
import type { BenchmarkProfile } from './profiles.ts';

export interface MemorySample extends MemoryValues {
  readonly atMs: number;
  readonly cgroupBytes?: number | undefined;
}

export interface BenchmarkMeasurement {
  readonly label: string;
  readonly durationMs: number;
  readonly startRssBytes: number;
  readonly endRssBytes: number;
  readonly peakRssBytes: number;
  /** Processor time of each run, all threads and child processes added up, in milliseconds. */
  readonly cpuPerRun?: BenchmarkDistribution | undefined;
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
