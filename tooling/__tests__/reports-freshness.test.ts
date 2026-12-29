import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  collectExpectedSite,
  formatFreshnessReport,
  verifyDeployedReports,
  type FetchLike,
} from '../reports-freshness.ts';

const tempDirs: string[] = [];

const EXPECTED_META = JSON.stringify({
  family: 'arch-graphs',
  title: 'Graphs',
  published: '2026-12-20T18:00:00Z',
  run: { number: '12', url: 'https://github.com/mojo-molotov/figatellultimate/actions/runs/12' },
  commit: { sha: 'abc1234', url: 'https://github.com/mojo-molotov/figatellultimate/commit/abc1234' },
});

function createFixtureSite(): string {
  const dir = mkdtempSync(join(tmpdir(), 'fig-reports-fresh-'));

  tempDirs.push(dir);
  mkdirSync(join(dir, '_history'), { recursive: true });
  mkdirSync(join(dir, 'arch-graphs', 'files'), { recursive: true });

  writeFileSync(join(dir, 'index.html'), '<h1>Index of /figatellultimate/</h1>', 'utf8');
  writeFileSync(join(dir, 'arch-graphs', 'index.html'), '<h1>Graphs #12</h1>', 'utf8');
  writeFileSync(join(dir, 'arch-graphs', 'files', 'graphs.json'), '{"nodes":4}', 'utf8');
  writeFileSync(join(dir, '_history', 'arch-graphs.json'), EXPECTED_META, 'utf8');

  return dir;
}

const okResponse = (body: string, status = 200): Promise<Response> => Promise.resolve(new Response(body, { status }));
const noopSleep = (): Promise<void> => Promise.resolve();

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();

    if (dir !== undefined) rmSync(dir, { recursive: true, force: true });
  }
});

describe('reports-freshness', () => {
  it('collects root HTML, family metadata provenance, HTML, and representative raw assets', () => {
    const siteDir = createFixtureSite();
    const expected = collectExpectedSite(siteDir);

    expect(expected.rootHtmlSha256).toBeDefined();
    expect(expected.families).toHaveLength(1);
    expect(expected.families[0]).toMatchObject({
      family: 'arch-graphs',
      provenance: {
        published: '2026-12-20T18:00:00Z',
        runNumber: '12',
        commitSha: 'abc1234',
      },
    });
    expect(expected.families[0]?.assets.map((asset) => asset.relativePath)).toEqual(['arch-graphs/files/graphs.json']);
  });

  it('samples the newest run of a family that keeps several, by number and not by name', () => {
    const siteDir = createFixtureSite();

    for (const run of ['9', '10']) {
      mkdirSync(join(siteDir, 'load', 'runs', run, 'files'), { recursive: true });
      writeFileSync(join(siteDir, 'load', 'runs', run, 'files', 'load-test.json'), `{"run":${run}}`, 'utf8');
    }

    writeFileSync(join(siteDir, 'load', 'index.html'), '<h1>Load test #10</h1>', 'utf8');

    const load = collectExpectedSite(siteDir).families.find(({ family }) => family === 'load');

    expect(load?.assets.map((asset) => asset.relativePath)).toEqual(['load/runs/10/files/load-test.json']);
  });

  it('passes immediately with cache-busting query and no-cache header when live site matches', async () => {
    const siteDir = createFixtureSite();
    const seenUrls: string[] = [];
    const seenHeaders: (HeadersInit | undefined)[] = [];

    const fetchImpl: FetchLike = (url, init) => {
      seenUrls.push(url);
      seenHeaders.push(init?.headers);

      if (url.includes('/_history/arch-graphs.json')) {
        return okResponse(
          JSON.stringify({
            family: 'arch-graphs',
            title: 'Graphs',
            published: '2026-12-20T18:00:00Z',
            run: { number: '12', url: 'https://github.com/mojo-molotov/figatellultimate/actions/runs/12' },
            commit: { sha: 'abc1234', url: 'https://github.com/mojo-molotov/figatellultimate/commit/abc1234' },
          }),
        );
      }

      if (url.includes('/arch-graphs/files/graphs.json')) return okResponse('{"nodes":4}');

      if (url.includes('/arch-graphs/index.html')) return okResponse('<h1>Graphs #12</h1>');

      return okResponse('<h1>Index of /figatellultimate/</h1>');
    };

    const result = await verifyDeployedReports({
      baseUrl: 'https://mojo-molotov.github.io/figatellultimate',
      siteDir,
      attempts: 3,
      delayMs: 10,
      fetchImpl,
      sleepImpl: noopSleep,
    });

    expect(result).toEqual({ ok: true, attempts: 1, failures: [] });
    expect(seenUrls.every((url) => url.includes('fresh='))).toBe(true);
    expect(seenHeaders.every((headers) => headers !== undefined)).toBe(true);
    expect(formatFreshnessReport(result)).toContain('match the assembled snapshot and provenance');
  });

  it('retries across transient Pages propagation delay until stale content converges', async () => {
    const siteDir = createFixtureSite();
    let attempt = 0;

    const sleepImpl = vi.fn(() => {
      attempt += 1;

      return Promise.resolve();
    });

    const fetchImpl: FetchLike = (url) => {
      const stale = attempt === 0;

      if (url.includes('/_history/arch-graphs.json')) {
        return okResponse(
          stale
            ? JSON.stringify({
                family: 'arch-graphs',
                title: 'Graphs',
                published: '2026-12-19T18:00:00Z',
                run: { number: '11', url: 'https://example.com/run' },
                commit: { sha: '0000000', url: 'https://example.com/commit' },
              })
            : EXPECTED_META,
        );
      }

      if (url.includes('/arch-graphs/files/graphs.json')) return okResponse(stale ? '{"nodes":3}' : '{"nodes":4}');

      if (url.includes('/arch-graphs/index.html'))
        return okResponse(stale ? '<h1>Graphs #11</h1>' : '<h1>Graphs #12</h1>');

      return okResponse(stale ? '<h1>Old</h1>' : '<h1>Index of /figatellultimate/</h1>');
    };

    const result = await verifyDeployedReports({
      baseUrl: 'https://mojo-molotov.github.io/figatellultimate/',
      siteDir,
      attempts: 3,
      delayMs: 5,
      fetchImpl,
      sleepImpl,
    });

    expect(result).toEqual({ ok: true, attempts: 2, failures: [] });
    expect(sleepImpl).toHaveBeenCalledTimes(1);
    expect(formatFreshnessReport(result)).toContain('after 2 attempts');
  });

  it('fails with family, expected provenance, and served provenance on persistent mismatch or HTTP error', async () => {
    const siteDir = createFixtureSite();

    const fetchImpl: FetchLike = (url) => {
      if (url.includes('/_history/arch-graphs.json')) {
        return okResponse(
          JSON.stringify({
            family: 'arch-graphs',
            title: 'Graphs',
            published: '2026-12-19T18:00:00Z',
            run: { number: '11', url: 'https://example.com/run' },
            commit: { sha: 'old9999', url: 'https://example.com/commit' },
          }),
        );
      }

      if (url.includes('/arch-graphs/files/graphs.json')) return okResponse('missing', 404);

      if (url.includes('/arch-graphs/index.html')) return okResponse('<h1>Graphs #11</h1>');

      return okResponse('<h1>Index of /figatellultimate/</h1>');
    };

    const result = await verifyDeployedReports({
      baseUrl: 'https://mojo-molotov.github.io/figatellultimate',
      siteDir,
      attempts: 2,
      delayMs: 0,
      fetchImpl,
      sleepImpl: noopSleep,
    });

    expect(result.ok).toBe(false);
    expect(result.attempts).toBe(2);

    const metaFailure = result.failures.find((item) => item.family === 'arch-graphs' && item.kind === 'metadata');
    const htmlFailure = result.failures.find((item) => item.family === 'arch-graphs' && item.kind === 'html');
    const httpFailure = result.failures.find((item) => item.family === 'arch-graphs' && item.kind === 'http');

    expect(metaFailure?.expected).toContain('run=12, commit=abc1234');
    expect(metaFailure?.served).toContain('run=11, commit=old9999');
    expect(htmlFailure).toBeDefined();
    expect(httpFailure?.served).toBe('HTTP 404');

    const formatted = formatFreshnessReport(result);

    expect(formatted).toContain('[arch-graphs] metadata');
    expect(formatted).toContain(' | expected: ');
    expect(formatted).not.toContain('\u2014');
    expect(formatted).toContain('run=12, commit=abc1234');
    expect(formatted).toContain('run=11, commit=old9999');
  });
});
