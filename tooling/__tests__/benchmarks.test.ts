import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import { cacheFileOf } from '../../packages/cli/src/pipeline/build-cache.ts';
import {
  benchmarkProcess,
  currentEnvironment,
  loadPreviousBenchmark,
  mergeBenchmarkReports,
  renderBenchmarkHtml,
  writeBenchmarkArtifacts,
  type BenchmarkEnvironment,
  type BenchmarkMeasurement,
  type BenchmarkReport,
} from '../benchmarks.ts';
import { CACHES, cacheSizesOf, STEPS } from '../benchmarks/caches.ts';
import { mergeBenchmarkDirectories } from '../benchmarks/merge.ts';
import {
  hyperfineArguments,
  readHyperfineResults,
  readHyperfineTiming,
  summarizeDistribution,
} from '../benchmarks/hyperfine.ts';
import {
  parseProcChildren,
  parseProcStatusRss,
  parseSmapsRollup,
  parseTasklistRss,
  processTree,
  windowsTreeMemoryCommand,
} from '../benchmarks/memory.ts';
import { profileEnvironment, waitForProfiles } from '../benchmarks/profiles.ts';

const hasHyperfine2 = (): boolean => {
  const result = spawnSync('hyperfine', ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

  return result.status === 0 && /^hyperfine 2\./.test(result.stdout.trim());
};

const project = new FileSystem(join(import.meta.dirname, '..', '.tmp', randomUUID()));

afterAll(() => project.cleanup());

const measurement: BenchmarkMeasurement = {
  label: 'Compile <img>',
  durationMs: 1250,
  startRssBytes: 100 * 1024 * 1024,
  endRssBytes: 120 * 1024 * 1024,
  peakRssBytes: 180 * 1024 * 1024,
  peakRssPerRun: {
    runs: 3,
    mean: 170 * 1024 * 1024,
    stddev: 5 * 1024 * 1024,
    cvPct: (5 / 170) * 100,
    median: 170 * 1024 * 1024,
    iqr: 5 * 1024 * 1024,
    min: 165 * 1024 * 1024,
    max: 175 * 1024 * 1024,
    values: [165 * 1024 * 1024, 170 * 1024 * 1024, 175 * 1024 * 1024],
  },
  peakPssBytes: 150 * 1024 * 1024,
  peakPrivateBytes: 120 * 1024 * 1024,
  peakFootprintBytes: undefined,
  peakCgroupBytes: undefined,
  scope: 'process-tree',
  memorySource: 'smaps_rollup',
  timing: {
    runs: 3,
    meanMs: 1250,
    stddevMs: 50,
    cvPct: 4,
    medianMs: 1200,
    iqrMs: 150,
    minMs: 1100,
    maxMs: 1400,
    timesMs: [1100, 1200, 1400],
  },
  samples: [],
  profiles: [],
};

describe('benchmarkProcess', () => {
  it('measures duration and memory of a real process allocation directly', async () => {
    const allocate = (holdMs: number): ReturnType<typeof benchmarkProcess> =>
      benchmarkProcess(
        'Allocate',
        process.execPath,
        [
          '-e',
          `const values = Array(5000000).fill(1); setTimeout(() => console.log(values.length), ${String(holdMs)});`,
        ],
        { timing: 'direct' },
      );

    let result = await allocate(process.platform === 'win32' ? 2500 : 350);

    // Windows answers a memory query in seconds when the machine is loaded, after a short process has ended: no sample
    // at all is a process to hold longer, a sample too small is a failure.
    for (const holdMs of [10_000, 40_000]) {
      if (result.peakRssBytes > 0) break;

      result = await allocate(holdMs);
    }

    expect(result.label).toBe('Allocate');
    expect(result.durationMs).toBeGreaterThan(200);
    expect(result.timing.runs).toBe(1);
    expect(result.timing.timesMs).toHaveLength(1);
    expect(result.peakRssBytes).toBeGreaterThan(30 * 1024 * 1024);
    expect(result.endRssBytes).toBeGreaterThan(0);
    expect(result.scope).toBe('process-tree');
    expect(result.samples.length).toBeGreaterThan(1);
  });

  it.skipIf(!hasHyperfine2())('runs multiple repetitions through hyperfine 2 with per-run memory metrics', async () => {
    const result = await benchmarkProcess(
      'Hyperfine allocate',
      process.execPath,
      ['-e', 'const values = Array(5000000).fill(1); setTimeout(() => console.log(values.length), 250);'],
      { runs: 2, prepare: `${process.execPath} -e ""` },
    );

    expect(result.label).toBe('Hyperfine allocate');
    expect(result.durationMs).toBeGreaterThan(80);
    expect(result.timing.runs).toBe(2);
    expect(result.timing.timesMs).toHaveLength(2);
    expect(result.peakRssBytes).toBeGreaterThan(30 * 1024 * 1024);
    expect(result.peakRssPerRun?.runs).toBe(2);
    expect(result.peakRssPerRun?.median).toBeGreaterThan(30 * 1024 * 1024);
  });

  it('collects V8 CPU and heap profiles in a separate process run', async () => {
    const directory = join(project.basePath, 'profiles');

    const result = await benchmarkProcess('Profile', process.execPath, ['-e', 'JSON.stringify({ value: 42 })'], {
      profileDirectory: directory,
    });

    expect(result.profiles.some((profile) => profile.kind === 'cpu')).toBe(true);
    expect(result.profiles.some((profile) => profile.kind === 'heap')).toBe(true);
    expect(result.profiles.every((profile) => !profile.path.startsWith('/'))).toBe(true);
  });

  it('waits for delayed worker profile flushes before collecting profiles', async () => {
    const directory = join(project.basePath, 'delayed-profiles');

    mkdirSync(directory, { recursive: true });
    const delayed = join(directory, 'Heap.worker.heapprofile');

    setTimeout(() => {
      writeFileSync(delayed, '{"head":{}}', 'utf8');
    }, 60);

    await waitForProfiles(directory, { quietMs: 500, maxWaitMs: 30_000 });
    expect(await project.exists('delayed-profiles/Heap.worker.heapprofile')).toBe(true);
  });

  it('rejects a failing process with its captured output', async () => {
    await expect(
      benchmarkProcess('Fail', process.execPath, ['-e', 'console.error("boom"); process.exit(2)'], {
        timing: 'direct',
      }),
    ).rejects.toThrow(/Fail failed with code 2:[\s\S]*boom/);
  });

  it('builds hyperfine 2 arguments with optional --prepare and --warmup hooks', () => {
    expect(
      hyperfineArguments('node', ['build.mjs', '--posts', '10'], 5, '/tmp/out.json', false, 'rm -rf .next', 1),
    ).toEqual([
      '--runs',
      '5',
      '--warmup',
      '1',
      '--metrics=time_wall_clock,time_cpu,memory_peak_resident',
      '--shell=none',
      '--prepare',
      'rm -rf .next',
      '--show-output',
      '--export-json',
      '/tmp/out.json',
      'node build.mjs --posts 10',
    ]);
  });
});

describe('platform memory parsers', () => {
  it('reads RSS, PSS and private memory from smaps_rollup', () => {
    expect(
      parseSmapsRollup(`Rss: 884 kB\nPss: 385 kB\nPrivate_Clean: 120 kB\nPrivate_Dirty: 68 kB\nAnonymous: 68 kB`),
    ).toEqual({ rss: 884 * 1024, pss: 385 * 1024, private: 188 * 1024 });
  });

  it('parses Linux procfs children and VmRSS without invoking ps', () => {
    expect(parseProcChildren('102 204 309\n')).toEqual([102, 204, 309]);
    expect(parseProcChildren('')).toEqual([]);
    expect(parseProcStatusRss('Name:\tnode\nVmRSS:\t  40960 kB\nThreads:\t7\n')).toBe(40_960 * 1024);
  });

  it('normalizes Windows backslashes in NODE_OPTIONS profile directories', () => {
    const dir = join(project.basePath, 'win-profile-env');
    const env = profileEnvironment({}, `${dir}\\nested`);

    expect(env['NODE_OPTIONS']).toContain('--cpu-prof-interval=5000');
    expect(env['NODE_OPTIONS']).not.toContain('\\nested');
    expect(env['NODE_OPTIONS']).toContain('/nested');
  });

  it('builds a Windows CIM process-tree memory query and parses tasklist CSV RSS', () => {
    const script = windowsTreeMemoryCommand(4242);

    expect(script).toContain('Get-CimInstance Win32_Process');
    expect(script).toContain('$queue.Enqueue(4242)');
    expect(script).toContain('WorkingSetSize');
    expect(parseTasklistRss('"node.exe","4242","Console","1","52,480 K"\r\n')).toBe(52_480 * 1024);
    expect(parseTasklistRss('\uFEFF\r\n"node.exe","4242","Console","1","52 480 Ko"\r\n')).toBe(52_480 * 1024);
    expect(parseTasklistRss('INFO: No tasks are running which match the specified criteria.\r\n')).toBe(0);
  });

  it('includes the root and only its descendants in the process tree', () => {
    const tree = processTree(10, '10 1 100\n20 10 50\n30 20 25\n40 2 999\n');

    expect(tree).toEqual([
      { pid: 10, rssBytes: 100 * 1024 },
      { pid: 20, rssBytes: 50 * 1024 },
      { pid: 30, rssBytes: 25 * 1024 },
    ]);
  });
});

describe('benchmark reports', () => {
  const report: BenchmarkReport = {
    title: 'Build <script>',
    measurements: [measurement],
    profiles: [
      { label: 'Compile <img>', kind: 'cpu', path: 'profiles/build/CPU.123.cpuprofile' },
      { label: 'Compile <img>', kind: 'heap', path: 'profiles/build/Heap.123.heapprofile' },
    ],
  };

  it('writes Markdown, accessible HTML, Speedscope, raw JSON and decoupled benchmark-results.json', async () => {
    const paths = writeBenchmarkArtifacts(project.basePath, report);
    const html = await project.contents('benchmark-report.html');
    const nested = await project.contents('report/index.html');
    const json: unknown = JSON.parse(await project.contents('benchmark.json'));
    const counts: unknown = JSON.parse(await project.contents('benchmark-results.json'));

    expect(paths.markdown.endsWith('benchmark-report.md')).toBe(true);
    expect(paths.results.endsWith('benchmark-results.json')).toBe(true);
    expect(html).toContain(
      '<p class="parent-link"><a href="../">../</a> <span class="muted">Parent Directory</span></p>',
    );
    expect(html).toContain('Build &lt;script&gt;');
    expect(html).toContain('Compile &lt;img&gt;');
    expect(html).toContain('id="overview-chart"');
    expect(html).toContain('CPU flame graphs');
    expect(html).toContain('speedscope/index.html#profileURL=');
    expect(nested).toContain('href="../files/profiles/build/CPU.123.cpuprofile"');
    expect(nested).toContain('../files/speedscope/index.html#profileURL=..%2Fprofiles');
    expect(nested).toContain('<p class="parent-link"><a href="../">../</a>');
    expect(renderBenchmarkHtml(report, { run: '42' })).toContain('<title>#42 Build &lt;script&gt;</title>');
    expect(html).toContain('Open allocation flame graph');
    expect(await project.contents('speedscope/index.html')).toContain('speedscope');
    expect(counts).toEqual({ passed: 1, failed: 0, skipped: 0 });
    const expected: unknown = JSON.parse(JSON.stringify(report));

    expect(json).toEqual(expected);
    expect(loadPreviousBenchmark(paths.json)?.title).toBe('Build <script>');
    const invalid = join(project.basePath, 'invalid.json');

    await project.create('invalid.json', '{');
    expect(() => loadPreviousBenchmark(invalid)).toThrow(SyntaxError);
    expect(() => loadPreviousBenchmark(project.basePath)).toThrow();

    const corrupted = ['durationMs', 'peakRssBytes', 'runs', 'minMs', 'maxMs', 'iqrMs', 'medianMs'].map((key) =>
      JSON.stringify(measurement).replace(new RegExp(`"${key}":[0-9.]+`, 'g'), `"${key}":1e999`),
    );

    await project.create('outliers.json', `{"title":"Test","measurements":[${corrupted.join(',')}]}`);
    expect(loadPreviousBenchmark(join(project.basePath, 'outliers.json'))?.measurements).toEqual([]);
    expect(loadPreviousBenchmark(join(project.basePath, 'missing.json'))).toBeUndefined();
  });

  it('omits timings and the measurements table from the Markdown summary of a profile-only run', async () => {
    writeBenchmarkArtifacts(join(project.basePath, 'profiles-only'), { ...report, measurements: [] });

    const markdown = await project.contents('profiles-only/benchmark-report.md');

    expect(markdown).toContain('**V8 profiles**: 1 CPU, 1 heap');
    expect(markdown).not.toContain('## Measurements');
    expect(markdown).not.toContain('| Step | Runs |');
    expect(markdown).not.toContain('Sequential mean duration');
    expect(markdown).not.toContain('Repetitions per step');
    expect(markdown).not.toContain('[Raw measurements]');
  });

  it('renders centered summary cards, a collapsible overview chart with selection controls and no checkbox list, and scrollable tables without injecting markup', () => {
    const html = renderBenchmarkHtml(report);

    // On a phone, a hover style stays on what was last touched.
    expect(html).toContain(':hover');
    expect(html.replaceAll(/@media \(hover:hover\) and \(pointer:fine\)\{(?:[^{}]*\{[^{}]*\})*\}/g, '')).not.toContain(
      ':hover',
    );
    expect(html).toContain('align-items: center;');
    expect(html).toContain('justify-content: center;');
    expect(html).toContain('text-align: center;');
    expect(html).not.toContain('<h2>Per-step gauges</h2>');
    expect(html).toContain('<details class="section collapsible chart-section" id="overview-chart" open>');
    expect(html).toContain('<h2>Overview chart</h2>');
    expect(html).toContain('.collapsible:not([open]) > summary .collapse-chevron { transform: rotate(45deg); }');
    expect(html).toContain('transform: rotate(225deg);');
    expect(html).toContain("chart.scrollIntoView({ behavior: 'instant', block: 'start' });");
    expect(html).toContain('data-layer="duration"');
    expect(html).toContain('data-layer="memory"');
    expect(html).toContain('data-layer="rss"');
    expect(html).toContain('id="layered-svg-wrap"');
    expect(html).toContain('<div class="chart-inspector" id="chart-inspector" hidden></div>');
    expect(html).not.toContain('Check one or more steps above to inspect or compare their metrics.');
    expect(html.indexOf('id="layered-svg-wrap"')).toBeLessThan(html.indexOf('id="chart-inspector"'));
    expect(html.indexOf('id="chart-inspector"')).toBeLessThan(html.indexOf('class="selection-bar"'));
    expect(html).toContain('svg-spotlight');
    expect(html).toContain('is-dimmed');
    expect(html).toContain('id="selection-count"');
    expect(html).toContain('id="btn-check-all"');
    expect(html).toContain('id="btn-check-none"');
    expect(html).toContain('id="btn-invert"');
    expect(html).toContain('id="btn-filter-checked"');
    expect(html).not.toContain('id="chart-stage"');
    expect(html).not.toContain('chart-check');
    expect(html).not.toContain('class="legend"');
    expect(html).toContain('<th>Raw file</th><th>Interactive viewer</th>');
    expect(html).toContain('<div class="table-scroll">');
    expect(html).toContain('170.0 MiB ± 5.0 MiB');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img>');
  });

  it('keeps chart selections free of caps and limits comparison metrics to enabled layers', () => {
    const html = renderBenchmarkHtml(report);

    expect(html).not.toContain('svg-spotlight-cap');
    expect(html).toContain('click any bar to spotlight and compare selected steps.');
    expect(html).not.toContain(
      'Memory measurement: Linux PSS from smaps_rollup (procfs), process tree; shared pages are proportional.',
    );
    expect(html).toContain("...(layers.duration ? ['Mean', 'Median (IQR)', 'Stddev (CV)'] : [])");
    expect(html).toContain("...(layers.memory ? ['Peak memory'] : [])");
    expect(html).toContain("...(layers.rss ? ['Peak RSS'] : [])");
    expect(html).toContain("const stepLabel = (item) => '#' + (ordered.indexOf(item) + 1) + ' ' + item.label;");
    expect(html).toContain('title.textContent = stepLabel(item);');
    expect(html).toContain('        stepLabel(item),');
    expect(html).toContain('id="chart-tooltip" role="tooltip" hidden');
    expect(html).toContain("window.matchMedia('(hover: hover) and (pointer: fine)')");
    expect(html).toContain("group.addEventListener('mouseenter'");
  });

  it('hides the selection recap and shows a centered warning when every chart layer is disabled', () => {
    const html = renderBenchmarkHtml(report);

    expect(html).toContain('<div class="selection-bar" id="selection-bar">');
    expect(html).toContain('const hasLayers = layers.duration || layers.memory || layers.rss;');
    expect(html).toContain('selectionBar.hidden = !hasLayers;');
    expect(html).toContain('button.disabled = !hasLayers;');
    expect(html).toContain('inspector.hidden = true;');
    expect(html).toContain("msg.textContent = '⚠️  Enable at least one layer above to display the chart.';");
    expect(html).toContain('white-space: pre-wrap;');
    expect(html).toContain('align-items: center;');
    expect(html).toContain('justify-content: center;');
    expect(html).toContain('.selection-bar[hidden] { display: none; }');
  });

  it('omits the overview chart section from the HTML of a profile-only run', () => {
    const html = renderBenchmarkHtml({ ...report, measurements: [] });

    expect(html).not.toContain('<h2>Per-step gauges</h2>');
    expect(html).not.toContain('id="overview-chart"');
    expect(html).toContain('CPU flame graphs and heap allocations');
  });

  it('compares the Next build with its controlled baseline and renders emoji trends vs a previous run', () => {
    const next = {
      ...measurement,
      label: 'next build',
      durationMs: 2000,
      timing: { ...measurement.timing, medianMs: 2000 },
    };

    const standalone = {
      ...measurement,
      label: 'figatellultimate build',
      durationMs: 300,
      timing: { ...measurement.timing, medianMs: 300 },
    };

    const baseline = {
      ...measurement,
      label: 'next build (baseline)',
      durationMs: 1200,
      timing: { ...measurement.timing, medianMs: 1200 },
      peakPssBytes: 100 * 1024 * 1024,
    };

    const previous: BenchmarkReport = {
      title: 'Previous build',
      measurements: [
        { ...next, timing: { ...next.timing, medianMs: 1600 } },
        { ...standalone, timing: { ...standalone.timing, medianMs: 450 } },
      ],
    };

    const html = renderBenchmarkHtml({ title: 'Build', measurements: [next, standalone], baseline, previous });

    expect(html).toContain('Attribution to figatellultimate');
    expect(html).toContain('+1.10 s');
    expect(html).toContain('+50.0 MiB');
    expect(html).toContain('Trend vs previous run');
    expect(html).toContain('🔴 slower (−25.0%)');
    expect(html).toContain('🟢 faster (+33.3%)');
  });

  it('says what the caches save, what each is worth, and what the workers bring and cost, through a merge and a reload', async () => {
    const step = (label: string, medianMs: number): BenchmarkMeasurement => ({
      ...measurement,
      label,
      timing: { ...measurement.timing, medianMs },
    });

    const pipeline: BenchmarkReport = {
      title: 'Pipeline',
      measurements: [
        step(STEPS.withoutBuildCache, 14_000),
        step(STEPS.withoutPages, 38_000),
        step(STEPS.unchanged, 8000),
        { ...step(STEPS.cold, 48_000), cpuPerRun: summarizeDistribution([120_000]) },
        {
          ...step(STEPS.withoutWorkers, 96_000),
          cpuPerRun: summarizeDistribution([100_000]),
          peakPssBytes: 75 * 1024 * 1024,
        },
      ],
      caches: CACHES.map(({ name, path }) => ({ name, path, bytes: 3 * 1024 * 1024, files: 2 })),
    };

    // Next's build, measured once: no spread to report.
    const nextCold = step(STEPS.nextCold, 100_000);

    const merged = mergeBenchmarkReports(
      [
        pipeline,
        { title: 'Next', measurements: [{ ...nextCold, timing: { ...nextCold.timing, stddevMs: undefined } }] },
      ],
      {
        title: 'Merged',
      },
    );

    const paths = writeBenchmarkArtifacts(join(project.basePath, 'caches'), merged);
    const markdown = await project.contents('caches/benchmark-report.md');

    expect(markdown).toContain('| Nothing changed | 48.00 s | 8.00 s | −40.00 s | 6.0× |');
    expect(markdown).toContain('| Compiled pages | `.content-collections` | 3.0 MiB | 2 | 30.00 s |');
    expect(markdown).toContain('| `node_modules/.cache/figatellultimate` | 3.0 MiB | 2 | 6.00 s |');
    expect(markdown).toContain('| Duration | 96.00 s | 48.00 s | −48.00 s (−50.0%) |');
    expect(markdown).toContain('| Speed | 1.0× | 2.0× | +100.0% |');
    expect(markdown).toContain('| CPU time | 100.00 s | 120.00 s | +20.00 s (+20.0%) |');
    expect(markdown).toContain('| Cores busy on average | 1.0 | 2.5 | n/a |');
    // A missing value reads n/a, on the summary as on the published page: never an em dash.
    expect(markdown).not.toContain('\u2014');
    expect(markdown).toContain('| Peak memory | 75.0 MiB | 150.0 MiB | +75.0 MiB (+100.0%) |');
    // A step measured only cold has nothing to be compared with.
    expect(markdown).not.toContain('| Next build, nothing changed |');
    expect(renderBenchmarkHtml(merged)).toContain('<h2>What the caches save</h2>');
    expect(renderBenchmarkHtml(merged)).toContain('<h2>What the workers bring</h2>');
    expect(loadPreviousBenchmark(paths.json)?.caches).toEqual(pipeline.caches);
  });

  it('weighs each cache with its nested files, an absent one at nothing', async () => {
    await project.create('sizes/.content-collections/cache/page', 'abc');
    await project.create('sizes/.content-collections/index.js', 'ab');

    expect(cacheSizesOf(join(project.basePath, 'sizes')).map(({ bytes, files }) => [bytes, files])).toEqual([
      [5, 2],
      [0, 0],
    ]);
  });

  it('erases every cache the command line keeps before a cold build', () => {
    const kept = dirname(cacheFileOf('', 'any.json')).split(sep).join('/');

    expect(CACHES.map((cache) => cache.path)).toContain(kept);
  });

  it('computes distribution statistics and reads hyperfine wall-clock, CPU and memory_peak_resident measurements', () => {
    expect(summarizeDistribution([10, 20, 30, 40, 50])).toMatchObject({
      runs: 5,
      mean: 30,
      median: 30,
      iqr: 20,
      min: 10,
      max: 50,
    });

    writeFileSync(
      join(project.basePath, 'hyperfine.json'),
      JSON.stringify({
        results: [
          {
            measurements: [
              {
                time_wall_clock: { value: 0.1 },
                time_cpu: { value: 0.3 },
                memory_peak_resident: { value: 50 * 1024 * 1024 },
              },
              {
                time_wall_clock: { value: 0.3 },
                time_cpu: { value: 0.5 },
                memory_peak_resident: { value: 70 * 1024 * 1024 },
              },
            ],
          },
        ],
      }),
    );

    const parsed = readHyperfineResults(join(project.basePath, 'hyperfine.json'));

    expect(parsed.timing).toEqual({
      runs: 2,
      meanMs: 200,
      stddevMs: Math.sqrt(20_000),
      cvPct: (Math.sqrt(20_000) / 200) * 100,
      medianMs: 200,
      iqrMs: 100,
      minMs: 100,
      maxMs: 300,
      timesMs: [100, 300],
    });
    expect(parsed.cpuPerRun?.median).toBe(400);
    expect(parsed.peakRssPerRun?.median).toBe(60 * 1024 * 1024);
    expect(readHyperfineTiming(join(project.basePath, 'hyperfine.json'))).toEqual(parsed.timing);
  });

  it('captures current runner CPU, RAM, and Node metadata', () => {
    const env: BenchmarkEnvironment = currentEnvironment();

    expect(env.cpuModel.length).toBeGreaterThan(0);
    expect(env.cpuCores).toBeGreaterThan(0);
    expect(env.totalMemoryBytes).toBeGreaterThan(0);
    expect(env.nodeVersion).toBe(process.version);
    expect(env.platform).toBe(`${process.platform}-${process.arch}`);
  });

  it('merges shard reports in canonical order and lists each machine change against a previous run', () => {
    const runnerRam = 16 * 1024 * 1024 * 1024;

    const pipelineShard: BenchmarkReport = {
      title: 'Shard pipeline',
      measurements: [
        { ...measurement, label: 'typecheck (tsc)', timing: { ...measurement.timing, runs: 5 } },
        { ...measurement, label: 'figatellultimate build', timing: { ...measurement.timing, runs: 5 } },
      ],
      environments: {
        pipeline: {
          cpuModel: 'AMD EPYC 7763',
          cpuCores: 4,
          totalMemoryBytes: runnerRam,
          nodeVersion: 'v26.0.0',
          platform: 'linux-x64',
        },
      },
    };

    const nextShard: BenchmarkReport = {
      title: 'Shard next',
      measurements: [{ ...measurement, label: 'next build', timing: { ...measurement.timing, runs: 3 } }],
      baseline: { ...measurement, label: 'next build (baseline)', timing: { ...measurement.timing, runs: 3 } },
      environments: {
        'next-attribution': {
          cpuModel: 'AMD EPYC 7763',
          cpuCores: 4,
          totalMemoryBytes: runnerRam,
          nodeVersion: 'v26.0.0',
          platform: 'linux-x64',
        },
      },
    };

    const profilesShard: BenchmarkReport = {
      title: 'Shard profiles',
      measurements: [],
      profiles: [{ label: 'next build', kind: 'cpu', path: 'profiles/next-build/CPU.1.cpuprofile' }],
      environments: {
        profiles: {
          cpuModel: 'AMD EPYC 7763',
          cpuCores: 4,
          totalMemoryBytes: runnerRam,
          nodeVersion: 'v26.0.0',
          platform: 'linux-x64',
        },
      },
    };

    const previous: BenchmarkReport = {
      title: 'Previous',
      measurements: [{ ...measurement, label: 'next build', timing: { ...measurement.timing, medianMs: 1000 } }],
      environments: {
        all: { cpuModel: 'Intel Xeon Platinum 8370C', cpuCores: 4, nodeVersion: 'v26.0.0', platform: 'linux-x64' },
      },
    };

    const merged = mergeBenchmarkReports([profilesShard, nextShard, pipelineShard], {
      title: 'Unified benchmark',
      previous,
    });

    expect(merged.measurements.map((item) => item.label)).toEqual([
      'figatellultimate build',
      'typecheck (tsc)',
      'next build',
    ]);
    expect(merged.baseline?.label).toBe('next build (baseline)');
    expect(merged.profiles).toHaveLength(1);

    const html = renderBenchmarkHtml(merged);

    expect(html).toContain('<dt>Repetitions per step</dt><dd>3 – 5</dd>');
    expect(html).toContain('<dt>Runner</dt><dd>AMD EPYC 7763 (4 cores, 16.0 GiB RAM, Node v26.0.0, linux-x64)</dd>');
    expect(html).toContain('<li>Every step: Intel Xeon Platinum 8370C → AMD EPYC 7763</li>');
    expect(html).toContain('Attribution to figatellultimate');

    const mixedRunnersHtml = renderBenchmarkHtml({
      ...merged,
      previous: {
        ...previous,
        environments: {
          'next-attribution': {
            cpuModel: 'AMD EPYC 7763 64-Core Processor',
            cpuCores: 4,
            nodeVersion: 'v26.0.0',
            platform: 'linux-x64',
          },
          pipeline: { cpuModel: 'AMD EPYC 7763', cpuCores: 4, nodeVersion: 'v26.0.0', platform: 'linux-x64' },
        },
      },
      environments: {
        'next-attribution': {
          cpuModel: 'INTEL(R) XEON(R) PLATINUM 8573C',
          cpuCores: 4,
          totalMemoryBytes: runnerRam,
          nodeVersion: 'v26.0.0',
          platform: 'linux-x64',
        },
        pipeline: {
          cpuModel: 'Intel(R) Xeon(R) 6975P-C',
          cpuCores: 4,
          totalMemoryBytes: runnerRam,
          nodeVersion: 'v26.13.1',
          platform: 'linux-x64',
        },
      },
    });

    expect(mixedRunnersHtml).toContain('<dt>Runners</dt><dd class="runner-list">');
    // One difference stays on the job's line. Several become sub-bullets, the processors' names spelled alike.
    expect(mixedRunnersHtml).toContain('<li>next-attribution: AMD EPYC 7763 → Intel Xeon Platinum 8573C</li>');
    expect(mixedRunnersHtml).toContain(
      '<li>pipeline<ul><li>AMD EPYC 7763 → Intel Xeon 6975P-C</li><li>Node v26.0.0 → Node v26.13.1</li></ul></li>',
    );
    expect(mixedRunnersHtml).not.toContain('<li>pipeline:');
    expect(mixedRunnersHtml).toContain('<strong class="runner-shard">next-attribution:</strong>');
    expect(mixedRunnersHtml).toContain('<strong class="runner-shard">pipeline:</strong>');
    expect(mixedRunnersHtml).not.toContain('GiB RAM); pipeline:');
  });

  it('merges shard directories, copies profiles and speedscope, and writes unified artifacts', async () => {
    const base = join(project.basePath, 'merge-e2e');
    const shardPipeline = join(base, 'shard-pipeline');
    const shardNext = join(base, 'shard-next');
    const shardProfiles = join(base, 'shard-profiles');
    const mergedOut = join(base, 'merged');

    mkdirSync(shardPipeline, { recursive: true });
    mkdirSync(shardNext, { recursive: true });
    mkdirSync(join(shardProfiles, 'profiles', 'next-build'), { recursive: true });
    mkdirSync(join(shardProfiles, 'speedscope'), { recursive: true });

    writeFileSync(
      join(shardPipeline, 'benchmark.json'),
      JSON.stringify({
        title: 'Pipeline',
        measurements: [{ ...measurement, label: 'figatellultimate build' }],
        environments: {
          pipeline: { cpuModel: 'AMD EPYC 7763', cpuCores: 4, nodeVersion: 'v26.0.0', platform: 'linux-x64' },
        },
      }),
    );
    writeFileSync(
      join(shardNext, 'benchmark.json'),
      JSON.stringify({
        title: 'Next',
        measurements: [{ ...measurement, label: 'next build' }],
        baseline: { ...measurement, label: 'next build (baseline)' },
        environments: {
          'next-attribution': {
            cpuModel: 'AMD EPYC 7763',
            cpuCores: 4,
            nodeVersion: 'v26.0.0',
            platform: 'linux-x64',
          },
        },
      }),
    );
    writeFileSync(
      join(shardProfiles, 'benchmark.json'),
      JSON.stringify({
        title: 'Profiles',
        measurements: [],
        profiles: [{ label: 'next build', kind: 'cpu', path: 'profiles/next-build/CPU.1.cpuprofile' }],
        environments: {
          profiles: { cpuModel: 'AMD EPYC 7763', cpuCores: 4, nodeVersion: 'v26.0.0', platform: 'linux-x64' },
        },
      }),
    );
    writeFileSync(join(shardProfiles, 'profiles', 'next-build', 'CPU.1.cpuprofile'), '{"nodes":[]}');
    writeFileSync(join(shardProfiles, 'speedscope', 'index.html'), '<html>speedscope-stub</html>');

    const result = mergeBenchmarkDirectories({
      directories: [shardProfiles, shardNext, shardPipeline],
      out: mergedOut,
      title: 'Merged 2500 posts',
    });

    expect(result.report.measurements.map((item) => item.label)).toEqual(['figatellultimate build', 'next build']);
    expect(await project.contents('merge-e2e/merged/profiles/next-build/CPU.1.cpuprofile')).toBe('{"nodes":[]}');
    expect(await project.contents('merge-e2e/merged/speedscope/index.html')).toBe('<html>speedscope-stub</html>');
    expect(JSON.parse(await project.contents('merge-e2e/merged/benchmark-results.json'))).toEqual({
      passed: 3,
      failed: 0,
      skipped: 0,
    });
    const markdown = await project.contents('merge-e2e/merged/benchmark-report.md');

    expect(markdown).toContain('## Measurements');
    expect(markdown).toContain('| figatellultimate build | 3 | 1.25 s |');
    expect(markdown).toContain('1.10 s – 1.40 s');
    expect(markdown).toContain('Attribution to figatellultimate');
    expect(markdown).toContain('| Measurement | With figatellultimate | Baseline | Difference |');
    // Identical memory methods across all steps are collapsed into a single note instead of repeating per step.
    expect(markdown.match(/Linux PSS from smaps_rollup/g)).toHaveLength(1);
    expect(() =>
      mergeBenchmarkDirectories({ directories: [join(base, 'missing')], out: mergedOut, title: 'Fail' }),
    ).toThrow(/Missing or unreadable benchmark shard/);
  });

  it.each([
    ['slower than both spreads: a share', 12_000, 10_000, 500, undefined],
    ['within the spreads', 10_800, 10_000, 500, 'no larger than the two builds’ spread (± 1.00 s)'],
    ['faster, which more work cannot be', 8000, 10_000, 500, 'the machine changed speed between the two'],
  ])('says whether the difference with the baseline means something: %s', (name, next, base, stddevMs, note) => {
    const timed = (label: string, medianMs: number): BenchmarkMeasurement => ({
      ...measurement,
      label,
      durationMs: medianMs,
      timing: { ...measurement.timing, medianMs, stddevMs },
    });

    const out = join(project.basePath, `attribution-${name.replace(/\W+/g, '-')}`);

    writeBenchmarkArtifacts(out, {
      title: 'Benchmark',
      measurements: [timed('next build', next)],
      baseline: timed('next build (baseline)', base),
      environments: {},
    });

    for (const file of ['benchmark-report.md', 'benchmark-report.html']) {
      const report = readFileSync(join(out, file), 'utf8');

      expect(report).toContain('Attribution to figatellultimate');
      expect(report.includes('This run does not tell figatellultimate’s share')).toBe(note !== undefined);

      if (note !== undefined) expect(report).toContain(note);
    }
  });

  it('skips trend deltas when workload post counts differ and reports missing shards with non-broken summary links', async () => {
    const base = join(project.basePath, 'merge-incomplete');
    const shardPipeline = join(base, 'benchmark-shard-pipeline');
    const previousPath = join(base, 'previous.json');
    const mergedOut = join(base, 'merged');

    mkdirSync(shardPipeline, { recursive: true });
    writeFileSync(
      previousPath,
      JSON.stringify({
        title: 'Benchmark: 24 generated posts per locale',
        workload: { posts: 24, warm: true },
        measurements: [
          { ...measurement, label: 'figatellultimate build', timing: { ...measurement.timing, medianMs: 200 } },
        ],
      }),
    );
    writeFileSync(
      join(shardPipeline, 'benchmark.json'),
      JSON.stringify({
        title: 'Benchmark: 2500 generated posts per locale',
        workload: { posts: 2500, warm: true },
        measurements: [
          { ...measurement, label: 'figatellultimate build', timing: { ...measurement.timing, medianMs: 1200 } },
        ],
        environments: {
          pipeline: { cpuModel: 'AMD EPYC 7763', cpuCores: 4, nodeVersion: 'v26.0.0', platform: 'linux-x64' },
        },
      }),
    );

    const result = mergeBenchmarkDirectories({
      directories: [shardPipeline],
      out: mergedOut,
      title: 'Benchmark: 2500 generated posts per locale',
      previousPath,
      expectedShards: ['pipeline', 'next-attribution', 'profiles'],
    });

    expect(result.report.missingShards).toEqual(['next-attribution', 'profiles']);
    expect(JSON.parse(await project.contents('merge-incomplete/merged/benchmark-results.json'))).toEqual({
      passed: 1,
      failed: 2,
      skipped: 0,
    });

    const markdown = await project.contents('merge-incomplete/merged/benchmark-report.md');
    const summary = await project.contents('merge-incomplete/merged/benchmark-summary.md');
    const html = await project.contents('merge-incomplete/merged/benchmark-report.html');

    expect(markdown).toContain('Incomplete benchmark run: missing shards (next-attribution, profiles).');
    expect(markdown).toContain('Trend skipped: workload changed (24 → 2500 generated posts per locale).');
    expect(markdown).not.toContain('🔴 slower');
    expect(markdown).toContain('(report)');
    expect(summary).not.toContain('(report)');
    expect(summary).not.toContain('(files/benchmark.json)');
    expect(html).toContain('Incomplete benchmark run: missing shards (next-attribution, profiles).');
    expect(html).toContain('Trend skipped: workload changed (24 → 2500 generated posts per locale).');
  });
});
