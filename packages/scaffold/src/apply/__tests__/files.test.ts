import { randomUUID } from 'node:crypto';
import { mkdir, readFile, symlink, writeFile } from 'node:fs/promises';
import { join, parse } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import { createNodeFiles } from '../files.js';

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '..', '.tmp', randomUUID()));

afterAll(() => folder.cleanup());

describe('createNodeFiles', () => {
  it('reads a missing file as undefined, and writes a file with its folders', async () => {
    const files = createNodeFiles(folder.basePath);

    expect(await files.read('content/pages/index.mdx')).toBeUndefined();

    await files.write('content/pages/index.mdx', '# Accueil\n');

    expect(await files.read('content/pages/index.mdx')).toBe('# Accueil\n');
    expect(await folder.contents('content/pages/index.mdx')).toBe('# Accueil\n');
  });

  it('reads and refuses paths alike when the project is the root of a disk', async () => {
    const files = createNodeFiles(parse(folder.basePath).root);

    expect(await files.read(`figatellultimate-missing-${randomUUID()}.txt`)).toBeUndefined();
    await expect(files.read('../outside.txt')).rejects.toThrow('outside the project root');
  });

  it('round-trips JPEG cover bytes through the file port', async () => {
    const files = createNodeFiles(folder.basePath);
    const path = 'public/covers/demo.jpeg';

    await files.write(path, '/9j/2Q==');

    expect(await readFile(join(folder.basePath, path))).toEqual(Buffer.from([255, 216, 255, 217]));
    expect(await files.read(path)).toBe('/9j/2Q==');
  });

  it('never takes what it cannot read for a missing file: a folder at its place', async () => {
    const files = createNodeFiles(folder.basePath);

    await files.write('content/pages/index.mdx', '# Accueil\n');
    await expect(files.read('content/pages')).rejects.toThrow();
  });

  it.each([
    '../outside.txt',
    '/absolute.txt',
    'content/../../outside.txt',
    'content\\outside.txt',
    '',
    '.',
    './site.txt',
    'content//site.txt',
    'content/',
    'content/site\0.txt',
  ])('refuses the unsafe path %j @allure.label.severity:critical @allure.label.tag:security', async (path) => {
    const files = createNodeFiles(folder.basePath);

    await expect(files.write(path, 'refused')).rejects.toThrow('outside the project root');
    await expect(files.read(path)).rejects.toThrow('outside the project root');
  });

  it('refuses to follow a symbolic link inside the project @allure.label.tag:security', async () => {
    const root = join(folder.basePath, 'project');
    const outside = join(folder.basePath, 'outside');

    await mkdir(root, { recursive: true });
    await mkdir(outside, { recursive: true });
    await writeFile(join(outside, 'private.txt'), 'keep me', 'utf8');
    await symlink(outside, join(root, 'linked'), 'dir');

    const files = createNodeFiles(root);

    await expect(files.read('linked/private.txt')).rejects.toThrow('symbolic link');
    await expect(files.write('linked/escaped.txt', 'refused')).rejects.toThrow('symbolic link');
  });
});
