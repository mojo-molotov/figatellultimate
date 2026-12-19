// Watch lab, memory: what a watch holds after many edits is what it held after a few. The messages are heavy, so that
// one copy of them kept by each run (Node never frees an imported module) would show at once.
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Writable } from 'node:stream';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';

import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, expect, it } from 'vitest';

import { EXIT, main } from '../main.js';
import { sleep } from './lab-harness.js';

const MB = 1024 * 1024;

const CONTENT_COLLECTIONS_CONFIG = `
import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

export default defineConfig({ content: [withFigatellultimate(defineCollection({
  name: 'pages', directory: 'content/pages', include: '**/*.mdx',
  schema: v.object({ title: v.string(), content: v.string() }),
}))] });
`;

const FIGATELLULTIMATE_CONFIG = `
import { join } from 'node:path';
import { defineCollection, defineConfig, defineLocales, locale, slug } from '@figatellultimate/core';
import { createContentCollectionsSource } from '@figatellultimate/content-collections';

export default defineConfig({
  locales: defineLocales({ list: ['fr'], default: 'fr' }),
  splitRoutes: false,
  collections: { pages: defineCollection({ entry: 'page', base: '', grammar: [locale(), slug()] }) },
  messages: { directory: 'messages', runtime: 'use-intl' },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
`;

/** About 1 MB of texts. */
const MESSAGES = {
  codeGroups: {
    'package-manager': { label: 'Package manager', tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' } },
  },
  home: Object.fromEntries(
    Array.from({ length: 500 }, (_, index) => [`text${String(index)}`, `${String(index)} `.repeat(500)]),
  ),
};

const project = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', `watch-memory-${randomUUID()}`));
const controller = new AbortController();
let runs = 0;
let failed = 0;
let watching: Promise<number> | undefined;

const ran = async (count: number): Promise<void> => {
  while (runs < count) await sleep(20);
};

const edit = async (times: number): Promise<void> => {
  for (let time = 0; time < times; time += 1) {
    const before = runs;

    await writeFile(
      join(project.basePath, 'content', 'pages', 'index.mdx'),
      `---\ntitle: Edit ${String(before)}\n---\n\nText ${String(before)}.\n`,
    );
    await ran(before + 1);
  }
};

/** The heap in use once everything unreachable is collected. */
const held = (): number => {
  setFlagsFromString('--expose-gc');
  const collect: unknown = runInNewContext('gc');

  if (typeof collect !== 'function') throw new Error('No garbage collector to call.');

  for (let pass = 0; pass < 2; pass += 1) Reflect.apply(collect, undefined, []);

  return process.memoryUsage().heapUsed;
};

beforeAll(async () => {
  await project.create('content/pages/index.mdx', '---\ntitle: Home\n---\n\nText.\n');
  await project.create('content-collections.ts', CONTENT_COLLECTIONS_CONFIG);
  await project.create('figatellultimate.config.ts', FIGATELLULTIMATE_CONFIG);
  await project.create('messages/fr.ts', `export default ${JSON.stringify(MESSAGES)};\n`);

  watching = main(['watch', '--config', join(project.basePath, 'figatellultimate.config.ts')], {
    stdout: new Writable({
      write(_chunk, _encoding, done) {
        done();
      },
    }),
    fancy: false,
    cwd: project.basePath,
    signal: controller.signal,
    notify: (event) => {
      runs += 1;

      if (!event.ok) failed += 1;
    },
  });
  await ran(1);
});

afterAll(async () => {
  controller.abort();
  expect(await watching).toBe(EXIT.ok);
  await project.cleanup();
});

it('holds no more after sixty edits than after ten @allure.label.severity:critical @allure.label.tag:watch', async () => {
  await edit(10);
  const early = held();

  await edit(50);
  const late = held();

  // Precondition: every run built, so each one read the messages.
  expect(failed).toBe(0);
  expect(runs).toBeGreaterThanOrEqual(61);
  expect((late - early) / MB).toBeLessThan(10);
});
