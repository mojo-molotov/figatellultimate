import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import {
  defineCollection,
  defineConfig,
  defineLocales,
  locale,
  segment,
  slug,
  type ContentSource,
} from '@figatellultimate/core';
import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { missingMdxComponents } from '../mdx.js';

const project = new FileSystem(join(import.meta.dirname, '..', '..', '..', '.tmp', randomUUID()));

const source: ContentSource = {
  directories: () => Promise.resolve({ pages: 'content/pages' }),
  documents: async function* () {
    yield* await Promise.resolve([]);
  },
};

function configured(): Parameters<typeof missingMdxComponents>[0] {
  return defineConfig({
    locales: defineLocales({ list: ['fr'], default: 'fr' }),
    collections: {
      pages: defineCollection({
        entry: 'page',
        base: '',
        grammar: [locale(), segment('category'), slug()],
      }),
    },
    source,
    splitRoutes: false,
    mdx: {
      runtime: 'next',
      clientComponents: {
        Questions: './components/content/questions',
        Directory: './components/directory',
        Dotted: './components/chart.client',
        Typescript: './components/typed.js',
        EsmTs: './components/esm-mod.mjs',
        CjsTs: './components/cjs-mod.cjs',
        WrongExt: './components/typed.mjs',
        Missing: './components/missing',
        Package: 'plain-package',
        ImportOnly: 'import-only/entry',
        MissingExport: 'import-only/missing-file',
        MissingPackage: '@missing/package',
      },
    },
  });
}

beforeAll(async () => {
  await project.create('components/content/questions.tsx', 'export const Questions = () => null;');
  await project.create('components/directory/index.tsx', 'export const Directory = () => null;');
  await project.create('components/chart.client.tsx', 'export const Dotted = () => null;');
  await project.create('components/typed.tsx', 'export const Typescript = () => null;');
  await project.create('components/esm-mod.mts', 'export const EsmTs = () => null;');
  await project.create('components/cjs-mod.cts', 'export const CjsTs = () => null;');
  await project.create('node_modules/plain-package/index.js', 'export const Component = () => null;');
  await project.create('node_modules/plain-package/package.json', '{"type":"module","main":"./index.js"}');
  await project.create('node_modules/import-only/entry.js', 'export const ImportOnly = () => null;');
  await project.create(
    'node_modules/import-only/package.json',
    JSON.stringify({
      type: 'module',
      exports: { './entry': { import: './entry.js' }, './missing-file': { import: './missing-file.js' } },
    }),
  );
});

afterAll(() => project.cleanup());

describe('missingMdxComponents', () => {
  it('accepts TypeScript modules and index files, and reports missing relative modules and packages', async () => {
    expect(await missingMdxComponents(configured(), project.basePath)).toMatchObject([
      {
        code: 'missing-mdx-component',
        severity: 'error',
        collection: 'mdx',
        sourcePath: null,
        data: { component: 'WrongExt', from: './components/typed.mjs' },
      },
      {
        code: 'missing-mdx-component',
        severity: 'error',
        collection: 'mdx',
        sourcePath: null,
        data: { component: 'Missing', from: './components/missing' },
      },
      {
        code: 'missing-mdx-component',
        data: { component: 'MissingExport', from: 'import-only/missing-file' },
      },
      {
        code: 'missing-mdx-component',
        severity: 'error',
        collection: 'mdx',
        sourcePath: null,
        data: { component: 'MissingPackage', from: '@missing/package' },
      },
    ]);
  });
});
