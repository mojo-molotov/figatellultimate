import { describe, expect, it } from 'vitest';

import type { Diagnostic } from '../../shared/diagnostics.js';
import { InvalidContentSourceError, loadContent, streamContent, type ContentEvent } from '../load.js';
import type { ContentSource, PathLister, SourceDocument } from '../ports.js';
import { err, ok } from '../../shared/result.js';
import { authors, blogWithContent, locales, tags } from '../../__tests__/scenarios/collections.js';
import { defineCollection } from '../../declarations/collection.js';
import { defineTaxonomy } from '../../declarations/taxonomy.js';
import { locale, slug } from '../../declarations/grammar.js';

/** In-memory PathLister: a map from directory to the files it contains. */
function memoryLister(tree: Readonly<Record<string, readonly string[]>>): PathLister & { calls: string[] } {
  const calls: string[] = [];

  return {
    calls,
    list: (directory) => {
      calls.push(directory);
      const files = tree[directory];

      return Promise.resolve(files === undefined ? err({ reason: 'ENOENT' }) : ok(files));
    },
  };
}

/** Fake ContentSource: core is tested without Content Collections (the delegated tool stays replaceable). */
function fakeSource(
  directories: Readonly<Record<string, string>>,
  documents: readonly SourceDocument[],
  diagnostics: readonly Diagnostic[] = [],
): ContentSource {
  return {
    directories: () => Promise.resolve(directories),
    async *documents() {
      await Promise.resolve();

      for (const diagnostic of diagnostics) yield { kind: 'diagnostic', diagnostic } as const;

      for (const document of documents) yield { kind: 'document', document } as const;
    },
  };
}

const doc = (sourcePath: string): SourceDocument => ({ collection: 'blog', sourcePath, data: {}, body: '' });

const base = {
  locales,
  collections: { blog: blogWithContent },
  taxonomies: { tags, authors },
  environment: { drafts: 'include', testContent: 'include' },
} as const;

describe('loadContent', () => {
  it('lists paths in the directories given by the source, analyzes them and joins the documents @allure.label.severity:critical', async () => {
    const paths = memoryLister({ 'content/blog': ['cat/sub/a.mdx', 'cat/sub/drafts/x.mdx', 'cover.png'] });
    const source = fakeSource({ blog: 'content/blog' }, [doc('cat/sub/a.mdx')]);
    const assembly = await loadContent({ ...base, paths, source });

    expect(paths.calls).toEqual(['content/blog']);
    expect(assembly.entries.map((e) => e.descriptor.sourcePath)).toEqual(['cat/sub/a.mdx']);
    // Declaration-level diagnostics (no source path) come first.
    expect(assembly.diagnostics.map((d) => d.code)).toEqual(['unused-test-only', 'unknown-locale']);
  });

  it('forwards the configured MDX evaluation limits to the delegated source', async () => {
    const evaluation = { timeoutMs: 200, memoryLimitMb: 64 };
    let received: Parameters<ContentSource['documents']>[0] | undefined;
    const baseSource = fakeSource({ blog: 'content/blog' }, []);

    const source: ContentSource = {
      ...baseSource,
      evaluation,
      async *documents(options) {
        received = options;
        yield* [];
        await Promise.resolve();
      },
    };

    await loadContent({ ...base, paths: memoryLister({ 'content/blog': [] }), source });

    expect(received?.evaluation).toBe(evaluation);
  });

  it('reports a term page at a folder page’s URL, once every entry is known', async () => {
    const paths = memoryLister({ 'content/blog': ['cat/sub/a.mdx'] });

    const source = fakeSource({ blog: 'content/blog' }, [
      { collection: 'blog', sourcePath: 'cat/sub/a.mdx', data: { authors: ['cat'] }, body: '' },
    ]);

    const assembly = await loadContent({
      ...base,
      collections: { blog: defineCollection({ ...blogWithContent, folderPages: { levels: ['category'] } }) },
      // A term page at `/blog/cat`: the URL of the `cat` category's page.
      taxonomies: { tags, authors: defineTaxonomy(['cat'], { pages: { base: 'blog' } }) },
      paths,
      source,
    });

    expect(assembly.entries).toHaveLength(1);
    expect(assembly.diagnostics.filter((d) => d.code === 'term-page-collision')).toEqual([
      expect.objectContaining({
        collection: 'blog',
        sourcePath: null,
        data: { url: '/blog/cat', taxonomy: 'authors', term: 'cat' },
      }),
    ]);
  });

  it.each([
    [true, ['route-shadowed']],
    [false, []],
    [undefined, []],
  ])('checks the routes once every page is known, when they are split (%s)', async (splitRoutes, expected) => {
    const paths = memoryLister({ 'content/blog': ['cat/sub/a.mdx'], 'content/cat': [] });
    const source = fakeSource({ blog: 'content/blog', cat: 'content/cat' }, [doc('cat/sub/a.mdx')]);
    // A collection based at the blog's category: it takes the post's URL, `/blog/cat/sub/a`, over.
    const cat = defineCollection({ entry: 'catPage', base: 'blog/cat', grammar: [locale(), slug()] });

    const assembly = await loadContent({
      ...base,
      collections: { blog: blogWithContent, cat },
      ...(splitRoutes === undefined ? {} : { splitRoutes }),
      paths,
      source,
    });

    expect(assembly.entries).toHaveLength(1);
    expect(assembly.diagnostics.filter((d) => d.code === 'route-shadowed').map((d) => d.code)).toEqual(expected);
  });

  it('reports a directory that cannot be listed and keeps going', async () => {
    const assembly = await loadContent({ ...base, paths: memoryLister({}), source: fakeSource({ blog: 'nope' }, []) });

    expect(assembly.diagnostics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: 'cannot-list-directory',
          collection: 'blog',
          data: { directory: 'nope', reason: 'ENOENT' },
        }),
      ]),
    );
  });

  it.each([
    {
      title: 'one inside the other',
      folders: { blog: 'content/pages', notes: 'content/pages/notes' },
      found: [['notes', { directory: 'content/pages/notes', other: 'blog', otherDirectory: 'content/pages' }]],
    },
    {
      title: 'the same one',
      folders: { blog: 'content/pages', notes: 'content/pages' },
      found: [['notes', { directory: 'content/pages', other: 'blog', otherDirectory: 'content/pages' }]],
    },
    { title: 'two whose names start alike', folders: { blog: 'content/page', notes: 'content/pages' }, found: [] },
  ])('refuses two collections whose folders hold one another, before reading any: $title', async (site) => {
    const paths = memoryLister(Object.fromEntries(Object.values(site.folders).map((folder) => [folder, []])));

    const { diagnostics } = await loadContent({
      ...base,
      collections: { blog: blogWithContent, notes: defineCollection({ ...blogWithContent, base: 'notes' }) },
      paths,
      source: fakeSource(site.folders, []),
    });

    const nested = diagnostics.filter(({ code }) => code === 'nested-directories');

    expect(nested.map(({ collection, data }) => [collection, data])).toEqual(site.found);

    // Refused, it is the only thing said, and nothing was read.
    if (site.found.length > 0) expect([diagnostics.length, paths.calls]).toEqual([1, []]);
    else expect(paths.calls).toHaveLength(2);
  });

  it('throws when a collection is declared on one side only (invalid configuration)', async () => {
    const paths = memoryLister({ a: [] });

    await expect(loadContent({ ...base, paths, source: fakeSource({}, []) })).rejects.toThrow(
      InvalidContentSourceError,
    );
    await expect(loadContent({ ...base, paths, source: fakeSource({ blog: 'a', other: 'b' }, []) })).rejects.toThrow(
      InvalidContentSourceError,
    );
  });

  it('stops before loading documents when aborted', async () => {
    let loaded = false;

    const source: ContentSource = {
      directories: () => Promise.resolve({ blog: 'content/blog' }),
      async *documents() {
        loaded = true;
        await Promise.resolve();
        yield* [];
      },
    };

    // A minimal aborted signal: core does not depend on DOM or Node types for AbortSignal.
    const signal = {
      aborted: true,
      throwIfAborted: () => {
        throw new Error('aborted');
      },
    };

    await expect(loadContent({ ...base, paths: memoryLister({ 'content/blog': [] }), source, signal })).rejects.toThrow(
      'aborted',
    );
    expect(loaded).toBe(false);
  });

  it('yields each entry as soon as its document arrives, before the source ends', async () => {
    const order: string[] = [];

    const source: ContentSource = {
      directories: () => Promise.resolve({ blog: 'content/blog' }),
      async *documents() {
        for (const path of ['cat/sub/a.mdx', 'cat/sub/b.mdx']) {
          order.push(`source: ${path}`);
          await Promise.resolve();
          yield { kind: 'document', document: doc(path) } as const;
        }

        order.push('source: end');
      },
    };

    const paths = memoryLister({ 'content/blog': ['cat/sub/a.mdx', 'cat/sub/b.mdx'] });

    for await (const event of streamContent({ ...base, paths, source })) {
      order.push(event.kind === 'entry' ? `entry: ${event.entry.descriptor.sourcePath}` : 'summary');
    }

    expect(order).toEqual([
      'source: cat/sub/a.mdx',
      'entry: cat/sub/a.mdx',
      'source: cat/sub/b.mdx',
      'entry: cat/sub/b.mdx',
      'source: end',
      'summary',
    ]);
  });

  it('gives the same assembly whatever the order of the source (determinism)', async () => {
    const files = ['cat/sub/a.mdx', 'cat/sub/b.mdx', 'cat/sub/c.mdx'];
    const paths = memoryLister({ 'content/blog': files });
    const documents = files.map(doc);
    const reversed = [...documents].reverse();

    expect(reversed).not.toEqual(documents);

    const run = (docs: readonly SourceDocument[]) =>
      loadContent({ ...base, paths, source: fakeSource({ blog: 'content/blog' }, docs) });

    expect(await run(reversed)).toEqual(await run(documents));
  });

  it('ends with a summary carrying every diagnostic, a missing document said once, by core or by the source', async () => {
    const paths = memoryLister({ 'content/blog': ['a', 'b', 'c', 'd'].map((name) => `cat/sub/${name}.mdx`) });
    const events: ContentEvent[] = [];

    const file = { collection: 'blog', suggestions: [] };

    const reported: readonly Diagnostic[] = [
      { ...file, code: 'unreadable-source', severity: 'error', sourcePath: 'cat/sub/c.mdx', data: { message: 'no' } },
      {
        ...file,
        code: 'empty-metadata-field',
        severity: 'warning',
        sourcePath: 'cat/sub/d.mdx',
        data: { field: 'title' },
      },
    ];

    for await (const event of streamContent({
      ...base,
      paths,
      source: fakeSource({ blog: 'content/blog' }, [doc('cat/sub/a.mdx')], reported),
    })) {
      events.push(event);
    }

    const last = events.at(-1);

    expect(last?.kind).toBe('summary');
    expect(last?.kind === 'summary' ? last.diagnostics.map((d) => [d.sourcePath, d.code]) : []).toEqual([
      [null, 'unused-test-only'],
      ['cat/sub/b.mdx', 'missing-document'],
      ['cat/sub/c.mdx', 'unreadable-source'],
      ['cat/sub/d.mdx', 'empty-metadata-field'],
      ['cat/sub/d.mdx', 'missing-document'],
    ]);
  });

  it('never streams a draft in production: only its path, and why it is out @allure.label.severity:critical', async () => {
    const paths = memoryLister({ 'content/blog': ['cat/sub/a.mdx', 'cat/sub/b.mdx'] });
    const draft = { ...doc('cat/sub/b.mdx'), data: { draft: true } };
    const events: ContentEvent[] = [];

    for await (const event of streamContent({
      ...base,
      environment: { drafts: 'exclude', testContent: 'include' },
      paths,
      source: fakeSource({ blog: 'content/blog' }, [doc('cat/sub/a.mdx'), draft]),
    })) {
      events.push(event);
    }

    expect(events.flatMap((event) => (event.kind === 'entry' ? [event.entry.descriptor.sourcePath] : []))).toEqual([
      'cat/sub/a.mdx',
    ]);
    expect(events.flatMap((event) => (event.kind === 'summary' ? event.excluded : []))).toEqual([
      { entry: { collection: 'blog', sourcePath: 'cat/sub/b.mdx' }, reason: 'draft' },
    ]);
  });

  it('throws on a document delivered twice (broken source contract)', async () => {
    const paths = memoryLister({ 'content/blog': ['cat/sub/a.mdx'] });
    const source = fakeSource({ blog: 'content/blog' }, [doc('cat/sub/a.mdx'), doc('cat/sub/a.mdx')]);

    await expect(loadContent({ ...base, paths, source })).rejects.toThrow(TypeError);
  });
});

describe('loadContent: frontmatter inherited between translations', () => {
  const lessons = defineCollection({
    entry: 'lesson',
    base: 'lessons',
    grammar: [locale(), slug()],
    shared: ['cover', 'date'],
    metadata: { title: 'title', image: 'cover' },
  });

  const french = { title: 'La leçon', cover: '/covers/lesson.jpeg', date: '2024-06-15' };

  /** A version: its frontmatter as written, valid as is or not, and a field the source's transform added. */
  const version = (sourcePath: string, frontmatter: Record<string, unknown>, valid: boolean): SourceDocument => ({
    collection: 'lessons',
    sourcePath,
    data: { ...frontmatter, compiled: `code of ${sourcePath}` },
    body: '',
    written: { frontmatter, valid },
  });

  /** A source validating like a schema requiring `title` and `date`, marking what it validated. */
  const validating = (documents: readonly SourceDocument[]): ContentSource => ({
    ...fakeSource({ lessons: 'content/lessons' }, documents),
    validate: (collection, sourcePath, frontmatter) =>
      Promise.resolve(
        'date' in frontmatter
          ? ok({ ...frontmatter, validated: true })
          : err({
              code: 'missing-frontmatter-field',
              severity: 'error',
              collection,
              sourcePath,
              data: { field: 'date' },
              suggestions: [],
            } as const),
      ),
  });

  /**
   * The same source, completing each file itself before its transform, with what core hands it. Core then has nothing
   * left to complete: a source that failed to would be hidden, were core allowed to do it after.
   */
  const completing = (documents: readonly SourceDocument[]): ContentSource => ({
    ...validating([]),
    validate: (_collection, sourcePath) => Promise.reject(new Error(`${sourcePath} was completed by the source.`)),
    async *documents(options) {
      await Promise.resolve();
      const writtenOf = (path: string) => documents.find((one) => one.sourcePath === path)?.written?.frontmatter;

      for (const document of documents) {
        const { collection, sourcePath } = document;
        const frontmatter = writtenOf(sourcePath) ?? {};
        const completed = options?.complete?.({ collection, sourcePath, frontmatter }, writtenOf);

        yield {
          kind: 'document',
          document:
            completed === undefined
              ? document
              : {
                  ...document,
                  data: { ...completed, compiled: `code of ${sourcePath}`, validated: true },
                  written: { frontmatter, valid: true, completed: true },
                },
        } as const;
      }
    },
  });

  const load = (source: ContentSource, files: readonly string[]) =>
    loadContent({
      ...base,
      collections: { lessons },
      taxonomies: {},
      paths: memoryLister({ 'content/lessons': files }),
      source,
    });

  it.each([
    ['leaving out every shared field', { title: 'The lesson' }, false],
    ['leaving out one of them, valid without it', { title: 'The lesson', date: french.date }, true],
    ['leaving out none, but naming the locale to take the rest from', { ...french, inherit: 'fr' }, true],
  ])('completes a translation %s, validated again, keeping what the transform added', async (_, written, valid) => {
    const versions = [version('en/lesson.mdx', written, valid), version('lesson.mdx', french, true)];
    const files = ['lesson.mdx', 'en/lesson.mdx'];
    const assembly = await load(validating(versions), files);

    // Whoever completes it, core or the source: the same pages.
    expect(await load(completing(versions), files)).toEqual(assembly);

    const english = assembly.entries.find((entry) => entry.descriptor.locale === 'en');

    expect(assembly.diagnostics).toEqual([]);
    expect(english?.data).toEqual({
      title: written.title,
      cover: '/covers/lesson.jpeg',
      date: '2024-06-15',
      compiled: 'code of en/lesson.mdx',
      validated: true,
    });
    // The default locale's version, valid as written, is not validated again.
    expect(assembly.entries.find((entry) => entry.descriptor.locale === 'fr')?.data).not.toHaveProperty('validated');
  });

  // What the file writes, what the transform made of it, what the schema gives back: which one the page gets.
  it.each<{
    readonly title: string;
    readonly valid: boolean;
    readonly transformed: Readonly<Record<string, unknown>>;
    readonly validated: Readonly<Record<string, unknown>>;
    readonly expected: Readonly<Record<string, unknown>>;
  }>([
    {
      title: 'a field the transform rewrote stays as it made it',
      valid: true,
      transformed: { title: 'THE LESSON' },
      validated: { title: 'The lesson' },
      expected: { title: 'THE LESSON' },
    },
    {
      title: 'a field rewritten from a frontmatter the schema refused is the schema’s',
      valid: false,
      transformed: { title: 'THE LESSON' },
      validated: { title: 'The lesson' },
      expected: { title: 'The lesson' },
    },
    {
      title: 'a field the transform dropped comes back from the schema',
      valid: true,
      transformed: {},
      validated: { title: 'The lesson' },
      expected: { title: 'The lesson' },
    },
    {
      title: 'a field the transform added survives a schema that knows it as empty',
      valid: true,
      transformed: { title: 'The lesson', summary: 'computed' },
      validated: { title: 'The lesson', summary: undefined },
      expected: { title: 'The lesson', summary: 'computed' },
    },
    {
      title: 'a field the transform added gives way to the schema’s default',
      valid: true,
      transformed: { title: 'The lesson', level: 'computed' },
      validated: { title: 'The lesson', level: 'beginner' },
      expected: { title: 'The lesson', level: 'beginner' },
    },
  ])('$title', async ({ valid, transformed, validated, expected }) => {
    const english = { ...version('en/lesson.mdx', { title: 'The lesson' }, valid), data: transformed };

    const source: ContentSource = {
      ...validating([version('lesson.mdx', french, true), english]),
      validate: (_collection, _sourcePath, { cover, date }) => Promise.resolve(ok({ ...validated, cover, date })),
    };

    const { entries } = await load(source, ['lesson.mdx', 'en/lesson.mdx']);

    expect(entries.find((entry) => entry.descriptor.locale === 'en')?.data).toStrictEqual({
      ...expected,
      cover: french.cover,
      date: french.date,
    });
  });

  it('reports a required shared field with no default version to take it from, naming the locale and key', async () => {
    const assembly = await load(validating([version('en/lesson.mdx', { title: 'The lesson' }, false)]), [
      'en/lesson.mdx',
    ]);

    expect(assembly.entries).toEqual([]);
    expect(assembly.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'missing-shared-field',
        sourcePath: 'en/lesson.mdx',
        data: { field: 'date', locale: 'fr', key: 'lesson' },
      }),
    );
  });

  it('leaves as it is the error on a field nobody shares', async () => {
    const source: ContentSource = {
      ...validating([version('lesson.mdx', french, true), version('en/lesson.mdx', {}, false)]),
      validate: (collection, sourcePath) =>
        Promise.resolve(
          err({
            code: 'missing-frontmatter-field',
            severity: 'error',
            collection,
            sourcePath,
            data: { field: 'title' },
            suggestions: [],
          } as const),
        ),
    };

    const { diagnostics } = await load(source, ['lesson.mdx', 'en/lesson.mdx']);

    expect(diagnostics.map((d) => [d.code, d.sourcePath, d.data])).toEqual([
      ['missing-frontmatter-field', 'en/lesson.mdx', { field: 'title' }],
    ]);
  });

  it.each([
    ['refuses the shared one', { ...french, cover: '' }, []],
    ['takes an empty one, its own file’s warning', { title: 'The lesson' }, ['lesson.mdx cover']],
    ['takes everything it leaves out, and refuses one', { inherit: 'fr', title: '' }, ['lesson.mdx cover']],
    ['has nobody to take it from', { ...french, title: '' }, ['en/lesson.mdx title']],
  ])(
    'warns about an empty field only where it is written by mistake: a translation %s',
    async (_, english, expected) => {
      const cover = expected.includes('lesson.mdx cover') ? '' : french.cover;

      const { diagnostics, entries } = await load(
        validating([version('lesson.mdx', { ...french, cover }, true), version('en/lesson.mdx', english, true)]),
        ['lesson.mdx', 'en/lesson.mdx'],
      );

      expect(entries).toHaveLength(2);
      expect(diagnostics.map((d) => [d.code, `${String(d.sourcePath)} ${JSON.stringify(d.data)}`])).toEqual(
        expected.map((where) => {
          const [path, field] = where.split(' ');

          return ['empty-metadata-field', `${String(path)} ${JSON.stringify({ field })}`];
        }),
      );
    },
  );

  it('refuses a source delivering frontmatter to complete without a way to validate it', async () => {
    const source = fakeSource({ lessons: 'content/lessons' }, [
      version('lesson.mdx', french, true),
      version('en/lesson.mdx', { title: 'The lesson' }, false),
    ]);

    await expect(load(source, ['lesson.mdx', 'en/lesson.mdx'])).rejects.toThrow(InvalidContentSourceError);
  });
});
