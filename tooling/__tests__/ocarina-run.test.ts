import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import sharp from 'sharp';
import * as v from 'valibot';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { squeeze } from '../ocarina-run.ts';

const SCRIPT = join(import.meta.dirname, '..', 'ocarina-run.ts');

const MERGED = v.object({
  campaigns: v.array(
    v.object({
      name: v.string(),
      suites: v.array(v.object({ tests: v.array(v.object({ screenshots: v.array(v.object({ path: v.string() })) })) })),
    }),
  ),
});

describe('the example’s Ocarina run', () => {
  let root = '';

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'ocarina-run-'));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  const report = (folder: string, status: string, started: string, finished: string): string => {
    const ocarina = join(root, 'reports', folder, 'ocarina');
    const picture = join(ocarina, 'screenshots', 'a.png');

    mkdirSync(join(ocarina, 'runs'), { recursive: true });
    mkdirSync(join(ocarina, 'screenshots'), { recursive: true });
    writeFileSync(picture, folder);
    writeFileSync(join(ocarina, 'runs', 'latest.json'), '{"run_id":"x"}');
    writeFileSync(
      join(ocarina, 'runs', 'x.json'),
      JSON.stringify({
        schema_version: 1,
        run: { run_id: 'x', started_at: started, finished_at: finished, browser: 'chromium' },
        campaigns: [
          {
            name: 'Readers',
            suites: [
              {
                name: 'Pages',
                tests: [{ name: 'Home', status, screenshots: [{ path: '../screenshots/a.png', step: 1 }] }],
              },
            ],
          },
        ],
      }),
    );

    return picture;
  };

  const merge = (): string =>
    execFileSync(
      process.execPath,
      [SCRIPT, 'merge', '--from', join(root, 'reports'), '--run', '42', '--out', join(root, 'out')],
      { encoding: 'utf8' },
    );

  it('makes one run of every configuration, named, dated and counted, its pictures still found', () => {
    const linux = report('example-report-ubuntu-latest-0', 'passed', '2026-12-30T10:00:00Z', '2026-12-30T10:00:30Z');
    const windows = report('example-report-windows-latest-1', 'failed', '2026-12-30T10:01:00Z', '2026-12-30T10:02:00Z');

    merge();

    const manifests = join(root, 'out', 'manifests');
    const merged: unknown = JSON.parse(readFileSync(join(manifests, 'run-42.json'), 'utf8'));
    const { campaigns } = v.parse(MERGED, merged);

    expect(merged).toMatchObject({
      run: {
        run_id: 'run-42',
        browser: 'chromium',
        started_at: '2026-12-30T10:00:00.000Z',
        finished_at: '2026-12-30T10:02:00.000Z',
        duration_s: 120,
      },
    });
    expect(campaigns.map(({ name }) => name)).toEqual(['Linux: Readers', 'Windows, Cache Components: Readers']);
    expect(campaigns.map(({ suites }) => resolve(manifests, suites[0]?.tests[0]?.screenshots[0]?.path ?? ''))).toEqual([
      linux,
      windows,
    ]);
    expect(JSON.parse(readFileSync(join(root, 'out', 'summary.json'), 'utf8'))).toEqual({
      stats: { passed: 1, failed: 1, skipped: 0 },
    });
  });

  it('writes nothing when no configuration ran a test', () => {
    mkdirSync(join(root, 'reports', 'example-report-ubuntu-latest-0'), { recursive: true });

    expect(merge()).toContain('No Ocarina run to publish');
    expect(() => readFileSync(join(root, 'out', 'summary.json'))).toThrow('ENOENT');
  });

  it('squeezes each picture once, under its name and at its size', async () => {
    const dir = join(root, 'screenshots');
    const file = join(dir, 'a.png');
    const noise = Buffer.from(Array.from({ length: 64 * 64 * 3 }, (_, i) => (i * 7919) % 256));

    mkdirSync(dir);
    await sharp(noise, { raw: { width: 64, height: 64, channels: 3 } })
      .png()
      .toFile(file);

    await expect(squeeze(root)).resolves.toMatchObject({ count: 1 });

    const once = readFileSync(file);

    await expect(sharp(once).metadata()).resolves.toMatchObject({ format: 'png', width: 64, height: 64 });
    await expect(squeeze(root)).resolves.toEqual({ count: 0, before: 0, after: 0 });
    expect(readFileSync(file)).toEqual(once);
  });
});
