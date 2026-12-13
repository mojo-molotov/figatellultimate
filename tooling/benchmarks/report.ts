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

function renderBenchmarkMarkdown(report: BenchmarkReport): string {
  const runs = runsSummary(report);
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
          `Both \`next build\` and \`next build (baseline)\` start from a clean \`.next/\` per run over the same prebuilt \`.figatellultimate/\`.`,
          '',
          `- Next build wrapper difference (median): ${signedSeconds(comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)} (with ${seconds(comparison.next.timing.medianMs)}, baseline ${seconds(comparison.baseline.timing.medianMs)}).`,
          `- Next build wrapper difference (mean): ${signedSeconds(comparison.next.durationMs - comparison.baseline.durationMs)} (with ${seconds(comparison.next.durationMs)}, baseline ${seconds(comparison.baseline.durationMs)}).`,
          ...(comparison.standalone === undefined
            ? []
            : [
                `- Standalone cold build plus wrapper difference (median): ${signedSeconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)}.`,
              ]),
          `- Next build peak memory difference: ${signedMib(preferredMemory(comparison.next).bytes - preferredMemory(comparison.baseline).bytes)}.`,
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
    `- Sequential mean duration: ${seconds(totalDuration(report))}`,
    `- Repetitions per step: ${runs}`,
    ...(environmentLine === undefined ? [] : [`- Runner: ${environmentLine}`]),
    `- CPU profiles: ${String(profiles.filter((profile) => profile.kind === 'cpu').length)}; heap allocation profiles: ${String(profiles.filter((profile) => profile.kind === 'heap').length)}`,
    '- [Gauges and interactive flame graphs](files/benchmark-report.html)',
    '- [Raw measurements](files/benchmark.json)',
    '',
    '| Step | Runs | Mean | Stddev (CV) | Median | IQR | Min–max | Peak memory | Metric | Per-run RSS |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |',
    ...report.measurements.map((measurement) => {
      const memory = preferredMemory(measurement);

      return `| ${measurement.label} | ${String(measurement.timing.runs)} | ${seconds(measurement.durationMs)} | ${formatStddev(measurement)} | ${seconds(measurement.timing.medianMs)} | ${seconds(measurement.timing.iqrMs)} | ${seconds(measurement.timing.minMs)}–${seconds(measurement.timing.maxMs)} | ${mib(memory.bytes)} | ${memory.label} | ${formatPerRunRss(measurement)} |`;
    }),
    '',
    ...report.measurements.map((measurement) => `- ${measurement.label}: ${memoryMethod(measurement)}.`),
    ...attributionLines,
    ...trendLines,
    '',
  ].join('\n');
}

function profileLinks(report: BenchmarkReport): string {
  const profiles = profilesOf(report);

  if (profiles.length === 0)
    return '<p>No V8 profiles in this run. Enable the separate profiling pass to generate them.</p>';

  const rows = profiles.map((profile) => {
    const path = escape(encodeURI(profile.path));
    const label = `${profile.label} (${profile.kind === 'cpu' ? 'CPU' : 'heap allocations'})`;
    const raw = `<a href="${path}">${escape(profile.path.split('/').at(-1) ?? profile.path)}</a>`;

    const interactive = ` · <a href="speedscope/index.html#profileURL=${encodeURIComponent(`../${profile.path}`)}&amp;title=${encodeURIComponent(label)}">${profile.kind === 'cpu' ? 'Open flame graph' : 'Open allocation flame graph'}</a>`;

    return `<tr><td>${escape(profile.label)}</td><td>${profile.kind === 'cpu' ? 'CPU' : 'Heap'}</td><td>${raw}${interactive}</td></tr>`;
  });

  return `<p>CPU profiles are V8 samples and exclude native Turbopack execution. Heap profiles show sampled JavaScript allocations and exclude native allocations.</p><table><thead><tr><th>Step</th><th>Profile</th><th>Artifact</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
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

  const comparisonHtml =
    comparison === undefined
      ? ''
      : `<h2>Attribution to figatellultimate</h2><p class="method">Both builds start from a clean <code>.next/</code> per run over the same prebuilt <code>.figatellultimate/</code>.</p><table><thead><tr><th>Measurement</th><th>With figatellultimate</th><th>Baseline</th><th>Difference</th></tr></thead><tbody><tr><td>Next build median duration</td><td>${seconds(comparison.next.timing.medianMs)}</td><td>${seconds(comparison.baseline.timing.medianMs)}</td><td>${signedSeconds(comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)}</td></tr><tr><td>Next build mean duration</td><td>${seconds(comparison.next.durationMs)}</td><td>${seconds(comparison.baseline.durationMs)}</td><td>${signedSeconds(comparison.next.durationMs - comparison.baseline.durationMs)}</td></tr><tr><td>Next build peak memory</td><td>${mib(preferredMemory(comparison.next).bytes)}</td><td>${mib(preferredMemory(comparison.baseline).bytes)}</td><td>${signedMib(preferredMemory(comparison.next).bytes - preferredMemory(comparison.baseline).bytes)}</td></tr>${comparison.standalone === undefined ? '' : `<tr><td>Standalone build plus wrapper duration (median)</td><td>${seconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs)}</td><td>${seconds(comparison.baseline.timing.medianMs)}</td><td>${signedSeconds(comparison.standalone.timing.medianMs + comparison.next.timing.medianMs - comparison.baseline.timing.medianMs)}</td></tr>`}</tbody></table>`;

  const trendHtml =
    trends.length === 0
      ? ''
      : `<h2>Trend vs previous run</h2>${driftNote === undefined ? '' : `<p class="method">${escape(driftNote)}</p>`}<table><thead><tr><th>Step</th><th>Previous median</th><th>Current median</th><th>Δ median</th><th>Δ peak memory</th><th>Status</th></tr></thead><tbody>${trends
          .map(
            (row) =>
              `<tr><td>${escape(row.label)}</td><td>${seconds(row.previousMedianMs)}</td><td>${seconds(row.currentMedianMs)}</td><td>${signedSeconds(row.deltaMs)} (${signedPercent(row.deltaPct)})</td><td>${signedMib(row.deltaMemoryBytes)}</td><td>${escape(trendBadge(row.status))}</td></tr>`,
          )
          .join('')}</tbody></table>`;

  const gauges = report.measurements.map((measurement) => {
    const durationWidth = Math.max(1, Math.round((measurement.durationMs / longest) * 100));
    const memory = preferredMemory(measurement);
    const memoryWidth = Math.max(1, Math.round((memory.bytes / memoryMaximum) * 100));

    const deviation = measurement.timing.stddevMs === undefined ? '' : ` · σ ${formatStddev(measurement)}`;

    return `<section><h2>${escape(measurement.label)}</h2><p>Mean ${seconds(measurement.durationMs)} · median ${seconds(measurement.timing.medianMs)} (IQR ${seconds(measurement.timing.iqrMs)})${deviation} · ${mib(memory.bytes)} ${memory.label}</p><div class="gauge" role="img" aria-label="Mean duration relative to the longest step"><span style="width:${String(durationWidth)}%"></span></div><div class="gauge memory" role="img" aria-label="Peak memory relative to the highest step"><span style="width:${String(memoryWidth)}%"></span></div><p class="method">${escape(memoryMethod(measurement))}</p></section>`;
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(report.title)}</title>
<style>
:root { color-scheme: light dark; font-family: ui-monospace, monospace; }
body { max-width: 1180px; margin: 2rem auto; padding: 0 1rem; }
.gauge { height: 0.8rem; margin: 0.5rem 0 1rem; background: #dbe3ec; }
.gauge span { display: block; height: 100%; background: #2563eb; }
.gauge.memory span { background: #7c3aed; }
section { margin: 1.5rem 0; }
table { border-collapse: collapse; width: 100%; }
th, td { padding: 0.4rem; text-align: left; border-bottom: 1px solid #9ca3af; overflow-wrap: anywhere; }
th:not(:first-child), td:not(:first-child) { text-align: right; }
.method { opacity: 0.75; font-size: 0.85rem; }
</style>
</head>
<body>
<h1>${escape(report.title)}</h1>
<p>Sequential mean duration: ${seconds(duration)}. Repetitions per step: ${runs}. Timing collection: hyperfine 2.${environmentLine === undefined ? '' : ` Runner: ${escape(environmentLine)}.`}</p>
${gauges.join('\n')}
${comparisonHtml}
${trendHtml}
<h2>CPU flame graphs and heap allocations</h2>
${profileLinks(report)}
<h2>Measurements</h2>
<table><thead><tr><th>Step</th><th>Runs</th><th>Mean</th><th>Stddev (CV)</th><th>Median</th><th>IQR</th><th>Min</th><th>Max</th><th>Peak memory</th><th>Per-run RSS</th><th>Peak RSS</th></tr></thead><tbody>
${report.measurements
  .map((measurement) => {
    const memory = preferredMemory(measurement);

    return `<tr><td>${escape(measurement.label)}</td><td>${String(measurement.timing.runs)}</td><td>${seconds(measurement.durationMs)}</td><td>${formatStddev(measurement)}</td><td>${seconds(measurement.timing.medianMs)}</td><td>${seconds(measurement.timing.iqrMs)}</td><td>${seconds(measurement.timing.minMs)}</td><td>${seconds(measurement.timing.maxMs)}</td><td>${mib(memory.bytes)} (${memory.label})</td><td>${formatPerRunRss(measurement)}</td><td>${mib(measurement.peakRssBytes)}</td></tr>`;
  })
  .join('\n')}
</tbody></table>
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
