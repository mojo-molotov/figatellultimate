import {
  analyze,
  assemble,
  contentMessageTree,
  defineCollection,
  defineConfig,
  defineLocales,
  defineTaxonomy,
  locale,
  segment,
  slug,
  type ContentSource,
  type FigatellultimateConfig,
} from '@figatellultimate/core';
import { analyzeMessages } from '@figatellultimate/messages';
import { Project, ts } from 'ts-morph';
import { describe, expect, it } from 'vitest';

import { emit, type GeneratedFile } from '../index.js';

const OUTPUT = '/project/.figatellultimate';

const source: ContentSource = {
  directories: () => Promise.resolve({ blog: 'content/blog' }),
  async *documents() {
    yield* [];
    await Promise.resolve();
  },
};

const config: FigatellultimateConfig = defineConfig({
  locales: defineLocales({ list: { fr: { label: 'Français' }, en: { label: 'English' } }, default: 'fr' }),
  collections: {
    blog: defineCollection({
      entry: 'blogPost',
      base: 'blog',
      grammar: [segment('category'), segment('subcategory'), locale(), slug()],
      messages: { category: ['title'], subcategory: ['title'] },
      folderPages: { levels: ['category'] },
    }),
  },
  taxonomies: { tags: defineTaxonomy(['bot'], { messages: ['label'] }) },
  messages: { directory: 'messages' },
  source,
  splitRoutes: false,
});

const SOURCES = ['patch-notes/bot/post.mdx'].map((sourcePath) => ({ collection: 'blog', sourcePath }));

type Module = Record<string, unknown>;

const CODE_GROUP_MESSAGES: Module = {
  'package-manager': { label: 'Package manager', tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' } },
};

const FR: Module = {
  codeGroups: CODE_GROUP_MESSAGES,
  content: { blog: { 'patch-notes': { $: { title: 'Notes' }, bot: { $: { title: 'Bot' } } } } },
  taxonomies: { tags: { bot: { label: 'Bot' } } },
  home: {
    posts: '{count, plural, one {# billet} many {# billets} other {# billets}}',
    greeting: '{gender, select, female {Bienvenue} other {Bienvenu}} {name}, le {day, date}',
    // Argument names ICU accepts, TypeScript not as a bare property name: a digit first, an emoji, a number.
    badge: '{1st} {🎉} {0}',
    seats: '{seats, select, 1 {Une place} 2 {Deux places}} ({seats, number})',
    title: 'Accueil',
  },
};

const EN: Module = {
  codeGroups: CODE_GROUP_MESSAGES,
  content: { blog: { 'patch-notes': { $: { title: 'Patch notes' }, bot: { $: { title: 'Bot' } } } } },
  taxonomies: { tags: { bot: { label: 'Bot' } } },
  home: {
    posts: '{count, plural, one {# post} other {# posts}}',
    greeting: '{gender, select, female {Welcome} other {Welcome}} {name}, on {day, date}',
    badge: '{1st} {🎉} {0}',
    seats: '{seats, select, 1 {One seat} 2 {Two seats}} ({seats, number})',
    title: 'Home',
  },
};

/** A message module as the user writes it: JSON is a valid object literal. */
const moduleSource = (messages: Module, type: 'ReferenceMessages' | 'Messages'): string =>
  `import type { ${type} } from '../.figatellultimate/messages/index.js';\n\nexport default ${JSON.stringify(messages)} as const satisfies ${type};\n`;

/** A deep copy of a module, changed by `edit`. */
function variant(messages: Module, edit: (copy: Module) => void): Module {
  const copy = structuredClone(messages);

  edit(copy);

  return copy;
}
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** A nested group of a module, checked rather than cast: the tests edit it in place. */
function group(parent: unknown, ...path: readonly string[]): Record<string, unknown> {
  let node = parent;

  for (const key of path) node = isRecord(node) ? node[key] : undefined;

  if (!isRecord(node)) throw new Error(`No group at ${path.join('.')}`);

  return node;
}
const home = (messages: Module): Record<string, unknown> => group(messages, 'home');
const patchNotes = (messages: Module): Record<string, unknown> => group(messages, 'content', 'blog', 'patch-notes');

/** The generated modules, from the real analysis of the modules above (evaluated as plain objects). */
function generate(
  codeGroups?: Parameters<typeof contentMessageTree>[0]['codeGroups'],
  folders: Pick<FigatellultimateConfig, 'output' | 'messages'> = {},
): GeneratedFile[] {
  const analysis = analyze({ locales: config.locales, collections: config.collections, sources: SOURCES });

  const tree = contentMessageTree({
    collections: config.collections,
    taxonomies: config.taxonomies ?? {},
    entries: analysis.entries,
    ...(codeGroups === undefined ? {} : { codeGroups }),
  });

  const localized = {
    codeGroups: Object.fromEntries(
      Object.entries(tree.codeGroups ?? {}).map(([name, declaration]) => [
        name,
        { label: name, tabs: Object.fromEntries(declaration.tabs.map((tab) => [tab, tab])) },
      ]),
    ),
  };

  const messages = analyzeMessages({
    locales: config.locales,
    tree,
    modules: { 'fr.ts': { ...FR, ...localized }, 'en.ts': { ...EN, ...localized } },
  });

  // Precondition: the fixtures are valid, so the generated types describe them.
  expect(messages.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);

  const assembly = assemble({
    analysis,
    documents: SOURCES.map((s) => ({ ...s, data: {}, body: '' })),
    sourceDiagnostics: [],
    collections: config.collections,
    taxonomies: config.taxonomies ?? {},
    environment: { drafts: 'include', testContent: 'include' },
  });

  return [...emit({ config: { ...config, ...folders }, assembly, outputDirectory: OUTPUT, messages: messages.model })];
}

const file = (generated: readonly GeneratedFile[], path: string): string => {
  const found = generated.find((f) => f.path === path);

  if (found === undefined) throw new Error(`Not generated: ${path}`);

  return found.contents;
};

/** A project compiled in memory: its files by path, next to the generated declarations, which an app's typecheck reads. */
type ProjectFiles = Readonly<Record<string, string>>;

/**
 * Compiles projects in memory, each in its own folder of one program: TypeScript's libraries are read and checked once.
 *
 * @returns Each project's errors, one per line, in the order given.
 */
function typecheck(projects: readonly ProjectFiles[], generated: readonly GeneratedFile[] = generate()): string[] {
  const program = new Project({
    useInMemoryFileSystem: true,
    compilerOptions: {
      strict: true,
      noEmit: true,
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      exactOptionalPropertyTypes: true,
      noUncheckedIndexedAccess: true,
    },
  });

  program.createSourceFile('/package.json', JSON.stringify({ type: 'module' }));

  for (const [index, files] of projects.entries()) {
    for (const { path, contents } of generated.filter((f) => f.path.endsWith('.d.ts')))
      program.createSourceFile(`/${String(index)}/.figatellultimate/${path}`, contents);

    for (const [path, contents] of Object.entries(files))
      program.createSourceFile(`/${String(index)}/${path}`, contents);
  }

  const errors = projects.map((): string[] => []);

  for (const diagnostic of program.getPreEmitDiagnostics()) {
    const file = diagnostic.getSourceFile();
    const index = Number(file?.getFilePath().split('/')[1] ?? Number.NaN);
    const text = ts.flattenDiagnosticMessageText(diagnostic.compilerObject.messageText, ' ');
    const found = errors[index];

    // An error outside every project would otherwise be lost, and the check pass.
    if (found === undefined) throw new Error(`TypeScript failed outside the projects: ${text}`);

    found.push(`${file?.getBaseName() ?? '?'}:${String(diagnostic.getLineNumber())} ${text}`);
  }

  return errors.map((lines) => lines.join('\n'));
}

/** The message modules of a project, `fr` the reference. */
const messageFiles = (modules: { readonly fr?: Module; readonly en?: Module } = {}): ProjectFiles => ({
  'messages/fr.ts': moduleSource(modules.fr ?? FR, 'ReferenceMessages'),
  'messages/en.ts': moduleSource(modules.en ?? EN, 'Messages'),
});

describe('emit: messages', () => {
  it('emits the message types and loader, and locale metadata @allure.label.tag:i18n', () => {
    const generated = generate();

    expect(generated.map((f) => f.path).filter((path) => path.startsWith('messages/'))).toEqual([
      'messages/index.d.ts',
      'messages/index.js',
      'messages/types.d.ts',
    ]);
    expect(file(generated, 'locales/index.js')).toContain('"label": "Français"');
    expect(file(generated, 'messages/types.d.ts')).toMatchSnapshot();
    expect(file(generated, 'messages/index.js')).toMatchSnapshot();
    expect(file(generated, 'messages/index.d.ts')).toMatchSnapshot();
  });

  it.each([
    ['beside the output', '.figatellultimate', 'messages', '../../messages'],
    ['beside a deeper output', 'src/generated', 'src/messages', '../../messages'],
    ['in the output', 'src', 'src/texts', '../texts'],
    ['in the messages’ own output', 'src', 'src/messages/texts', './texts'],
    ['that is the output', 'src', 'src', '..'],
    ['that is the messages’ own output', 'src', 'src/messages', '.'],
  ])('imports the files of a messages folder %s', (_, output, directory, from) => {
    const loader = file(generate(undefined, { output, messages: { directory } }), 'messages/index.js');

    expect(loader).toContain(`import("${from}/fr.ts")`);
  });

  it('adds every code group label and tab to the required messages and skeleton @allure.label.tag:i18n', () => {
    const generated = generate({ routes: { tabs: ['one-route', 'route-per-base'] } });
    const types = file(generated, 'messages/types.d.ts');
    const loader = file(generated, 'messages/index.js');

    expect(types).toContain('readonly "codeGroups"');
    expect(types).toContain('readonly "route-per-base": string');
    expect(loader).toContain('codeGroups');
    expect(loader).toContain('one-route');
  });

  it('valid message modules and an app using them typecheck @allure.label.tag:i18n', () => {
    const app = `
import { loadMessages, type MessageKey, type Messages, type MessageTable } from './.figatellultimate/messages/index.js';
import { localeInfo } from './.figatellultimate/locales/index.js';

const key: MessageKey = 'content.blog.patch-notes.$.title';
const taxonomy: MessageKey = 'taxonomies.tags.bot.label';
const posts: MessageTable['home.posts'] = { count: 3 };
const greeting: MessageTable['home.greeting'] = { gender: 'female', name: 'Ada', day: new Date() };
const open: MessageTable['home.greeting'] = { gender: 'anything', name: 2, day: 0 };
const badge: MessageTable['home.badge'] = { '1st': 'gold', '🎉': 'party', 0: 'zero' };
// @ts-expect-error every argument, whatever its name
const half: MessageTable['home.badge'] = { '1st': 'gold' };
const dir: 'ltr' | 'rtl' = localeInfo.en.dir;
export async function load(): Promise<Messages> {
  return loadMessages('en');
}
// @ts-expect-error unknown key
const typo: MessageKey = 'content.blog.patch-note.$.title';
// @ts-expect-error count is a number
const wrong: MessageTable['home.posts'] = { count: 'three' };
const none: MessageTable['home.title'] = undefined; // no argument
// @ts-expect-error 'home.title' takes no argument
const extra: MessageTable['home.title'] = { name: 'x' };
void [key, taxonomy, posts, greeting, open, badge, half, dir, typo, wrong, none, extra];
`;

    expect(typecheck([{ ...messageFiles(), 'app.ts': app }])).toEqual(['']);
  });

  it('a locale missing a key, or with an extra one, fails its own typecheck @allure.label.severity:critical @allure.label.tag:i18n', () => {
    const missing = variant(EN, (m) => delete home(m)['title']);
    const extra = variant(EN, (m) => (home(m)['titel'] = 'typo'));
    const missingContent = variant(EN, (m) => delete patchNotes(m)['bot']);

    expect(
      typecheck([
        messageFiles({ en: missing }),
        messageFiles({ en: extra }),
        messageFiles({ en: missingContent }),
        // The reference is free outside the content, but not inside it.
        messageFiles({ fr: variant(FR, (m) => (home(m)['extra'] = 'ok')) }),
        messageFiles({ fr: variant(FR, (m) => delete patchNotes(m)['bot']) }),
      ]),
    ).toEqual([
      expect.stringMatching(/en\.ts.*"title"' is missing/),
      expect.stringMatching(/en\.ts.*titel/),
      expect.stringMatching(/en\.ts.*"bot"' is missing/),
      '',
      expect.stringMatching(/fr\.ts.*"bot"' is missing/),
    ]);
  });
});

describe('emit: the message skeleton', () => {
  /** The app's schema as the example writes it: figatellultimate's skeleton spread, then the app's own keys as holes. */
  const SCHEMA = `import { skeleton, type MessageSchema, type MessagesOf } from '../.figatellultimate/messages/index.js';

const _ = '';
export const schema = {
  ...skeleton,
  home: { posts: _, greeting: _, badge: _, seats: _, title: _ },
} as const satisfies MessageSchema;

export type AppMessages = MessagesOf<typeof schema>;
`;

  const locale = (messages: Module): string =>
    `import type { AppMessages } from './schema.js';\n\nconst messages = ${JSON.stringify(messages)} as const satisfies AppMessages;\n\nexport default messages;\n`;

  const schemaFiles = (
    modules: { readonly fr?: Module; readonly en?: Module } = {},
    schema = SCHEMA,
  ): ProjectFiles => ({
    'messages/schema.ts': schema,
    'messages/fr.ts': locale(modules.fr ?? FR),
    'messages/en.ts': locale(modules.en ?? EN),
  });

  it('emits the content part as a value with holes, the one place its shape enters the app @allure.label.tag:i18n', () => {
    const generated = generate();

    expect(file(generated, 'messages/index.js')).toContain('export const skeleton = Object.freeze(');
    expect(file(generated, 'messages/index.d.ts')).toContain('export declare const skeleton: ContentSkeleton;');
  });

  it('every locale, the default one included, satisfies the schema composed from it, its content part never forgotten @allure.label.tag:i18n', () => {
    expect(
      typecheck([
        schemaFiles(),
        schemaFiles({ fr: variant(FR, (m) => delete patchNotes(m)['bot']) }),
        schemaFiles({ en: variant(EN, (m) => delete home(m)['title']) }),
        schemaFiles({ fr: variant(FR, (m) => (home(m)['titel'] = 'typo')) }),
        schemaFiles({}, SCHEMA.replace('  ...skeleton,\n', '')),
      ]),
    ).toEqual([
      '',
      expect.stringMatching(/fr\.ts.*"bot"' is missing/),
      expect.stringMatching(/en\.ts.*'title' is missing/),
      expect.stringMatching(/fr\.ts.*titel/),
      expect.stringMatching(/schema\.ts.*content/),
    ]);
  });
});

describe('emit: messages for the use-intl adapter', () => {
  const withRuntime: FigatellultimateConfig = defineConfig({
    ...config,
    messages: { directory: 'messages', runtime: 'use-intl' },
  });

  const emitted = (messages: 'read' | 'not read'): GeneratedFile[] => {
    const analysis = analyze({ locales: config.locales, collections: config.collections, sources: SOURCES });

    const tree = contentMessageTree({
      collections: config.collections,
      taxonomies: config.taxonomies ?? {},
      entries: analysis.entries,
    });

    const model = analyzeMessages({ locales: config.locales, tree, modules: { 'fr.ts': FR, 'en.ts': EN } }).model;

    const assembly = assemble({
      analysis,
      documents: SOURCES.map((s) => ({ ...s, data: {}, body: '' })),
      sourceDiagnostics: [],
      collections: config.collections,
      taxonomies: config.taxonomies ?? {},
      environment: { drafts: 'include', testContent: 'include' },
    });

    return [
      ...emit({
        config: withRuntime,
        assembly,
        outputDirectory: OUTPUT,
        ...(messages === 'read' ? { messages: model } : {}),
      }),
    ];
  };

  it.each([
    ['read', 'MessageKey'],
    ['not read', 'string'],
  ] as const)('types the message keys of a folder, the messages %s: %s', (messages, type) => {
    const generated = emitted(messages);
    const folder = file(generated, 'blog/index.d.ts');

    expect(/Partial<Record<([^>]*)>>/.exec(folder)?.[1]).toBe(`"title", ${type}`);
    // What is not generated is not imported.
    expect(generated.some(({ path }) => path.startsWith('messages/'))).toBe(messages === 'read');
    expect(folder.includes("'../messages/index.js'")).toBe(messages === 'read');
  });

  it('registers the table, the namespaces, the shape and the locales with the adapter @allure.label.tag:i18n', () => {
    const generated = emitted('read');

    const errors = typecheck(
      [
        {
          ...messageFiles(),
          // A minimal stand-in for the adapter: only its `Register` interface matters here.
          'node_modules/@figatellultimate/use-intl/package.json': JSON.stringify({
            name: '@figatellultimate/use-intl',
            type: 'module',
            types: 'index.d.ts',
          }),
          'node_modules/@figatellultimate/use-intl/index.d.ts':
            'export interface Register {}\nexport type Registered<K extends string> = Register extends Record<K, infer T> ? T : never;\n',
          'app.ts': `import type { Registered } from '@figatellultimate/use-intl';
import type { MessageTable } from './.figatellultimate/messages/index.js';
const args: Registered<'table'>['home.posts'] = { count: 1 };
const scope: Registered<'namespace'> = 'content.blog.patch-notes';
const locale: Registered<'locale'> = 'en';
// @ts-expect-error not a group
const leaf: Registered<'namespace'> = 'home.posts';
export const same: Registered<'table'> extends MessageTable ? true : false = true;
void [args, scope, locale, leaf];
`,
        },
      ],
      generated,
    );

    expect(errors).toEqual(['']);
    expect(generated.find((f) => f.path === 'messages/types.d.ts')?.contents).toContain(
      'declare module "@figatellultimate/use-intl"',
    );
  });
});
