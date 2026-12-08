import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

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
});
