// Unused messages acceptance: build and check warn the app's keys that no typed call reaches. A key reached through a
// template, a scope or a typed variable is not warned, nor one a marker in the schema keeps.
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { Writable } from 'node:stream';

import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { EXIT, main } from '../main.js';
import { scanKeyUsage } from '../pipeline/usage.js';

const PACKAGE = join(import.meta.dirname, '..', '..');

const CONTENT_COLLECTIONS_CONFIG = `
import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

const blog = withFigatellultimate(defineCollection({
  name: 'blog', directory: 'content/blog', include: '**/*.mdx',
  schema: v.object({ title: v.string(), content: v.string() }),
}));
export default defineConfig({ content: [blog] });
`;

const FIGATELLULTIMATE_CONFIG = `
import { join } from 'node:path';
import { defineCollection, defineConfig, defineLocales, defineTaxonomy, segment, slug } from '@figatellultimate/core';
import { createContentCollectionsSource } from '@figatellultimate/content-collections';

export default defineConfig({
  locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
  splitRoutes: false,
  collections: {
    blog: defineCollection({
      entry: 'blogPost', base: 'blog', grammar: [segment('category'), slug()], messages: { category: ['title'] },
    }),
  },
  taxonomies: {
    tags: defineTaxonomy(['bot'], { pages: { base: 'tags', root: { title: 'ui.tags.title', description: 'ui.tags.text' } } }),
  },
  messages: { directory: 'messages', runtime: 'use-intl', schema: 'schema.ts' },
  mdx: {
    runtime: 'next', clientComponents: {},
    codeGroups: { build: { tabs: ['single-build', 'with-prebuild'] } },
  },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
`;

/** The schema: the skeleton, then the app's keys; a group kept by a marker. */
const SCHEMA = `import { skeleton, type MessageSchema, type MessagesOf } from '#figatellultimate/messages';

const _ = '';

export const schema = {
  ...skeleton,
  ui: {
    title: _,
    sort: { asc: _, desc: _ },
    search: { trigger: _, found: _ },
    // figatellultimate-keep: read by the e-mail templates, outside this app
    legacy: { a: _, b: _ },
    picked: _,
    // Named by the config alone: the texts of the list of the tags.
    tags: { title: _, text: _ },
    dead: _,
  },
} as const satisfies MessageSchema;

export type AppMessages = MessagesOf<typeof schema>;
`;

/** A locale's module: every key of the schema, \`extra\` keys added. */
const messages = (locale: 'fr' | 'en', extra = ''): string => `import type { AppMessages } from './schema.ts';

export default {
  content: { blog: { news: { $: { title: 'news (${locale})' } } } },
  codeGroups: {
    build: {
      label: 'Build',
      tabs: { 'single-build': 'One script', 'with-prebuild': 'With prebuild' },
    },
  },
  ui: {
    title: 'title', sort: { asc: 'asc', desc: 'desc' }, search: { trigger: 'trigger', found: 'found' },
    legacy: { a: 'a', b: 'b' }, picked: 'picked', tags: { title: 'tags', text: 'text' }, dead: 'dead',${extra}
  },
} as const satisfies AppMessages;
`;

/** The app: every way a key is reached, but \`ui.dead\`; and a value typed as any key, which reaches none. */
const APP = `import { createTranslator } from '@figatellultimate/use-intl';
import { loadMessages, type MessageKey } from '#figatellultimate/messages';

const SORTS = ['asc', 'desc'] as const;
const group = 'build';
const tab = 'single-build';

export async function render(): Promise<string[]> {
  const messages = await loadMessages('fr');
  const t = createTranslator({ locale: 'fr', messages });
  const search = createTranslator({ locale: 'fr', messages, namespace: 'ui.search' });
  const pick = (key: 'ui.picked' | 'ui.title'): string => t(key);
  // Typed as any key, as generated data is (a folder's label): it says nothing, its keys count where written.
  const label = (key: MessageKey): string => t(key);

  return [
    t('content.blog.news.$.title'),
    t(\`codeGroups.\${group}.label\`),
    t(\`codeGroups.\${group}.tabs.\${tab}\`),
    ...SORTS.map((sort) => t(\`ui.sort.\${sort}\`)),
    search('trigger'),
    search('found'),
    pick('ui.title'),
    label('ui.title'),
  ];
}
`;

const TSCONFIG = {
  compilerOptions: {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    allowImportingTsExtensions: true,
    target: 'ESNext',
    module: 'NodeNext',
    moduleResolution: 'NodeNext',
    // The workspace's packages, from their sources (no build needed).
    customConditions: ['@figatellultimate/source'],
  },
  include: ['**/*.ts'],
};

const project = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

async function run(command: 'build' | 'check', ...options: string[]): Promise<{ code: number; output: string }> {
  let output = '';

  const stdout = new Writable({
    write(chunk: Buffer, _encoding, done) {
      output += chunk.toString();
      done();
    },
  });

  const code = await main([command, '--config', join(project.basePath, 'figatellultimate.config.ts'), ...options], {
    stdout,
    fancy: false,
    cwd: project.basePath,
  });

  return { code, output };
}

/** The keys reported as unused in an output. */
const unusedIn = (output: string): string[] =>
  [...output.matchAll(/"([^"]+)" is not used by the app/g)].map((m) => m[1] ?? '');

beforeAll(async () => {
  await project.create(
    'package.json',
    JSON.stringify({ type: 'module', imports: { '#figatellultimate/*': './.figatellultimate/*/index.js' } }),
  );
  await project.create('tsconfig.json', JSON.stringify(TSCONFIG));
  await project.create('content/blog/news/first.mdx', '---\ntitle: First\n---\nFirst.\n');
  await project.create('content-collections.ts', CONTENT_COLLECTIONS_CONFIG);
  await project.create('figatellultimate.config.ts', FIGATELLULTIMATE_CONFIG);
  await project.create('messages/schema.ts', SCHEMA);
  await project.create('messages/fr.ts', messages('fr'));
  await project.create('messages/en.ts', messages('en'));
  await project.create('app.ts', APP);
});
afterAll(() => project.cleanup());

describe('unused messages, end to end', () => {
  it('build warns the one message no call reaches, located in the default locale, and still writes', async () => {
    const { code, output } = await run('build');

    expect(code).toBe(EXIT.ok);
    expect(await project.exists('.figatellultimate/messages/index.js')).toBe(true);
    expect(unusedIn(output)).toEqual(['ui.dead']);
    expect(output).toContain('messages/fr.ts');
    expect(output).toContain('figatellultimate-keep');
  });

  it('check, once built, warns the same', async () => {
    const { code, output } = await run('check');

    expect(code).toBe(EXIT.ok);
    expect(unusedIn(output)).toEqual(['ui.dead']);
  });

  it('resolves package sources and matches dynamic code group keys', () => {
    const usage = scanKeyUsage({
      directory: project.basePath,
      keys: ['codeGroups.build.label', 'codeGroups.build.tabs.single-build', 'codeGroups.build.tabs.with-prebuild'],
      skip: [],
      markers: [],
    });

    expect(usage?.used.has('codeGroups.build.label')).toBe(true);
    expect(usage?.used.has('codeGroups.build.tabs.single-build')).toBe(true);
    expect(usage?.used.has('codeGroups.build.tabs.with-prebuild')).toBe(false);
  });

  it('matches dynamic template expressions within their accepted namespace only', async () => {
    const dynamicApp = APP.replace(
      "    ...SORTS.map((sort) => t(`ui.sort.${sort}`)),\n    search('trigger'),\n    search('found'),",
      '    t(`ui.sort.${String(Date.now())}`),\n    search(`${String(Date.now())}`),',
    );

    await project.create('app.ts', dynamicApp);

    try {
      const { code, output } = await run('check');

      expect(code).toBe(EXIT.ok);
      expect(unusedIn(output)).toEqual(['ui.dead']);
    } finally {
      await project.create('app.ts', APP);
    }
  });

  it('keeps its scan when a post is added, and scans again when the app changes', async () => {
    const cache = 'node_modules/.cache/figatellultimate/unused-messages.json';

    await project.create('posts.ts', "export { listBlog } from '#figatellultimate/blog';\n");
    await run('build');

    // The kept scan claims the app uses the dead key: a build giving it back warns nothing, one scanning again does.
    const kept = await project.contents(cache);

    expect(kept).toContain('"used":[');
    expect(kept).not.toContain('"used":["ui.dead"');
    await project.create(cache, kept.replace('"used":[', '"used":["ui.dead",'));
    await project.create('content/blog/news/second.mdx', '---\ntitle: Second\n---\nSecond.\n');

    expect(unusedIn((await run('build')).output)).toEqual([]);
    expect(await project.contents('.figatellultimate/blog/types.d.ts')).toContain('"second"');

    await project.create('posts.ts', "export { listBlog as posts } from '#figatellultimate/blog';\n");
    expect(unusedIn((await run('build')).output)).toEqual(['ui.dead']);

    await project.remove('posts.ts');
    await project.remove('content/blog/news/second.mdx');
    await run('build');
  });

  it.each(['build', 'check'] as const)('%s --no-unused skips the scan, silently', async (command) => {
    const { code, output } = await run(command, '--no-unused');

    expect(code).toBe(EXIT.ok);
    expect(unusedIn(output)).toEqual([]);
    expect(output).not.toContain('Unused messages not checked');
  });

  it('a typed label builder receiving the translator marks only its accepted keys as used', async () => {
    const withBuilder = APP.replace(
      'export async function render(): Promise<string[]> {',
      `const directBuilder = (fn: (key: 'ui.dead') => string): string => fn('ui.dead');
const optionBuilder = (options: { readonly t: (key: 'ui.dead') => string }): string => options.t('ui.dead');

export async function render(): Promise<string[]> {`,
    );

    await project.create(
      'app.ts',
      withBuilder.replace("pick('ui.title'),", "pick('ui.title'),\n    directBuilder(t),"),
    );
    expect(unusedIn((await run('check')).output)).toEqual([]);

    await project.create(
      'app.ts',
      withBuilder.replace("pick('ui.title'),", "pick('ui.title'),\n    optionBuilder({ t }),"),
    );
    expect(unusedIn((await run('check')).output)).toEqual([]);

    // Generic async site/extension factories: passing a bound kit preserves exact narrow keys without masking broad overloads.
    const withFactory = APP.replace(
      'export async function render(): Promise<string[]> {',
      `interface BaseT { (key: 'ui.title'): string; (key: MessageKey): string }
interface ExtT { (key: 'ui.dead'): string; (key: MessageKey): string }
const createKit = <T extends BaseT>(opts: { readonly i18n: { readonly getT: (locale: 'fr' | 'en') => Promise<T> } }) => opts;
const createExt = <T extends ExtT>(kit: { readonly i18n: { readonly getT: (locale: 'fr' | 'en') => Promise<T> } }) => kit;

export async function render(): Promise<string[]> {`,
    );

    await project.create(
      'app.ts',
      withFactory.replace(
        "pick('ui.title'),",
        "pick('ui.title'),\n    (await createKit({ i18n: { getT: async (_locale: 'fr' | 'en') => t } }).i18n.getT('fr'))('ui.title'),",
      ),
    );
    expect(unusedIn((await run('check')).output)).toEqual(['ui.dead']);

    await project.create(
      'app.ts',
      withFactory.replace(
        "pick('ui.title'),",
        "pick('ui.title'),\n    (await createExt(createKit({ i18n: { getT: async (_locale: 'fr' | 'en') => t } })).i18n.getT('fr'))('ui.title'),",
      ),
    );
    expect(unusedIn((await run('check')).output)).toEqual([]);

    await project.create('app.ts', APP);
  });

  it('reads the static keys a factory requires of its translator, aliases included', async () => {
    await project.create(
      'required-messages.ts',
      `
type AcceptedKeys<T> = T extends (key: infer Key, ...rest: never[]) => unknown ? Key : never;
export type RequiredMessages<T, Needed extends string> = [Exclude<Needed, AcceptedKeys<T>>] extends [never]
  ? unknown
  : { readonly missingMessages: Exclude<Needed, AcceptedKeys<T>> };
`,
    );

    const declaration = `
import type { RequiredMessages as NeededMessages } from './required-messages.js';
type CoreMessages<T> = NeededMessages<T, 'ui.dead'>;
declare function requireUi<T>(options: { readonly t: T } & CoreMessages<T>): void;
`;

    await project.create(
      'app.ts',
      APP.replace('export async function render', declaration + '\nexport async function render').replace(
        '  return [',
        '  requireUi({ t });\n\n  return [',
      ),
    );

    expect(unusedIn((await run('check')).output)).toEqual([]);
  });

  it('ignores a homonymous type without the required-message contract', async () => {
    const declaration = `
type RequiredMessages<T, Needed extends string> = { readonly t: T; title?: Needed };
declare function labels<T>(options: RequiredMessages<T, 'ui.dead'>): void;
`;

    await project.create(
      'app.ts',
      APP.replace('export async function render', declaration + '\nexport async function render').replace(
        '  return [',
        '  labels({ t });\n\n  return [',
      ),
    );

    expect(unusedIn((await run('check')).output)).toEqual(['ui.dead']);
  });

  it('stops on a text of the list of the tags that is no message, since no call names it', async () => {
    await project.create('figatellultimate.config.ts', FIGATELLULTIMATE_CONFIG.replace('ui.tags.text', 'ui.tags.tetx'));

    try {
      const { code, output } = await run('check');

      expect(code).toBe(EXIT.content);
      expect(output).toMatch(/the description "ui\.tags\.tetx" of the list of the tags .*\n.*"ui\.tags\.text"/);
    } finally {
      await project.create('figatellultimate.config.ts', FIGATELLULTIMATE_CONFIG);
    }
  });

  it('a call reaching the message silences it', async () => {
    await project.create('app.ts', APP.replace("pick('ui.title'),", "pick('ui.title'),\n    t('ui.dead'),"));

    expect(unusedIn((await run('check')).output)).toEqual([]);
  });

  it('check skips, and says so, while .figatellultimate/ is older than the messages: its types would mislead', async () => {
    await project.create('messages/schema.ts', SCHEMA.replace('dead: _,', 'dead: _,\n    fresh: _,'));
    await project.create('messages/fr.ts', messages('fr', " fresh: 'fresh',"));
    await project.create('messages/en.ts', messages('en', " fresh: 'fresh',"));
    const { output } = await run('check');

    expect(unusedIn(output)).toEqual([]);
    expect(output).toContain('Unused messages not checked');
    expect(unusedIn((await run('build')).output)).toEqual(['ui.fresh']);
  });

  it('a marker keeps its message only with a reason', async () => {
    const marked = (marker: string): string => SCHEMA.replace('dead: _,', `dead: _,\n    ${marker}\n    fresh: _,`);

    await project.create('messages/schema.ts', marked('// figatellultimate-keep:'));

    expect(unusedIn((await run('build')).output)).toEqual(['ui.fresh']);

    await project.create('messages/schema.ts', marked('// figatellultimate-keep: shown by the next release'));

    expect(unusedIn((await run('build')).output)).toEqual([]);
  });
});
