import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, cpus, totalmem } from 'node:os';
import { join } from 'node:path';

import type { BenchmarkMeasurement } from './measurement.ts';
import { hoverOnly } from '../dashboards/kit.ts';
import { REPORT_THEME_CSS } from '../reports-index.ts';
import { cacheRows, cacheWorth, STEPS, type BenchmarkCacheSize } from './caches.ts';
import { copySpeedscope, type BenchmarkProfile } from './profiles.ts';

export interface BenchmarkEnvironment {
  readonly cpuModel: string;
  readonly cpuCores: number;
  readonly totalMemoryBytes?: number | undefined;
  readonly nodeVersion: string;
  readonly platform: string;
}

interface BenchmarkWorkload {
  readonly posts: number;
  readonly warm?: boolean | undefined;
}

export interface BenchmarkReport {
  readonly title: string;
  readonly measurements: readonly BenchmarkMeasurement[];
  readonly baseline?: BenchmarkMeasurement | undefined;
  readonly profiles?: readonly BenchmarkMeasurement['profiles'][number][] | undefined;
  readonly environments?: Readonly<Record<string, BenchmarkEnvironment>> | undefined;
  readonly workload?: BenchmarkWorkload | undefined;
  readonly caches?: readonly BenchmarkCacheSize[] | undefined;
  readonly missingShards?: readonly string[] | undefined;
  readonly previous?: BenchmarkReport | undefined;
}

const CANONICAL_STEP_ORDER: readonly string[] = [
  STEPS.cold,
  STEPS.withoutWorkers,
  STEPS.unchanged,
  STEPS.post,
  STEPS.added,
  STEPS.app,
  STEPS.restored,
  STEPS.withoutPages,
  STEPS.withoutBuildCache,
  'next typegen',
  STEPS.typecheckCold,
  STEPS.typecheckWarm,
  STEPS.nextCold,
  STEPS.nextWarm,
  'figatellultimate search',
];

/** Captures host CPU, RAM, and runtime metadata so trends can flag hardware differences across runners. */
export function currentEnvironment(): BenchmarkEnvironment {
  const model = cpus()[0]?.model.trim();

  return {
    cpuModel: model !== undefined && model.length > 0 ? model : 'unknown',
    cpuCores: availableParallelism(),
    totalMemoryBytes: totalmem(),
    nodeVersion: process.version,
    platform: `${process.platform}-${process.arch}`,
  };
}

const MIB = 1024 * 1024;
const GIB = 1024 * MIB;
const REGRESSION_PCT = 10;
const REGRESSION_MIN_MS = 100;

const escape = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const seconds = (milliseconds: number): string => `${(milliseconds / 1000).toFixed(2)} s`;
const mib = (bytes: number): string => `${(bytes / MIB).toFixed(1)} MiB`;

const totalDuration = (report: BenchmarkReport): number =>
  report.measurements.reduce((total, measurement) => total + measurement.durationMs, 0);

function preferredMemory(measurement: BenchmarkMeasurement): { readonly bytes: number; readonly label: string } {
  if (measurement.peakCgroupBytes !== undefined) return { bytes: measurement.peakCgroupBytes, label: 'cgroup peak' };

  if (measurement.peakFootprintBytes !== undefined)
    return { bytes: measurement.peakFootprintBytes, label: 'footprint' };

  if (measurement.peakPssBytes !== undefined) return { bytes: measurement.peakPssBytes, label: 'PSS' };

  return { bytes: measurement.peakRssBytes, label: 'RSS' };
}

function memoryMethod(measurement: BenchmarkMeasurement): string {
  if (measurement.peakCgroupBytes !== undefined)
    return 'cgroup v2 memory.peak, descendants and charged page cache included';

  if (measurement.peakFootprintBytes !== undefined)
    return 'macOS physical footprint, process tree; RSS is also retained';

  if (measurement.peakPssBytes !== undefined)
    return 'Linux PSS from smaps_rollup (procfs), process tree; shared pages are proportional';

  if (measurement.memorySource === 'windows-process-tree')
    return 'Windows WorkingSetSize summed across the process tree';

  return 'RSS of the process tree; shared pages may be counted more than once';
}

function profilesOf(report: BenchmarkReport): BenchmarkMeasurement['profiles'] {
  return report.profiles ?? report.measurements.flatMap((measurement) => measurement.profiles);
}

function attribution(report: BenchmarkReport):
  | {
      readonly next: BenchmarkMeasurement;
      readonly standalone?: BenchmarkMeasurement | undefined;
      readonly baseline: BenchmarkMeasurement;
    }
  | undefined {
  const next = report.measurements.find((measurement) => measurement.label === 'next build');
  const standalone = report.measurements.find((measurement) => measurement.label === 'figatellultimate build');

  return next === undefined || report.baseline === undefined
    ? undefined
    : { next, ...(standalone === undefined ? {} : { standalone }), baseline: report.baseline };
}

const signedSeconds = (milliseconds: number): string =>
  `${milliseconds >= 0 ? '+' : '−'}${seconds(Math.abs(milliseconds))}`;

const signedMib = (bytes: number): string => `${bytes >= 0 ? '+' : '−'}${mib(Math.abs(bytes))}`;

/** Why the difference between the two Next builds says nothing of figatellultimate's share, when it does not. */
function attributionNote(next: BenchmarkMeasurement, baseline: BenchmarkMeasurement): string | undefined {
  const difference = next.timing.medianMs - baseline.timing.medianMs;
  const spread = (next.timing.stddevMs ?? 0) + (baseline.timing.stddevMs ?? 0);

  if (difference > spread) return undefined;

  const reason =
    difference < -spread
      ? 'the build doing more work came out faster, so the machine changed speed between the two'
      : `the difference is no larger than the two builds’ spread (± ${seconds(spread)})`;

  return `This run does not tell figatellultimate’s share: ${reason}.`;
}

const signedPercent = (ratio: number): string => `${ratio >= 0 ? '+' : '−'}${Math.abs(ratio).toFixed(1)}%`;

function formatStddev(measurement: BenchmarkMeasurement): string {
  if (measurement.timing.stddevMs === undefined) return 'n/a';

  const variation = measurement.timing.cvPct === undefined ? '' : ` (${measurement.timing.cvPct.toFixed(1)}%)`;

  return `${seconds(measurement.timing.stddevMs)}${variation}`;
}

function formatPerRunRss(measurement: BenchmarkMeasurement): string {
  const perRun = measurement.peakRssPerRun;

  if (perRun === undefined) return 'n/a';

  const spread = perRun.stddev === undefined ? '' : ` ± ${mib(perRun.stddev)}`;

  return `${mib(perRun.median)}${spread}`;
}

interface TrendRow {
  readonly label: string;
  readonly previousMedianMs: number;
  readonly currentMedianMs: number;
  readonly deltaMs: number;
  readonly deltaPct: number;
  readonly deltaMemoryBytes: number;
  readonly status: 'regression' | 'improvement' | 'stable';
}

function postsOf(report: BenchmarkReport): number | undefined {
  if (report.workload !== undefined) return report.workload.posts;

  const match = /(\d+)\s+generated posts/i.exec(report.title);

  return match?.[1] === undefined ? undefined : Number(match[1]);
}

function workloadMismatchNote(report: BenchmarkReport): string | undefined {
  if (report.previous === undefined) return undefined;

  const currentPosts = postsOf(report);
  const previousPosts = postsOf(report.previous);

  if (currentPosts !== undefined && previousPosts !== undefined && currentPosts !== previousPosts) {
    return `Trend skipped: workload changed (${String(previousPosts)} → ${String(currentPosts)} generated posts per locale).`;
  }

  if (
    report.workload?.warm !== undefined &&
    report.previous.workload?.warm !== undefined &&
    report.workload.warm !== report.previous.workload.warm
  ) {
    return `Trend skipped: warm-build mode changed (${String(report.previous.workload.warm)} → ${String(report.workload.warm)}).`;
  }

  return undefined;
}

function trendRows(report: BenchmarkReport): TrendRow[] {
  if (report.previous === undefined || workloadMismatchNote(report) !== undefined) return [];

  const previousByLabel = new Map<string, BenchmarkMeasurement>(
    [
      ...report.previous.measurements,
      ...(report.previous.baseline === undefined ? [] : [report.previous.baseline]),
    ].map((entry) => [entry.label, entry]),
  );

  const currentList = [...report.measurements, ...(report.baseline === undefined ? [] : [report.baseline])];

  return currentList.flatMap((current): TrendRow[] => {
    const previous = previousByLabel.get(current.label);

    if (previous === undefined || previous.timing.medianMs <= 0) return [];

    const deltaMs = current.timing.medianMs - previous.timing.medianMs;
    const deltaPct = (deltaMs / previous.timing.medianMs) * 100;
    const deltaMemoryBytes = preferredMemory(current).bytes - preferredMemory(previous).bytes;

    const status =
      deltaPct > REGRESSION_PCT && deltaMs > REGRESSION_MIN_MS
        ? 'regression'
        : deltaPct < -REGRESSION_PCT && deltaMs < -REGRESSION_MIN_MS
          ? 'improvement'
          : 'stable';

    return [
      {
        label: current.label,
        previousMedianMs: previous.timing.medianMs,
        currentMedianMs: current.timing.medianMs,
        deltaMs,
        deltaPct,
        deltaMemoryBytes,
        status,
      },
    ];
  });
}

/** The verdict, its percentage the median's change seen as speed: a step 25% longer is `slower (−25.0%)`. */
function trendBadge({ status, deltaPct }: TrendRow): string {
  if (status === 'regression') return `🔴 slower (${signedPercent(-deltaPct)})`;

  if (status === 'improvement') return `🟢 faster (${signedPercent(-deltaPct)})`;

  return '⚪ stable';
}

function isBenchmarkMeasurement(value: unknown): value is BenchmarkMeasurement {
  if (typeof value !== 'object' || value === null) return false;

  const label: unknown = Reflect.get(value, 'label');
  const durationMs: unknown = Reflect.get(value, 'durationMs');
  const peakRssBytes: unknown = Reflect.get(value, 'peakRssBytes');
  const timing: unknown = Reflect.get(value, 'timing');

  if (
    typeof label !== 'string' ||
    !Number.isFinite(durationMs) ||
    !Number.isFinite(peakRssBytes) ||
    typeof timing !== 'object' ||
    timing === null
  )
    return false;

  return (
    ['runs', 'meanMs', 'medianMs', 'minMs', 'maxMs', 'iqrMs'].every((key) =>
      Number.isFinite(Reflect.get(timing, key)),
    ) && finiteNumbers(value)
  );
}

/** JSON exponents can overflow even in nested samples and per-run distributions. */
function finiteNumbers(value: unknown): boolean {
  if (typeof value === 'number') return Number.isFinite(value);

  return value === null || typeof value !== 'object' || Object.values(value).every(finiteNumbers);
}

function isBenchmarkProfile(value: unknown): value is BenchmarkProfile {
  if (typeof value !== 'object' || value === null) return false;

  const label: unknown = Reflect.get(value, 'label');
  const kind: unknown = Reflect.get(value, 'kind');
  const path: unknown = Reflect.get(value, 'path');

  return typeof label === 'string' && (kind === 'cpu' || kind === 'heap') && typeof path === 'string';
}

function isBenchmarkEnvironment(value: unknown): value is BenchmarkEnvironment {
  if (typeof value !== 'object' || value === null) return false;

  const cpuModel: unknown = Reflect.get(value, 'cpuModel');
  const cpuCores: unknown = Reflect.get(value, 'cpuCores');
  const totalMemoryBytes: unknown = Reflect.get(value, 'totalMemoryBytes');
  const nodeVersion: unknown = Reflect.get(value, 'nodeVersion');
  const platform: unknown = Reflect.get(value, 'platform');

  return (
    typeof cpuModel === 'string' &&
    Number.isFinite(cpuCores) &&
    (totalMemoryBytes === undefined || Number.isFinite(totalMemoryBytes)) &&
    typeof nodeVersion === 'string' &&
    typeof platform === 'string'
  );
}

function readEnvironments(value: unknown): Readonly<Record<string, BenchmarkEnvironment>> | undefined {
  if (typeof value !== 'object' || value === null) return undefined;

  const entries = Object.entries(value).filter((pair): pair is [string, BenchmarkEnvironment] =>
    isBenchmarkEnvironment(pair[1]),
  );

  return entries.length === 0 ? undefined : Object.fromEntries(entries);
}

function readWorkload(value: unknown): BenchmarkWorkload | undefined {
  if (typeof value !== 'object' || value === null) return undefined;

  const posts: unknown = Reflect.get(value, 'posts');
  const warm: unknown = Reflect.get(value, 'warm');

  if (typeof posts !== 'number' || !Number.isInteger(posts) || posts < 0) return undefined;

  return {
    posts,
    ...(typeof warm === 'boolean' ? { warm } : {}),
  };
}

function isCacheSize(value: unknown): value is BenchmarkCacheSize {
  if (typeof value !== 'object' || value === null) return false;

  return (
    typeof Reflect.get(value, 'name') === 'string' &&
    typeof Reflect.get(value, 'path') === 'string' &&
    Number.isFinite(Reflect.get(value, 'bytes')) &&
    Number.isFinite(Reflect.get(value, 'files'))
  );
}

/** Loads a prior or shard `benchmark.json`; returns `undefined` for missing files or incompatible report shapes. */
export function loadPreviousBenchmark(path: string): BenchmarkReport | undefined {
  let source: string;

  try {
    source = readFileSync(path, 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined;

    throw error;
  }

  const parsed: unknown = JSON.parse(source);

  if (typeof parsed !== 'object' || parsed === null) return undefined;

  const title: unknown = Reflect.get(parsed, 'title');
  const rawMeasurements: unknown = Reflect.get(parsed, 'measurements');
  const rawBaseline: unknown = Reflect.get(parsed, 'baseline');
  const rawProfiles: unknown = Reflect.get(parsed, 'profiles');
  const rawEnvironments: unknown = Reflect.get(parsed, 'environments');
  const rawWorkload: unknown = Reflect.get(parsed, 'workload');
  const rawCaches: unknown = Reflect.get(parsed, 'caches');
  const rawMissingShards: unknown = Reflect.get(parsed, 'missingShards');

  if (typeof title !== 'string' || !Array.isArray(rawMeasurements)) return undefined;

  const measurements = rawMeasurements.filter(isBenchmarkMeasurement);
  const profiles = Array.isArray(rawProfiles) ? rawProfiles.filter(isBenchmarkProfile) : undefined;
  const environments = readEnvironments(rawEnvironments);
  const workload = readWorkload(rawWorkload);
  const caches = Array.isArray(rawCaches) ? rawCaches.filter(isCacheSize) : [];

  const missingShards = Array.isArray(rawMissingShards)
    ? rawMissingShards.filter((item): item is string => typeof item === 'string' && item !== '')
    : undefined;

  return {
    title,
    measurements,
    ...(isBenchmarkMeasurement(rawBaseline) ? { baseline: rawBaseline } : {}),
    ...(profiles !== undefined && profiles.length > 0 ? { profiles } : {}),
    ...(environments === undefined ? {} : { environments }),
    ...(workload === undefined ? {} : { workload }),
    ...(caches.length === 0 ? {} : { caches }),
    ...(missingShards !== undefined && missingShards.length > 0 ? { missingShards } : {}),
  };
}

function stepRank(label: string): number {
  const index = CANONICAL_STEP_ORDER.indexOf(label);

  return index === -1 ? CANONICAL_STEP_ORDER.length : index;
}

/** Merges multiple shard reports into one unified report in canonical step order. */
export function mergeBenchmarkReports(
  parts: readonly BenchmarkReport[],
  options: {
    readonly title: string;
    readonly previous?: BenchmarkReport | undefined;
    readonly missingShards?: readonly string[] | undefined;
  },
): BenchmarkReport {
  const indexed = parts.flatMap((part) => part.measurements).map((measurement, order) => ({ measurement, order }));

  indexed.sort(
    (left, right) => stepRank(left.measurement.label) - stepRank(right.measurement.label) || left.order - right.order,
  );

  const measurements = indexed.map((entry) => entry.measurement);
  let baseline: BenchmarkMeasurement | undefined;
  let workload: BenchmarkWorkload | undefined;
  let caches: readonly BenchmarkCacheSize[] | undefined;
  const profiles: BenchmarkProfile[] = [];
  const environments: Record<string, BenchmarkEnvironment> = {};

  for (const part of parts) {
    if (part.baseline !== undefined) baseline = part.baseline;

    if (part.caches !== undefined) caches = part.caches;

    if (part.workload !== undefined) {
      if (workload !== undefined && workload.posts !== part.workload.posts) {
        throw new Error(
          `Mismatched benchmark shard workloads: ${String(workload.posts)} vs ${String(part.workload.posts)} posts`,
        );
      }

      workload = {
        posts: part.workload.posts,
        ...(workload?.warm === true || part.workload.warm === true
          ? { warm: true }
          : part.workload.warm === false && workload?.warm === undefined
            ? { warm: false }
            : {}),
      };
    }

    profiles.push(...profilesOf(part));

    if (part.environments !== undefined) Object.assign(environments, part.environments);
  }

  return {
    title: options.title,
    measurements,
    ...(baseline === undefined ? {} : { baseline }),
    ...(profiles.length === 0 ? {} : { profiles }),
    ...(Object.keys(environments).length === 0 ? {} : { environments }),
    ...(workload === undefined ? {} : { workload }),
    ...(caches === undefined ? {} : { caches }),
    ...(options.missingShards !== undefined && options.missingShards.length > 0
      ? { missingShards: [...options.missingShards] }
      : {}),
    ...(options.previous === undefined ? {} : { previous: options.previous }),
  };
}

function runsSummary(report: BenchmarkReport): string {
  const counts = report.measurements.map((measurement) => measurement.timing.runs);

  if (counts.length === 0) return '0';

  const min = Math.min(...counts);
  const max = Math.max(...counts);

  return min === max ? String(min) : `${String(min)} – ${String(max)}`;
}

const formatRam = (bytes: number | undefined): string =>
  bytes === undefined ? '' : `, ${(bytes / GIB).toFixed(1)} GiB RAM`;

/** A processor's name without its marks, capitals and core count: each vendor writes them its own way. */
const cpuName = (model: string): string =>
  model
    .replace(/\((?:R|TM)\)/gi, '')
    .replace(/\s+\d+-Core Processor$/i, '')
    .replace(/\b(?:INTEL|XEON|PLATINUM|GOLD)\b/g, (word) => `${word.charAt(0)}${word.slice(1).toLowerCase()}`)
    .replace(/\s+/g, ' ')
    .trim();

function formatEnvironmentEntries(
  environments: Readonly<Record<string, BenchmarkEnvironment>> | undefined,
): readonly { readonly shard?: string | undefined; readonly spec: string }[] {
  if (environments === undefined) return [];

  const entries = Object.entries(environments);

  if (entries.length === 0) return [];

  const uniqueSpecs = new Set(
    entries.map(
      ([, env]) =>
        `${cpuName(env.cpuModel)} (${String(env.cpuCores)} cores${formatRam(env.totalMemoryBytes)}, Node ${env.nodeVersion}, ${env.platform})`,
    ),
  );

  if (uniqueSpecs.size === 1) return [{ spec: [...uniqueSpecs][0] ?? '' }];

  return entries.map(([shard, env]) => ({
    shard,
    spec: `${cpuName(env.cpuModel)} (${String(env.cpuCores)} cores${formatRam(env.totalMemoryBytes)})`,
  }));
}

/** A job, and each of its differences since the previous run. */
interface DriftDetail {
  readonly label: string;
  readonly details: readonly string[];
}

/** What differs between two machines, one entry per difference; nothing when they are alike. */
const machineChanges = (before: BenchmarkEnvironment, after: BenchmarkEnvironment): readonly string[] =>
  [
    [cpuName(before.cpuModel), cpuName(after.cpuModel)],
    [`${String(before.cpuCores)} cores`, `${String(after.cpuCores)} cores`],
    [`Node ${before.nodeVersion}`, `Node ${after.nodeVersion}`],
    [before.platform, after.platform],
  ].flatMap(([old, current]) =>
    old === undefined || current === undefined || old === current ? [] : [`${old} → ${current}`],
  );

/**
 * What changed around the steps since the previous run, shard by shard: each one draws its own machine, and a list of
 * all of them would not say whose timings to doubt. The profiles' is left out: it times nothing.
 */
function environmentDrift(report: BenchmarkReport): readonly DriftDetail[] {
  const previous = report.previous?.environments ?? {};
  const [only, ...others] = Object.values(previous);
  const shards = Object.entries(report.environments ?? {}).filter(([shard]) => shard !== 'profiles');
  const changes = new Map<string, { readonly details: readonly string[]; readonly shards: string[] }>();

  for (const [shard, after] of shards) {
    const before = previous[shard] ?? (others.length === 0 ? only : undefined);
    const details = before === undefined ? [] : machineChanges(before, after);

    if (details.length === 0) continue;

    const key = details.join('\0');
    const group = changes.get(key);

    if (group === undefined) changes.set(key, { details, shards: [shard] });
    else group.shards.push(shard);
  }

  const drift = [...changes.values()].map(({ details, shards: changed }): DriftDetail => ({
    label: changed.length === shards.length ? 'Every step' : changed.join(', '),
    details,
  }));

  if (report.previous !== undefined && report.measurements.length > 0 && report.previous.measurements.length > 0) {
    const currentRuns = runsSummary(report);
    const previousRuns = runsSummary(report.previous);

    if (currentRuns !== previousRuns)
      drift.push({ label: 'Repetitions per step', details: [`${previousRuns} → ${currentRuns}`] });
  }

  return drift;
}

/** One drift line, or a job name with one sub-bullet per difference when several changed. */
const driftMarkdown = (notes: readonly DriftDetail[]): readonly string[] =>
  notes.flatMap((note) => {
    const [only] = note.details;

    if (note.details.length === 1 && only !== undefined) return [`- ${note.label}: ${only}`];

    return [`- ${note.label}`, ...note.details.map((detail) => `  - ${detail}`)];
  });

/** The same list as HTML. A single difference stays on the job's line. */
const driftHtml = (notes: readonly DriftDetail[]): string =>
  `<ul>${notes
    .map((note) => {
      const label = escape(note.label);
      const [only] = note.details;

      if (note.details.length === 1 && only !== undefined) return `<li>${label}: ${escape(only)}</li>`;

      return `<li>${label}<ul>${note.details.map((detail) => `<li>${escape(detail)}</li>`).join('')}</ul></li>`;
    })
    .join('')}</ul>`;

const DRIFT_LEAD =
  'The previous run did not have the same conditions, so part of the differences below may come from them:';

function missingShardsNote(report: BenchmarkReport): string | undefined {
  if (report.missingShards === undefined || report.missingShards.length === 0) return undefined;

  return `Incomplete benchmark run: missing shard${report.missingShards.length === 1 ? '' : 's'} (${report.missingShards.join(', ')}).`;
}

function memoryMethodLines(measurements: readonly BenchmarkMeasurement[]): readonly string[] {
  if (measurements.length === 0) return [];

  const unique = [...new Set(measurements.map(memoryMethod))];

  if (unique.length === 1) return [`Memory measurement: ${unique[0] ?? ''}.`];

  return [
    '| Step | Memory measurement |',
    '| --- | --- |',
    ...measurements.map((measurement) => `| ${measurement.label} | ${memoryMethod(measurement)} |`),
  ];
}

const CACHES_METHOD =
  'A cold build starts without any cache; every other row keeps them all but what it names. Medians, each row against the cold step of the same machine.';

/** The caches' two tables, as cells: what a warm build saves, then what each cache weighs and is worth. */
function cacheTables(report: BenchmarkReport): {
  readonly scenarios: readonly (readonly string[])[];
  readonly sizes: readonly (readonly string[])[];
} {
  const worth = cacheWorth(report.measurements);

  return {
    scenarios: cacheRows(report.measurements).map((row) => [
      row.situation,
      seconds(row.coldMs),
      seconds(row.warmMs),
      signedSeconds(row.warmMs - row.coldMs),
      `${row.speedup.toFixed(1)}×`,
      `${mib(preferredMemory(row.cold).bytes)} → ${mib(preferredMemory(row.warm).bytes)}`,
    ]),
    sizes: (report.caches ?? []).map((cache) => {
      const saved = worth.get(cache.path);

      return [
        cache.name,
        `\`${cache.path}\``,
        mib(cache.bytes),
        String(cache.files),
        saved === undefined ? 'n/a' : seconds(Math.max(0, saved)),
      ];
    }),
  };
}

const WORKERS_METHOD =
  'The same cold build, pages compiled by worker threads, then on the main thread only (`--no-workers`). Medians, on the same machine; CPU time adds up every thread. A build that finds its pages in the cache starts no worker.';

const WORKERS_HEADERS = ['Measurement', 'Without workers', 'With workers', 'Difference'] as const;

/** What the workers bring and cost, as cells: time, processor, memory; nothing unless both builds were measured. */
function workerRows(report: BenchmarkReport): readonly (readonly string[])[] {
  const stepOf = (label: string): BenchmarkMeasurement | undefined =>
    report.measurements.find((measurement) => measurement.label === label);

  const alone = stepOf(STEPS.withoutWorkers);
  const workers = stepOf(STEPS.cold);

  if (alone === undefined || workers === undefined) return [];

  const row = (
    name: string,
    before: number,
    after: number,
    format: (value: number) => string,
    signed: (value: number) => string,
  ): readonly string[] => [
    name,
    format(before),
    format(after),
    `${signed(after - before)} (${signedPercent(((after - before) / before) * 100)})`,
  ];

  const times = [alone.timing.medianMs, workers.timing.medianMs] as const;
  const cpu = [alone.cpuPerRun?.median, workers.cpuPerRun?.median] as const;

  return [
    row('Duration', ...times, seconds, signedSeconds),
    ['Speed', '1.0×', `${(times[0] / times[1]).toFixed(1)}×`, signedPercent((times[0] / times[1] - 1) * 100)],
    ...(cpu[0] === undefined || cpu[1] === undefined
      ? []
      : [
          row('CPU time', cpu[0], cpu[1], seconds, signedSeconds),
          ['Cores busy on average', (cpu[0] / times[0]).toFixed(1), (cpu[1] / times[1]).toFixed(1), 'n/a'],
        ]),
    row('Peak memory', preferredMemory(alone).bytes, preferredMemory(workers).bytes, mib, signedMib),
  ];
}

const SCENARIO_HEADERS = ['Situation', 'Cold', 'With the caches', 'Difference', 'Speedup', 'Peak memory'] as const;
const SIZE_HEADERS = ['Cache', 'Folder', 'Size', 'Files', 'Time it saves alone'] as const;

const markdownTable = (headers: readonly string[], rows: readonly (readonly string[])[]): readonly string[] => [
  `| ${headers.join(' | ')} |`,
  `| ${headers.map((_, index) => (index === 0 ? '---' : '---:')).join(' | ')} |`,
  ...rows.map((row) => `| ${row.join(' | ')} |`),
];

const htmlCell = (text: string): string => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>');

const htmlTable = (headers: readonly string[], rows: readonly (readonly string[])[]): string =>
  `<div class="table-scroll"><table><thead><tr>${headers.map((header) => `<th>${escape(header)}</th>`).join('')}</tr></thead><tbody>${rows
    .map(
      (row) =>
        `<tr>${row.map((cell, index) => (index === 0 ? `<td class="col-step">${htmlCell(cell)}</td>` : `<td>${htmlCell(cell)}</td>`)).join('')}</tr>`,
    )
    .join('')}</tbody></table></div>`;

function renderBenchmarkMarkdown(
  report: BenchmarkReport,
  options: { readonly includeRelativeLinks?: boolean | undefined } = {},
): string {
  const includeRelativeLinks = options.includeRelativeLinks ?? true;
  const hasMeasurements = report.measurements.length > 0;
  const profiles = profilesOf(report);
  const comparison = attribution(report);
  const mismatchNote = workloadMismatchNote(report);
  const trends = trendRows(report);
  const environmentEntries = formatEnvironmentEntries(report.environments);
  const drift = environmentDrift(report);
  const incompleteNote = missingShardsNote(report);

  const environmentMarkdownLines = environmentEntries.map((entry) =>
    entry.shard === undefined ? `- **Runner**: ${entry.spec}` : `- **Runner (${entry.shard})**: ${entry.spec}`,
  );

  const caches = cacheTables(report);

  const cacheLines =
    caches.scenarios.length === 0
      ? []
      : [
          '',
          '## What the caches save',
          '',
          CACHES_METHOD,
          '',
          ...markdownTable(SCENARIO_HEADERS, caches.scenarios),
          ...(caches.sizes.length === 0 ? [] : ['', ...markdownTable(SIZE_HEADERS, caches.sizes)]),
        ];

  const workers = workerRows(report);

  const workerLines =
    workers.length === 0
      ? []
      : ['', '## What the workers bring', '', WORKERS_METHOD, '', ...markdownTable(WORKERS_HEADERS, workers)];

  const attributionLines =
    comparison === undefined
      ? []
      : [
          '',
          '## Attribution to figatellultimate',
          '',
          'Both `next build` and `next build (baseline)` start from a clean `.next/` per run over the same prebuilt `.figatellultimate/`.',
          '',
          '| Measurement | With figatellultimate | Baseline | Difference |',
          '| --- | ---: | ---: | ---: |',
          `| Next build duration (median) | ${seconds(comparison.next.timing.medianMs)} | ${seconds(comparison.baseline.timing.medianMs)} | ${signedSeconds(comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)} |`,
          `| Next build duration (mean) | ${seconds(comparison.next.durationMs)} | ${seconds(comparison.baseline.durationMs)} | ${signedSeconds(comparison.next.durationMs - comparison.baseline.durationMs)} |`,
          ...(comparison.standalone === undefined
            ? []
            : [
                `| Standalone cold build + wrapper (median) | ${seconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs)} | ${seconds(comparison.baseline.timing.medianMs)} | ${signedSeconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)} |`,
              ]),
          `| Next build peak memory | ${mib(preferredMemory(comparison.next).bytes)} | ${mib(preferredMemory(comparison.baseline).bytes)} | ${signedMib(preferredMemory(comparison.next).bytes - preferredMemory(comparison.baseline).bytes)} |`,
        ];

  const note = comparison === undefined ? undefined : attributionNote(comparison.next, comparison.baseline);

  if (note !== undefined) attributionLines.push('', `> ${note}`);

  const trendLines =
    mismatchNote !== undefined
      ? ['', '## Trend vs previous run', '', `> ${mismatchNote}`]
      : trends.length === 0
        ? []
        : [
            '',
            '## Trend vs previous run',
            '',
            ...(drift.length === 0 ? [] : [DRIFT_LEAD, '', ...driftMarkdown(drift), '']),
            '| Step | Previous median | Current median | Δ median | Δ peak memory | Status |',
            '| --- | ---: | ---: | ---: | ---: | --- |',
            ...trends.map(
              (row) =>
                `| ${row.label} | ${seconds(row.previousMedianMs)} | ${seconds(row.currentMedianMs)} | ${signedSeconds(row.deltaMs)} (${signedPercent(row.deltaPct)}) | ${signedMib(row.deltaMemoryBytes)} | ${trendBadge(row)} |`,
            ),
          ];

  return [
    `# ${report.title}`,
    '',
    ...(incompleteNote === undefined ? [] : [`> ${incompleteNote}`, '']),
    ...(hasMeasurements
      ? [
          `- **Sequential mean duration**: ${seconds(totalDuration(report))}`,
          `- **Repetitions per step**: ${runsSummary(report)}`,
        ]
      : []),
    ...environmentMarkdownLines,
    `- **V8 profiles**: ${String(profiles.filter((profile) => profile.kind === 'cpu').length)} CPU, ${String(profiles.filter((profile) => profile.kind === 'heap').length)} heap`,
    ...(includeRelativeLinks
      ? [
          '',
          `- [${hasMeasurements ? 'Overview chart and interactive flame graphs' : 'Interactive flame graphs'}](report)`,
          `- [${hasMeasurements ? 'Raw measurements' : 'Raw benchmark data'}](files/benchmark.json)`,
        ]
      : ['- Interactive overview chart, flame graphs, and raw JSON are attached as the workflow artifact.']),
    ...(hasMeasurements
      ? [
          '',
          '## Measurements',
          '',
          '| Step | Runs | Mean | Stddev (CV) | Median | IQR | Min – max | Peak memory | Metric | Per-run RSS |',
          '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |',
          ...report.measurements.map((measurement) => {
            const memory = preferredMemory(measurement);

            return `| ${measurement.label} | ${String(measurement.timing.runs)} | ${seconds(measurement.durationMs)} | ${formatStddev(measurement)} | ${seconds(measurement.timing.medianMs)} | ${seconds(measurement.timing.iqrMs)} | ${seconds(measurement.timing.minMs)} – ${seconds(measurement.timing.maxMs)} | ${mib(memory.bytes)} | ${memory.label} | ${formatPerRunRss(measurement)} |`;
          }),
          '',
          ...memoryMethodLines(report.measurements),
        ]
      : []),
    ...workerLines,
    ...cacheLines,
    ...attributionLines,
    ...trendLines,
    '',
  ].join('\n');
}

function profileLinks(report: BenchmarkReport, assetsPrefix: string): string {
  const profiles = profilesOf(report);

  if (profiles.length === 0)
    return '<p class="method">No V8 profiles in this run. Enable the separate profiling pass to generate them.</p>';

  const rows = profiles.map((profile) => {
    const path = escape(encodeURI(`${assetsPrefix}${profile.path}`));
    const fileName = profile.path.split('/').at(-1) ?? profile.path;
    const label = `${profile.label} (${profile.kind === 'cpu' ? 'CPU' : 'heap allocations'})`;
    const viewerHref = `${assetsPrefix}speedscope/index.html#profileURL=${encodeURIComponent(`../${profile.path}`)}&amp;title=${encodeURIComponent(label)}`;
    const actionLabel = profile.kind === 'cpu' ? 'Open flame graph' : 'Open allocation flame graph';

    return `<tr><td class="col-step">${escape(profile.label)}</td><td><span class="badge badge-${profile.kind}">${profile.kind === 'cpu' ? 'CPU' : 'Heap'}</span></td><td class="col-file"><a href="${path}">${escape(fileName)}</a></td><td class="col-action"><a class="action-link" href="${viewerHref}">${actionLabel} ↗</a></td></tr>`;
  });

  return `<p class="method">CPU profiles are V8 samples and exclude native Turbopack execution. Heap profiles show sampled JavaScript allocations and exclude native allocations.</p><div class="table-scroll"><table class="profiles-table"><thead><tr><th>Step</th><th>Profile</th><th>Raw file</th><th>Interactive viewer</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}

export function renderBenchmarkHtml(
  report: BenchmarkReport,
  options: { readonly run?: string | undefined; readonly assetsPrefix?: string | undefined } = {},
): string {
  const title = options.run === undefined ? report.title : `#${options.run} ${report.title}`;
  const duration = totalDuration(report);
  const longest = Math.max(1, ...report.measurements.map((measurement) => measurement.durationMs));
  const memoryMaximum = Math.max(1, ...report.measurements.map((measurement) => preferredMemory(measurement).bytes));
  const rssMaximum = Math.max(1, ...report.measurements.map((measurement) => measurement.peakRssBytes));
  const runs = runsSummary(report);
  const comparison = attribution(report);
  const mismatchNote = workloadMismatchNote(report);
  const trends = trendRows(report);
  const environmentEntries = formatEnvironmentEntries(report.environments);
  const drift = environmentDrift(report);
  const incompleteNote = missingShardsNote(report);

  const singleRunner = environmentEntries.length === 1 ? environmentEntries[0] : undefined;

  const runnerSummaryHtml =
    environmentEntries.length === 0
      ? ''
      : singleRunner !== undefined && singleRunner.shard === undefined
        ? `<div class="summary-item"><dt>Runner</dt><dd>${escape(singleRunner.spec)}</dd></div>`
        : `<div class="summary-item summary-item-runner"><dt>${environmentEntries.length === 1 ? 'Runner' : 'Runners'}</dt><dd class="runner-list">${environmentEntries
            .map(
              (entry) =>
                `<span class="runner-line">${entry.shard === undefined ? '' : `<strong class="runner-shard">${escape(entry.shard)}:</strong> `}<span>${escape(entry.spec)}</span></span>`,
            )
            .join('')}</dd></div>`;

  const caches = cacheTables(report);

  const cachesHtml =
    caches.scenarios.length === 0
      ? ''
      : `<section class="section"><h2>What the caches save</h2><p class="method">${escape(CACHES_METHOD)}</p>${htmlTable(SCENARIO_HEADERS, caches.scenarios)}${caches.sizes.length === 0 ? '' : htmlTable(SIZE_HEADERS, caches.sizes)}</section>`;

  const workers = workerRows(report);

  const workersHtml =
    workers.length === 0
      ? ''
      : `<section class="section"><h2>What the workers bring</h2><p class="method">${htmlCell(WORKERS_METHOD)}</p>${htmlTable(WORKERS_HEADERS, workers)}</section>`;

  const comparisonHtml =
    comparison === undefined
      ? ''
      : `<section class="section"><h2>Attribution to figatellultimate</h2><p class="method">Both builds start from a clean <code>.next/</code> per run over the same prebuilt <code>.figatellultimate/</code>.${escape([attributionNote(comparison.next, comparison.baseline)].flatMap((note) => (note === undefined ? [] : [` ${note}`])).join(''))}</p><div class="table-scroll"><table><thead><tr><th>Measurement</th><th>With figatellultimate</th><th>Baseline</th><th>Difference</th></tr></thead><tbody><tr><td class="col-step">Next build duration (median)</td><td>${seconds(comparison.next.timing.medianMs)}</td><td>${seconds(comparison.baseline.timing.medianMs)}</td><td><strong>${signedSeconds(comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)}</strong></td></tr><tr><td class="col-step">Next build duration (mean)</td><td>${seconds(comparison.next.durationMs)}</td><td>${seconds(comparison.baseline.durationMs)}</td><td><strong>${signedSeconds(comparison.next.durationMs - comparison.baseline.durationMs)}</strong></td></tr><tr><td class="col-step">Next build peak memory</td><td>${mib(preferredMemory(comparison.next).bytes)}</td><td>${mib(preferredMemory(comparison.baseline).bytes)}</td><td><strong>${signedMib(preferredMemory(comparison.next).bytes - preferredMemory(comparison.baseline).bytes)}</strong></td></tr>${comparison.standalone === undefined ? '' : `<tr><td class="col-step">Standalone build plus wrapper duration (median)</td><td>${seconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs)}</td><td>${seconds(comparison.baseline.timing.medianMs)}</td><td><strong>${signedSeconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)}</strong></td></tr>`}</tbody></table></div></section>`;

  const trendHtml =
    mismatchNote !== undefined
      ? `<section class="section"><h2>Trend vs previous run</h2><p class="callout">${escape(mismatchNote)}</p></section>`
      : trends.length === 0
        ? ''
        : `<section class="section"><h2>Trend vs previous run</h2>${drift.length === 0 ? '' : `<div class="callout">${escape(DRIFT_LEAD)}${driftHtml(drift)}</div>`}<div class="table-scroll"><table><thead><tr><th>Step</th><th>Previous median</th><th>Current median</th><th>Δ median</th><th>Δ peak memory</th><th>Status</th></tr></thead><tbody>${trends
            .map(
              (row) =>
                `<tr><td class="col-step">${escape(row.label)}</td><td>${seconds(row.previousMedianMs)}</td><td>${seconds(row.currentMedianMs)}</td><td>${signedSeconds(row.deltaMs)} (${signedPercent(row.deltaPct)})</td><td>${signedMib(row.deltaMemoryBytes)}</td><td>${escape(trendBadge(row))}</td></tr>`,
            )
            .join('')}</tbody></table></div></section>`;

  const chartPayload = report.measurements.map((measurement, index) => {
    const memory = preferredMemory(measurement);

    return {
      index,
      label: measurement.label,
      runs: measurement.timing.runs,
      durationMs: measurement.durationMs,
      durationText: seconds(measurement.durationMs),
      durationPct: Math.round((measurement.durationMs / longest) * 100),
      sharePct: duration > 0 ? Math.round((measurement.durationMs / duration) * 1000) / 10 : 0,
      medianText: seconds(measurement.timing.medianMs),
      iqrText: seconds(measurement.timing.iqrMs),
      stddevText: formatStddev(measurement),
      rangeText: `${seconds(measurement.timing.minMs)} – ${seconds(measurement.timing.maxMs)}`,
      memoryBytes: memory.bytes,
      memoryLabel: memory.label,
      memoryText: `${mib(memory.bytes)} (${memory.label})`,
      memoryShort: mib(memory.bytes),
      memoryPct: Math.round((memory.bytes / memoryMaximum) * 100),
      rssBytes: measurement.peakRssBytes,
      rssShort: mib(measurement.peakRssBytes),
      rssPct: Math.round((measurement.peakRssBytes / rssMaximum) * 100),
      perRunRssText: formatPerRunRss(measurement),
      peakRssText: mib(measurement.peakRssBytes),
    };
  });

  const interactiveChartHtml =
    report.measurements.length === 0
      ? ''
      : `<details class="section collapsible chart-section" id="overview-chart" open>
<summary class="section-summary"><h2>Overview chart</h2><span class="collapse-chevron" aria-hidden="true"></span></summary>
<div class="collapsible-body">
<p class="method">Toggle metric layers, sort steps, or click any bar to spotlight and compare selected steps.</p>
<div class="chart-controls">
  <div class="control-block">
    <span class="control-title">Layers</span>
    <div class="control-group control-layers" role="group" aria-label="Metric layers">
      <button type="button" class="ctrl-btn layer-btn" data-layer="duration" aria-pressed="true"><span class="swatch swatch-duration" aria-hidden="true"></span>Duration</button>
      <button type="button" class="ctrl-btn layer-btn" data-layer="memory" aria-pressed="true"><span class="swatch swatch-memory" aria-hidden="true"></span>Peak memory</button>
      <button type="button" class="ctrl-btn layer-btn" data-layer="rss" aria-pressed="false"><span class="swatch swatch-rss" aria-hidden="true"></span>Peak RSS</button>
    </div>
  </div>
  <div class="control-block">
    <span class="control-title">Sort</span>
    <div class="control-group control-sort" role="group" aria-label="Sort order">
      <button type="button" class="ctrl-btn" data-sort="order" aria-pressed="true">Pipeline</button>
      <button type="button" class="ctrl-btn" data-sort="duration" aria-pressed="false">Slowest</button>
      <button type="button" class="ctrl-btn" data-sort="memory" aria-pressed="false">Most memory</button>
    </div>
  </div>
</div>
<div class="layered-svg-wrap" id="layered-svg-wrap" aria-label="Overview column chart"></div>
<div class="chart-tooltip" id="chart-tooltip" role="tooltip" hidden></div>
<div class="chart-inspector" id="chart-inspector" hidden></div>
<div class="selection-bar" id="selection-bar">
  <span class="selection-count" id="selection-count"></span>
  <div class="selection-actions">
    <button type="button" class="mini-btn" id="btn-check-all">Check all</button>
    <button type="button" class="mini-btn" id="btn-check-none">Uncheck all</button>
    <button type="button" class="mini-btn" id="btn-invert">Invert</button>
    <button type="button" class="mini-btn" id="btn-filter-checked" aria-pressed="false">Checked only</button>
  </div>
</div>
</div>
<script type="application/json" id="benchmark-chart-data">${safeJsonForScript(chartPayload)}</script>
<script type="module">
const raw = document.getElementById('benchmark-chart-data')?.textContent;
const inspector = document.getElementById('chart-inspector');
const svgWrap = document.getElementById('layered-svg-wrap');
const tooltip = document.getElementById('chart-tooltip');
const selectionBar = document.getElementById('selection-bar');
const selectionCount = document.getElementById('selection-count');
const btnCheckAll = document.getElementById('btn-check-all');
const btnCheckNone = document.getElementById('btn-check-none');
const btnInvert = document.getElementById('btn-invert');
const btnFilterChecked = document.getElementById('btn-filter-checked');
if (raw && inspector && svgWrap && selectionCount) {
  const data = JSON.parse(raw);
  const layers = { duration: true, memory: true, rss: false };
  let sortBy = 'order';
  let onlyChecked = false;
  const checked = new Set();
  const totalDurationMs = data.reduce((sum, item) => sum + item.durationMs, 0);
  const hoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  const fmtSeconds = (ms) => (ms / 1000).toFixed(2) + ' s';
  const fmtMib = (bytes) => (bytes / (1024 * 1024)).toFixed(1) + ' MiB';
  const compactSeconds = (ms) => {
    const s = ms / 1000;
    return s >= 100 ? s.toFixed(0) + 's' : s >= 10 ? s.toFixed(1) + 's' : s.toFixed(2) + 's';
  };
  const compactMib = (bytes) => {
    const m = bytes / (1024 * 1024);
    return m >= 1000 ? (m / 1024).toFixed(1) + 'G' : m.toFixed(0) + 'M';
  };
  const shortLabel = (label) => (label.length > 20 ? label.slice(0, 19) + '…' : label);

  const sortedItems = () => {
    const items = [...data];
    if (sortBy === 'duration') items.sort((a, b) => b.durationMs - a.durationMs);
    else if (sortBy === 'memory') items.sort((a, b) => b.memoryBytes - a.memoryBytes);
    else items.sort((a, b) => a.index - b.index);
    return items;
  };

  const toggleItem = (index) => {
    if (checked.has(index)) checked.delete(index);
    else checked.add(index);
    if (checked.size === 0 && onlyChecked) {
      onlyChecked = false;
      btnFilterChecked?.setAttribute('aria-pressed', 'false');
    }
    render();
  };

  const scaleFor = (items) => {
    const base = onlyChecked && items.length > 0 ? items : data;
    return {
      rescaled: onlyChecked && items.length > 0 && items.length < data.length,
      maxDuration: Math.max(1, ...base.map((item) => item.durationMs)),
      maxMemory: Math.max(1, ...base.map((item) => item.memoryBytes)),
      maxRss: Math.max(1, ...base.map((item) => item.rssBytes)),
    };
  };

  const pctOf = (value, max) => Math.min(100, Math.round((value / max) * 100));

  const showTooltip = (event, label) => {
    if (!tooltip || !hoverPointer.matches) return;
    tooltip.textContent = label;
    tooltip.hidden = false;
    const bounds = tooltip.getBoundingClientRect();
    const halfWidth = bounds.width / 2;
    const x = Math.min(window.innerWidth - halfWidth - 12, Math.max(halfWidth + 12, event.clientX));
    const y = Math.max(bounds.height + 12, event.clientY);
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
  };

  const renderColumnChart = (items, scales) => {
    svgWrap.innerHTML = '';
    if (tooltip) tooltip.hidden = true;
    const activeLayers = [
      layers.duration
        ? {
            key: 'duration',
            color: 'var(--duration)',
            label: 'Duration',
            pct: (item) => pctOf(item.durationMs, scales.maxDuration),
            compact: (item) => compactSeconds(item.durationMs),
          }
        : null,
      layers.memory
        ? {
            key: 'memory',
            color: 'var(--memory)',
            label: 'Peak memory',
            pct: (item) => pctOf(item.memoryBytes, scales.maxMemory),
            compact: (item) => compactMib(item.memoryBytes),
          }
        : null,
      layers.rss
        ? {
            key: 'rss',
            color: 'var(--rss)',
            label: 'Peak RSS',
            pct: (item) => pctOf(item.rssBytes, scales.maxRss),
            compact: (item) => compactMib(item.rssBytes),
          }
        : null,
    ].filter(Boolean);

    if (items.length === 0) {
      const msg = document.createElement('p');
      msg.className = 'method';
      msg.textContent = 'No steps match the current filter.';
      svgWrap.append(msg);
      return;
    }

    if (activeLayers.length === 0) {
      const msg = document.createElement('p');
      msg.className = 'chart-empty';
      msg.textContent = '⚠️  Enable at least one layer above to display the chart.';
      svgWrap.append(msg);
      return;
    }

    const ns = 'http://www.w3.org/2000/svg';
    const w = 760;
    const h = 236;
    const padL = 44;
    const padR = 16;
    const padT = 26;
    const padB = 38;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const hasChecked = checked.size > 0;
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('class', 'layered-svg' + (hasChecked ? ' has-checked' : ''));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Grouped column comparison of ' + activeLayers.map((l) => l.label).join(', '));

    if (scales.rescaled) {
      const badge = document.createElementNS(ns, 'text');
      badge.setAttribute('x', String(w - padR));
      badge.setAttribute('y', '13');
      badge.setAttribute('text-anchor', 'end');
      badge.setAttribute('class', 'svg-scale-note');
      badge.textContent = '100% = max of checked steps';
      svg.append(badge);
    }

    for (const tick of [0, 25, 50, 75, 100]) {
      const y = padT + plotH - (tick / 100) * plotH;
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', String(padL));
      line.setAttribute('x2', String(w - padR));
      line.setAttribute('y1', String(y));
      line.setAttribute('y2', String(y));
      line.setAttribute('class', tick === 0 ? 'svg-axis-base' : 'svg-grid');
      svg.append(line);
      const label = document.createElementNS(ns, 'text');
      label.setAttribute('x', String(padL - 8));
      label.setAttribute('y', String(y + 4));
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('class', 'svg-axis-text');
      label.textContent = tick + '%';
      svg.append(label);
    }

    const slotW = plotW / items.length;
    const slotPad = Math.min(14, Math.max(4, slotW * 0.12));
    const innerW = Math.max(12, slotW - slotPad * 2);
    const barGap = activeLayers.length > 1 ? Math.min(6, Math.max(2, innerW * 0.08)) : 0;
    const barW = Math.min(34, (innerW - barGap * (activeLayers.length - 1)) / activeLayers.length);
    const clusterW = barW * activeLayers.length + barGap * (activeLayers.length - 1);

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const isChecked = checked.has(item.index);
      const slotX = padL + i * slotW;
      const centerX = slotX + slotW / 2;
      const startX = centerX - clusterW / 2;

      const group = document.createElementNS(ns, 'g');
      group.setAttribute(
        'class',
        'svg-col' + (isChecked ? ' is-checked' : hasChecked ? ' is-dimmed' : ''),
      );
      group.addEventListener('click', () => toggleItem(item.index));
      group.addEventListener('mouseenter', (event) => showTooltip(event, item.label));
      group.addEventListener('mousemove', (event) => showTooltip(event, item.label));
      group.addEventListener('mouseleave', () => {
        if (tooltip) tooltip.hidden = true;
      });

      const hit = document.createElementNS(ns, 'rect');
      hit.setAttribute('x', String(slotX + 2));
      hit.setAttribute('y', String(padT - 8));
      hit.setAttribute('width', String(Math.max(8, slotW - 4)));
      hit.setAttribute('height', String(plotH + padB + 4));
      hit.setAttribute('rx', '8');
      hit.setAttribute('class', isChecked ? 'svg-spotlight' : 'svg-col-hit');
      group.append(hit);

      const showDirectLabels = isChecked && (activeLayers.length === 1 || items.length <= 6 || onlyChecked);

      activeLayers.forEach((layer, layerIndex) => {
        const pct = layer.pct(item);
        const barH = Math.max(3, (pct / 100) * plotH);
        const x = startX + layerIndex * (barW + barGap);
        const y = padT + plotH - barH;
        const rect = document.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', String(barW));
        rect.setAttribute('height', String(barH));
        rect.setAttribute('rx', '3.5');
        rect.setAttribute('fill', layer.color);
        rect.setAttribute('class', 'svg-bar');
        group.append(rect);

        if (showDirectLabels) {
          const valText = document.createElementNS(ns, 'text');
          valText.setAttribute('x', String(x + barW / 2));
          valText.setAttribute('y', String(Math.max(padT + 9, y - 5)));
          valText.setAttribute('text-anchor', 'middle');
          valText.setAttribute('class', 'svg-bar-val');
          valText.textContent = layer.compact(item);
          group.append(valText);
        }
      });

      const labelText = items.length <= 3 ? shortLabel(item.label) : '#' + (i + 1);
      if (isChecked) {
        const pillW = Math.min(slotW - 6, Math.max(28, labelText.length * 7 + 12));
        const pill = document.createElementNS(ns, 'rect');
        pill.setAttribute('x', String(centerX - pillW / 2));
        pill.setAttribute('y', String(padT + plotH + 9));
        pill.setAttribute('width', String(pillW));
        pill.setAttribute('height', '19');
        pill.setAttribute('rx', '9.5');
        pill.setAttribute('class', 'svg-x-pill');
        group.append(pill);
      }

      const xText = document.createElementNS(ns, 'text');
      xText.setAttribute('x', String(centerX));
      xText.setAttribute('y', String(padT + plotH + 22));
      xText.setAttribute('text-anchor', 'middle');
      xText.setAttribute('class', 'svg-axis-text svg-x-label' + (isChecked ? ' is-checked' : ''));
      xText.textContent = labelText;
      group.append(xText);

      svg.append(group);
    }

    svgWrap.append(svg);
  };

  const renderInspector = (ordered) => {
    const selected = ordered.filter((item) => checked.has(item.index));
    const stepLabel = (item) => '#' + (ordered.indexOf(item) + 1) + ' ' + item.label;
    selectionCount.textContent = selected.length + ' / ' + data.length + ' checked';
    inspector.innerHTML = '';

    if (selected.length === 0) {
      inspector.hidden = true;
      return;
    }

    inspector.hidden = false;

    if (selected.length === 1) {
      const item = selected[0];
      const title = document.createElement('strong');
      title.className = 'inspector-title';
      title.textContent = stepLabel(item);
      const grid = document.createElement('dl');
      grid.className = 'inspector-grid';
      const pairs = [
        ...(layers.duration
          ? [
              ['Mean', item.durationText + ' (' + item.sharePct + '% of total)'],
              ['Median (IQR)', item.medianText + ' (' + item.iqrText + ')'],
              ['Stddev (CV)', item.stddevText],
              ['Min – Max', item.rangeText],
            ]
          : []),
        ...(layers.memory ? [['Peak memory', item.memoryText]] : []),
        ...(layers.rss
          ? [
              ['Per-run RSS', item.perRunRssText],
              ['Peak RSS', item.peakRssText],
            ]
          : []),
      ];
      for (const [k, v] of pairs) {
        const wrap = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = k;
        const dd = document.createElement('dd');
        dd.textContent = v;
        wrap.append(dt, dd);
        grid.append(wrap);
      }
      inspector.append(title, grid);
      return;
    }

    const summaryParts = [selected.length + ' steps checked'];
    if (layers.duration) {
      const sumMs = selected.reduce((sum, item) => sum + item.durationMs, 0);
      const sumShare = totalDurationMs > 0 ? ((sumMs / totalDurationMs) * 100).toFixed(1) : '0.0';
      summaryParts.push('Combined mean: ' + fmtSeconds(sumMs) + ' (' + sumShare + '% of total)');
    }
    if (layers.memory) {
      const maxMem = Math.max(...selected.map((item) => item.memoryBytes));
      summaryParts.push('Max peak memory: ' + fmtMib(maxMem));
    }
    if (layers.rss) {
      const maxRss = Math.max(...selected.map((item) => item.rssBytes));
      summaryParts.push('Max peak RSS: ' + fmtMib(maxRss));
    }

    const header = document.createElement('div');
    header.className = 'compare-summary';
    header.textContent = summaryParts.join(', ');

    const scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const headings = [
      'Step',
      ...(layers.duration ? ['Mean', 'Median (IQR)', 'Stddev (CV)'] : []),
      ...(layers.memory ? ['Peak memory'] : []),
      ...(layers.rss ? ['Peak RSS'] : []),
    ];
    for (const hText of headings) {
      const th = document.createElement('th');
      th.textContent = hText;
      headRow.append(th);
    }
    thead.append(headRow);
    const tbody = document.createElement('tbody');
    for (const item of selected) {
      const tr = document.createElement('tr');
      const cells = [
        stepLabel(item),
        ...(layers.duration
          ? [
              item.durationText + ' (' + item.sharePct + '%)',
              item.medianText + ' (' + item.iqrText + ')',
              item.stddevText,
            ]
          : []),
        ...(layers.memory ? [item.memoryText] : []),
        ...(layers.rss ? [item.peakRssText] : []),
      ];
      cells.forEach((text, idx) => {
        const td = document.createElement('td');
        if (idx === 0) td.className = 'col-step';
        td.textContent = text;
        tr.append(td);
      });
      tbody.append(tr);
    }
    table.append(thead, tbody);
    scroll.append(table);
    inspector.append(header, scroll);
  };

  const render = () => {
    const ordered = sortedItems();
    const visible = onlyChecked ? ordered.filter((item) => checked.has(item.index)) : ordered;
    const scales = scaleFor(visible);
    const hasLayers = layers.duration || layers.memory || layers.rss;

    if (selectionBar) selectionBar.hidden = !hasLayers;
    for (const button of [btnCheckAll, btnCheckNone, btnInvert, btnFilterChecked]) {
      if (button) button.disabled = !hasLayers;
    }

    renderColumnChart(visible, scales);
    if (hasLayers) renderInspector(visible);
    else inspector.hidden = true;
  };

  for (const button of document.querySelectorAll('[data-layer]')) {
    button.addEventListener('click', () => {
      const key = button.getAttribute('data-layer');
      if (!key || !(key in layers)) return;
      layers[key] = !layers[key];
      button.setAttribute('aria-pressed', String(layers[key]));
      render();
    });
  }

  for (const button of document.querySelectorAll('[data-sort]')) {
    button.addEventListener('click', () => {
      sortBy = button.getAttribute('data-sort') ?? 'order';
      for (const sibling of document.querySelectorAll('[data-sort]')) {
        sibling.setAttribute('aria-pressed', String(sibling === button));
      }
      render();
    });
  }

  const snapToChartWhenOutOfView = () => {
    const chart = document.getElementById('overview-chart');
    if (!chart) return;
    const bounds = chart.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      chart.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  };

  btnCheckAll?.addEventListener('click', () => {
    for (const item of data) checked.add(item.index);
    render();
  });

  btnCheckNone?.addEventListener('click', () => {
    checked.clear();
    onlyChecked = false;
    btnFilterChecked?.setAttribute('aria-pressed', 'false');
    render();
    snapToChartWhenOutOfView();
  });

  btnInvert?.addEventListener('click', () => {
    for (const item of data) {
      if (checked.has(item.index)) checked.delete(item.index);
      else checked.add(item.index);
    }
    if (checked.size === 0) {
      onlyChecked = false;
      btnFilterChecked?.setAttribute('aria-pressed', 'false');
    }
    render();
    snapToChartWhenOutOfView();
  });

  btnFilterChecked?.addEventListener('click', () => {
    onlyChecked = !onlyChecked;
    btnFilterChecked.setAttribute('aria-pressed', String(onlyChecked));
    render();
  });

  render();
}
</script>
</details>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<style>${hoverOnly(`${REPORT_THEME_CSS}
:root {
  --duration: #2563eb;
  --memory: #7c3aed;
  --rss: #059669;
}
@media (prefers-color-scheme: dark) {
  :root {
    --duration: #60a5fa;
    --memory: #a78bfa;
    --rss: #34d399;
  }
}
.summary-bar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 0.85rem;
  margin-bottom: 2.5rem;
}
.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0.95rem 1.15rem;
  border: 1px solid var(--border-soft);
  border-radius: 10px;
  background: var(--surface);
}
.summary-item dt {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
  margin-bottom: 0.25rem;
}
.summary-item dd {
  margin: 0;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.95rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.runner-list {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
  font-size: 0.84rem;
  line-height: 1.4;
}
.runner-line { display: block; }
.runner-shard { font-weight: 700; color: var(--fg); }
.section { margin-top: 3.5rem; }
.collapsible > summary {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 0.45rem;
  border-bottom: 1px solid var(--border-soft);
  cursor: pointer;
  user-select: none;
}
.collapsible > summary::-webkit-details-marker { display: none; }
.collapsible > summary h2 { margin: 0; padding: 0; border: 0; }
.collapsible > summary:hover .collapse-chevron { color: var(--fg); }
.collapse-chevron {
  display: inline-block;
  width: 0.6rem;
  height: 0.6rem;
  margin-inline-end: 0.25rem;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  color: var(--muted);
  transform: rotate(225deg);
  transition: transform 160ms ease, color 160ms ease;
}
.collapsible:not([open]) > summary .collapse-chevron { transform: rotate(45deg); }
.collapsible-body { padding-top: 0.75rem; }
.swatch { display: inline-block; width: 0.75rem; height: 0.75rem; border-radius: 3px; flex: none; }
.swatch-duration { background: var(--duration); }
.swatch-memory { background: var(--memory); }
.swatch-rss { background: var(--rss); }
.chart-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 0.85rem 1.25rem;
  margin: 1rem 0 1.15rem;
}
.control-block { display: grid; gap: 0.35rem; }
.control-title {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.control-group {
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: max-content;
  gap: 0.3rem;
  padding: 0.25rem;
  border: 1px solid var(--border-soft);
  border-radius: 9px;
  background: var(--surface);
}
.ctrl-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 0.42rem 0.75rem;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.ctrl-btn[aria-pressed='true'] { background: var(--surface-alt); border-color: var(--border); color: var(--fg); }
.control-sort .ctrl-btn[aria-pressed='true'] { background: var(--duration); border-color: var(--duration); color: #ffffff; }
.ctrl-btn:hover:not([aria-pressed='true']) { background: var(--surface-alt); color: var(--fg); }
.layer-btn[aria-pressed='false'] .swatch { opacity: 0.35; }
.layered-svg-wrap {
  padding: 0.85rem 1rem 0.55rem;
  border: 1px solid var(--border-soft);
  border-radius: 12px;
  background: var(--surface);
  margin-bottom: 0.9rem;
}
.chart-empty {
  min-height: 220px;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  white-space: pre-wrap;
  color: var(--muted);
  font-size: 0.88rem;
}
.layered-svg { display: block; width: 100%; height: auto; }
.svg-grid { stroke: var(--border-soft); stroke-width: 1; }
.svg-axis-base { stroke: var(--border); stroke-width: 1.2; }
.svg-scale-note { fill: var(--duration); font-size: 10.5px; font-weight: 700; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.svg-axis-text { fill: var(--muted); font-size: 11px; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.svg-axis-text.is-checked { fill: #ffffff; font-weight: 700; }
.svg-col { cursor: pointer; transition: opacity 150ms ease, filter 150ms ease; }
.svg-col.is-dimmed { opacity: 0.18; filter: saturate(0.25); }
.svg-col.is-dimmed:hover { opacity: 0.55; }
.svg-col-hit { fill: transparent; transition: fill 120ms ease; }
.svg-col:hover .svg-col-hit { fill: color-mix(in srgb, var(--surface-alt) 65%, transparent); }
.svg-spotlight { fill: var(--surface-alt); stroke: var(--duration); stroke-width: 1.4; }
.svg-x-pill { fill: var(--duration); }
.svg-bar { transition: opacity 150ms ease; }
.svg-bar-val { fill: var(--fg); font-size: 10px; font-weight: 700; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.selection-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 0.65rem;
}
.selection-bar[hidden] { display: none; }
.selection-count {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.8rem;
  color: var(--muted);
}
.selection-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.mini-btn {
  appearance: none;
  padding: 0.28rem 0.65rem;
  border: 1px solid var(--border-soft);
  border-radius: 6px;
  background: var(--surface);
  color: var(--muted);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}
.mini-btn:hover { border-color: var(--border); color: var(--fg); }
.mini-btn[aria-pressed='true'] { background: var(--duration); border-color: var(--duration); color: #ffffff; }
.chart-tooltip {
  position: fixed;
  z-index: 10;
  width: max-content;
  max-width: calc(100vw - 1.5rem);
  padding: 0.4rem 0.65rem;
  border-radius: 6px;
  background: var(--fg);
  color: var(--surface);
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.78rem;
  font-weight: 600;
  overflow-wrap: anywhere;
  pointer-events: none;
  transform: translate(-50%, calc(-100% - 12px));
}
.chart-tooltip[hidden] { display: none; }
.chart-inspector {
  margin: 0 0 0.95rem;
  padding: 1rem 1.25rem;
  border: 1.5px solid var(--duration);
  border-radius: 10px;
  background: var(--surface);
  font-size: 0.88rem;
}
.chart-inspector[hidden] { display: none; }
.inspector-title { display: block; margin-bottom: 0.7rem; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.94rem; }
.inspector-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.65rem 1.25rem;
  margin: 0;
}
.inspector-grid dt { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); font-weight: 600; }
.inspector-grid dd { margin: 0.1rem 0 0; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.86rem; font-variant-numeric: tabular-nums; }
.compare-summary {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.83rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}
thead th, tbody td { text-align: right; }
thead th:first-child, tbody td.col-step, tbody td:first-child { text-align: left; }
.profiles-table th:nth-child(2), .profiles-table td:nth-child(2),
.profiles-table th:nth-child(3), .profiles-table td:nth-child(3) { text-align: left; }
.profiles-table th:nth-child(4), .profiles-table td:nth-child(4) { text-align: right; }
.badge {
  display: inline-block;
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}
.badge-cpu { background: color-mix(in srgb, var(--duration) 15%, transparent); color: var(--duration); }
.badge-heap { background: color-mix(in srgb, var(--memory) 15%, transparent); color: var(--memory); }
.action-link {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-size: 0.8rem;
  font-weight: 600;
  background: var(--surface-alt);
}
.action-link:hover { border-color: var(--link); text-decoration: none; }
.method { margin: 0.75rem 0 0; color: var(--muted); font-size: 0.88rem; }
@media (max-width: 720px) {
  .chart-controls { display: grid; grid-template-columns: 1fr; gap: 0.75rem; }
  .control-block { width: 100%; }
  .control-group { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; }
  .ctrl-btn { padding: 0.48rem 0.35rem; font-size: 0.76rem; white-space: normal; text-align: center; line-height: 1.25; }
}`)}
</style>
</head>
<body>
<main>
<p class="parent-link"><a href="../">../</a> <span class="muted">Parent Directory</span></p>
<h1>${escape(title)}</h1>
${incompleteNote === undefined ? '' : `<p class="callout">${escape(incompleteNote)}</p>`}
<dl class="summary-bar">
  <div class="summary-item"><dt>Sequential mean duration</dt><dd>${seconds(duration)}</dd></div>
  <div class="summary-item"><dt>Repetitions per step</dt><dd>${runs}</dd></div>
  <div class="summary-item"><dt>Timing collection</dt><dd>hyperfine 2</dd></div>
  ${runnerSummaryHtml}
</dl>
${interactiveChartHtml}
${workersHtml}${cachesHtml}
${comparisonHtml}
${trendHtml}
<section class="section">
<h2>CPU flame graphs and heap allocations</h2>
${profileLinks(report, options.assetsPrefix ?? '')}
</section>
<section class="section">
<h2>Measurements</h2>
<div class="table-scroll">
<table><thead><tr><th>Step</th><th>Runs</th><th>Mean</th><th>Stddev (CV)</th><th>Median</th><th>IQR</th><th>Min</th><th>Max</th><th>Peak memory</th><th>Per-run RSS</th><th>Peak RSS</th></tr></thead><tbody>
${report.measurements
  .map((measurement) => {
    const memory = preferredMemory(measurement);

    return `<tr><td class="col-step">${escape(measurement.label)}</td><td>${String(measurement.timing.runs)}</td><td>${seconds(measurement.durationMs)}</td><td>${formatStddev(measurement)}</td><td>${seconds(measurement.timing.medianMs)}</td><td>${seconds(measurement.timing.iqrMs)}</td><td>${seconds(measurement.timing.minMs)}</td><td>${seconds(measurement.timing.maxMs)}</td><td>${mib(memory.bytes)} (${escape(memory.label)})</td><td>${formatPerRunRss(measurement)}</td><td>${mib(measurement.peakRssBytes)}</td></tr>`;
  })
  .join('\n')}
</tbody></table>
</div>
</section>
</main>
</body>
</html>
`;
}

export function writeBenchmarkArtifacts(
  directory: string,
  report: BenchmarkReport,
): {
  readonly markdown: string;
  readonly summary: string;
  readonly html: string;
  readonly json: string;
  readonly results: string;
} {
  mkdirSync(directory, { recursive: true });
  const markdown = join(directory, 'benchmark-report.md');
  const summary = join(directory, 'benchmark-summary.md');
  const html = join(directory, 'benchmark-report.html');
  const json = join(directory, 'benchmark.json');
  const results = join(directory, 'benchmark-results.json');

  const persisted: BenchmarkReport = {
    title: report.title,
    measurements: report.measurements,
    ...(report.baseline === undefined ? {} : { baseline: report.baseline }),
    ...(report.profiles === undefined ? {} : { profiles: report.profiles }),
    ...(report.environments === undefined ? {} : { environments: report.environments }),
    ...(report.workload === undefined ? {} : { workload: report.workload }),
    ...(report.caches === undefined ? {} : { caches: report.caches }),
    ...(report.missingShards !== undefined && report.missingShards.length > 0
      ? { missingShards: report.missingShards }
      : {}),
  };

  const run = process.env['GITHUB_RUN_NUMBER'];
  const options = { ...(run === undefined ? {} : { run }) };

  writeFileSync(markdown, renderBenchmarkMarkdown(report), 'utf8');
  writeFileSync(summary, renderBenchmarkMarkdown(report, { includeRelativeLinks: false }), 'utf8');
  writeFileSync(html, renderBenchmarkHtml(report, options), 'utf8');
  mkdirSync(join(directory, 'report'), { recursive: true });
  writeFileSync(
    join(directory, 'report', 'index.html'),
    renderBenchmarkHtml(report, { ...options, assetsPrefix: '../files/' }),
    'utf8',
  );
  writeFileSync(json, `${JSON.stringify(persisted, null, 2)}\n`, 'utf8');

  const totalSteps = report.measurements.length + (report.baseline === undefined ? 0 : 1);
  const failed = report.missingShards?.length ?? 0;

  writeFileSync(results, JSON.stringify({ passed: totalSteps, failed, skipped: 0 }), 'utf8');
  const speedscope = join(directory, 'speedscope');

  if (!existsSync(speedscope)) copySpeedscope(speedscope);

  return { markdown, summary, html, json, results };
}
