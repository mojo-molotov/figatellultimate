import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { BenchmarkMeasurement } from '../benchmarks.ts';
import { copySpeedscope } from './profiles.ts';

export interface BenchmarkReport {
  readonly title: string;
  readonly measurements: readonly BenchmarkMeasurement[];
  readonly baseline?: BenchmarkMeasurement | undefined;
  readonly profiles?: readonly BenchmarkMeasurement['profiles'][number][] | undefined;
}

const MIB = 1024 * 1024;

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
    return 'Linux PSS from smaps_rollup, process tree; shared pages are proportional';

  if (measurement.memorySource === 'windows-process') return 'Windows working set of the benchmark launcher only';

  return 'RSS of the process tree; shared pages may be counted more than once';
}

function profilesOf(report: BenchmarkReport): BenchmarkMeasurement['profiles'] {
  return report.profiles ?? report.measurements.flatMap((measurement) => measurement.profiles);
}

function attribution(report: BenchmarkReport):
  | {
      readonly next: BenchmarkMeasurement;
      readonly standalone: BenchmarkMeasurement;
      readonly baseline: BenchmarkMeasurement;
    }
  | undefined {
  const next = report.measurements.find((measurement) => measurement.label === 'next build');
  const standalone = report.measurements.find((measurement) => measurement.label === 'figatellultimate build');

  return next === undefined || standalone === undefined || report.baseline === undefined
    ? undefined
    : { next, standalone, baseline: report.baseline };
}

const signedSeconds = (milliseconds: number): string =>
  `${milliseconds >= 0 ? '+' : '−'}${seconds(Math.abs(milliseconds))}`;

const signedMib = (bytes: number): string => `${bytes >= 0 ? '+' : '−'}${mib(Math.abs(bytes))}`;

function renderBenchmarkMarkdown(report: BenchmarkReport): string {
  const runs = Math.max(0, ...report.measurements.map((measurement) => measurement.timing.runs));
  const profiles = profilesOf(report);
  const comparison = attribution(report);

  const attributionLines =
    comparison === undefined
      ? []
      : [
          '',
          '## Attribution to figatellultimate',
          '',
          `- Next build wrapper difference: ${signedSeconds(comparison.next.durationMs - comparison.baseline.durationMs)} (with ${seconds(comparison.next.durationMs)}, baseline ${seconds(comparison.baseline.durationMs)}).`,
          `- Standalone build plus wrapper difference: ${signedSeconds(comparison.standalone.durationMs + comparison.next.durationMs - comparison.baseline.durationMs)}.`,
          `- Next build peak memory difference: ${signedMib(preferredMemory(comparison.next).bytes - preferredMemory(comparison.baseline).bytes)}.`,
        ];

  return [
    `# ${report.title}`,
    '',
    `- Sequential mean duration: ${seconds(totalDuration(report))}`,
    `- Repetitions per step: ${String(runs)}`,
    `- CPU profiles: ${String(profiles.filter((profile) => profile.kind === 'cpu').length)}; heap allocation profiles: ${String(profiles.filter((profile) => profile.kind === 'heap').length)}`,
    '- [Gauges and interactive flame graphs](files/benchmark-report.html)',
    '- [Raw measurements](files/benchmark.json)',
    '',
    '| Step | Runs | Mean | Stddev | Median | Min–max | Peak memory | Metric | Peak RSS |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |',
    ...report.measurements.map((measurement) => {
      const memory = preferredMemory(measurement);
      const stddev = measurement.timing.stddevMs === undefined ? '—' : seconds(measurement.timing.stddevMs);

      return `| ${measurement.label} | ${String(measurement.timing.runs)} | ${seconds(measurement.durationMs)} | ${stddev} | ${seconds(measurement.timing.medianMs)} | ${seconds(measurement.timing.minMs)}–${seconds(measurement.timing.maxMs)} | ${mib(memory.bytes)} | ${memory.label} | ${mib(measurement.peakRssBytes)} |`;
    }),
    '',
    ...report.measurements.map((measurement) => `- ${measurement.label}: ${memoryMethod(measurement)}.`),
    ...attributionLines,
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
  const runs = Math.max(0, ...report.measurements.map((measurement) => measurement.timing.runs));
  const comparison = attribution(report);

  const comparisonHtml =
    comparison === undefined
      ? ''
      : `<h2>Attribution to figatellultimate</h2><table><thead><tr><th>Measurement</th><th>With figatellultimate</th><th>Baseline</th><th>Difference</th></tr></thead><tbody><tr><td>Next build mean duration</td><td>${seconds(comparison.next.durationMs)}</td><td>${seconds(comparison.baseline.durationMs)}</td><td>${signedSeconds(comparison.next.durationMs - comparison.baseline.durationMs)}</td></tr><tr><td>Next build peak memory</td><td>${mib(preferredMemory(comparison.next).bytes)}</td><td>${mib(preferredMemory(comparison.baseline).bytes)}</td><td>${signedMib(preferredMemory(comparison.next).bytes - preferredMemory(comparison.baseline).bytes)}</td></tr><tr><td>Standalone build plus wrapper duration</td><td>${seconds(comparison.standalone.durationMs + comparison.next.durationMs)}</td><td>${seconds(comparison.baseline.durationMs)}</td><td>${signedSeconds(comparison.standalone.durationMs + comparison.next.durationMs - comparison.baseline.durationMs)}</td></tr></tbody></table>`;

  const gauges = report.measurements.map((measurement) => {
    const durationWidth = Math.max(1, Math.round((measurement.durationMs / longest) * 100));
    const memory = preferredMemory(measurement);
    const memoryWidth = Math.max(1, Math.round((memory.bytes / memoryMaximum) * 100));
    const deviation = measurement.timing.stddevMs === undefined ? '' : ` · σ ${seconds(measurement.timing.stddevMs)}`;

    return `<section><h2>${escape(measurement.label)}</h2><p>Mean ${seconds(measurement.durationMs)} · median ${seconds(measurement.timing.medianMs)}${deviation} · ${mib(memory.bytes)} ${memory.label}</p><div class="gauge" role="img" aria-label="Mean duration relative to the longest step"><span style="width:${String(durationWidth)}%"></span></div><div class="gauge memory" role="img" aria-label="Peak memory relative to the highest step"><span style="width:${String(memoryWidth)}%"></span></div><p class="method">${escape(memoryMethod(measurement))}</p></section>`;
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(report.title)}</title>
<style>
:root { color-scheme: light dark; font-family: ui-monospace, monospace; }
body { max-width: 1100px; margin: 2rem auto; padding: 0 1rem; }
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
<p>Sequential mean duration: ${seconds(duration)}. Repetitions per step: ${String(runs)}. Timing collection: hyperfine.</p>
${gauges.join('\n')}
${comparisonHtml}
<h2>CPU flame graphs and heap allocations</h2>
${profileLinks(report)}
<h2>Measurements</h2>
<table><thead><tr><th>Step</th><th>Runs</th><th>Mean</th><th>Stddev</th><th>Median</th><th>Min</th><th>Max</th><th>Peak memory</th><th>Peak RSS</th></tr></thead><tbody>
${report.measurements
  .map((measurement) => {
    const memory = preferredMemory(measurement);
    const stddev = measurement.timing.stddevMs === undefined ? '—' : seconds(measurement.timing.stddevMs);

    return `<tr><td>${escape(measurement.label)}</td><td>${String(measurement.timing.runs)}</td><td>${seconds(measurement.durationMs)}</td><td>${stddev}</td><td>${seconds(measurement.timing.medianMs)}</td><td>${seconds(measurement.timing.minMs)}</td><td>${seconds(measurement.timing.maxMs)}</td><td>${mib(memory.bytes)} (${memory.label})</td><td>${mib(measurement.peakRssBytes)}</td></tr>`;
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
} {
  mkdirSync(directory, { recursive: true });
  const markdown = join(directory, 'benchmark-report.md');
  const html = join(directory, 'benchmark-report.html');
  const json = join(directory, 'benchmark.json');

  writeFileSync(markdown, renderBenchmarkMarkdown(report), 'utf8');
  writeFileSync(html, renderBenchmarkHtml(report), 'utf8');
  writeFileSync(json, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  copySpeedscope(join(directory, 'speedscope'));

  return { markdown, html, json };
}
