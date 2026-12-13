/**
 * Benchmark instrumentation: wall-clock durations, peak RSS, and a static flame graph for real process steps.
 *
 *     spawn ──> every 25 ms: process-tree RSS (POSIX) or parent RSS (Windows) ──> peak and final samples
 *         └─> measurement ──> Markdown table + standalone HTML gauges and flame graph + raw JSON
 *
 * Key design decisions:
 *     - Real workloads, not a synthetic timer: a benchmark step is a spawned process, so its memory includes its
 *       descendants under POSIX. Windows reports the parent process only, explicitly scoped in the report.
 *     - Static artifacts: no JavaScript, remote font, runtime service or framework in the HTML report; gauges and the
 *       flame graph are readable with a screen reader through the accompanying table and SVG titles.
 *     - A peak per step: concurrent steps are not summed into a fictional site-wide peak. Sequential durations add up;
 *       the report's peak is the highest step's, which the raw measurements can later refine.
 *
 * Invariants, checked by `benchmarks.test.ts`:
 *     - A memory peak includes a short-lived allocation and its duration is measured in milliseconds.
 *     - Reports contain every measurement and escape user-provided labels in HTML and SVG.
 */
import { execFileSync, spawn, type SpawnOptions } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** The processes whose resident set size (RSS) a measurement covers. */
type RssScope = 'process-tree' | 'process';

/** One process step: its wall time and resident memory in bytes. */
export interface BenchmarkMeasurement {
  readonly label: string;
  readonly durationMs: number;
  readonly startRssBytes: number;
  readonly endRssBytes: number;
  readonly peakRssBytes: number;
  readonly scope: RssScope;
}

/** A complete benchmark report, with sequential process steps. */
export interface BenchmarkReport {
  readonly title: string;
  readonly measurements: readonly BenchmarkMeasurement[];
}

/** Options of `benchmarkProcess`, forwarded to the child process. */
export interface BenchmarkProcessOptions {
  readonly cwd?: string | undefined;
  readonly env?: NodeJS.ProcessEnv | undefined;
  readonly shell?: boolean | undefined;
}

const SAMPLE_MS = 25;
const MIB = 1024 * 1024;

function descendantsRss(rootPid: number): number {
  const output = execFileSync('ps', ['-eo', 'pid=,ppid=,rss='], { encoding: 'utf8' });
  const processes = new Map<number, { readonly parent: number; readonly rss: number }>();

  for (const line of output.split('\n')) {
    const [pid, ppid, rss] = line.trim().split(/\s+/).map(Number);

    if (pid !== undefined && ppid !== undefined && rss !== undefined && Number.isInteger(pid) && Number.isInteger(ppid))
      processes.set(pid, { parent: ppid, rss: rss * 1024 });
  }

  let total = 0;

  for (const [pid, process] of processes) {
    let current: number | undefined = pid;

    while (current !== undefined) {
      if (current === rootPid) {
        total += process.rss;
        break;
      }

      current = processes.get(current)?.parent;
    }
  }

  return total;
}

/** Current RSS of the measured process tree, with a parent-only fallback for Windows. */
function rssOf(pid: number): { readonly bytes: number; readonly scope: RssScope } {
  if (process.platform === 'win32') return { bytes: process.memoryUsage().rss, scope: 'process' };

  return { bytes: descendantsRss(pid), scope: 'process-tree' };
}

/**
 * Measures a real command's wall time and resident memory, sampling its process tree every 25 ms.
 *
 * @param label - The step's human-readable name in the report.
 * @param command - The executable to spawn.
 * @param args - Its arguments, without shell interpolation.
 * @param options - Working directory, environment and whether a shell is needed (for example pnpm shims on Windows).
 * @returns The measurement, with start, final and peak RSS in bytes.
 * @throws {Error} When the command cannot start or exits with a non-zero code, including its captured output.
 *
 * @example
 * const step = await benchmarkProcess('Typecheck', 'pnpm', ['exec', 'tsc', '--noEmit'], { cwd: project });
 */
export async function benchmarkProcess(
  label: string,
  command: string,
  args: readonly string[],
  options: BenchmarkProcessOptions = {},
): Promise<BenchmarkMeasurement> {
  const started = performance.now();

  const spawnOptions: SpawnOptions = {
    cwd: options.cwd,
    env: options.env,
    shell: options.shell ?? false,
    stdio: ['ignore', 'pipe', 'pipe'],
  };

  const child = spawn(command, [...args], spawnOptions);

  const scope = process.platform === 'win32' ? 'process' : 'process-tree';
  const startRssBytes = rssOf(child.pid ?? 0).bytes;
  let endRssBytes = startRssBytes;
  let peakRssBytes = startRssBytes;
  let stdout = '';
  let stderr = '';
  let finished = false;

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
    if (child.pid === undefined) return;

    const current = rssOf(child.pid).bytes;

    if (current > 0) endRssBytes = current;

    peakRssBytes = Math.max(peakRssBytes, current);
  };

  const timer = setInterval(sample, SAMPLE_MS);

  try {
    return await new Promise<BenchmarkMeasurement>((resolve, reject) => {
      child.once('error', (error) => {
        finished = true;
        reject(error);
      });
      child.once('close', (code) => {
        if (finished) return;

        finished = true;

        if (code !== 0) {
          reject(new Error(`${label} failed with code ${String(code)}:\n${stdout}${stderr}`));

          return;
        }

        resolve({
          label,
          durationMs: performance.now() - started,
          startRssBytes,
          endRssBytes,
          peakRssBytes,
          scope,
        });
      });
    });
  } finally {
    clearInterval(timer);
  }
}

const escape = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const seconds = (milliseconds: number): string => `${(milliseconds / 1000).toFixed(2)} s`;
const mib = (bytes: number): string => `${(bytes / MIB).toFixed(1)} MiB`;

const totalDuration = (report: BenchmarkReport): number =>
  report.measurements.reduce((total, measurement) => total + measurement.durationMs, 0);

const peakRss = (report: BenchmarkReport): number =>
  Math.max(0, ...report.measurements.map((measurement) => measurement.peakRssBytes));

/**
 * Renders the benchmark as a Markdown table and links to the richer HTML and raw JSON artifacts.
 *
 * @param report - The process measurements.
 * @returns The report's Markdown, including duration, peak RSS and memory scope.
 *
 * @example
 * renderBenchmarkMarkdown({ title: 'Build', measurements: [step] });
 */
function renderBenchmarkMarkdown(report: BenchmarkReport): string {
  return [
    `# ${report.title}`,
    '',
    `- Sequential duration: ${seconds(totalDuration(report))}`,
    `- Highest step RSS: ${mib(peakRss(report))}`,
    '- Memory: peak resident set size (RSS) of each process tree on POSIX; parent process only on Windows.',
    '- [Gauges and flame graph](files/benchmark-report.html)',
    '- [Raw measurements](files/benchmark.json)',
    '',
    '| Step | Duration | Peak RSS | Final RSS |',
    '| --- | ---: | ---: | ---: |',
    ...report.measurements.map(
      (measurement) =>
        `| ${measurement.label} | ${seconds(measurement.durationMs)} | ${mib(measurement.peakRssBytes)} | ${mib(measurement.endRssBytes)} |`,
    ),
    '',
  ].join('\n');
}

function flameGraph(report: BenchmarkReport): string {
  const width = 1000;
  const total = Math.max(1, totalDuration(report));
  const peak = peakRss(report);
  let x = 0;

  const children = report.measurements.map((measurement, index) => {
    const share = measurement.durationMs / total;
    const pixels = Math.max(1, Math.round(share * width));
    const label = `${measurement.label}: ${seconds(measurement.durationMs)}, ${mib(measurement.peakRssBytes)}`;
    const rect = `<g><title>${escape(label)}</title><rect x="${String(x)}" y="32" width="${String(pixels)}" height="28" fill="${['#2563eb', '#7c3aed', '#0891b2', '#059669', '#d97706'][index % 5] ?? '#2563eb'}" /><text x="${String(x + 6)}" y="50">${escape(measurement.label)}</text></g>`;

    x += pixels;

    return rect;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(width)} 64" role="img" aria-label="Flame graph: ${escape(report.title)}"><g><title>${escape(`${report.title}: ${seconds(totalDuration(report))}, highest step RSS ${mib(peak)}`)}</title><rect width="${String(width)}" height="28" fill="#1f2937" /><text x="6" y="18" fill="#ffffff">${escape(report.title)}</text></g>${children.join('')}</svg>`;
}

/**
 * Renders a self-contained HTML report with duration and memory gauges and a flame graph.
 *
 * @param report - The process measurements.
 * @returns Standalone HTML, with no JavaScript or remote resource.
 *
 * @example
 * renderBenchmarkHtml({ title: 'Build', measurements: [step] });
 */
export function renderBenchmarkHtml(report: BenchmarkReport): string {
  const duration = totalDuration(report);
  const longest = Math.max(1, ...report.measurements.map((measurement) => measurement.durationMs));
  const memory = Math.max(1, peakRss(report));

  const gauges = report.measurements.map((measurement) => {
    const durationWidth = Math.max(1, Math.round((measurement.durationMs / longest) * 100));
    const memoryWidth = Math.max(1, Math.round((measurement.peakRssBytes / memory) * 100));

    return `<section><h2>${escape(measurement.label)}</h2><p>${seconds(measurement.durationMs)} · ${mib(measurement.peakRssBytes)}</p><div class="gauge" aria-label="Duration relative to the longest step"><span style="width:${String(durationWidth)}%"></span></div><div class="gauge memory" aria-label="RSS relative to the highest step"><span style="width:${String(memoryWidth)}%"></span></div></section>`;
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
section { margin: 1rem 0; }
svg { width: 100%; height: auto; }
svg text { fill: #ffffff; font: 12px ui-monospace, monospace; pointer-events: none; }
table { border-collapse: collapse; width: 100%; }
th, td { padding: 0.4rem; text-align: left; border-bottom: 1px solid #9ca3af; }
th:last-child, td:last-child, th:nth-child(2), td:nth-child(2) { text-align: right; }
</style>
</head>
<body>
<h1>${escape(report.title)}</h1>
<p>Sequential duration: ${seconds(duration)}. Highest step RSS: ${mib(peakRss(report))}.</p>
${gauges.join('\n')}
<h2>Flame graph</h2>
${flameGraph(report)}
<h2>Measurements</h2>
<table><thead><tr><th>Step</th><th>Duration</th><th>Peak RSS</th><th>Final RSS</th></tr></thead><tbody>
${report.measurements.map((measurement) => `<tr><td>${escape(measurement.label)}</td><td>${seconds(measurement.durationMs)}</td><td>${mib(measurement.peakRssBytes)}</td><td>${mib(measurement.endRssBytes)}</td></tr>`).join('\n')}
</tbody></table>
</body>
</html>
`;
}

/**
 * Writes the Markdown, standalone HTML and raw JSON benchmark artifacts in one directory.
 *
 * @param directory - The directory to create when needed.
 * @param report - The process measurements.
 * @returns The three artifact paths.
 *
 * @example
 * writeBenchmarkArtifacts('.tmp/benchmark', { title: 'Build', measurements: [step] });
 */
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

  return { markdown, html, json };
}
