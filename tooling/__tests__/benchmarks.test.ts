import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import { benchmarkProcess, renderBenchmarkHtml, writeBenchmarkArtifacts, type BenchmarkReport } from '../benchmarks.ts';

const project = new FileSystem(join(import.meta.dirname, '..', '.tmp', randomUUID()));

afterAll(() => project.cleanup());

describe('benchmarkProcess', () => {
  it('measures duration and peak RSS of a real process allocation', async () => {
    const measurement = await benchmarkProcess('Allocate', process.execPath, [
      '-e',
      'const values = Array(5000000).fill(1); setTimeout(() => console.log(values.length), 120);',
    ]);

    expect(measurement.label).toBe('Allocate');
    expect(measurement.durationMs).toBeGreaterThan(80);
    expect(measurement.peakRssBytes).toBeGreaterThan(measurement.startRssBytes);
    expect(measurement.peakRssBytes).toBeGreaterThan(30 * 1024 * 1024);
    expect(measurement.endRssBytes).toBeGreaterThan(0);
    expect(measurement.scope).toBe(process.platform === 'win32' ? 'process' : 'process-tree');
  });

  it('rejects a failing process with its captured output', async () => {
    await expect(benchmarkProcess('Fail', process.execPath, ['-e', 'process.exit(2)'])).rejects.toThrow(
      'Fail failed with code 2',
    );
  });
});

describe('benchmark reports', () => {
  const report: BenchmarkReport = {
    title: 'Build <script>',
    measurements: [
      {
        label: 'Compile <img>',
        durationMs: 1250,
        startRssBytes: 100 * 1024 * 1024,
        endRssBytes: 120 * 1024 * 1024,
        peakRssBytes: 180 * 1024 * 1024,
        scope: 'process-tree',
      },
    ],
  };

  it('writes Markdown, accessible HTML and raw JSON, escaping every label', async () => {
    const paths = writeBenchmarkArtifacts(project.basePath, report);
    const html = await project.contents('benchmark-report.html');
    const json: unknown = JSON.parse(await project.contents('benchmark.json'));

    expect(paths.markdown.endsWith('benchmark-report.md')).toBe(true);
    expect(html).toContain('Build &lt;script&gt;');
    expect(html).toContain('Compile &lt;img&gt;');
    expect(html).toContain('role="img"');
    expect(html).toContain('Flame graph');
    expect(json).toMatchObject(report);
  });

  it('escapes the flame graph title and renders gauges', () => {
    const html = renderBenchmarkHtml(report);

    expect(html).toContain('width:100%');
    expect(html).toContain('Compile &lt;img&gt;: 1.25 s, 180.0 MiB');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img>');
  });
});
