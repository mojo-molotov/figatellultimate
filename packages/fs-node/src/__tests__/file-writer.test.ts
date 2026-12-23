import { randomUUID } from 'node:crypto';
import { readdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';

import { GENERATED_HEADER } from '@figatellultimate/core';
import { FileSystem } from '@japa/file-system';
import * as fc from 'fast-check';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createNodeFileWriter } from '../index.js';

const generated = (path: string, body: string) => ({ path, contents: `${GENERATED_HEADER}\n${body}\n` });

let project: FileSystem;
let output: string;

beforeEach(() => {
  project = new FileSystem(join(tmpdir(), `figatellultimate-writer-${randomUUID()}`));
  output = join(project.basePath, '.figatellultimate');
});
afterEach(() => project.cleanup());

describe('createNodeFileWriter', () => {
  it('writes a first generation, creating folders @allure.label.severity:critical', async () => {
    const writer = createNodeFileWriter(output);
    const result = await writer.commit([generated('locales/index.ts', 'a'), generated('blog/entries/en/x.ts', 'b')]);

    expect(result).toEqual({ ok: true, value: { written: 2, removed: 0, unchanged: 0 }, warnings: [] });
    expect(await project.contents('.figatellultimate/blog/entries/en/x.ts')).toBe(`${GENERATED_HEADER}\nb\n`);
  });

  it('does not rewrite unchanged files (their modification time is kept)', async () => {
    const writer = createNodeFileWriter(output);

    await writer.commit([generated('a.ts', 'same')]);
    const before = (await stat(join(output, 'a.ts'))).mtimeMs;

    await new Promise((resolve) => setTimeout(resolve, 20));
    const result = await writer.commit([generated('a.ts', 'same')]);

    expect(result.ok && result.value).toEqual({ written: 0, removed: 0, unchanged: 1 });
    expect((await stat(join(output, 'a.ts'))).mtimeMs).toBe(before);
  });

  it('rewrites changed files and removes obsolete generated ones, with their empty folders (no phony file) @allure.label.severity:critical', async () => {
    const writer = createNodeFileWriter(output);

    await writer.commit([generated('a.ts', '1'), generated('old/entries/x.ts', 'gone')]);
    const result = await writer.commit([generated('a.ts', '2')]);

    expect(result.ok && result.value).toEqual({ written: 1, removed: 1, unchanged: 0 });
    expect(await project.exists('.figatellultimate/old')).toBe(false);
    expect(await project.contents('.figatellultimate/a.ts')).toContain('2');
  });

  // macOS and Windows hold both names for one file: writing the new one would keep the old name on the disk, and
  // removing the old one would remove the new file.
  it.each(['the same contents', 'other contents'])(
    'gives a file its new name when only its case changed, with %s @allure.label.severity:critical',
    async (body) => {
      const writer = createNodeFileWriter(output);
      const others = [generated('blog/other.ts', 'x'), generated('post.ts', 'elsewhere')];

      await writer.commit([generated('blog/Post.ts', 'the same contents'), ...others]);
      const result = await writer.commit([generated('blog/post.ts', body), ...others]);

      expect(result.ok && [result.value.written, result.value.unchanged]).toEqual([1, 2]);
      expect((await readdir(join(output, 'blog'))).sort()).toEqual(['other.ts', 'post.ts']);
      expect(await project.contents('.figatellultimate/blog/post.ts')).toBe(`${GENERATED_HEADER}\n${body}\n`);
    },
  );

  it.each([
    ['blog/Notes/x.ts', 'blog/notes/x.ts'],
    ['blog/notes/x.ts', 'blog/Notes/x.ts'],
  ])(
    'keeps the file of a folder whose name changes only in its case: %s, then %s @allure.label.severity:critical',
    async (before, after) => {
      const writer = createNodeFileWriter(output);

      await writer.commit([generated(before, 'x')]);
      expect((await writer.commit([generated(after, 'x')])).ok).toBe(true);

      expect(await project.contents(`.figatellultimate/${after}`)).toBe(`${GENERATED_HEADER}\nx\n`);
      // One folder, under the name the file system kept.
      expect(await readdir(join(output, 'blog'))).toHaveLength(1);
    },
  );

  // Windows refuses to remove a folder another process is deleting (`EPERM`, returned as a value like any other
  // failure): the race only ends in `ENOENT`, which is skipped, on POSIX systems.
  it.skipIf(process.platform === 'win32')(
    'removes obsolete folders while another writer of the same output removes them too',
    async () => {
      const old = Array.from({ length: 40 }, (_, index) => generated(`old/${String(index)}/entries/x.ts`, 'gone'));

      await createNodeFileWriter(output).commit([generated('a.ts', '1'), ...old]);

      const results = await Promise.all(
        Array.from({ length: 4 }, () => createNodeFileWriter(output).commit([generated('a.ts', '1')])),
      );

      expect(results.filter((result) => !result.ok)).toEqual([]);
      expect(await project.exists('.figatellultimate/old')).toBe(false);
    },
  );

  it('never removes a file it did not generate @allure.label.severity:critical @allure.label.tag:security', async () => {
    await project.create('.figatellultimate/mine.ts', 'export const userFile = true;\n');
    const result = await createNodeFileWriter(output).commit([generated('a.ts', 'x')]);

    expect(result.ok && result.value.removed).toBe(0);
    expect(await project.exists('.figatellultimate/mine.ts')).toBe(true);
  });

  it('accepts a stream of files', async () => {
    async function* files() {
      await Promise.resolve();
      yield generated('a.ts', 'a');
      yield generated('b.ts', 'b');
    }
    const result = await createNodeFileWriter(output).commit(files());

    expect(result.ok && result.value.written).toBe(2);
  });

  it('leaves no temporary file behind', async () => {
    await createNodeFileWriter(output).commit([generated('a.ts', 'a')]);
    const entries = await project.readDir('.figatellultimate');

    expect(entries.map((e) => e.basename)).not.toContainEqual(expect.stringContaining('.tmp'));
  });

  it('never writes outside its output folder, whatever the path: it writes inside or refuses @allure.label.severity:critical @allure.label.tag:security', async () => {
    const segment = fc.constantFrom('a', 'b.ts', '.', '..', '', '\\', '\0', '/');
    const path = fc.array(segment, { minLength: 1, maxLength: 6 }).map((parts) => parts.join('/'));
    let accepted = 0;

    await fc.assert(
      fc.asyncProperty(path, async (candidate) => {
        const target = join(project.basePath, randomUUID());
        const writer = createNodeFileWriter(join(target, 'out'));

        try {
          await writer.commit([generated(candidate, 'x')]);
          accepted += 1;
          expect(relative(resolve(target, 'out'), resolve(target, 'out', candidate)).startsWith('..'), candidate).toBe(
            false,
          );
        } catch (error) {
          expect(error).toBeInstanceOf(TypeError);
        }

        const written = await readdir(target, { recursive: true }).catch(() => []);
        const outside = written.filter((entry) => !`${entry}${sep}`.startsWith(`out${sep}`) && entry !== 'out');

        expect(outside, candidate).toEqual([]);
      }),
    );

    // Precondition: the draw contains paths the writer accepts, so the property is not only about refusals.
    expect(accepted).toBeGreaterThan(0);
  });

  it.each(['../escape.ts', '/escape.ts', 'a\\escape.ts', 'a/./escape.ts', 'a//escape.ts', 'a\0escape.ts'])(
    'rejects a generated path that is not a relative POSIX path inside the output (%j) before writing anything @allure.label.severity:critical @allure.label.tag:security',
    async (path) => {
      const writer = createNodeFileWriter(output);

      await expect(writer.commit([generated(path, 'x')])).rejects.toThrow(/relative POSIX paths inside the output/);
    },
  );
});
