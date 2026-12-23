import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

import { announcedBumpsOf, downloadLatest, publishedPackagesOf, reportOf, summaryOf } from '../package-report.ts';

const fs = new FileSystem(join(tmpdir(), `figatellultimate-packages-${String(process.pid)}`));

afterEach(() => fs.cleanup());

/** Writes a package with one entry. */
async function pack(dir: string, manifest: Readonly<Record<string, unknown>>, types: string): Promise<string> {
  const exports = { '.': { types: './dist/index.d.ts', default: './dist/index.js' } };

  await fs.create(`${dir}/package.json`, JSON.stringify({ ...manifest, exports }));
  await fs.create(`${dir}/dist/index.d.ts`, types);
  await fs.create(`${dir}/dist/index.js`, `/* ${types} */`);

  return join(fs.basePath, dir);
}

describe('package report', () => {
  it.each([
    ['0.1.0', 'nothing', '', 'minor'],
    ['0.1.0', 'a patch', "---\n'a': patch\n---", 'minor'],
    ['0.1.0', 'a minor beside a patch', "---\n'a': minor\n'b': patch\n---", undefined],
    ['1.4.0', 'a minor', '---\r\n"a": minor\r\n---', 'major'],
    ['1.4.0', 'a major', '---\na: major\n---', undefined],
  ])(
    'asks for the bump a breaking change of %s needs when the changesets announce %s',
    async (version, _, text, expected) => {
      await pack('packages/a', { name: 'a', version }, 'export {};');
      const published = await pack('npm/a', { name: 'a', version }, 'export declare const gone: 1;');
      const bumps = announcedBumpsOf([text, "---\n'a': patch\n---", '---\n{}\n---'].slice(0, text === '' ? 0 : 3));
      const [report] = reportOf(publishedPackagesOf(join(fs.basePath, 'packages')), () => published, bumps);

      expect(report).toMatchObject({ published: version, changes: [{ name: 'gone', verdict: 'breaking' }] });
      expect(report?.expected).toBe(expected);
      expect(report?.sizes).toMatchObject([{ now: { entry: '.' }, npm: { entry: '.' } }]);
    },
  );

  it('counts as announced the version the changesets already became, before npm has it', async () => {
    await pack('packages/a', { name: 'a', version: '0.2.0' }, 'export {};');
    const published = await pack('npm/a', { name: 'a', version: '0.1.9' }, 'export declare const gone: 1;');
    const packages = publishedPackagesOf(join(fs.basePath, 'packages'));
    const [bare] = reportOf(packages, () => published, new Map());

    expect(bare).toMatchObject({ announced: 'minor', changes: [{ name: 'gone', verdict: 'breaking' }] });
    expect(bare?.expected).toBeUndefined();
    // A later changeset, smaller, takes nothing away.
    expect(reportOf(packages, () => published, new Map([['a', 'patch']]))[0]?.announced).toBe('minor');
  });

  it('leaves private packages out, and shows one npm does not have as new, without a change', async () => {
    await pack('packages/a', { name: 'a', version: '0.0.0' }, 'export declare const fresh: 1;');
    await pack('packages/b', { name: 'b', version: '0.0.0', private: true }, 'export {};');
    const reports = reportOf(publishedPackagesOf(join(fs.basePath, 'packages')), () => undefined, new Map());

    expect(reports).toMatchObject([{ name: 'a', published: undefined, expected: undefined, changes: [] }]);
    expect(summaryOf(reports)).toBe('a: not on npm yet');
  });

  it('takes a package npm does not know as new, and stops on any other failure of npm', async () => {
    const failing = (message: string) => () => Promise.reject(new Error(message));

    expect(await downloadLatest('a', join(fs.basePath, 'x'), failing('npm error code E404'))).toBeUndefined();
    await expect(downloadLatest('a', join(fs.basePath, 'y'), failing('npm error code ENOTFOUND'))).rejects.toThrow(
      'npm could not give a',
    );
  });
});
