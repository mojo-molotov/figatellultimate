import { execFileSync, spawn } from 'node:child_process';
import { cpSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { DASHBOARD_FAMILIES } from '../dashboards/index.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const ASSEMBLE = join(ROOT, '.github', 'actions', 'reports-publish', 'assemble.sh');
const PUBLISH = join(ROOT, '.github', 'actions', 'reports-publish', 'publish.sh');
const roots: string[] = [];

function temporaryDirectory(): string {
  const root = mkdtempSync(join(tmpdir(), 'reports-publish-'));

  roots.push(root);

  return root;
}

function write(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function git(cwd: string, args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

function publish(
  root: string,
  remote: string,
  family: string,
  run: string,
  branch = `reports/${family}`,
): Promise<void> {
  const cwd = join(root, `publish-${family}-${run}`);

  write(join(cwd, '.publication', family, 'index.html'), `${family} run ${run}`);
  write(
    join(cwd, '.publication', '_history', `${family}.json`),
    JSON.stringify({ family, title: family, run: { number: run, url: `https://example.test/${run}` } }),
  );

  return new Promise((resolve, reject) => {
    const child = spawn('bash', [PUBLISH, `file://${remote}`], {
      cwd,
      env: { ...process.env, BRANCH: branch, FAMILY: family, RUN_NUMBER: run, GIT_CONFIG_GLOBAL: '/dev/null' },
      stdio: 'pipe',
    });

    let output = '';

    child.stdout.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.stderr.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${family} publication exited with ${String(code)}:\n${output}`));
    });
  });
}

describe('reports publication', () => {
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
  });

  it('offers only the environments of each test matrix and keeps both matrices locally', () => {
    const environments = (family: string) =>
      execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '--eval',
          "import report from './allurerc.mjs'; console.log(Object.keys(report.environments).sort().join(','))",
        ],
        { cwd: ROOT, encoding: 'utf8', env: { ...process.env, FAMILY: family } },
      )
        .trim()
        .split(',');

    const ci = ['linux-node-24', 'linux-node-26', 'win32-node-24', 'win32-node-26'];
    const macos = ['darwin-node-24', 'darwin-node-26'];

    expect(environments('ci')).toEqual(ci);
    expect(environments('macos')).toEqual(macos);
    expect(environments('')).toEqual([...macos, ...ci]);
  });

  it('adds the structured counts of distinct matrix artifacts', () => {
    const root = temporaryDirectory();

    write(join(root, 'example-report-ubuntu', 'results.json'), '{"passed":3}');
    write(join(root, 'example-report-windows', 'results.json'), '{"passed":1,"failed":1,"skipped":1}');
    write(join(root, 'example-report-windows', 'browse.json'), '{"passed":100}');
    write(join(root, 'example-report-ubuntu', 'report.md'), '| Criterion | ✓ |');

    const output = execFileSync(
      process.execPath,
      [join(ROOT, 'tooling', 'reports-index.ts'), 'merge-counts', '--dir', root],
      { encoding: 'utf8' },
    );

    expect(JSON.parse(output)).toEqual({ passed: 4, failed: 1, skipped: 1 });
  });

  it('shows the newest Markdown run at the root, its files left in its own folder, including when a run is retried', () => {
    const root = temporaryDirectory();
    const site = join(root, 'site');
    const family = join(site, 'example');

    const page = (
      run: string,
      label: string,
      file: string,
      counts: { readonly passed?: number; readonly failed?: number; readonly skipped?: number },
    ): void => {
      const source = join(root, label);
      const markdown = join(source, 'report.md');
      const results = join(source, 'results.json');
      const assets = join(source, 'assets');

      write(
        markdown,
        `# ${label}\n\n| Detailed criterion | Result |\n| --- | --- |\n| check | ✖ |\n\n[Audit](files/${file})\n`,
      );
      write(results, JSON.stringify(counts));
      write(join(assets, file), label);
      execFileSync(
        process.execPath,
        [
          join(ROOT, 'tooling', 'reports-index.ts'),
          'page',
          '--family',
          'example',
          '--site',
          site,
          '--dir',
          family,
          '--title',
          'Example',
          '--markdown',
          markdown,
          '--counts',
          results,
          '--assets',
          assets,
        ],
        {
          env: {
            ...process.env,
            GITHUB_REPOSITORY: 'owner/repo',
            GITHUB_RUN_ID: `123${run}`,
            GITHUB_RUN_NUMBER: run,
            GITHUB_SHA: label,
          },
        },
      );
    };

    page('12', 'Newer', 'original.html', { passed: 2, skipped: 1 });
    page('11', 'Older', 'older.html', { failed: 1 });
    expect(readFileSync(join(family, 'index.html'), 'utf8')).toContain('Newer');
    // The root links them there: a copy beside its page would publish them twice.
    expect(readFileSync(join(family, 'index.html'), 'utf8')).toContain('runs/12/files/original.html');
    expect(readFileSync(join(family, 'runs', '12', 'files', 'original.html'), 'utf8')).toBe('Newer');
    expect(existsSync(join(family, 'files'))).toBe(false);
    expect(JSON.parse(readFileSync(join(site, '_history', 'example.json'), 'utf8'))).toMatchObject({
      counts: { passed: 2, skipped: 1 },
      run: { number: '12' },
      commit: { sha: 'Newer' },
    });

    page('12', 'Retried', 'replacement.html', { passed: 3 });
    expect(readFileSync(join(family, 'runs', '12', 'files', 'replacement.html'), 'utf8')).toBe('Retried');
    expect(existsSync(join(family, 'runs', '12', 'files', 'original.html'))).toBe(false);

    // Passing `--keep 1` keeps only the latest run at root, removes `runs/`, and omits "Previous runs".
    const latestMd = join(root, 'latest.md');
    const latestAssets = join(root, 'latest-assets');

    mkdirSync(latestAssets, { recursive: true });
    writeFileSync(latestMd, '# Benchmarks\n\nLatest only\n');
    writeFileSync(join(latestAssets, 'benchmark.json'), '{"ok":true}');
    execFileSync(
      process.execPath,
      [
        join(ROOT, 'tooling', 'reports-index.ts'),
        'page',
        '--site',
        site,
        '--family',
        'example',
        '--title',
        'Example',
        '--frequency',
        'manual',
        '--markdown',
        latestMd,
        '--dir',
        family,
        '--keep',
        '1',
        '--assets',
        latestAssets,
      ],
      {
        env: {
          ...process.env,
          GITHUB_REPOSITORY: 'owner/repo',
          GITHUB_RUN_ID: '12313',
          GITHUB_RUN_NUMBER: '13',
          GITHUB_SHA: 'LatestOnly',
        },
      },
    );

    const html = readFileSync(join(family, 'index.html'), 'utf8');

    expect(html).toContain('Latest only');
    expect(html).not.toContain('Previous runs');
    expect(readFileSync(join(family, 'files', 'benchmark.json'), 'utf8')).toBe('{"ok":true}');
    expect(() => readFileSync(join(family, 'runs', '12', 'index.html'))).toThrow();

    // The folder is emptied first: never the one the command runs from, whether named or left out.
    for (const folder of [[], ['--dir', '.'], ['--dir', '..']])
      expect(() =>
        execFileSync(
          process.execPath,
          [join(ROOT, 'tooling', 'reports-index.ts'), 'page', '--markdown', latestMd, '--keep', '1', ...folder],
          { cwd: latestAssets, stdio: 'pipe' },
        ),
      ).toThrow('--dir');

    expect(readFileSync(join(latestAssets, 'benchmark.json'), 'utf8')).toBe('{"ok":true}');
  });

  it('publishes simultaneous families independently and assembles their current branches', async () => {
    const root = temporaryDirectory();
    const remote = join(root, 'remote.git');

    git(root, ['init', '--bare', '--quiet', remote]);
    // Each push kept as its own pack: as loose files, two pushes write their common object at the same path at once,
    // which Windows refuses.
    git(remote, ['config', 'receive.unpackLimit', '1']);

    await Promise.all([
      publish(root, remote, 'browsers', '48'),
      publish(root, remote, 'ci', '525'),
      publish(root, remote, 'load', '38'),
    ]);

    for (const branch of ['reports/browsers', 'reports/ci', 'reports/load']) {
      const vercel = git(root, ['--git-dir', remote, 'show', `${branch}:examples/next/vercel.json`]);

      expect(JSON.parse(vercel)).toEqual({ git: { deploymentEnabled: false } });
    }

    const ciRevision = git(root, ['ls-remote', `file://${remote}`, 'refs/heads/reports/ci']);

    await publish(root, remote, 'browsers', '49');

    expect(git(root, ['ls-remote', `file://${remote}`, 'refs/heads/reports/ci'])).toBe(ciRevision);

    const site = join(root, 'site');

    mkdirSync(join(site, 'tooling'), { recursive: true });
    cpSync(join(ROOT, 'tooling', 'reports-index.ts'), join(site, 'tooling', 'reports-index.ts'));
    cpSync(join(ROOT, 'tooling', 'image-viewer.ts'), join(site, 'tooling', 'image-viewer.ts'));
    cpSync(join(ROOT, 'tooling', 'lighthouse-history.ts'), join(site, 'tooling', 'lighthouse-history.ts'));
    cpSync(join(ROOT, 'tooling', 'lighthouse-images.ts'), join(site, 'tooling', 'lighthouse-images.ts'));
    cpSync(join(ROOT, 'tooling', 'report-digests.ts'), join(site, 'tooling', 'report-digests.ts'));
    cpSync(join(ROOT, 'tooling', 'report-shell.ts'), join(site, 'tooling', 'report-shell.ts'));
    cpSync(join(ROOT, 'tooling', 'report-motion.ts'), join(site, 'tooling', 'report-motion.ts'));
    cpSync(join(ROOT, 'tooling', 'report-theme.ts'), join(site, 'tooling', 'report-theme.ts'));
    cpSync(join(ROOT, 'tooling', 'roadmap.ts'), join(site, 'tooling', 'roadmap.ts'));
    cpSync(join(ROOT, 'tooling', 'sizes.ts'), join(site, 'tooling', 'sizes.ts'));
    cpSync(join(ROOT, 'tooling', 'dashboards'), join(site, 'tooling', 'dashboards'), { recursive: true });
    cpSync(join(ROOT, 'tooling', 'assets'), join(site, 'tooling', 'assets'), { recursive: true });

    const assembled = execFileSync('bash', [ASSEMBLE, `file://${remote}`, 'browsers', 'ci', 'load', 'example'], {
      cwd: site,
      encoding: 'utf8',
    });

    expect(assembled).toContain('Assembled Pages site budget:');
    expect(assembled).toContain('Total:');
    expect(readFileSync(join(site, '.site', 'browsers', 'index.html'), 'utf8')).toBe('browsers run 49');
    expect(readFileSync(join(site, '.site', 'ci', 'index.html'), 'utf8')).toBe('ci run 525');
    expect(readFileSync(join(site, '.site', 'load', 'index.html'), 'utf8')).toBe('load run 38');
    expect(readFileSync(join(site, '.site', 'index.html'), 'utf8')).toContain('href="browsers/"');
    expect(readFileSync(join(site, '.site', 'index.html'), 'utf8')).toContain('href="ci/"');
    expect(readFileSync(join(site, '.site', 'index.html'), 'utf8')).toContain('href="load/"');
    expect(readFileSync(join(site, '.site', 'index.html'), 'utf8')).not.toContain('href="example/"');

    // Every dashboard of the menu answers: those never published say so, and those published keep their report.
    for (const family of DASHBOARD_FAMILIES) {
      const page = readFileSync(join(site, '.site', family, 'index.html'), 'utf8');

      expect(page.includes('Nothing has been generated yet')).toBe(family !== 'load');
    }

    // One list for a program: each report's page, and its data for a dashboard (an Allure report has its own format).
    const list: unknown = JSON.parse(readFileSync(join(site, '.site', 'reports.json'), 'utf8'));

    expect(list).toHaveProperty(
      'reports',
      expect.arrayContaining([{ family: 'arch-graphs', page: 'arch-graphs/', data: 'arch-graphs/data.json' }]),
    );
    expect(readFileSync(join(site, '.site', 'arch-graphs', 'data.json'), 'utf8')).toContain(
      'gh workflow run graphs.yml',
    );

    const rootDigest: unknown = JSON.parse(readFileSync(join(site, '.site', 'reports-digest.json'), 'utf8'));

    expect(rootDigest).toMatchObject({ schema: 'digest-index/v1' });

    // The index's tile is published beside it, byte for byte.
    expect(readFileSync(join(site, '.site', 'reports-tile.avif'))).toEqual(
      readFileSync(join(ROOT, 'tooling', 'assets', 'reports-tile.avif')),
    );

    expect(() =>
      execFileSync('bash', [ASSEMBLE, `file://${remote}`, 'browsers', 'ci', 'load'], {
        cwd: site,
        env: { ...process.env, PAGES_MAX_BYTES: '10' },
        encoding: 'utf8',
        stdio: 'pipe',
      }),
    ).toThrow();
  });

  it('publishes a standalone report at its family route while keeping raw assets', () => {
    const action = readFileSync(join(ROOT, '.github', 'actions', 'reports-publish', 'action.yml'), 'utf8');
    const workflow = readFileSync(join(ROOT, '.github', 'workflows', 'benchmarks.yml'), 'utf8');

    expect(action).toContain('standalone-dir:');
    expect(action).toContain('standalone-name:');
    expect(action).toContain('cp -R "$STANDALONE_DIR" ".allure-reports/$FAMILY/$STANDALONE_NAME"');
    expect(workflow).toContain('extra-name: files');
    expect(workflow).toContain('standalone-dir: benchmark-report/report');
    expect(workflow).toContain('standalone-name: report');
  });

  it('retains ten scalar benchmark points and only the latest set of profiles', () => {
    const site = temporaryDirectory();
    const dir = join(site, 'benchmarks');
    const assets = join(site, 'input');
    const md = join(site, 'report.md');
    const history = join(dir, 'files', 'benchmark-history.json');

    const page = (run: number, ms: number): void => {
      rmSync(assets, { recursive: true, force: true });
      write(join(assets, 'profiles', `${String(run)}.json`), 'private profile contents');
      write(join(assets, 'speedscope', 'index.html'), String(run));
      write(
        join(assets, 'benchmark.json'),
        JSON.stringify({
          workload: { posts: 2500 },
          measurements: [
            { label: 'figatellultimate build', timing: { medianMs: ms }, samples: ['raw samples'], peakPssBytes: 1234 },
          ],
          profiles: [{ path: 'profiles/large.json' }],
        }),
      );
      execFileSync(
        process.execPath,
        [
          join(ROOT, 'tooling', 'reports-index.ts'),
          'page',
          '--site',
          site,
          '--family',
          'benchmarks',
          '--title',
          'Benchmarks',
          '--dir',
          dir,
          '--assets',
          assets,
          '--markdown',
          md,
          '--keep',
          '1',
        ],
        {
          env: {
            ...process.env,
            GITHUB_REPOSITORY: 'owner/repo',
            GITHUB_SHA: 'abc',
            GITHUB_RUN_NUMBER: String(run),
            GITHUB_RUN_ID: String(run),
          },
        },
      );
    };

    write(md, '# Benchmarks');
    page(1, 100);
    expect(readFileSync(join(dir, 'index.html'), 'utf8')).not.toContain('id="tab-trends"');
    page(2, 200);
    expect(readFileSync(join(dir, 'index.html'), 'utf8')).toContain('id="tab-trends"');
    expect(JSON.parse(readFileSync(history, 'utf8'))).toMatchObject([
      { run: '1', coldMs: 100 },
      { run: '2', coldMs: 200 },
    ]);

    const index = join(dir, 'index.html');
    const expected = readFileSync(index, 'utf8');

    // Its date, published with one run kept, then the same once the site is assembled.
    expect(expected).toMatch(/Run of <time datetime="\d{4}-[^"]+">\d{4}-\d\d-\d\d \d\d:\d\d \(UTC\)<\/time>/);
    const scaffold = join(site, 'scaffolding');
    const metadata = JSON.stringify({ title: 'Scaffolding', run: { number: '52', url: 'https://example.test/52' } });

    write(index, 'Old benchmark layout');
    const original = join(site, 'original.html');

    linkSync(index, original);
    write(join(site, '_history', 'scaffolding.json'), metadata);
    write(join(scaffold, 'index.html'), 'Old filter layout');
    write(join(scaffold, 'runs', '52', 'report.md'), '# Scaffolding: Bun\n\n- package manager: bun 1.2.22\n');
    write(join(scaffold, 'runs', '51', 'report.md'), '# Scaffolding: Previous');
    execFileSync(process.execPath, [join(ROOT, 'tooling', 'reports-index.ts'), 'index', '--site', site]);

    expect(readFileSync(index, 'utf8')).toBe(expected);
    expect(readFileSync(original, 'utf8')).toBe('Old benchmark layout');
    expect(readFileSync(join(site, '_history', 'scaffolding.json'), 'utf8')).toBe(metadata);
    const refreshed = readFileSync(join(scaffold, 'index.html'), 'utf8');

    expect(refreshed).toContain('controls sc-filters');
    expect(refreshed).toContain('bun');
    expect(refreshed).toContain('href="runs/51/"');

    const previous = Array.from({ length: 11 }, (_, i) => ({
      run: String(i + 1),
      published: '2026-01-02T00:00:00Z',
      posts: 2500,
      coldMs: 300,
      samples: ['drop me'],
    }));

    write(history, JSON.stringify(previous));

    page(11, 450);
    const raw = readFileSync(history, 'utf8');
    const snapshots: unknown = JSON.parse(raw);

    expect(snapshots).toHaveLength(10);
    expect(snapshots).toContainEqual(
      expect.objectContaining({ run: '11', coldMs: 450, nextMs: null, peakBytes: 1234 }),
    );
    expect(raw).not.toMatch(/samples|profiles|speedscope|"run":"1"/);
    expect(raw.length).toBeLessThan(2500);
    expect(readFileSync(join(dir, 'files', 'profiles', '11.json'), 'utf8')).toContain('profile contents');
    expect(() => readFileSync(join(dir, 'files', 'profiles', '2.json'))).toThrow();
    expect(() => readFileSync(join(dir, 'runs', '10', 'index.html'))).toThrow();
  });

  it('publishes interactive dashboards without emitting markdown.html and deletes stale markdown.html', () => {
    const root = temporaryDirectory();
    const site = join(root, 'site');
    const dir = join(site, 'roadmap');
    const md = join(root, 'roadmap.md');

    write(
      md,
      '| Milestone | Summary | Progress | Remaining |\n| --- | --- | --- | ---: |\n| [Core](https://example.test/m1) | Ship core | `████` 2 / 4 (50%) | 2 open |\n',
    );
    write(join(dir, 'markdown.html'), 'stale legacy markdown page');
    const previous = join(dir, 'runs', '1');

    write(join(previous, 'report.md'), readFileSync(md, 'utf8').replace('Ship core', 'Earlier goal'));
    write(join(previous, 'markdown.html'), 'old run');
    write(
      join(previous, 'meta.json'),
      JSON.stringify({ title: 'Roadmap', published: '2026-01-02T03:04:05.000Z', run: { number: '1' } }),
    );

    execFileSync(
      process.execPath,
      [
        join(ROOT, 'tooling', 'reports-index.ts'),
        'page',
        '--site',
        site,
        '--family',
        'roadmap',
        '--title',
        'Roadmap',
        '--markdown',
        md,
        '--dir',
        dir,
        '--keep',
        '2',
      ],
      {
        env: {
          ...process.env,
          GITHUB_REPOSITORY: 'owner/repo',
          GITHUB_RUN_ID: '9001',
          GITHUB_RUN_NUMBER: '2',
          GITHUB_SHA: 'abc123',
        },
      },
    );

    const indexHtml = readFileSync(join(dir, 'index.html'), 'utf8');

    const oldHtml = readFileSync(join(previous, 'index.html'), 'utf8');

    expect(oldHtml).toContain('data-dash-app');
    expect(oldHtml).toContain('Earlier goal');
    expect(oldHtml).toContain('href="../../../"');
    expect(() => readFileSync(join(previous, 'markdown.html'))).toThrow();
    expect(indexHtml).toContain('Ship core');
    expect(indexHtml).toContain('Roadmap');
    // Each run's data beside its page, the newest's leading to the previous one's.
    expect(readFileSync(join(previous, 'data.json'), 'utf8')).toContain('Earlier goal');
    expect(JSON.parse(readFileSync(join(dir, 'data.json'), 'utf8'))).toMatchObject({
      family: 'roadmap',
      run: '2',
      previousRuns: [{ name: '1', data: 'runs/1/data.json' }],
    });
    // An older run leads to the newest, which says nothing of the kind, not even at its own `runs/` address.
    expect(
      oldHtml.match(/href="\.\.\/\.\.\/"><span>This is not the latest run\.<\/span> <strong>Open the latest report</g),
    ).toHaveLength(2);
    // Each page says when its own run was, the newest as the older one.
    expect(oldHtml).toContain('Run of <time datetime="2026-01-02T03:04:05.000Z">2026-01-02 03:04 (UTC)</time>');
    expect(indexHtml).toMatch(/Run of <time datetime="(?!2026-01-02T03)\d{4}-[^"]+">/);
    expect(readFileSync(join(dir, 'runs', '2', 'index.html'), 'utf8')).toContain('<span class="run-tag">#2</span>');
    expect(readFileSync(join(dir, 'runs', '2', 'index.html'), 'utf8')).not.toContain('is not the latest');
    expect(indexHtml).not.toContain('is not the latest');
    expect(indexHtml).not.toContain('markdown.html');
    expect(() => readFileSync(join(dir, 'markdown.html'))).toThrow();
  });

  it('sets Allure historyLimit to 1 for the ci family and keeps 3 for smaller families', () => {
    const readLimit = (family: string): number => {
      const output = execFileSync(
        process.execPath,
        ['-e', "import('./allurerc.mjs').then((m) => process.stdout.write(String(m.default.historyLimit)))"],
        { cwd: ROOT, env: { ...process.env, FAMILY: family }, encoding: 'utf8' },
      );

      return Number(output);
    };

    expect(readLimit('ci')).toBe(1);
    expect(readLimit('browsers')).toBe(3);
  });
});
