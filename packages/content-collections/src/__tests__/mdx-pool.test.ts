/**
 * The worker threads of a build, through the content source, on a disposable site whose compiler says which thread
 * ran it. The source is the built package: a worker thread runs outside Vite, which resolves the sources.
 */
import { randomUUID } from 'node:crypto';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as Package from '../index.js';

const PACKAGE = join(import.meta.dirname, '..', '..');

const { createContentCollectionsSource } = await vi.importActual<typeof Package>('../../dist/index.js');

/** Pages enough for the first ones to tell that the cache is empty, with many left. */
const PAGES = 120;

/** A user's config. `compile` is the body of its compiler, `setup` runs when the config is imported. */
const config = ({ compile = 'return content.toUpperCase();', setup = '' }): string => `
import { isMainThread, threadId } from 'node:worker_threads';
import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { createMdxTransform, withFigatellultimate } from '@figatellultimate/content-collections/config';

${setup}

const collection = (name) => {
  const transform = createMdxTransform({
    compile: async (_context, { content }) => { ${compile} },
  });

  return withFigatellultimate(defineCollection({
    name, directory: 'content/' + name, include: '**/*.mdx',
    schema: v.object({ title: v.string(), content: v.string() }),
    transform: async (document, context) => {
      const { mdx } = await transform(document, context);

      return { ...document, mdx: name + ': ' + mdx };
    },
  }));
};

export default defineConfig({ content: [collection('blog'), collection('docs')] });
`;

const SAYS_WHERE = "return isMainThread ? 'main' : 'worker';";

let project: FileSystem;

beforeEach(() => {
  // Inside the package, so that the config resolves its dependencies; outside `node_modules`, which tools ignore.
  project = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));
});

afterEach(() => project.cleanup());

async function write(pages: number, options: Parameters<typeof config>[0] = {}): Promise<void> {
  await project.create('content-collections.ts', config(options));

  for (const collection of ['blog', 'docs'])
    for (let index = 0; index < pages; index += 1)
      await project.create(
        `content/${collection}/page-${String(index)}.mdx`,
        `---\ntitle: Page ${String(index)}\n---\nText ${String(index)} of ${collection}.\n`,
      );
}

/** What a build gives: each page's compiled value by file, and the diagnostics. */
async function build(workers?: number) {
  const source = createContentCollectionsSource({
    configPath: join(project.basePath, 'content-collections.ts'),
    projectRoot: project.basePath,
  });

  const compiled = new Map<string, unknown>();
  const diagnostics: unknown[] = [];

  for await (const event of source.documents({ workers })) {
    if (event.kind === 'document')
      compiled.set(`${event.document.collection}/${event.document.sourcePath}`, event.document.data['mdx']);
    else diagnostics.push(event.diagnostic);
  }

  return { compiled, diagnostics };
}

const forget = (): Promise<void> => project.remove('.content-collections');

const threads = ({ compiled }: Awaited<ReturnType<typeof build>>): string[] =>
  [...new Set([...compiled.values()].map((value) => String(value).replace(/^.*: /, '')))].sort();

describe('the same build, whatever the number of workers', () => {
  it('gives the same documents, each collection through its own compiler', async () => {
    await write(PAGES);
    const alone = await build(0);

    await forget();

    const pooled = await build(3);

    expect(alone.compiled.size).toBe(PAGES * 2);
    expect(alone.compiled.get('docs/page-7.mdx')).toBe('docs: TEXT 7 OF DOCS.');
    expect(pooled).toEqual(alone);
  });

  it('gives the same diagnostics for a page that does not compile', async () => {
    const failing = "if (content.startsWith('Text 99 ')) throw new Error('Unexpected token'); return content;";

    await write(PAGES, { compile: failing });
    const alone = await build(0);

    await forget();

    const pooled = await build(3);

    expect(alone.diagnostics).toHaveLength(2);
    expect(JSON.stringify(alone.diagnostics)).toContain('Unexpected token');
    expect(pooled).toEqual(alone);
  });
});

describe('when workers start', () => {
  it('compiles in them the pages left once the first ones were not in the cache', async () => {
    await write(PAGES, { compile: SAYS_WHERE });

    expect(threads(await build(2))).toEqual(['main', 'worker']);
  });

  it('starts none when asked for none, for a small site, nor for one under the automatic threshold', async () => {
    await write(8, { compile: SAYS_WHERE });

    expect(threads(await build(2))).toEqual(['main']);

    await write(PAGES, { compile: SAYS_WHERE });
    await forget();

    expect(threads(await build(0))).toEqual(['main']);

    await forget();

    expect(threads(await build())).toEqual(['main']);
  });

  it('starts one a core by itself for a large site, four at most and none on a single core', async () => {
    await write(2100, { compile: 'return String(threadId);' });

    const cores = availableParallelism();

    // The main thread, which compiles the first pages, then each worker.
    expect(threads(await build())).toHaveLength(1 + (cores < 2 ? 0 : Math.min(cores, 4)));
  });

  it('starts none when the cache has most pages: a few edited ones are compiled here', async () => {
    await write(PAGES, { compile: SAYS_WHERE });
    await build(0);

    for (let index = 0; index < PAGES; index += 4)
      await project.create(`content/blog/page-${String(index)}.mdx`, '---\ntitle: Edited\n---\nEdited.\n');

    expect(threads(await build(2))).toEqual(['main']);
  });
});

describe('a worker that fails', () => {
  it.each([
    ['cannot load the config', { setup: "if (!isMainThread) throw new Error('No worker here');", compile: SAYS_WHERE }],
    ['stops while it compiles', { compile: `if (!isMainThread) process.exit(1); ${SAYS_WHERE}` }],
  ])('leaves its pages to the main thread when it %s', async (_case, options) => {
    await write(PAGES, options);

    const result = await build(2);

    expect(result.compiled.size).toBe(PAGES * 2);
    expect(result.diagnostics).toEqual([]);
    expect(threads(result)).toEqual(['main']);
  });
});
