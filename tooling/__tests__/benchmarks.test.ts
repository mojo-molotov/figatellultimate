import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import {
  benchmarkProcess,
  renderBenchmarkHtml,
  writeBenchmarkArtifacts,
  type BenchmarkMeasurement,
  type BenchmarkReport,
} from '../benchmarks.ts';
import { hyperfineArguments, readHyperfineTiming } from '../benchmarks/hyperfine.ts';
import { parseSmapsRollup, processTree } from '../benchmarks/memory.ts';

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
    medianMs: 1200,
    minMs: 1100,
    maxMs: 1400,
    timesMs: [1100, 1200, 1400],
  },
  samples: [],
  profiles: [],
};

describe('benchmarkProcess', () => {
  it('measures duration and memory of a real process allocation directly', async () => {
    const result = await benchmarkProcess(
      'Allocate',
      process.execPath,
      ['-e', 'const values = Array(5000000).fill(1); setTimeout(() => console.log(values.length), 350);'],
      { timing: 'direct' },
    );

    expect(result.label).toBe('Allocate');
    expect(result.durationMs).toBeGreaterThan(200);
    expect(result.timing.runs).toBe(1);
    expect(result.timing.timesMs).toHaveLength(1);
    expect(result.peakRssBytes).toBeGreaterThan(30 * 1024 * 1024);
    expect(result.endRssBytes).toBeGreaterThan(0);
    expect(result.scope).toBe(process.platform === 'win32' ? 'process' : 'process-tree');
    expect(result.samples.length).toBeGreaterThan(1);
  });

  it.skipIf(!hasHyperfine2())('runs multiple repetitions through hyperfine 2 with a prepare hook', async () => {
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

  it('rejects a failing process with its captured output', async () => {
    await expect(
      benchmarkProcess('Fail', process.execPath, ['-e', 'console.error("boom"); process.exit(2)'], {
        timing: 'direct',
      }),
    ).rejects.toThrow(/Fail failed with code 2:[\s\S]*boom/);
  });

  it('builds hyperfine 2 arguments with optional --prepare hook', () => {
    expect(
      hyperfineArguments('node', ['build.mjs', '--posts', '10'], 3, '/tmp/out.json', false, 'rm -rf .next'),
    ).toEqual([
      '--runs',
      '3',
      '--metrics=time_wall_clock',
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

  it('writes Markdown, accessible HTML, Speedscope and raw JSON, escaping every label', async () => {
    const paths = writeBenchmarkArtifacts(project.basePath, report);
    const html = await project.contents('benchmark-report.html');
    const json: unknown = JSON.parse(await project.contents('benchmark.json'));

    expect(paths.markdown.endsWith('benchmark-report.md')).toBe(true);
    expect(html).toContain('Build &lt;script&gt;');
    expect(html).toContain('Compile &lt;img&gt;');
    expect(html).toContain('role="img"');
    expect(html).toContain('CPU flame graphs');
    expect(html).toContain('speedscope/index.html#profileURL=');
    expect(html).toContain('Open allocation flame graph');
    expect(await project.contents('speedscope/index.html')).toContain('speedscope');
    const expected: unknown = JSON.parse(JSON.stringify(report));

    expect(json).toEqual(expected);
  });

  it('renders timing distributions and memory gauges without injecting markup', () => {
    const html = renderBenchmarkHtml(report);

    expect(html).toContain('width:100%');
    expect(html).toContain('Mean 1.25 s · median 1.20 s · σ 0.05 s · 150.0 MiB PSS');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img>');
  });

  it('compares the Next build with its controlled baseline', () => {
    const next = { ...measurement, label: 'next build', durationMs: 2000 };
    const standalone = { ...measurement, label: 'figatellultimate build', durationMs: 300 };

    const baseline = {
      ...measurement,
      label: 'next build (baseline)',
      durationMs: 1200,
      peakPssBytes: 100 * 1024 * 1024,
    };

    const html = renderBenchmarkHtml({ title: 'Build', measurements: [next, standalone], baseline });

    expect(html).toContain('Attribution to figatellultimate');
    expect(html).toContain('+1.10 s');
    expect(html).toContain('+50.0 MiB');
  });

  it('reads hyperfine wall-clock measurements', () => {
    writeFileSync(
      join(project.basePath, 'hyperfine.json'),
      JSON.stringify({
        results: [
          {
            measurements: [{ time_wall_clock: { value: 0.1 } }, { time_wall_clock: { value: 0.3 } }],
            summary: {
              time_wall_clock: { count: 2, mean: 0.2, stddev: 0.1, median: 0.2, min: 0.1, max: 0.3 },
            },
          },
        ],
      }),
    );

    expect(readHyperfineTiming(join(project.basePath, 'hyperfine.json'))).toEqual({
      runs: 2,
      meanMs: 200,
      stddevMs: Math.sqrt(20_000),
      medianMs: 200,
      minMs: 100,
      maxMs: 300,
      timesMs: [100, 300],
    });
  });
});
