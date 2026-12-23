/**
 * A check that read nothing never says that all is well: a wrong folder, or a build that did not run, is an error with
 * its reason. Every tool that reads a folder it is given and ends on "none found" has its rows here.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

let folder = '';

beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), 'figatellultimate-nothing-'));
  // Files are there, none of the kind the tools read.
  writeFileSync(join(folder, 'fr.ts'), 'export default {};');
});

afterAll(() => {
  rmSync(folder, { recursive: true, force: true });
});

const run = (tool: string, args: readonly string[]) =>
  spawnSync(process.execPath, [resolve(import.meta.dirname, '..', tool), ...args], { encoding: 'utf8' });

describe('a check that read nothing', () => {
  it.each([
    ['translations-report.ts', (dir: string) => ['--dir', dir]],
    ['reports-links.ts', (dir: string) => [dir]],
    ['reports-links.ts', (dir: string) => [join(dir, 'missing')]],
    ['content-lint.ts', (dir: string) => [dir]],
    ['reports-freshness.ts', (dir: string) => ['--site', dir, '--url', 'http://localhost:9', '--attempts', '1']],
  ])('%s says so and fails', (tool, args) => {
    const { status, stdout, stderr } = run(tool, args(folder));

    expect({ status, stdout }).toEqual({ status: 1, stdout: '' });
    expect(stderr).toMatch(/nothing (?:to compare|was checked)|No Markdown file/);
  });

  it('a second catalog is enough to compare', () => {
    writeFileSync(join(folder, 'en.json'), '{"home":"Home"}');
    writeFileSync(join(folder, 'fr.json'), '{}');

    const { status, stdout } = run('translations-report.ts', ['--dir', folder]);

    expect(status).toBe(0);
    expect(stdout).toContain('`home`: missing fr');
  });
});
