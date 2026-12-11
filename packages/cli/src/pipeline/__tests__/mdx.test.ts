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

const project = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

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
        grammar: [locale({ optional: true }), segment('category'), slug()],
      }),
    },
    source,
    splitRoutes: false,
    mdx: {
      runtime: 'next',
      clientComponents: {
        Faq: './components/content/faq',
        Directory: './components/directory',
        Missing: './components/missing',
        Package: 'react',
        MissingPackage: '@missing/package',
      },
    },
  });
}

beforeAll(async () => {
  await project.create('components/content/faq.tsx', 'export const Faq = () => null;');
  await project.create('components/directory/index.tsx', 'export const Directory = () => null;');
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
        data: { component: 'Missing', from: './components/missing' },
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
