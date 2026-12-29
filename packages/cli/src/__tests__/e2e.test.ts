import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { rm, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Writable } from 'node:stream';

import { FileSystem } from '@japa/file-system';
import { Project, ts } from 'ts-morph';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { loadConfig } from '../input/load-config.js';
import { EXIT, main, type MainIo } from '../main.js';
import { runOnce } from '../pipeline/run.js';

const PACKAGE = join(import.meta.dirname, '..', '..');

/** Sample pages, a missing English translation (`about`) included. */
const CONTENT: Readonly<Record<string, string>> = {
  'content/pages/index.mdx': '---\ntitle: Home\n---\nHome.\n',
  'content/pages/en/index.mdx': '---\ntitle: Home (en)\n---\nHome (en).\n',
  'content/pages/lp/sign-up.mdx': '---\ntitle: Sign up\n---\nSign up.\n',
  'content/pages/en/lp/sign-up.mdx': '---\ntitle: Sign up (en)\n---\nSign up (en).\n',
  'content/pages/about.mdx': '---\ntitle: About\n---\nAbout.\n',
};

const CONTENT_COLLECTIONS_CONFIG = `
import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

const pages = withFigatellultimate(
  defineCollection({ name: 'pages', directory: 'content/pages', include: '**/*.mdx', schema: v.object({ title: v.string(), draft: v.optional(v.boolean()), tags: v.optional(v.array(v.string())), content: v.string() }) }),
);
export default defineConfig({ content: [pages] });
`;

const FIGATELLULTIMATE_CONFIG = `
import { join } from 'node:path';
import { defineCollection, defineConfig, defineLocales, locale, rest, slug } from '@figatellultimate/core';
import { createContentCollectionsSource } from '@figatellultimate/content-collections';

export default defineConfig({
  locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
  splitRoutes: false,
  collections: {
    pages: defineCollection({ entry: 'page', base: '', grammar: [locale(), rest('path'), slug()] }),
  },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
`;

const project = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

/** Runs the CLI in process to completion, with plain output, on the project's config. */
const run = (...argv: string[]): Promise<{ code: number; output: string }> => runWith({}, ...argv);

/** As `run`, with what a caller of the CLI adds to it. */
async function runWith(io: Partial<MainIo>, ...argv: string[]): Promise<{ code: number; output: string }> {
  return runIn(project.basePath, io, ...argv);
}

/** As `runWith`, on a copy of the project elsewhere (a clone). */
async function runIn(root: string, io: Partial<MainIo>, ...argv: string[]): Promise<{ code: number; output: string }> {
  let output = '';

  const stdout = new Writable({
    write(chunk: Buffer, _encoding, done) {
      output += chunk.toString();
      done();
    },
  });

  const config = ['--config', join(root, 'figatellultimate.config.ts')];
  const code = await main([...argv, ...config], { ...io, stdout, fancy: false, cwd: root });

  return { code, output };
}

/** The page of the list of the tags, as the scaffolder writes it. */
const LIST_PAGE = 'export default blog.tagListRoute.Page;\n';
/** A page of the site's own, with a list of its own making. */
const OWN_LIST_PAGE = "import { TagList } from '@/tag-list';\n\nexport default () => <TagList />;\n";

/** Another, which reads another taxonomy's list, and names the kit's in a comment. */
const OWN_AUTHORS_PAGE =
  '// In place of blog.tagListRoute.\n/* tagsTermLists */\nexport default () => <List of={authorsTermLists} />;\n';

/** Another, built with the kit's page. */
const OWN_KIT_PAGE = 'export default () => <NextTagListPage terms={mine} />;\n';

/**
 * Builds the project with tags whose `pages` are given as written, its app holding these routes under its language, and
 * a content page at `/tags` when `content` gives the end of its frontmatter, and a page with the tag when `used`; then puts everything back.
 */
async function buildWithTags(
  pages: string,
  {
    content,
    app,
    page = 'export default () => null;\n',
    language = '[locale]',
    folder = 'app',
    english,
    collectionBase = '',
    used = false,
  }: {
    content?: string;
    app: readonly string[];
    page?: string;
    language?: string;
    folder?: string;
    /** The frontmatter of the page in English, when it has one. */
    english?: string;
    /** The base of the pages' collection. */
    collectionBase?: string;
    used?: boolean;
  },
): Promise<{ code: number; output: string }> {
  await project.create(
    'figatellultimate.config.ts',
    FIGATELLULTIMATE_CONFIG.replace('defineLocales,', 'defineLocales, defineTaxonomy,')
      .replace('splitRoutes: false', 'splitRoutes: true')
      .replace("base: ''", `base: '${collectionBase}'`)
      .replace("rest('path'), slug()]", "rest('path'), slug()], draft: 'draft'")
      .replace('  source:', `  taxonomies: { tags: defineTaxonomy(['bot'], { pages: ${pages} }) },\n  source:`)
      .replace("draft: 'draft'", used ? "draft: 'draft', references: { tags: 'tags' }" : "draft: 'draft'"),
  );

  for (const route of app) await project.create(`${folder}/${language}/${route}/page.tsx`, page);

  // A page that has the tag, so that the tag has one.
  if (used) await project.create('content/pages/atlas.mdx', '---\ntitle: Atlas\ntags: [bot]\n---\nAtlas.\n');

  if (content !== undefined) await project.create('content/pages/tags.mdx', `---\ntitle: Tags\n${content}---\nTags.\n`);

  if (english !== undefined)
    await project.create('content/pages/en/tags.mdx', `---\ntitle: Tags\n${english}---\nTags.\n`);

  try {
    return await run('build');
  } finally {
    await project.create('figatellultimate.config.ts', FIGATELLULTIMATE_CONFIG);
    await project.remove('content/pages/tags.mdx');
    await project.remove('content/pages/en/tags.mdx');
    await project.remove('content/pages/atlas.mdx');
    await project.remove(folder.split('/')[0] ?? folder);
  }
}

/** Typechecks an app file against the generated modules, on disk (the data type comes from the user's schema). */
function typecheck(app: string): string[] {
  const tsProject = new Project({
    compilerOptions: {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      target: ts.ScriptTarget.ESNext,
      // As a Next app: ts-morph would take the packages' sources for CommonJS under NodeNext.
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      // Workspace packages resolve through their sources, so the check never depends on a prior build.
      customConditions: ['@figatellultimate/source'],
      // Those sources read files; a site has Node's types too (the scaffolder installs them).
      types: ['node'],
    },
  });

  tsProject.addSourceFilesAtPaths(join(project.basePath, '.figatellultimate', '**', '*.ts'));
  tsProject.createSourceFile(join(project.basePath, 'app.ts'), app, { overwrite: true });

  return tsProject
    .getPreEmitDiagnostics()
    .map(
      (d) =>
        `${d.getSourceFile()?.getBaseName() ?? '?'}:${String(d.getLineNumber())} ${ts.flattenDiagnosticMessageText(d.compilerObject.messageText, ' ')}`,
    );
}

beforeAll(async () => {
  await project.create(
    'package.json',
    JSON.stringify({ type: 'module', imports: { '#figatellultimate/*': './.figatellultimate/*/index.js' } }),
  );

  for (const [path, contents] of Object.entries(CONTENT)) await project.create(path, contents);

  await project.create('content-collections.ts', CONTENT_COLLECTIONS_CONFIG);
  await project.create('figatellultimate.config.ts', FIGATELLULTIMATE_CONFIG);
});
afterAll(() => project.cleanup());

describe('figatellultimate build, end to end', () => {
  it('builds the generated modules: JavaScript with declarations, entry modules without @allure.label.severity:blocker', async () => {
    expect(await run('build')).toMatchObject({ code: EXIT.ok });
    expect(await project.exists('.figatellultimate/pages/index.d.ts')).toBe(true);
    expect(await project.exists('.figatellultimate/locales/index.js')).toBe(true);
    expect(await project.exists('.figatellultimate/pages/entries/en/lp/sign-up.js')).toBe(true);
    // Entry modules have no declaration: an app's typecheck never reaches them.
    expect(await project.exists('.figatellultimate/pages/entries/en/lp/sign-up.d.ts')).toBe(false);
  });

  it('generates precise getters, typed with the user’s schema @allure.label.severity:blocker', () => {
    const app = `
import { getPage, findPage, type Page } from './.figatellultimate/pages/index.js';
import type { Locale } from './.figatellultimate/locales/index.js';

declare const anyLocale: Locale;
export async function ok(): Promise<string> {
  const page: Page = await getPage({ locale: anyLocale, path: 'lp/sign-up' });
  const title: string = page.data.title; // the schema's type, through Content Collections (typeSource)
  void (await findPage({ locale: 'de', path: 'nope' }));
  return title;
}
export async function rejected(): Promise<void> {
  // @ts-expect-error 'about' misses its English translation
  await getPage({ locale: anyLocale, path: 'about' });
  // @ts-expect-error unknown path
  await getPage({ locale: 'fr', path: 'nonexistent' });
}
`;

    expect(typecheck(app)).toEqual([]);
  });

  it.each([
    { next: false, code: EXIT.ok, says: 'Done' },
    { next: true, code: EXIT.usage, says: 'urls: { trailingSlash: true } in figatellultimate.config.ts' },
  ])('agrees with Next’s trailingSlash, or says which file to change: $next', async ({ next, code, says }) => {
    const built = await runWith({ next: { trailingSlash: next, partialPrefetching: false } }, 'build');

    expect(built.code).toBe(code);
    expect(built.output).toContain(says);
  });

  it('an aborted run never writes: a stale generation cannot overwrite a newer one (watch) @allure.label.severity:critical', async () => {
    await project.create('content/pages/new-page.mdx', '---\ntitle: New\n---\nNew.\n');

    try {
      const loaded = await loadConfig(join(project.basePath, 'figatellultimate.config.ts'), project.basePath);

      if (!loaded.ok) throw new Error('config should load');

      const controller = new AbortController();

      controller.abort();
      await expect(
        runOnce({
          config: loaded.value.config,
          directory: loaded.value.directory,
          mode: 'production',
          write: true,
          signal: controller.signal,
        }),
      ).rejects.toThrow();
      expect(await project.exists('.figatellultimate/pages/entries/fr/new-page.js')).toBe(false);
    } finally {
      await project.remove('content/pages/new-page.mdx');
    }
  });

  it('a build removes a header-marked generated file it does not produce @allure.label.severity:critical', async () => {
    // A module carrying the generated header, at a path the build does not produce (it emits `.js`).
    await project.create(
      '.figatellultimate/pages/index.ts',
      '// Generated by figatellultimate. Do not edit: run `figatellultimate build` instead.\n',
    );
    const { code } = await run('build');

    expect(code).toBe(EXIT.ok);
    expect(await project.exists('.figatellultimate/pages/index.ts')).toBe(false);
    expect(await project.exists('.figatellultimate/pages/index.js')).toBe(true);
  });

  it('a missing local image is an error: nothing is written, the closest file is suggested', async () => {
    await project.create('public/maps/world.png', 'png');
    await project.create('content/pages/atlas.mdx', '---\ntitle: Atlas\n---\n![The world](/maps/wrold.png)\n');

    try {
      const missing = await run('build');

      expect(missing.code).toBe(EXIT.content);
      expect(missing.output).toContain('missing-image');
      expect(missing.output).toContain('/maps/wrold.png');
      expect(missing.output).toContain('/maps/world.png');
      expect(await project.exists('.figatellultimate/pages/entries/fr/atlas.js')).toBe(false);

      await project.create('public/maps/World Map.png', 'png');
      await project.create(
        'content/pages/atlas.mdx',
        '---\ntitle: Atlas\n---\n![Map](/maps/World Map.png "Atlas") ![Other](/gone map.png)\n',
      );

      const spaced = await run('build');

      expect(spaced.code).toBe(EXIT.content);
      expect(spaced.output).toContain('missing-image');
      expect(spaced.output).toContain('/maps/World Map.png');
      expect(spaced.output).toContain('/gone map.png');
      expect(spaced.output).toContain('/maps/World%20Map.png');
      expect(spaced.output).not.toContain('Atlas"');

      await project.create(
        'content/pages/atlas.mdx',
        '---\ntitle: Atlas\n---\n![The world](/maps/world.png "Map") ![Map](</maps/World Map.png>)\n',
      );

      const found = await run('build');

      expect(found.code).toBe(EXIT.ok);
      expect(await project.exists('.figatellultimate/pages/entries/fr/atlas.js')).toBe(true);
    } finally {
      await project.remove('content/pages/atlas.mdx');
      await project.remove('public');
    }
  });

  it('never lists a folder out of the public one to suggest an image @allure.label.severity:critical', async () => {
    await project.create('public/maps/world.png', 'png');
    await project.create('private/keys.png', 'png');
    await project.create('content/pages/atlas.mdx', '---\ntitle: Atlas\n---\n![Keys](/../private/kyes.png)\n');

    try {
      const missing = await run('build');

      expect(missing.code).toBe(EXIT.content);
      expect(missing.output).toContain('/../private/kyes.png');
      // Its folder is out of the public one: none of its files is ever suggested, under any spelling.
      expect(missing.output).not.toContain('keys.png');
    } finally {
      await project.remove('content/pages/atlas.mdx');
      await project.remove('private');
      await project.remove('public');
    }
  });

  it('finds an image whose name starts with two dots: inside the public folder, not out of it', async () => {
    await project.create('public/..dots.png', 'png');
    await project.create('content/pages/atlas.mdx', '---\ntitle: Atlas\n---\n![Dots](/..dots.png)\n');

    try {
      const { code, output } = await run('build');

      expect(output).not.toContain('missing-image');
      expect(code).toBe(EXIT.ok);
    } finally {
      await project.remove('content/pages/atlas.mdx');
      await project.remove('public');
    }
  });

  it('warns of a link no page of the content nor of the app answers, and still writes', async () => {
    const links = ['/about', '/abuot', '/contact', '/en/contact', '/shop/figatellu', '/contact/gone', '/shopping'];

    await project.create(
      'content/pages/atlas.mdx',
      `---\ntitle: Atlas\n---\n${links.map((l) => `[a](${l})`).join(' ')}\n`,
    );

    for (const route of ['[[...url]]', 'contact', '(store)/shop/[id]'])
      await project.create(`app/[locale]/${route}/page.tsx`, 'export default () => null;\n');

    try {
      const { code, output } = await run('build');

      expect(code).toBe(EXIT.ok);
      expect([...output.matchAll(/the link to "([^"]+)"/g)].map(([, link]) => link)).toEqual([
        '/abuot',
        '/contact/gone',
        '/shopping',
      ]);
      expect(output).toContain('did you mean "/about"?');
    } finally {
      await project.remove('content/pages/atlas.mdx');
      await project.remove('app');
    }
  });

  it.each<[string, { content?: string; app?: string[]; page?: string; used?: boolean; pages: string }, RegExp | null]>([
    [
      'a list of its own making, not confirmed',
      { used: true, app: ['tags'], page: OWN_LIST_PAGE, pages: '{ base: "tags", root: "list" }' },
      /the site has a page/,
    ],
    [
      "its own, naming another taxonomy's list, confirmed",
      { app: ['tags'], page: OWN_AUTHORS_PAGE, pages: '{ base: "tags", root: "own" }' },
      null,
    ],
    [
      "the list, read from the taxonomy's own data",
      {
        used: true,
        app: ['tags'],
        page: 'export default () => tagsTermLists;\n',
        pages: '{ base: "tags", root: "list" }',
      },
      null,
    ],
    [
      'its own, built with the kit, confirmed',
      { app: ['tags'], page: OWN_KIT_PAGE, pages: '{ base: "tags", root: "own" }' },
      null,
    ],
    [
      "the list's page, where the config announces the site's own",
      { used: true, app: ['tags'], page: LIST_PAGE, pages: '{ base: "tags", root: "own" }' },
      /`root: 'own'` leaves it no list/,
    ],
    [
      "the list's page, where the config announces none",
      { used: true, app: ['tags'], page: LIST_PAGE, pages: '{ base: "tags", root: "none" }' },
      /`root: 'none'` leaves it no list.*\n.*set `root: 'list'`/,
    ],
    ['one of the content, not confirmed', { content: '', pages: '{ base: "tags", root: "list" }' }, /this file is a/],
    ['one of the app, not confirmed', { app: ['tags'], pages: '{ base: "tags", root: {} }' }, /the site has a page/],
    ['one of the app, though none is announced', { app: ['tags'], pages: '{ base: "tags", root: "none" }' }, /none/],
    ['one of the content, confirmed', { content: '', pages: '{ base: "tags", root: "own" }' }, null],
    ['one of the app, confirmed', { app: ['tags'], pages: '{ base: "tags", root: "own" }' }, null],
    ['a draft, confirmed', { content: 'draft: true\n', pages: '{ base: "tags", root: "own" }' }, null],
    ['none, though announced', { pages: '{ base: "tags", root: "own" }' }, /nothing serves one/],
    ['none, and none announced', { used: true, pages: '{ base: "tags", root: "none" }' }, null],
    ['none, and a list to show', { used: true, pages: '{ base: "tags", root: "list" }' }, /nothing serves \/tags/],
    ['none, and no tag to list', { pages: '{ base: "tags", root: "list" }' }, null],
    ['the list', { used: true, app: ['tags'], page: LIST_PAGE, pages: '{ base: "tags", root: "list" }' }, null],
    ['one of the content, the tags having no pages', { content: '', pages: 'undefined' }, null],
    ['one of the content, the option left out', { content: '', pages: '{ base: "tags" }' }, null],
  ])(
    "says what the config leaves unsaid of a page at the tags' root: %s",
    async (_case, { pages, ...site }, expected) => {
      const { code, output } = await buildWithTags(pages, { ...site, app: ['tags/[...url]', ...(site.app ?? [])] });

      expect(code, output).toBe(EXIT.ok);

      if (expected === null) expect(output).not.toContain('own-root');
      else expect(output).toMatch(expected);
    },
  );

  it('reads the page of an address, never what a slot or an intercepting route draws with it', async () => {
    // Whatever the order the folders are read in: `(a)` and `@a` come before `tags`, `@z` in `tags` after it.
    for (const beside of ['@a/tags', 'tags/@z', '(a)/@modal/(.)tags'])
      await project.create(`app/[locale]/${beside}/page.tsx`, 'export default () => null;\n');

    const { code, output } = await buildWithTags('{ base: "tags", root: "list" }', {
      used: true,
      app: ['tags/[...url]', 'tags'],
      page: LIST_PAGE,
    });

    expect(code, output).toBe(EXIT.ok);
    expect(output).not.toContain('own-root');
  });

  it('checks a base that a collection has too, unless the collection has a page there', async () => {
    const site = { used: true, app: ['docs/[[...url]]'], collectionBase: 'docs' };
    const pages = '{ base: "docs", root: "list" }';

    expect((await buildWithTags(pages, site)).output).not.toContain('own-root');

    const home = ['content/pages/index.mdx', 'content/pages/en/index.mdx'];

    for (const file of home) await project.remove(file);

    try {
      const { code, output } = await buildWithTags(pages, site);

      expect(code, output).toBe(EXIT.ok);
      expect(output).toMatch(/nothing serves \/docs/);
    } finally {
      for (const file of home) await project.create(file, CONTENT[file] ?? '');
    }
  });

  // `app/[city]/tags`: the tags in the language `[city]`, or those of a city. Nobody but the app knows.
  it.each(['own', 'none', 'list'])(
    'says nothing of a page that may be at the root of the tags, root: %s',
    async (root) => {
      const app = ['tags', 'tags/[...url]'];
      const site = { app, language: '[city]', used: true };
      const { output } = await buildWithTags(`{ base: "tags", root: "${root}" }`, site);

      expect(output).not.toContain('own-root');
    },
  );

  it.each([
    ['the optional route, published', 'own', 'tags/[[...url]]', '', "rename that folder's `[[...url]]` to `[...url]`"],
    ['the optional route, a draft', 'own', 'tags/[[...url]]', 'draft: true\n', undefined],
    ["the list's page, published", 'list', 'tags', '', 'keep one'],
    ["the list's page, a draft", 'list', 'tags', 'draft: true\n', undefined],
  ])(
    "refuses a page at the tags' root that the app hides, once published: %s",
    async (_case, root, folder, content, hint) => {
      const { code, output } = await buildWithTags(`{ base: "tags", root: "${root}" }`, {
        app: [folder],
        page: LIST_PAGE,
        content,
      });

      expect(code, output).toBe(hint === undefined ? EXIT.ok : EXIT.content);

      if (hint !== undefined) expect(output).toContain(hint);
    },
  );

  // `/tags` is a draft in the default language and published in the other: the app hides the second.
  it.each([
    ["the list's page", 'list', 'app', 'tags'],
    ["the list's page, the site's own announced", 'own', 'app', 'tags'],
    ["the list's page, the app under src/", 'list', 'src/app', 'tags'],
    ['the optional route', 'own', 'app', 'tags/[[...url]]'],
  ])("refuses a page at the tags' root hidden in one language alone: %s", async (_case, root, folder, route) => {
    const { code, output } = await buildWithTags(`{ base: "tags", root: "${root}" }`, {
      app: [route],
      folder,
      page: LIST_PAGE,
      content: 'draft: true\n',
      english: '',
    });

    expect(code, output).toBe(EXIT.content);
    expect(output).toContain('en/tags.mdx');
    expect(output).toContain('/en/tags');
    expect(output).toContain(`\`[locale]/${route}`);
  });

  it('never writes an absolute path into the generated modules @allure.label.severity:critical', async () => {
    const generated = await project.readDir('.figatellultimate');

    for (const entry of generated.filter((e) => e.dirent.isFile())) {
      expect(await project.contents(`.figatellultimate/${entry.path}`)).not.toContain(project.basePath);
    }
  });

  it('reuses readings only for unchanged bodies and the same counter, pruning absent entries', async () => {
    const cache = 'node_modules/.cache/figatellultimate/readings.json';
    const index = '.figatellultimate/pages/index.js';
    const kept = '"reading":{"words":4321,"minutes":19}';

    expect(await run('build')).toMatchObject({ code: EXIT.ok });

    // Every kept reading claims another count: a build reading its cache gives it back, one counting again would not.
    const stored: unknown = JSON.parse(await project.contents(cache));
    const stamp = typeof stored === 'object' && stored !== null && 'stamp' in stored ? stored.stamp : undefined;
    const entries = typeof stored === 'object' && stored !== null && 'entries' in stored ? stored.entries : undefined;

    const forged = (Array.isArray(entries) ? entries : []).map((entry: unknown) =>
      Array.isArray(entry) ? [entry[0], entry[1], 4321, 19] : entry,
    );

    const obsolete = ['removed-page', 'old-digest', 1, 1];

    expect(forged.length).toBe(Object.keys(CONTENT).length);

    await project.create(cache, JSON.stringify({ stamp, entries: [...forged, obsolete] }));
    expect(await run('build')).toMatchObject({ code: EXIT.ok });
    expect((await project.contents(index)).split(kept).length - 1).toBe(forged.length);
    expect(await project.contents(cache)).not.toContain('removed-page');

    await project.create('content/pages/about.mdx', '---\ntitle: About\n---\nAbout us, at last.\n');
    expect(await run('build')).toMatchObject({ code: EXIT.ok });
    expect((await project.contents(index)).split(kept).length - 1).toBe(forged.length - 1);
    expect(await project.contents(index)).toContain('"reading":{"words":4,"minutes":1}');

    await project.create(cache, JSON.stringify({ stamp: 'old-counter', entries: forged }));
    expect(await run('build')).toMatchObject({ code: EXIT.ok });
    expect(await project.contents(index)).not.toContain(kept);
    expect(await project.contents(index)).toContain('"reading":{"words":4,"minutes":1}');
  });

  it('warns when the modification dates would come from a shallow clone, never from a full history', async () => {
    // Settings of its own, whatever the machine's: no signing, no global identity needed.
    const git = (cwd: string, ...args: string[]): void => {
      execFileSync(
        'git',
        ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args],
        { cwd, stdio: 'ignore' },
      );
    };

    const clone = `${project.basePath}-shallow`;

    await project.create('.gitignore', 'node_modules/\n.figatellultimate/\n');

    try {
      git(project.basePath, 'init', '-q');
      git(project.basePath, 'add', '-A');
      git(project.basePath, 'commit', '-q', '-m', 'content');
      git(project.basePath, 'commit', '-q', '--allow-empty', '-m', 'later');
      await project.create('content/pages/about.mdx', '---\ntitle: About\n---\nAbout, edited.\n');
      git(project.basePath, 'commit', '-q', '-am', 'edit');

      const full = await run('check');

      expect(full.code).toBe(EXIT.ok);
      expect(full.output).not.toContain('shallow-git-history');

      // A host's clone, two commits deep: the page edited in the newest keeps its date, the others lose theirs.
      git(project.basePath, 'clone', '-q', '--depth', '2', pathToFileURL(project.basePath).href, clone);

      const shallow = await runIn(clone, {}, 'check');

      expect(shallow.code).toBe(EXIT.ok);
      expect(shallow.output).toContain(
        `${String(Object.keys(CONTENT).length - 1)} entries get no modification date from git: this clone is shallow`,
      );
      expect(shallow.output).toContain('`fetch-depth: 0` in actions/checkout');
      expect(shallow.output).toContain('[shallow-git-history]');

      // Reached through a link, the folder has another path than the one git gives: the same files all the same.
      await symlink(clone, `${clone}-linked`, 'junction');
      expect((await runIn(`${clone}-linked`, {}, 'check')).output).toContain('[shallow-git-history]');
    } finally {
      await rm(`${clone}-linked`, { force: true, recursive: true });
      await rm(join(project.basePath, '.git'), { recursive: true, force: true });
      await rm(clone, { recursive: true, force: true });
      await project.remove('.gitignore');
      await project.create('content/pages/about.mdx', CONTENT['content/pages/about.mdx'] ?? '');
    }
  });
});
