import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, cpus, totalmem } from 'node:os';
import { join } from 'node:path';

import type { BenchmarkMeasurement } from '../benchmarks.ts';
import { copySpeedscope, type BenchmarkProfile } from './profiles.ts';

export interface BenchmarkEnvironment {
  readonly cpuModel: string;
  readonly cpuCores: number;
  readonly totalMemoryBytes?: number | undefined;
  readonly nodeVersion: string;
  readonly platform: string;
}

export interface BenchmarkReport {
  readonly title: string;
  readonly measurements: readonly BenchmarkMeasurement[];
  readonly baseline?: BenchmarkMeasurement | undefined;
  readonly profiles?: readonly BenchmarkMeasurement['profiles'][number][] | undefined;
  readonly environments?: Readonly<Record<string, BenchmarkEnvironment>> | undefined;
  readonly previous?: BenchmarkReport | undefined;
}

const CANONICAL_STEP_ORDER: readonly string[] = [
  'figatellultimate build',
  'figatellultimate build (warm, no-op)',
  'figatellultimate build (warm, 1-file edit)',
  'next typegen',
  'typecheck (tsc)',
  'typecheck (tsc, incremental)',
  'next build',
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

const signedPercent = (ratio: number): string => `${ratio >= 0 ? '+' : '−'}${Math.abs(ratio).toFixed(1)}%`;

function formatStddev(measurement: BenchmarkMeasurement): string {
  if (measurement.timing.stddevMs === undefined) return '—';

  const cv = measurement.timing.cvPct === undefined ? '' : ` (${measurement.timing.cvPct.toFixed(1)}%)`;

  return `${seconds(measurement.timing.stddevMs)}${cv}`;
}

function formatPerRunRss(measurement: BenchmarkMeasurement): string {
  const perRun = measurement.peakRssPerRun;

  if (perRun === undefined) return '—';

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

function trendRows(report: BenchmarkReport): TrendRow[] {
  if (report.previous === undefined) return [];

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

function trendBadge(status: TrendRow['status']): string {
  if (status === 'regression') return '⚠ slower';

  if (status === 'improvement') return '✓ faster';

  return '· stable';
}

function isBenchmarkMeasurement(value: unknown): value is BenchmarkMeasurement {
  if (typeof value !== 'object' || value === null) return false;

  const label: unknown = Reflect.get(value, 'label');
  const durationMs: unknown = Reflect.get(value, 'durationMs');
  const peakRssBytes: unknown = Reflect.get(value, 'peakRssBytes');
  const timing: unknown = Reflect.get(value, 'timing');

  if (
    typeof label !== 'string' ||
    typeof durationMs !== 'number' ||
    typeof peakRssBytes !== 'number' ||
    typeof timing !== 'object' ||
    timing === null
  )
    return false;

  const medianMs: unknown = Reflect.get(timing, 'medianMs');

  return typeof medianMs === 'number' && Number.isFinite(medianMs);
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
    typeof cpuCores === 'number' &&
    (totalMemoryBytes === undefined || typeof totalMemoryBytes === 'number') &&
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

/** Loads a prior or shard `benchmark.json`; returns `undefined` if missing or unreadable. */
export function loadPreviousBenchmark(path: string): BenchmarkReport | undefined {
  if (!existsSync(path)) return undefined;

  try {
    const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));

    if (typeof parsed !== 'object' || parsed === null) return undefined;

    const title: unknown = Reflect.get(parsed, 'title');
    const rawMeasurements: unknown = Reflect.get(parsed, 'measurements');
    const rawBaseline: unknown = Reflect.get(parsed, 'baseline');
    const rawProfiles: unknown = Reflect.get(parsed, 'profiles');
    const rawEnvironments: unknown = Reflect.get(parsed, 'environments');

    if (typeof title !== 'string' || !Array.isArray(rawMeasurements)) return undefined;

    const measurements = rawMeasurements.filter(isBenchmarkMeasurement);
    const profiles = Array.isArray(rawProfiles) ? rawProfiles.filter(isBenchmarkProfile) : undefined;
    const environments = readEnvironments(rawEnvironments);

    return {
      title,
      measurements,
      ...(isBenchmarkMeasurement(rawBaseline) ? { baseline: rawBaseline } : {}),
      ...(profiles !== undefined && profiles.length > 0 ? { profiles } : {}),
      ...(environments === undefined ? {} : { environments }),
    };
  } catch {
    return undefined;
  }
}

function stepRank(label: string): number {
  const index = CANONICAL_STEP_ORDER.indexOf(label);

  return index === -1 ? CANONICAL_STEP_ORDER.length : index;
}

/** Merges multiple shard reports into one unified report in canonical step order. */
export function mergeBenchmarkReports(
  parts: readonly BenchmarkReport[],
  options: { readonly title: string; readonly previous?: BenchmarkReport | undefined },
): BenchmarkReport {
  const indexed = parts.flatMap((part) => part.measurements).map((measurement, order) => ({ measurement, order }));

  indexed.sort(
    (left, right) => stepRank(left.measurement.label) - stepRank(right.measurement.label) || left.order - right.order,
  );

  const measurements = indexed.map((entry) => entry.measurement);
  let baseline: BenchmarkMeasurement | undefined;
  const profiles: BenchmarkProfile[] = [];
  const environments: Record<string, BenchmarkEnvironment> = {};

  for (const part of parts) {
    if (part.baseline !== undefined) baseline = part.baseline;

    profiles.push(...profilesOf(part));

    if (part.environments !== undefined) Object.assign(environments, part.environments);
  }

  return {
    title: options.title,
    measurements,
    ...(baseline === undefined ? {} : { baseline }),
    ...(profiles.length === 0 ? {} : { profiles }),
    ...(Object.keys(environments).length === 0 ? {} : { environments }),
    ...(options.previous === undefined ? {} : { previous: options.previous }),
  };
}

function runsSummary(report: BenchmarkReport): string {
  const counts = report.measurements.map((measurement) => measurement.timing.runs);

  if (counts.length === 0) return '0';

  const min = Math.min(...counts);
  const max = Math.max(...counts);

  return min === max ? String(min) : `${String(min)}–${String(max)}`;
}

const formatRam = (bytes: number | undefined): string =>
  bytes === undefined ? '' : `, ${(bytes / GIB).toFixed(1)} GiB RAM`;

function formatEnvironments(
  environments: Readonly<Record<string, BenchmarkEnvironment>> | undefined,
): string | undefined {
  if (environments === undefined) return undefined;

  const entries = Object.entries(environments);

  if (entries.length === 0) return undefined;

  const uniqueSpecs = new Set(
    entries.map(
      ([, env]) =>
        `${env.cpuModel} (${String(env.cpuCores)} cores${formatRam(env.totalMemoryBytes)}, Node ${env.nodeVersion}, ${env.platform})`,
    ),
  );

  if (uniqueSpecs.size === 1) return [...uniqueSpecs][0];

  return entries
    .map(
      ([shard, env]) => `${shard}: ${env.cpuModel} (${String(env.cpuCores)} cores${formatRam(env.totalMemoryBytes)})`,
    )
    .join('; ');
}

function cpuDriftNote(report: BenchmarkReport): string | undefined {
  const current = report.environments;
  const previous = report.previous?.environments;

  if (current === undefined || previous === undefined) return undefined;

  const currentCpus = [...new Set(Object.values(current).map((env) => env.cpuModel))].sort();
  const previousCpus = [...new Set(Object.values(previous).map((env) => env.cpuModel))].sort();

  if (currentCpus.join(' | ') === previousCpus.join(' | ')) return undefined;

  return `Runner CPU changed since previous run (${previousCpus.join(', ')} → ${currentCpus.join(', ')}); timing deltas may partly reflect hardware differences.`;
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

function renderBenchmarkMarkdown(report: BenchmarkReport): string {
  const hasMeasurements = report.measurements.length > 0;
  const profiles = profilesOf(report);
  const comparison = attribution(report);
  const trends = trendRows(report);
  const environmentLine = formatEnvironments(report.environments);
  const driftNote = cpuDriftNote(report);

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

  const trendLines =
    trends.length === 0
      ? []
      : [
          '',
          '## Trend vs previous run',
          '',
          ...(driftNote === undefined ? [] : [`> ${driftNote}`, '']),
          '| Step | Previous median | Current median | Δ median | Δ peak memory | Status |',
          '| --- | ---: | ---: | ---: | ---: | --- |',
          ...trends.map(
            (row) =>
              `| ${row.label} | ${seconds(row.previousMedianMs)} | ${seconds(row.currentMedianMs)} | ${signedSeconds(row.deltaMs)} (${signedPercent(row.deltaPct)}) | ${signedMib(row.deltaMemoryBytes)} | ${trendBadge(row.status)} |`,
          ),
        ];

  return [
    `# ${report.title}`,
    '',
    ...(hasMeasurements
      ? [
          `- **Sequential mean duration**: ${seconds(totalDuration(report))}`,
          `- **Repetitions per step**: ${runsSummary(report)}`,
        ]
      : []),
    ...(environmentLine === undefined ? [] : [`- **Runner**: ${environmentLine}`]),
    `- **V8 profiles**: ${String(profiles.filter((profile) => profile.kind === 'cpu').length)} CPU · ${String(profiles.filter((profile) => profile.kind === 'heap').length)} heap`,
    `- [${hasMeasurements ? 'Gauges and interactive flame graphs' : 'Interactive flame graphs'}](files/benchmark-report.html)`,
    `- [${hasMeasurements ? 'Raw measurements' : 'Raw benchmark data'}](files/benchmark.json)`,
    ...(hasMeasurements
      ? [
          '',
          '## Measurements',
          '',
          '| Step | Runs | Mean | Stddev (CV) | Median | IQR | Min–max | Peak memory | Metric | Per-run RSS |',
          '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |',
          ...report.measurements.map((measurement) => {
            const memory = preferredMemory(measurement);

            return `| ${measurement.label} | ${String(measurement.timing.runs)} | ${seconds(measurement.durationMs)} | ${formatStddev(measurement)} | ${seconds(measurement.timing.medianMs)} | ${seconds(measurement.timing.iqrMs)} | ${seconds(measurement.timing.minMs)}–${seconds(measurement.timing.maxMs)} | ${mib(memory.bytes)} | ${memory.label} | ${formatPerRunRss(measurement)} |`;
          }),
          '',
          ...memoryMethodLines(report.measurements),
        ]
      : []),
    ...attributionLines,
    ...trendLines,
    '',
  ].join('\n');
}

function profileLinks(report: BenchmarkReport): string {
  const profiles = profilesOf(report);

  if (profiles.length === 0)
    return '<p class="method">No V8 profiles in this run. Enable the separate profiling pass to generate them.</p>';

  const rows = profiles.map((profile) => {
    const path = escape(encodeURI(profile.path));
    const fileName = profile.path.split('/').at(-1) ?? profile.path;
    const label = `${profile.label} (${profile.kind === 'cpu' ? 'CPU' : 'heap allocations'})`;
    const viewerHref = `speedscope/index.html#profileURL=${encodeURIComponent(`../${profile.path}`)}&amp;title=${encodeURIComponent(label)}`;
    const actionLabel = profile.kind === 'cpu' ? 'Open flame graph' : 'Open allocation flame graph';

    return `<tr><td class="col-step">${escape(profile.label)}</td><td><span class="badge badge-${profile.kind}">${profile.kind === 'cpu' ? 'CPU' : 'Heap'}</span></td><td class="col-file"><a href="${path}">${escape(fileName)}</a></td><td class="col-action"><a class="action-link" href="${viewerHref}">${actionLabel} ↗</a></td></tr>`;
  });

  return `<p class="method">CPU profiles are V8 samples and exclude native Turbopack execution. Heap profiles show sampled JavaScript allocations and exclude native allocations.</p><div class="table-scroll"><table class="profiles-table"><thead><tr><th>Step</th><th>Profile</th><th>Raw file</th><th>Interactive viewer</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}

export function renderBenchmarkHtml(report: BenchmarkReport): string {
  const duration = totalDuration(report);
  const longest = Math.max(1, ...report.measurements.map((measurement) => measurement.durationMs));
  const memoryMaximum = Math.max(1, ...report.measurements.map((measurement) => preferredMemory(measurement).bytes));
  const runs = runsSummary(report);
  const comparison = attribution(report);
  const trends = trendRows(report);
  const environmentLine = formatEnvironments(report.environments);
  const driftNote = cpuDriftNote(report);
  const uniqueMemoryMethods = [...new Set(report.measurements.map(memoryMethod))];
  const sharedMemoryMethod = uniqueMemoryMethods.length === 1 ? uniqueMemoryMethods[0] : undefined;

  const comparisonHtml =
    comparison === undefined
      ? ''
      : `<section class="section"><h2>Attribution to figatellultimate</h2><p class="method">Both builds start from a clean <code>.next/</code> per run over the same prebuilt <code>.figatellultimate/</code>.</p><div class="table-scroll"><table><thead><tr><th>Measurement</th><th>With figatellultimate</th><th>Baseline</th><th>Difference</th></tr></thead><tbody><tr><td class="col-step">Next build duration (median)</td><td>${seconds(comparison.next.timing.medianMs)}</td><td>${seconds(comparison.baseline.timing.medianMs)}</td><td><strong>${signedSeconds(comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)}</strong></td></tr><tr><td class="col-step">Next build duration (mean)</td><td>${seconds(comparison.next.durationMs)}</td><td>${seconds(comparison.baseline.durationMs)}</td><td><strong>${signedSeconds(comparison.next.durationMs - comparison.baseline.durationMs)}</strong></td></tr><tr><td class="col-step">Next build peak memory</td><td>${mib(preferredMemory(comparison.next).bytes)}</td><td>${mib(preferredMemory(comparison.baseline).bytes)}</td><td><strong>${signedMib(preferredMemory(comparison.next).bytes - preferredMemory(comparison.baseline).bytes)}</strong></td></tr>${comparison.standalone === undefined ? '' : `<tr><td class="col-step">Standalone build plus wrapper duration (median)</td><td>${seconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs)}</td><td>${seconds(comparison.baseline.timing.medianMs)}</td><td><strong>${signedSeconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)}</strong></td></tr>`}</tbody></table></div></section>`;

  const trendHtml =
    trends.length === 0
      ? ''
      : `<section class="section"><h2>Trend vs previous run</h2>${driftNote === undefined ? '' : `<p class="callout">${escape(driftNote)}</p>`}<div class="table-scroll"><table><thead><tr><th>Step</th><th>Previous median</th><th>Current median</th><th>Δ median</th><th>Δ peak memory</th><th>Status</th></tr></thead><tbody>${trends
          .map(
            (row) =>
              `<tr><td class="col-step">${escape(row.label)}</td><td>${seconds(row.previousMedianMs)}</td><td>${seconds(row.currentMedianMs)}</td><td>${signedSeconds(row.deltaMs)} (${signedPercent(row.deltaPct)})</td><td>${signedMib(row.deltaMemoryBytes)}</td><td>${escape(trendBadge(row.status))}</td></tr>`,
          )
          .join('')}</tbody></table></div></section>`;

  const gauges = report.measurements.map((measurement) => {
    const durationPct = Math.round((measurement.durationMs / longest) * 100);
    const durationWidth = Math.max(1, durationPct);
    const memory = preferredMemory(measurement);
    const memoryPct = Math.round((memory.bytes / memoryMaximum) * 100);
    const memoryWidth = Math.max(1, memoryPct);
    const spread = formatStddev(measurement);

    return `<article class="step-card">
<div class="step-header"><h3>${escape(measurement.label)}</h3><span class="step-runs">${String(measurement.timing.runs)} ${measurement.timing.runs === 1 ? 'run' : 'runs'}</span></div>
<dl class="step-stats">
  <div><dt>Mean</dt><dd>${seconds(measurement.durationMs)}</dd></div>
  <div><dt>Median</dt><dd>${seconds(measurement.timing.medianMs)} <span class="sub">IQR ${seconds(measurement.timing.iqrMs)}</span></dd></div>
  <div><dt>Stddev (CV)</dt><dd>${spread}</dd></div>
  <div><dt>Peak memory</dt><dd>${mib(memory.bytes)} <span class="sub">${escape(memory.label)}</span></dd></div>
</dl>
<div class="gauge-rows">
  <div class="gauge-row"><span class="gauge-label"><span class="swatch swatch-duration" aria-hidden="true"></span>Duration</span><div class="gauge" role="img" aria-label="Mean duration: ${seconds(measurement.durationMs)} (${String(durationPct)}% of longest step)"><span style="width:${String(durationWidth)}%"></span></div><span class="gauge-value">${seconds(measurement.durationMs)} <span class="sub">(${String(durationPct)}%)</span></span></div>
  <div class="gauge-row"><span class="gauge-label"><span class="swatch swatch-memory" aria-hidden="true"></span>Peak memory</span><div class="gauge memory" role="img" aria-label="Peak memory: ${mib(memory.bytes)} ${escape(memory.label)} (${String(memoryPct)}% of highest step)"><span style="width:${String(memoryWidth)}%"></span></div><span class="gauge-value">${mib(memory.bytes)} <span class="sub">(${String(memoryPct)}%)</span></span></div>
</div>
${sharedMemoryMethod === undefined ? `<p class="method">${escape(memoryMethod(measurement))}</p>` : ''}
</article>`;
  });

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
      rangeText: `${seconds(measurement.timing.minMs)}–${seconds(measurement.timing.maxMs)}`,
      memoryBytes: memory.bytes,
      memoryText: `${mib(memory.bytes)} (${memory.label})`,
      memoryShort: mib(memory.bytes),
      memoryPct: Math.round((memory.bytes / memoryMaximum) * 100),
      perRunRssText: formatPerRunRss(measurement),
      peakRssText: mib(measurement.peakRssBytes),
    };
  });

  const interactiveChartHtml =
    report.measurements.length === 0
      ? ''
      : `<section class="section chart-section" id="overview-chart">
<h2>Combined overview chart</h2>
<p class="method">Compare duration and peak memory across every step. Switch metrics, sort steps, or hover/focus any row to inspect full statistics.</p>
<div class="chart-controls">
  <div class="control-group" role="group" aria-label="Metric">
    <button type="button" class="ctrl-btn" data-metric="both" aria-pressed="true">Both (% of max)</button>
    <button type="button" class="ctrl-btn" data-metric="duration" aria-pressed="false">Duration (s)</button>
    <button type="button" class="ctrl-btn" data-metric="memory" aria-pressed="false">Peak memory (MiB)</button>
  </div>
  <div class="control-group" role="group" aria-label="Sort">
    <button type="button" class="ctrl-btn" data-sort="order" aria-pressed="true">Pipeline order</button>
    <button type="button" class="ctrl-btn" data-sort="duration" aria-pressed="false">Slowest first</button>
    <button type="button" class="ctrl-btn" data-sort="memory" aria-pressed="false">Highest memory</button>
  </div>
</div>
<div class="chart-stage" id="chart-stage" aria-live="polite"></div>
<div class="legend" aria-label="Chart legend">
  <span class="legend-item"><span class="swatch swatch-duration" aria-hidden="true"></span><strong>Blue</strong>: Duration</span>
  <span class="legend-item"><span class="swatch swatch-memory" aria-hidden="true"></span><strong>Purple</strong>: Peak memory</span>
</div>
<div class="chart-inspector" id="chart-inspector">Hover or select a step bar above to inspect detailed timing and memory metrics.</div>
<script type="application/json" id="benchmark-chart-data">${safeJsonForScript(chartPayload)}</script>
<script type="module">
const raw = document.getElementById('benchmark-chart-data')?.textContent;
const stage = document.getElementById('chart-stage');
const inspector = document.getElementById('chart-inspector');
if (raw && stage && inspector) {
  const data = JSON.parse(raw);
  let metric = 'both';
  let sortBy = 'order';
  let activeIndex = data[0]?.index ?? -1;

  const inspect = (item) => {
    if (!item) return;
    activeIndex = item.index;
    inspector.innerHTML = '';
    const title = document.createElement('strong');
    title.className = 'inspector-title';
    title.textContent = item.label;
    const grid = document.createElement('dl');
    grid.className = 'inspector-grid';
    const pairs = [
      ['Mean', item.durationText + ' (' + item.sharePct + '% of total)'],
      ['Median (IQR)', item.medianText + ' (' + item.iqrText + ')'],
      ['Stddev (CV)', item.stddevText],
      ['Min–Max', item.rangeText],
      ['Peak memory', item.memoryText],
      ['Per-run RSS', item.perRunRssText],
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
    for (const row of stage.querySelectorAll('.chart-row')) {
      row.classList.toggle('is-active', Number(row.dataset.index) === activeIndex);
    }
  };

  const render = () => {
    const items = [...data];
    if (sortBy === 'duration') items.sort((a, b) => b.durationMs - a.durationMs);
    else if (sortBy === 'memory') items.sort((a, b) => b.memoryBytes - a.memoryBytes);
    else items.sort((a, b) => a.index - b.index);

    stage.innerHTML = '';
    for (const item of items) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'chart-row' + (item.index === activeIndex ? ' is-active' : '');
      row.dataset.index = String(item.index);

      const name = document.createElement('span');
      name.className = 'chart-label';
      name.textContent = item.label;

      const bars = document.createElement('span');
      bars.className = 'chart-bars';

      if (metric === 'both' || metric === 'duration') {
        const line = document.createElement('span');
        line.className = 'chart-bar-line';
        const track = document.createElement('span');
        track.className = 'chart-track';
        const fill = document.createElement('span');
        fill.className = 'chart-fill chart-fill-duration';
        fill.style.width = Math.max(1, item.durationPct) + '%';
        track.append(fill);
        const val = document.createElement('span');
        val.className = 'chart-val';
        val.textContent = item.durationText;
        line.append(track, val);
        bars.append(line);
      }

      if (metric === 'both' || metric === 'memory') {
        const line = document.createElement('span');
        line.className = 'chart-bar-line';
        const track = document.createElement('span');
        track.className = 'chart-track';
        const fill = document.createElement('span');
        fill.className = 'chart-fill chart-fill-memory';
        fill.style.width = Math.max(1, item.memoryPct) + '%';
        track.append(fill);
        const val = document.createElement('span');
        val.className = 'chart-val';
        val.textContent = item.memoryShort;
        line.append(track, val);
        bars.append(line);
      }

      row.append(name, bars);
      row.addEventListener('mouseenter', () => inspect(item));
      row.addEventListener('focus', () => inspect(item));
      row.addEventListener('click', () => inspect(item));
      stage.append(row);
    }
    inspect(items.find((item) => item.index === activeIndex) ?? items[0]);
  };

  for (const button of document.querySelectorAll('[data-metric]')) {
    button.addEventListener('click', () => {
      metric = button.getAttribute('data-metric') ?? 'both';
      for (const sibling of document.querySelectorAll('[data-metric]')) {
        sibling.setAttribute('aria-pressed', String(sibling === button));
      }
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

  render();
}
</script>
</section>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(report.title)}</title>
<style>
:root {
  color-scheme: light dark;
  --bg: #f8fafc;
  --surface: #ffffff;
  --surface-alt: #f1f5f9;
  --fg: #0f172a;
  --muted: #475569;
  --border: #cbd5e1;
  --border-soft: #e2e8f0;
  --track: #e2e8f0;
  --duration: #2563eb;
  --memory: #7c3aed;
  --link: #1d4ed8;
  --warn-bg: #fef3c7;
  --warn-border: #f59e0b;
  --warn-fg: #78350f;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0f1117;
    --surface: #161922;
    --surface-alt: #1e2230;
    --fg: #e2e8f0;
    --muted: #94a3b8;
    --border: #334155;
    --border-soft: #252b3b;
    --track: #262d3f;
    --duration: #60a5fa;
    --memory: #a78bfa;
    --link: #93c5fd;
    --warn-bg: #3b2a0a;
    --warn-border: #d97706;
    --warn-fg: #fde68a;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 2.5rem 1.25rem 4rem;
  background: var(--bg);
  color: var(--fg);
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.55;
}
main { max-width: 1200px; margin: 0 auto; }
h1 { margin: 0 0 1.25rem; font-size: clamp(1.45rem, 2.5vw, 1.9rem); letter-spacing: -0.02em; }
h2 { margin: 0 0 0.75rem; font-size: 1.25rem; letter-spacing: -0.01em; padding-bottom: 0.45rem; border-bottom: 1px solid var(--border-soft); }
h3 { margin: 0; font-size: 1.05rem; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
code { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.9em; padding: 0.1rem 0.35rem; border-radius: 4px; background: var(--surface-alt); }
a { color: var(--link); text-decoration: none; }
a:hover, a:focus-visible { text-decoration: underline; }
.summary-bar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 0.85rem;
  margin-bottom: 2.5rem;
}
.summary-item {
  padding: 0.9rem 1.1rem;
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
.section { margin-top: 3.5rem; }
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.75rem;
  margin: 0.75rem 0 1.5rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-soft);
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.88rem;
}
.legend-item { display: inline-flex; align-items: center; gap: 0.5rem; }
.swatch { display: inline-block; width: 0.85rem; height: 0.85rem; border-radius: 3px; flex: none; }
.swatch-duration { background: var(--duration); }
.swatch-memory { background: var(--memory); }
.step-card {
  margin-top: 1.75rem;
  padding: 1.35rem 1.5rem;
  border: 1px solid var(--border-soft);
  border-radius: 12px;
  background: var(--surface);
}
.step-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 1rem;
}
.step-runs {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.78rem;
  color: var(--muted);
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--surface-alt);
}
.step-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.75rem 1.25rem;
  margin: 0 0 1.2rem;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  background: var(--surface-alt);
}
.step-stats dt {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--muted);
  margin-bottom: 0.15rem;
}
.step-stats dd {
  margin: 0;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.92rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.sub { font-weight: 400; font-size: 0.82em; color: var(--muted); }
.gauge-rows { display: grid; gap: 0.7rem; }
.gauge-row {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr) 9.5rem;
  align-items: center;
  gap: 0.85rem;
}
.gauge-label { display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.84rem; font-weight: 500; color: var(--muted); }
.gauge { height: 0.75rem; border-radius: 999px; background: var(--track); overflow: hidden; }
.gauge span { display: block; height: 100%; border-radius: 999px; background: var(--duration); }
.gauge.memory span { background: var(--memory); }
.gauge-value {
  text-align: right;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.84rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.chart-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  margin: 1rem 0 1.25rem;
}
.control-group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  padding: 0.25rem;
  border: 1px solid var(--border-soft);
  border-radius: 9px;
  background: var(--surface);
}
.ctrl-btn {
  appearance: none;
  border: 0;
  border-radius: 6px;
  padding: 0.4rem 0.75rem;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.ctrl-btn[aria-pressed='true'] { background: var(--duration); color: #ffffff; }
.ctrl-btn:hover:not([aria-pressed='true']) { background: var(--surface-alt); color: var(--fg); }
.chart-stage {
  display: grid;
  gap: 0.45rem;
  padding: 1rem;
  border: 1px solid var(--border-soft);
  border-radius: 12px;
  background: var(--surface);
}
.chart-row {
  appearance: none;
  display: grid;
  grid-template-columns: minmax(140px, 19rem) minmax(0, 1fr);
  align-items: center;
  gap: 1rem;
  width: 100%;
  padding: 0.55rem 0.75rem;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.chart-row:hover, .chart-row:focus-visible, .chart-row.is-active {
  background: var(--surface-alt);
  border-color: var(--border);
  outline: none;
}
.chart-label {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.84rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chart-bars { display: grid; gap: 0.32rem; }
.chart-bar-line { display: grid; grid-template-columns: minmax(0, 1fr) 6.5rem; align-items: center; gap: 0.65rem; }
.chart-track { display: block; height: 0.6rem; border-radius: 999px; background: var(--track); overflow: hidden; }
.chart-fill { display: block; height: 100%; border-radius: 999px; }
.chart-fill-duration { background: var(--duration); }
.chart-fill-memory { background: var(--memory); }
.chart-val {
  text-align: right;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.8rem;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.chart-inspector {
  margin-top: 0.85rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--border-soft);
  border-radius: 10px;
  background: var(--surface);
  font-size: 0.88rem;
}
.inspector-title { display: block; margin-bottom: 0.7rem; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.94rem; }
.inspector-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 0.65rem 1.25rem;
  margin: 0;
}
.inspector-grid dt { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); font-weight: 600; }
.inspector-grid dd { margin: 0.1rem 0 0; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 0.86rem; font-variant-numeric: tabular-nums; }
.table-scroll {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border: 1px solid var(--border-soft);
  border-radius: 10px;
  background: var(--surface);
  margin-top: 1rem;
}
table {
  border-collapse: collapse;
  width: max-content;
  min-width: 100%;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}
thead th {
  background: var(--surface-alt);
  color: var(--muted);
  font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.75rem 1.15rem;
  text-align: right;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
thead th:first-child { text-align: left; }
tbody td {
  padding: 0.7rem 1.15rem;
  text-align: right;
  border-bottom: 1px solid var(--border-soft);
  white-space: nowrap;
}
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover { background: var(--surface-alt); }
tbody td.col-step, tbody td:first-child { text-align: left; font-weight: 500; }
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
.callout {
  margin: 0.75rem 0 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--warn-border);
  border-radius: 8px;
  background: var(--warn-bg);
  color: var(--warn-fg);
  font-size: 0.88rem;
}
@media (max-width: 700px) {
  .gauge-row { grid-template-columns: 1fr; gap: 0.3rem; }
  .gauge-value { text-align: left; }
  .chart-row { grid-template-columns: 1fr; gap: 0.45rem; }
}
</style>
</head>
<body>
<main>
<h1>${escape(report.title)}</h1>
<dl class="summary-bar">
  <div class="summary-item"><dt>Sequential mean duration</dt><dd>${seconds(duration)}</dd></div>
  <div class="summary-item"><dt>Repetitions per step</dt><dd>${runs}</dd></div>
  <div class="summary-item"><dt>Timing collection</dt><dd>hyperfine 2</dd></div>
  ${environmentLine === undefined ? '' : `<div class="summary-item"><dt>Runner</dt><dd>${escape(environmentLine)}</dd></div>`}
</dl>
<section class="section">
<h2>Per-step gauges</h2>
<div class="legend" aria-label="Gauge legend">
  <span class="legend-item"><span class="swatch swatch-duration" aria-hidden="true"></span><strong>Blue</strong>: Mean duration (relative to longest step)</span>
  <span class="legend-item"><span class="swatch swatch-memory" aria-hidden="true"></span><strong>Purple</strong>: Peak memory (relative to highest step)</span>
</div>
${gauges.join('\n')}
${sharedMemoryMethod === undefined ? '' : `<p class="method">Memory measurement: ${escape(sharedMemoryMethod)}.</p>`}
</section>
${interactiveChartHtml}
${comparisonHtml}
${trendHtml}
<section class="section">
<h2>CPU flame graphs and heap allocations</h2>
${profileLinks(report)}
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
  readonly html: string;
  readonly json: string;
  readonly results: string;
} {
  mkdirSync(directory, { recursive: true });
  const markdown = join(directory, 'benchmark-report.md');
  const html = join(directory, 'benchmark-report.html');
  const json = join(directory, 'benchmark.json');
  const results = join(directory, 'benchmark-results.json');

  const persisted: BenchmarkReport = {
    title: report.title,
    measurements: report.measurements,
    ...(report.baseline === undefined ? {} : { baseline: report.baseline }),
    ...(report.profiles === undefined ? {} : { profiles: report.profiles }),
    ...(report.environments === undefined ? {} : { environments: report.environments }),
  };

  writeFileSync(markdown, renderBenchmarkMarkdown(report), 'utf8');
  writeFileSync(html, renderBenchmarkHtml(report), 'utf8');
  writeFileSync(json, `${JSON.stringify(persisted, null, 2)}\n`, 'utf8');

  const totalSteps = report.measurements.length + (report.baseline === undefined ? 0 : 1);

  writeFileSync(results, JSON.stringify({ passed: totalSteps, failed: 0, skipped: 0 }), 'utf8');
  const speedscope = join(directory, 'speedscope');

  if (!existsSync(speedscope)) copySpeedscope(speedscope);

  return { markdown, html, json, results };
}
