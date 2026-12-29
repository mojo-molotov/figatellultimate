/**
 * A check that read nothing never says that all is well: a wrong folder, or a build that did not run, is an error with
 * its reason. Every tool that reads a folder it is given and ends on "none found" has its rows here.
 */
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { join, resolve } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const files = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));
const folder = files.basePath;

// Files are there, none of the kind the tools read.
beforeAll(() => files.create('fr.ts', 'export default {};'));

afterAll(() => files.cleanup());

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

  it.each(['1', '0', '-3', '2.5'])(
    'similarity-check.mts explains a passage of %s words instead of crashing',
    (size) => {
      const draft = ['--draft', join(folder, 'fr.ts'), '--source', join(folder, 'fr.ts')];

      const { status, stderr } = run('../.claude/skills/backlog-authoring/scripts/similarity-check.mts', [
        ...draft,
        `--shingle-size=${size}`,
      ]);

      expect([status, stderr]).toEqual([1, expect.stringMatching(/^--shingle-size is .*2 at least/)]);
    },
  );

  it('a second catalog is enough to compare', async () => {
    await files.create('en.json', '{"home":"Home"}');
    await files.create('fr.json', '{}');

    const { status, stdout } = run('translations-report.ts', ['--dir', folder]);

    expect(status).toBe(0);
    expect(stdout).toContain('`home`: missing fr');
  });
});
