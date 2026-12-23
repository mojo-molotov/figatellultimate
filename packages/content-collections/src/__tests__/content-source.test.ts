import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import {
  defineCollection,
  defineLocales,
  defineTaxonomy,
  loadContent,
  locale,
  rest,
  segment,
  slug,
  type ContentSource,
  type Diagnostic,
  type SourceDocument,
} from '@figatellultimate/core';
import { createNodePathLister } from '@figatellultimate/fs-node';
import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { createContentCollectionsSource, withFigatellultimate } from '../index.js';
import { llmsMarkdownOf } from '../llms.js';

/** Collects a source's stream into documents and diagnostics. */
async function load(
  source: ContentSource,
  options?: Parameters<ContentSource['documents']>[0],
): Promise<{ documents: SourceDocument[]; diagnostics: Diagnostic[] }> {
  const documents: SourceDocument[] = [];
  const diagnostics: Diagnostic[] = [];

  for await (const event of source.documents(options)) {
    if (event.kind === 'document') documents.push(event.document);
    else diagnostics.push(event.diagnostic);
  }

  return { documents, diagnostics };
}

const PACKAGE = join(import.meta.dirname, '..', '..');
// The generated configs import the built package: after a change of `config.ts`, build it before this file runs alone.

/** Content shared by every schema: valid, invalid frontmatter, broken YAML, structural error. */
const CONTENT: Readonly<Record<string, string>> = {
  'content/blog/cat/sub/ok.mdx': '---\ntitle: OK\ntags: [cello]\n---\nBody of ok.\n',
  'content/blog/cat/sub/en/ok.mdx': '---\ntitle: OK (en)\n---\nBody of ok (en).\n',
  'content/blog/cat/sub/no-title.mdx': '---\ntags: [cello]\n---\nNo title.\n',
  'content/blog/cat/sub/bad-type.mdx': '---\ntitle: 42\n---\nTitle is a number.\n',
  'content/blog/cat/sub/broken-yaml.mdx': '---\ntitle: [unclosed\n---\nBroken YAML.\n',
  'content/blog/cat/sub/drafts/x.mdx': '---\ndraft: true\n---\nNo title, unknown locale folder.\n',
  // A translation writing only its body: every field from the French version.
  'content/blog/cat/sub/lesson.mdx': '---\ntitle: Lesson\ntags: [cello]\n---\nLeçon.\n',
  'content/blog/cat/sub/en/lesson.mdx': '---\ninherit: fr\n---\nLesson.\n',
};

const SCHEMAS = {
  valibot: {
    import: "import * as v from 'valibot';",
    schema:
      "v.object({ title: v.string(), tags: v.optional(v.array(v.string()), []), draft: v.optional(v.boolean(), false), 'og.title': v.optional(v.string()), content: v.string() })",
  },
  zod: {
    import: "import { z } from 'zod';",
    schema:
      "z.object({ title: z.string(), tags: z.array(z.string()).default([]), draft: z.boolean().default(false), 'og.title': z.string().optional(), content: z.string() })",
  },
  // ArkType's schemas are functions.
  function: {
    import: "import * as v from 'valibot';",
    schema:
      "Object.assign(() => undefined, v.object({ title: v.string(), tags: v.optional(v.array(v.string()), []), draft: v.optional(v.boolean(), false), 'og.title': v.optional(v.string()), content: v.string() }))",
  },
} as const;

/** A user's Content Collections config, wrapped with withFigatellultimate. */
const config = (library: { readonly import: string; readonly schema: string }): string => `
import { defineCollection, defineConfig } from '@content-collections/core';
${library.import}
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

const blog = withFigatellultimate(
  defineCollection({ name: 'blog', directory: 'content/blog', include: '**/*.mdx', schema: ${library.schema},
    transform: (document) => document.title === 'Materialized'
      ? { ...document, transformedBody: document.content }
      : document,
  }),
);
export default defineConfig({ content: [blog] });
`;

// Disposable project, in the package's gitignored `.tmp/`: inside the package so that the configs resolve
// their dependencies, outside `node_modules` because watchers ignore it.
const project = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));
const FIXTURES = project.basePath;

beforeAll(async () => {
  for (const [path, contents] of Object.entries(CONTENT)) await project.create(path, contents);

  for (const [name, library] of Object.entries(SCHEMAS)) {
    await project.create(`${name}.content-collections.ts`, config(library));
  }
});

afterAll(() => project.cleanup());

const summarize = (diagnostics: readonly Diagnostic[]) =>
  diagnostics.map((d) => [d.sourcePath, d.code, 'field' in d.data ? d.data.field : null]);

/** The same scenario, replayed with each schema library (Standard Schema: the delegated tool is agnostic). */
describe.each(['valibot', 'zod', 'function'])('createContentCollectionsSource (%s schema)', (library) => {
  const source = () =>
    createContentCollectionsSource({
      configPath: join(FIXTURES, `${library}.content-collections.ts`),
      projectRoot: FIXTURES,
    });

  it('exposes the collection directories, relative to the project root, no document read when asked alone', async () => {
    const readFile = vi.spyOn(fs, 'readFile');

    // Content Collections imports `readFile` by its name.
    syncBuiltinESMExports();

    const documentsRead = () =>
      readFile.mock.calls.filter(([path]) => typeof path === 'string' && path.endsWith('.mdx')).length;

    try {
      const instance = source();

      expect(await instance.directories({ alone: true })).toEqual({ blog: 'content/blog' });
      expect(documentsRead()).toBe(0);

      expect(await instance.directories()).toEqual({ blog: 'content/blog' });
      expect(documentsRead()).toBeGreaterThan(0);
    } finally {
      readFile.mockRestore();
      syncBuiltinESMExports();
    }
  });

  it('delivers every parsed document with its frontmatter as written, flagged when the schema rejects it @allure.label.severity:critical', async () => {
    const { documents, diagnostics } = await load(source());

    // Content Collections drops a file with unparsable YAML silently (no event, no document): figatellultimate reports
    // it as `missing-document` because it lists paths itself, see the loadContent test below.
    expect(diagnostics).toEqual([]);
    expect(documents.map((d) => [d.sourcePath, d.written?.valid]).sort()).toEqual([
      ['cat/sub/bad-type.mdx', false],
      ['cat/sub/drafts/x.mdx', false],
      ['cat/sub/en/lesson.mdx', false],
      ['cat/sub/en/ok.mdx', true],
      ['cat/sub/lesson.mdx', true],
      ['cat/sub/no-title.mdx', false],
      ['cat/sub/ok.mdx', true],
    ]);
    const ok = documents.find((d) => d.sourcePath === 'cat/sub/ok.mdx');

    expect(ok?.data).toEqual({ title: 'OK', tags: ['cello'], draft: false });
    expect(ok?.written?.frontmatter).toEqual({ title: 'OK', tags: ['cello'] });
    expect(ok?.body).toContain('Body of ok.');
  });

  it('rejects ESM and content expressions, including when the document comes from the transform cache @allure.label.severity:critical', async () => {
    const path = 'content/blog/cat/sub/static-mdx.mdx';

    await project.create(
      path,
      '---\ntitle: Static MDX\n---\nimport { Missing } from "./missing";\nexport const meta = {};\n\n# {title}\n',
    );

    try {
      const instance = source();
      const first = await load(instance);
      const second = await load(instance);

      const summarizeStatic = (diagnostics: readonly Diagnostic[]) =>
        diagnostics
          .filter((diagnostic) => diagnostic.sourcePath === 'cat/sub/static-mdx.mdx')
          .map((diagnostic) => diagnostic.code);

      expect(summarizeStatic(first.diagnostics)).toEqual([
        'unsupported-mdx-esm',
        'unsupported-mdx-esm',
        'unsupported-mdx-expression',
      ]);
      expect(summarizeStatic(second.diagnostics)).toEqual(summarizeStatic(first.diagnostics));
    } finally {
      await project.remove(path);
    }
  });

  it('delivers the same materialized expression to transforms and the document body on both builds', async () => {
    const path = 'content/blog/cat/sub/materialized-mdx.mdx';

    await project.create(path, '---\ntitle: Materialized\n---\nFrom the isolate: {typeof setTimeout}.\n');

    try {
      const instance = source();

      for (const { documents, diagnostics } of [await load(instance), await load(instance)]) {
        const document = documents.find(({ sourcePath }) => sourcePath === 'cat/sub/materialized-mdx.mdx');

        expect(diagnostics).toEqual([]);
        expect(document?.body).toContain('From the isolate: {"undefined"}.');
        expect(document?.data['transformedBody']).toBe(document?.body);
        expect(llmsMarkdownOf(document?.body ?? '')).toBe('From the isolate: undefined.\n');
      }
    } finally {
      await project.remove(path);
    }
  });

  it('validates a frontmatter: missing fields established by figatellultimate, others field by field', async () => {
    const instance = source();
    const { documents } = await load(instance);
    const rejected = documents.filter((d) => d.written?.valid === false && d.sourcePath !== 'cat/sub/en/lesson.mdx');
    const diagnostics: Diagnostic[] = [];

    for (const { collection, sourcePath, written } of rejected) {
      const result = await instance.validate?.(collection, sourcePath, written?.frontmatter ?? {});

      if (result?.ok === false) diagnostics.push(...result.errors);
    }

    expect(summarize(diagnostics).sort()).toEqual([
      ['cat/sub/bad-type.mdx', 'invalid-frontmatter-field', 'title'],
      ['cat/sub/drafts/x.mdx', 'missing-frontmatter-field', 'title'],
      ['cat/sub/no-title.mdx', 'missing-frontmatter-field', 'title'],
    ]);
    expect(diagnostics.every((d) => d.collection === 'blog' && d.severity === 'error')).toBe(true);
    // A field whose name holds a dot is there: its value is wrong.
    const dotted = await instance.validate?.('blog', 'cat/sub/ok.mdx', { title: 'OK', 'og.title': 42 });

    expect(dotted?.ok === false ? summarize(dotted.errors) : []).toEqual([
      ['cat/sub/ok.mdx', 'invalid-frontmatter-field', 'og.title'],
    ]);
    // Valid, validated: the schema's output, without the body.
    expect(await instance.validate?.('blog', 'cat/sub/ok.mdx', { title: 'OK' })).toMatchObject({
      ok: true,
      value: { title: 'OK', tags: [], draft: false },
    });
  });

  it('completes a translation from its other versions, validated by the user’s schema', async () => {
    const assembly = await loadContent({
      locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
      collections: {
        blog: defineCollection({
          entry: 'blogPost',
          base: 'blog',
          grammar: [segment('category'), segment('subcategory'), locale(), slug()],
          shared: ['tags'],
        }),
      },
      environment: { drafts: 'include', testContent: 'include' },
      paths: createNodePathLister(FIXTURES),
      source: source(),
    });

    const english = (key: string) =>
      assembly.entries.find((e) => e.descriptor.key === key && e.descriptor.locale === 'en')?.data;

    // `inherit: fr`: every field from the French version, the schema's defaults applied, the marker gone.
    expect(english('cat/sub/lesson')).toEqual({ title: 'Lesson', tags: ['cello'], draft: false });
    // `shared: ['tags']`: the tags it leaves out, its own title kept.
    expect(english('cat/sub/ok')).toEqual({ title: 'OK (en)', tags: ['cello'], draft: false });
  });

  it('gives generated types the data type of a collection, at type level only, with a relative import', async () => {
    const instance = source();

    await instance.directories();
    const typeSource = instance.typeSource?.('blog', join(FIXTURES, '.figatellultimate', 'blog'));

    expect(typeSource).toEqual({
      imports: [
        { moduleSpecifier: '@content-collections/core', namedImports: ['GetTypeByName'] },
        { moduleSpecifier: `../../${library}.content-collections.ts`, defaultImport: 'contentCollectionsConfig' },
      ],
      type: `Omit<GetTypeByName<typeof contentCollectionsConfig, "blog">, '_meta' | 'content'>`,
    });
    expect(instance.typeSource?.('unknown', FIXTURES)).toBeUndefined();
  });

  it('never leaks an absolute path, raw or URL-encoded @allure.label.severity:critical @allure.label.tag:security', async () => {
    const serialized = JSON.stringify(await load(source()));

    expect(serialized).not.toContain(FIXTURES);
    expect(serialized).not.toContain(encodeURIComponent(FIXTURES));
  });
});

describe('reads', () => {
  it('answers as Content Collections selects files, by the collection’s include', async () => {
    const source = createContentCollectionsSource({
      configPath: join(FIXTURES, 'valibot.content-collections.ts'),
      projectRoot: FIXTURES,
    });

    await source.directories();

    const paths = ['cat/sub/ok.mdx', 'cat/sub/ok.md', 'ok.mdx'];

    expect(paths.map((path) => source.reads?.('blog', path))).toEqual([true, false, true]);
  });
});

describe('loadContent with Content Collections and the Node lister', () => {
  it('an unknown locale folder is still reported when the frontmatter is invalid', async () => {
    const assembly = await loadContent({
      locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
      collections: {
        blog: defineCollection({
          entry: 'blogPost',
          base: 'blog',
          grammar: [segment('category'), segment('subcategory'), locale(), slug()],
          references: { tags: 'tags' },
          draft: 'draft',
        }),
      },
      taxonomies: { tags: defineTaxonomy(['cello']) },
      environment: { drafts: 'include', testContent: 'include' },
      paths: createNodePathLister(FIXTURES),
      source: createContentCollectionsSource({
        configPath: join(FIXTURES, 'valibot.content-collections.ts'),
        projectRoot: FIXTURES,
      }),
    });

    expect(summarize(assembly.diagnostics).filter(([path]) => path === 'cat/sub/drafts/x.mdx')).toEqual([
      ['cat/sub/drafts/x.mdx', 'missing-frontmatter-field', 'title'],
      ['cat/sub/drafts/x.mdx', 'unknown-locale', null],
    ]);
    // Silently dropped by Content Collections, caught by figatellultimate because it lists paths itself.
    expect(summarize(assembly.diagnostics).filter(([path]) => path === 'cat/sub/broken-yaml.mdx')).toEqual([
      ['cat/sub/broken-yaml.mdx', 'missing-document', null],
    ]);
    expect(assembly.entries.map((e) => [e.descriptor.key, e.descriptor.locale, e.terms])).toEqual([
      ['cat/sub/lesson', 'en', { tags: ['cello'] }],
      ['cat/sub/lesson', 'fr', { tags: ['cello'] }],
      ['cat/sub/ok', 'en', { tags: [] }],
      ['cat/sub/ok', 'fr', { tags: ['cello'] }],
    ]);
  });
});

describe('a transform and the frontmatter a translation inherits', () => {
  /** Loads a post and its translation through a transform; the translation writes `title` only when given one. */
  async function transformed(transform: string, french: string, english: string) {
    const site = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

    await site.create('content/blog/a.mdx', `---\n${french}\n---\nBonjour.\n`);
    await site.create('content/blog/en/a.mdx', `---\n${english}\n---\nHello.\n`);
    await site.create(
      'content-collections.ts',
      `
import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

export default defineConfig({ content: [withFigatellultimate(defineCollection({
  name: 'blog', directory: 'content/blog', include: '**/*.mdx',
  schema: v.object({ title: v.string(), cover: v.optional(v.string()), content: v.string() }),
  transform: ${transform},
}))] });
`,
    );

    try {
      const assembly = await loadContent({
        locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
        collections: {
          blog: defineCollection({ entry: 'post', base: 'blog', shared: ['cover'], grammar: [locale(), slug()] }),
        },
        environment: { drafts: 'include', testContent: 'include' },
        paths: createNodePathLister(site.basePath),
        source: createContentCollectionsSource({
          configPath: join(site.basePath, 'content-collections.ts'),
          projectRoot: site.basePath,
        }),
      });

      return {
        entries: assembly.entries.map(({ descriptor, data, body }) => ({
          locale: descriptor.locale,
          data,
          body: body.trim(),
        })),
        diagnostics: summarize(assembly.diagnostics),
        messages: assembly.diagnostics.flatMap(({ data }) => ('message' in data ? [data.message] : [])),
      };
    } finally {
      await site.cleanup();
    }
  }

  it('derives its values from the inherited and shared fields, its own changes to them kept', async () => {
    const { entries, diagnostics } = await transformed(
      '(post) => ({ ...post, title: post.title.toUpperCase(), card: `${post.cover} ${post.title}` })',
      'title: Figatellu\ncover: /a.jpeg',
      'inherit: fr',
    );

    expect(diagnostics).toEqual([]);
    expect(entries).toEqual(
      [
        { locale: 'en', body: 'Hello.' },
        { locale: 'fr', body: 'Bonjour.' },
      ].map((entry) => ({
        ...entry,
        data: { title: 'FIGATELLU', cover: '/a.jpeg', card: '/a.jpeg Figatellu' },
      })),
    );
  });

  it('never receives a document the schema rejects: the missing field is reported, not a missing document', async () => {
    const { entries, diagnostics } = await transformed(
      '(post) => ({ ...post, upper: post.title.toUpperCase() })',
      'title: Figatellu',
      'cover: /b.jpeg',
    );

    expect(entries.map((entry) => entry.locale)).toEqual(['fr']);
    expect(diagnostics).toEqual([['en/a.mdx', 'missing-frontmatter-field', 'title']]);
  });

  it('tells why it failed on a file, the others still delivered', async () => {
    const { entries, diagnostics, messages } = await transformed(
      `(post) => {
        if (post._meta.filePath.startsWith('en')) throw new Error('no color for ' + import.meta.filename);
        return post;
      }`,
      'title: Figatellu',
      'title: Figatellu (en)',
    );

    expect(entries.map((entry) => entry.locale)).toEqual(['fr']);
    expect(diagnostics).toEqual([['en/a.mdx', 'unreadable-source', null]]);
    expect(messages).toEqual([expect.stringMatching(/^no color for /)]);
  });

  it.each([
    ['1:1-1:4: Expected a closing tag for <b>', 'column 1: Expected a closing tag for <b>'],
    ['1:1: Expected a closing tag for `<b>` (1:3-1:6)', 'column 3: Expected a closing tag for `<b>`'],
    ['1:5: Unexpected character', 'column 5: Unexpected character'],
  ])('gives the compiler’s reason for “%s” alone, at its line in the file', async (reason, told) => {
    const { messages } = await transformed(
      `() => {
        const text = 'Cannot process MDX file with esbuild:\\n  ${reason}';
        throw Object.assign(new Error('Build failed with 1 error:\\n_entry.mdx:1:0: ERROR: ' + text), { errors: [{ text }] });
      }`,
      'title: Figatellu',
      'title: Figatellu (en)\ncover: /a.jpeg',
    );

    expect(new Set(messages)).toEqual(new Set([`line 4, ${told}`, `line 5, ${told}`]));
  });
});

describe('createContentCollectionsSource: exclude', () => {
  it.each([
    ['a pattern', "'drafts/**'"],
    ['several, each needed', "['drafts/*.mdx', 'drafts/x/**']"],
    ['a folder', "'drafts'"],
    ['a folder and its slash', "['drafts/']"],
    ['a pattern of folder names', "'**/draf*'"],
  ])(
    'forgets the files left out on purpose by %s, in a build and a watch, and still reports one that no pattern takes',
    async (_, exclude) => {
      const site = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));
      const page = '---\ntitle: A\n---\nA.\n';

      for (const path of [
        'a.mdx',
        'drafts/b.mdx',
        'drafts/Not a name.mdx',
        'drafts/.wip.mdx',
        'drafts/x/d.mdx',
        'other/c.mdx',
      ])
        await site.create(`content/blog/${path}`, page);

      await site.create(
        'content-collections.ts',
        `
import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

export default defineConfig({ content: [withFigatellultimate(defineCollection({
  name: 'blog', directory: 'content/blog', include: ['*.mdx', 'drafts/**/*.mdx'], exclude: ${exclude},
  schema: v.object({ title: v.string(), content: v.string() }),
}))] });
`,
      );

      const source = createContentCollectionsSource({
        configPath: join(site.basePath, 'content-collections.ts'),
        projectRoot: site.basePath,
      });

      const run = async () => {
        const { entries, diagnostics } = await loadContent({
          locales: defineLocales({ list: ['fr'], default: 'fr' }),
          collections: {
            blog: defineCollection({ entry: 'post', base: 'blog', grammar: [locale(), rest('path'), slug()] }),
          },
          environment: { drafts: 'include', testContent: 'include' },
          paths: createNodePathLister(site.basePath),
          source,
        });

        return [entries.map((entry) => entry.descriptor.sourcePath), summarize(diagnostics)];
      };

      let watcher: Awaited<ReturnType<NonNullable<ContentSource['watch']>>> | undefined;

      try {
        expect(await run()).toEqual([['a.mdx'], [['other/c.mdx', 'missing-document', null]]]);

        let changes = 0;

        watcher = await source.watch?.(() => {
          changes += 1;
        });

        // One file of each kind, written until the watch signals it (macOS starts a watch late).
        await vi.waitFor(
          async () => {
            await site.create('content/blog/drafts/d.mdx', page);
            await site.create('content/blog/e.mdx', page);
            await wait(100);
            expect(changes).toBeGreaterThan(0);
            expect(await run()).toEqual([['a.mdx', 'e.mdx'], [['other/c.mdx', 'missing-document', null]]]);
          },
          { timeout: 30_000 },
        );
      } finally {
        await watcher?.stop();
        await site.cleanup();
      }
    },
  );
});

describe('createContentCollectionsSource: watch', () => {
  it.each([
    ['moved before the config names it', ['content', 'config']],
    ['created after the config names it', ['config', 'content']],
  ] as const)('reads and watches a collection in its new folder, %s', async (_, order) => {
    const site = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

    const configFor = (directory: string): string => `
import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

export default defineConfig({ content: [withFigatellultimate(defineCollection({
  name: 'blog', directory: '${directory}', include: '**/*.mdx', schema: v.object({ title: v.string(), content: v.string() }),
}))] });
`;

    await site.create('content/old/a.mdx', '---\ntitle: Old\n---\nOld.\n');
    await site.create('content-collections.ts', configFor('content/old'));

    const source = createContentCollectionsSource({
      configPath: join(site.basePath, 'content-collections.ts'),
      projectRoot: site.basePath,
    });

    const run = async () => {
      const assembly = await loadContent({
        locales: defineLocales({ list: ['fr'], default: 'fr' }),
        collections: { blog: defineCollection({ entry: 'post', base: 'blog', grammar: [locale(), slug()] }) },
        environment: { drafts: 'include', testContent: 'include' },
        paths: createNodePathLister(site.basePath),
        source,
      });

      return [
        ...assembly.entries.map((entry) => entry.descriptor.key),
        ...assembly.diagnostics.map(({ code }) => code),
      ];
    };

    let changes = 0;

    const watcher = await source.watch?.(() => {
      changes += 1;
    });

    /** Makes a change until the watch signals it (macOS starts a watch late, and drops what comes before), then runs. */
    const after = async (change: () => Promise<unknown>) => {
      const before = changes;

      await vi.waitFor(
        async () => {
          await change();
          await wait(100);
          expect(changes).toBeGreaterThan(before);
        },
        { timeout: 30_000 },
      );

      return run();
    };

    const steps = {
      content: () => site.create('content/new/b.mdx', '---\ntitle: New\n---\nNew.\n'),
      config: () => site.create('content-collections.ts', configFor('content/new')),
    };

    try {
      expect(await run()).toEqual(['a']);

      if (order[0] === 'content') {
        await steps.content();
        expect(await after(steps.config)).toEqual(['b']);
      } else {
        expect(await after(steps.config)).toEqual(['cannot-list-directory']);
        await after(steps.content);
        expect(await run()).toEqual(['b']);
      }

      await vi.waitFor(
        async () => {
          expect(await after(() => site.create('content/new/c.mdx', '---\ntitle: C\n---\nC.\n'))).toEqual(['b', 'c']);
        },
        { timeout: 30_000 },
      );
    } finally {
      await watcher?.stop();
      await site.cleanup();
    }
  });

  it('replaces the prepared body and diagnostics when a watched MDX document is corrected', async () => {
    const sourcePath = 'cat/sub/materialized-mdx.mdx';
    const path = `content/blog/${sourcePath}`;

    const options = {
      paths: { blog: [...Object.keys(CONTENT).map((file) => file.slice('content/blog/'.length)), sourcePath] },
    };

    const source = createContentCollectionsSource({
      configPath: join(FIXTURES, 'valibot.content-collections.ts'),
      projectRoot: FIXTURES,
    });

    await project.create(path, '---\ntitle: Materialized\n---\n# {unavailable}\n');
    let changes = 0;

    const watcher = await source.watch?.(() => {
      changes += 1;
    });

    try {
      expect((await load(source, options)).diagnostics.map(({ code }) => code)).toContain('unsupported-mdx-expression');

      const before = changes;

      await vi.waitFor(
        async () => {
          // Written again until seen: the native watcher takes a while after subscribing before it reports events.
          await project.create(path, '---\ntitle: Materialized\n---\n# Result {1 + 2}\n');
          await wait(100);
          expect(changes).toBeGreaterThan(before);
        },
        { timeout: 30_000, interval: 100 },
      );

      const { documents, diagnostics } = await load(source, options);
      const document = documents.find((item) => item.sourcePath === sourcePath);

      expect(diagnostics).toEqual([]);
      expect(document?.data['transformedBody']).toBe(document?.body);
      expect(llmsMarkdownOf(document?.body ?? '')).toBe('# Result 3\n');
    } finally {
      await watcher?.stop();
      await project.remove(path);
    }
  });

  it.each([
    ['before the first build of a source', false],
    ['during a run that could not list its folder', true],
  ])('reads a file that changed %s', async (_, built) => {
    const sourcePath = 'cat/sub/changed.mdx';
    const path = `content/blog/${sourcePath}`;
    const paths = { blog: [...Object.keys(CONTENT).map((file) => file.slice('content/blog/'.length)), sourcePath] };

    const source = createContentCollectionsSource({
      configPath: join(FIXTURES, 'valibot.content-collections.ts'),
      projectRoot: FIXTURES,
    });

    await project.create(path, '---\ntitle: Before\n---\nBefore.\n');
    let changes = 0;

    const watcher = await source.watch?.(() => {
      changes += 1;
    });

    try {
      if (built) await load(source, { paths });

      const before = changes;

      await vi.waitFor(
        async () => {
          // Written again until seen: the native watcher takes a while after subscribing before it reports events.
          await project.create(path, '---\ntitle: After\n---\nAfter.\n');
          await wait(100);
          expect(changes).toBeGreaterThan(before);
        },
        { timeout: 30_000, interval: 100 },
      );

      if (built) await load(source, { paths: {} });

      const { documents } = await load(source, { paths });

      expect(documents.find((item) => item.sourcePath === sourcePath)?.data['title']).toBe('After');
    } finally {
      await watcher?.stop();
      await project.remove(path);
    }
  });

  it('reads a file saved while the first scan runs, after the scan read it', async () => {
    const site = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));
    let changes = 0;
    let saved = false;

    // The scan parses what it read: from there, the file is saved until the watch signals it, once.
    vi.stubGlobal('onParsed', async () => {
      if (saved) return;

      saved = true;

      await vi.waitFor(
        async () => {
          await site.create('content/a.mdx', 'After');
          await wait(100);
          expect(changes).toBeGreaterThan(0);
        },
        { timeout: 30_000, interval: 100 },
      );
    });

    await site.create('content/a.mdx', 'Before');
    await site.create(
      'content-collections.ts',
      `
import { defineCollection, defineConfig, defineParser } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

const parser = defineParser({
  hasContent: true,
  parse: async (title) => {
    await globalThis.onParsed();
    return { title, content: '' };
  },
});

export default defineConfig({ content: [withFigatellultimate(defineCollection({
  name: 'blog', directory: 'content', include: '**/*.mdx', parser, schema: v.object({ title: v.string(), content: v.string() }),
}))] });
`,
    );

    const source = createContentCollectionsSource({
      configPath: join(site.basePath, 'content-collections.ts'),
      projectRoot: site.basePath,
    });

    const watcher = await source.watch?.(() => {
      changes += 1;
    });

    try {
      const { documents } = await load(source, { paths: { blog: ['a.mdx'] } });

      expect(documents.map(({ data }) => data['title'])).toEqual(['After']);
    } finally {
      await watcher?.stop();
      vi.unstubAllGlobals();
      await site.cleanup();
    }
  });

  it('signals content changes through the delegated watcher, until stopped @allure.label.severity:critical', async () => {
    const source = createContentCollectionsSource({
      configPath: join(FIXTURES, 'valibot.content-collections.ts'),
      projectRoot: FIXTURES,
    });

    let changes = 0;

    const watcher = await source.watch?.(() => {
      changes += 1;
    });

    try {
      await vi.waitFor(
        async () => {
          // Written again until seen: the native watcher takes a while after subscribing before it reports events.
          await project.create('content/blog/cat/sub/new.mdx', `---\ntitle: New\n---\n${randomUUID()}\n`);
          await new Promise((resolve) => setTimeout(resolve, 500));
          expect(changes).toBeGreaterThan(0);
        },
        { timeout: 30_000, interval: 100 },
      );
    } finally {
      await watcher?.stop();
      await project.remove('content/blog/cat/sub/new.mdx');
    }
  });

  it('keeps builder sync state aligned when a reconcile+build run is aborted mid-flight', async () => {
    const source = createContentCollectionsSource({
      configPath: join(FIXTURES, 'valibot.content-collections.ts'),
      projectRoot: FIXTURES,
    });

    const lister = createNodePathLister(FIXTURES);

    const listBlog = async (): Promise<Readonly<Record<string, readonly string[]>>> => {
      const listed = await lister.list('content/blog');

      return { blog: listed.ok ? listed.value : [] };
    };

    const oldPath = 'content/blog/cat/sub/abort-old.mdx';
    const newPath = 'content/blog/cat/sub/abort-new.mdx';

    await project.create(oldPath, '---\ntitle: Old\n---\nOld.\n');

    try {
      const initial = await load(source, { paths: await listBlog() });

      expect(initial.documents.some((doc) => doc.sourcePath === 'cat/sub/abort-old.mdx')).toBe(true);

      await project.remove(oldPath);
      await project.create(newPath, '---\ntitle: New\n---\nNew.\n');

      const afterRename = await listBlog();
      const controller = new AbortController();

      // Abort while `reconcile` + `builder.build()` is in flight: the builder mutates in memory before aborting,
      // and the next run must still deliver `abort-new.mdx` instead of replaying a stale delete that corrupts it.
      const aborted = load(source, { paths: afterRename, signal: controller.signal });

      controller.abort(new Error('superseded'));
      await expect(aborted).rejects.toThrow('superseded');

      const recovered = await load(source, { paths: afterRename });

      expect(recovered.documents.some((doc) => doc.sourcePath === 'cat/sub/abort-new.mdx')).toBe(true);
      expect(recovered.documents.some((doc) => doc.sourcePath === 'cat/sub/abort-old.mdx')).toBe(false);
    } finally {
      await project.remove(oldPath);
      await project.remove(newPath);
    }
  });
});

describe('withFigatellultimate', () => {
  it('keeps the collection as is and chains the user’s own onSuccess', async () => {
    const calls: unknown[] = [];

    const collection = {
      name: 'x',
      directory: 'x',
      onSuccess: (documents: unknown[]): Promise<void> => {
        calls.push(documents);

        return Promise.resolve();
      },
    };

    const wrapped = withFigatellultimate(collection);

    expect(wrapped.name).toBe('x');
    // Outside an adapter build, documents are not captured: only the user's hook runs.
    await wrapped.onSuccess([1, 2]);
    expect(calls).toEqual([[1, 2]]);
  });
});
