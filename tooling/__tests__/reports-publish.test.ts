import { execFileSync, spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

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

function publish(root: string, remote: string, family: string, run: string): Promise<void> {
  const cwd = join(root, `publish-${family}-${run}`);

  write(join(cwd, '.publication', family, 'index.html'), `${family} run ${run}`);
  write(
    join(cwd, '.publication', '_history', `${family}.json`),
    JSON.stringify({ family, title: family, run: { number: run, url: `https://example.test/${run}` } }),
  );

  return new Promise((resolve, reject) => {
    const child = spawn('bash', [PUBLISH, `file://${remote}`], {
      cwd,
      env: { ...process.env, FAMILY: family, RUN_NUMBER: run },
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

  it('publishes simultaneous families independently and assembles only their current branches', async () => {
    const root = temporaryDirectory();
    const remote = join(root, 'remote.git');

    git(root, ['init', '--bare', '--quiet', remote]);

    await Promise.all([publish(root, remote, 'browsers', '48'), publish(root, remote, 'ci', '525')]);

    for (const family of ['browsers', 'ci']) {
      const vercel = git(root, ['--git-dir', remote, 'show', `allure-reports-${family}:examples/next/vercel.json`]);

      expect(JSON.parse(vercel)).toEqual({ git: { deploymentEnabled: false } });
    }

    const ciRevision = git(root, ['ls-remote', `file://${remote}`, 'refs/heads/allure-reports-ci']);

    await publish(root, remote, 'browsers', '49');

    expect(git(root, ['ls-remote', `file://${remote}`, 'refs/heads/allure-reports-ci'])).toBe(ciRevision);

    const site = join(root, 'site');

    mkdirSync(join(site, 'tooling'), { recursive: true });
    cpSync(join(ROOT, 'tooling', 'reports-index.ts'), join(site, 'tooling', 'reports-index.ts'));
    execFileSync('bash', [ASSEMBLE, `file://${remote}`, 'browsers', 'ci', 'load'], {
      cwd: site,
      encoding: 'utf8',
    });

    expect(readFileSync(join(site, '.site', 'browsers', 'index.html'), 'utf8')).toBe('browsers run 49');
    expect(readFileSync(join(site, '.site', 'ci', 'index.html'), 'utf8')).toBe('ci run 525');
    expect(readFileSync(join(site, '.site', 'index.html'), 'utf8')).toContain('href="browsers/"');
    expect(readFileSync(join(site, '.site', 'index.html'), 'utf8')).toContain('href="ci/"');
    expect(readFileSync(join(site, '.site', 'index.html'), 'utf8')).not.toContain('href="load/"');
  });
});
