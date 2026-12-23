import {
  analyze,
  contentMessageTree,
  defineCollection,
  defineLocales,
  defineTaxonomy,
  locale,
  requiredCodeGroupMessages,
  segment,
  slug,
  type MessageTree,
} from '@figatellultimate/core';
import { describe, expect, it } from 'vitest';

import { analyzeMessages } from '../analyze.js';
import type { MessageDiagnostic } from '../diagnostics.js';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** A nested group of a module, checked rather than cast: the tests edit it in place. */
function group(parent: unknown, ...path: readonly string[]): Record<string, unknown> {
  let node = parent;

  for (const key of path) node = isRecord(node) ? node[key] : undefined;

  if (!isRecord(node)) throw new Error(`No group at ${path.join('.')}`);

  return node;
}

const locales = defineLocales({ list: ['fr', 'en', 'ar'], default: 'fr' });

const blog = defineCollection({
  entry: 'blogPost',
  base: 'blog',
  grammar: [segment('category'), segment('subcategory'), locale(), slug()],
  messages: { category: ['title'], subcategory: ['title'] },
});

/** The required tree of a blog holding these paths, with a `tags` taxonomy needing a label. */
function treeOf(paths: readonly string[]): MessageTree {
  const { entries } = analyze({
    locales,
    collections: { blog },
    sources: paths.map((sourcePath) => ({ collection: 'blog', sourcePath })),
  });

  return {
    ...contentMessageTree({
      collections: { blog },
      taxonomies: { tags: defineTaxonomy(['bot'], { messages: ['label'] }) },
      entries,
    }),
    codeGroups: requiredCodeGroupMessages(undefined, Object.values(VALID)),
  };
}

/** A complete, valid module for the tree above, plus the app's own keys. */
const complete = (title: string, posts: string): Record<string, unknown> => ({
  codeGroups: {
    'package-manager': { label: 'Package manager', tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' } },
  },
  content: { blog: { 'patch-notes': { $: { title }, bot: { $: { title: `${title} bot` } } } } },
  taxonomies: { tags: { bot: { label: 'Bot' } } },
  home: { posts, welcome: 'Hello {name}' },
});

const VALID = {
  'fr.ts': complete('Notes', '{count, plural, one {# billet} many {# billets} other {# billets}}'),
  'en.ts': complete('Patch notes', '{count, plural, one {# post} other {# posts}}'),
  'ar.ts': complete('ملاحظات', '{count, plural, zero {لا} one {#} two {#} few {#} many {#} other {#}}'),
};

const TREE = treeOf(['patch-notes/bot/post.mdx']);

const codes = (diagnostics: readonly MessageDiagnostic[]): string[] =>
  diagnostics.map((d) => `${d.file} ${d.key ?? '-'} ${d.code}`);

describe('analyzeMessages', () => {
  it('accepts complete modules and models the reference with its ICU arguments', () => {
    const { diagnostics, model } = analyzeMessages({ locales, tree: TREE, modules: VALID });

    expect(codes(diagnostics)).toEqual([]);
    expect(model.files).toEqual({ fr: 'fr.ts', en: 'en.ts', ar: 'ar.ts' });
    const home = model.reference.children['home'];

    expect(home).toEqual({
      kind: 'group',
      children: {
        posts: { kind: 'message', args: { count: { kind: 'number' } } },
        welcome: { kind: 'message', args: { name: { kind: 'text' } } },
      },
    });
  });

  it('requires every configured code group label and tab in every locale', () => {
    const tree: MessageTree = { ...TREE, codeGroups: { routes: { tabs: ['one-route'] } } };
    const { diagnostics } = analyzeMessages({ locales, tree, modules: VALID });

    expect(codes(diagnostics)).toEqual([
      'ar.ts codeGroups.routes missing-message',
      'ar.ts codeGroups.package-manager unknown-message',
      'en.ts codeGroups.routes missing-message',
      'en.ts codeGroups.package-manager unknown-message',
      'fr.ts codeGroups.routes missing-message',
      'fr.ts codeGroups.package-manager unknown-message',
    ]);
  });

  it('allows the built-in defaults until the first locale supplies code group translations', () => {
    const modules = Object.fromEntries(
      Object.entries(VALID).map(([file, messages]) => [
        file,
        Object.fromEntries(Object.entries(messages).filter(([key]) => key !== 'codeGroups')),
      ]),
    );

    const analyze = (localized: Readonly<Record<string, unknown>>) =>
      analyzeMessages({
        locales,
        tree: { ...TREE, codeGroups: requiredCodeGroupMessages(undefined, Object.values(localized)) },
        modules: localized,
      }).diagnostics;

    expect(analyze(modules)).toEqual([]);
    expect(codes(analyze({ ...modules, 'fr.ts': { ...modules['fr.ts'], codeGroups: undefined } }))).toEqual([
      'fr.ts codeGroups invalid-message-module',
    ]);
    expect(codes(analyze({ ...modules, 'fr.ts': VALID['fr.ts'] }))).toEqual([
      'ar.ts codeGroups missing-message',
      'en.ts codeGroups missing-message',
    ]);
  });

  it('adding a folder requires its key in every locale, the reference included', () => {
    const tree = treeOf(['patch-notes/bot/post.mdx', 'patch-notes/dashboard/post.mdx']);
    const { diagnostics } = analyzeMessages({ locales, tree, modules: VALID });

    expect(codes(diagnostics)).toEqual([
      'ar.ts content.blog.patch-notes.dashboard missing-message',
      'en.ts content.blog.patch-notes.dashboard missing-message',
      'fr.ts content.blog.patch-notes.dashboard missing-message',
    ]);
  });

  it('reports a key removed from one locale only, and nothing else (a no-op analysis cannot pass)', () => {
    const en = complete('Patch notes', '{count, plural, one {# post} other {# posts}}');

    delete group(en, 'home')['welcome'];
    const { diagnostics } = analyzeMessages({ locales, tree: TREE, modules: { ...VALID, 'en.ts': en } });

    expect(diagnostics.map((d) => [d.file, d.key, d.code, d.data])).toEqual([
      ['en.ts', 'home.welcome', 'missing-message', { expected: 'text' }],
    ]);
  });

  it('says once that a key holds what no message is, or a text where a group goes', () => {
    const en = complete('Patch notes', '{count, plural, one {# post} other {# posts}}');

    group(en, 'home')['welcome'] = 3;
    group(en, 'content', 'blog')['patch-notes'] = 'Patch notes';
    const { diagnostics } = analyzeMessages({ locales, tree: TREE, modules: { ...VALID, 'en.ts': en } });

    expect(diagnostics.map((d) => [d.key, d.code])).toEqual([
      ['home.welcome', 'invalid-message-module'],
      ['content.blog.patch-notes', 'missing-message'],
    ]);
    expect(diagnostics[1]?.data).toEqual({ expected: 'group' });
  });

  it('reports unknown keys against the reference or the content, with suggestions', () => {
    const en = complete('Patch notes', '{count, plural, one {# post} other {# posts}}');

    group(en, 'home')['welcom'] = 'typo';
    const fr = complete('Notes', '{count, plural, one {# billet} many {#} other {# billets}}');

    group(fr, 'content', 'blog')['patch-note'] = { $: { title: 'x' } };
    const { diagnostics } = analyzeMessages({ locales, tree: TREE, modules: { ...VALID, 'en.ts': en, 'fr.ts': fr } });

    expect(diagnostics.map((d) => [d.key, d.code, d.data, d.suggestions])).toEqual([
      ['home.welcom', 'unknown-message', { against: 'reference' }, ['home.welcome']],
      ['content.blog.patch-note', 'unknown-message', { against: 'content' }, ['content.blog.patch-notes']],
    ]);
  });

  it('checks the ICU syntax, the `other` clause (once per argument) and the arguments of every locale against the reference', () => {
    const en = complete('Patch notes', '{count, plural, one {# post}} {count, plural, one {# draft}}');

    group(en, 'home')['welcome'] = 'Hello {firstName}';
    // Its error is not at the start, which is also what an error without a place would say.
    const ar = complete('ملاحظات', 'لا {count, plural, other {#}');
    const { diagnostics } = analyzeMessages({ locales, tree: TREE, modules: { ...VALID, 'en.ts': en, 'ar.ts': ar } });

    expect(diagnostics.map((d) => [d.file, d.key, d.code, d.data])).toEqual([
      ['ar.ts', 'home.posts', 'invalid-message-syntax', { problem: 'EXPECT_ARGUMENT_CLOSING_BRACE', offset: 3 }],
      ['en.ts', 'home.posts', 'missing-plural-other', { argument: 'count' }],
      ['en.ts', 'home.welcome', 'message-arguments-mismatch', { expected: ['name: text'], found: ['firstName: text'] }],
    ]);
  });

  it('types a formatted number, and refuses a tag, which the generated types cannot describe', () => {
    const en = complete('Patch notes', '{count, plural, one {# post} other {# posts}}');
    const fr = complete('Notes', '{count, plural, one {# billet} many {# billets} other {# billets}}');

    group(fr, 'home')['welcome'] = '{price, number}';
    group(en, 'home')['welcome'] = 'Hello <b>{price}</b>';

    const { model, diagnostics } = analyzeMessages({
      locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
      tree: TREE,
      modules: { 'fr.ts': fr, 'en.ts': en },
    });

    const home = model.reference.children['home'];

    expect(home?.kind === 'group' ? home.children['welcome'] : undefined).toEqual({
      kind: 'message',
      args: { price: { kind: 'number' } },
    });
    expect(diagnostics.map((d) => [d.file, d.key, d.code, d.data])).toEqual([
      ['en.ts', 'home.welcome', 'invalid-message-syntax', { problem: 'UNSUPPORTED_TAG', offset: 6 }],
    ]);
  });

  it('warns once per argument about plural categories a locale uses but its messages lack (exact `=n` selectors do not count)', () => {
    const fr = complete('Notes', '{count, plural, =0 {aucun} one {# billet} other {# billets}}');
    const ar = complete('ملاحظات', '{count, plural, one {#} other {#}} {count, plural, two {#} other {#}}');
    const { diagnostics } = analyzeMessages({ locales, tree: TREE, modules: { ...VALID, 'fr.ts': fr, 'ar.ts': ar } });

    expect(diagnostics.map((d) => [d.file, d.code, d.severity, d.data])).toEqual([
      [
        'ar.ts',
        'missing-plural-category',
        'warning',
        { argument: 'count', categories: ['zero', 'two', 'few', 'many', 'one'] },
      ],
      ['fr.ts', 'missing-plural-category', 'warning', { argument: 'count', categories: ['many'] }],
    ]);
  });

  it('reports missing modules, modules of undeclared locales, and invalid values', () => {
    const { diagnostics } = analyzeMessages({
      locales,
      tree: TREE,
      modules: {
        'fr.ts': VALID['fr.ts'],
        'eng.ts': VALID['en.ts'],
        'ar.ts': { ...VALID['ar.ts'], home: { posts: 3, welcome: 'x {name}' } },
      },
    });

    expect(diagnostics.map((d) => [d.file, d.key, d.code, d.suggestions])).toEqual([
      ['ar.ts', 'home.posts', 'invalid-message-module', []],
      ['en.ts', null, 'missing-message-module', []],
      ['eng.ts', null, 'unknown-message-module', ['en']],
    ]);
  });

  it('falls back to the required tree as the reference when the default module is missing', () => {
    const { model, diagnostics } = analyzeMessages({
      locales,
      tree: TREE,
      modules: { 'en.ts': VALID['en.ts'], 'ar.ts': VALID['ar.ts'] },
    });

    expect(codes(diagnostics)).toEqual(['fr.ts - missing-message-module']);
    expect(Object.keys(model.reference.children)).toEqual(['content', 'taxonomies', 'codeGroups']);
  });

  it('types the arguments of select, date and nested arguments; repeated selects merge their options; a plural count reused as text stays a number', () => {
    const fr = complete('Notes', '{count, plural, one {# billet de {author}} other {{count} billets le {day, date}}}');

    group(fr, 'home')['welcome'] =
      '{gender, select, female {Elle} other {On}} {name}, {gender, select, male {il} other {on}}';

    const en = complete(
      'Patch notes',
      '{count, plural, one {# post by {author}} other {{count} posts on {day, date}}}',
    );

    group(en, 'home')['welcome'] =
      '{gender, select, female {She} male {He} other {They}} {name}, {gender, select, other {}}';

    const { model, diagnostics } = analyzeMessages({
      locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
      tree: TREE,
      modules: { 'fr.ts': fr, 'en.ts': en },
    });

    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const home = model.reference.children['home'];

    expect(home?.kind === 'group' ? home.children : undefined).toEqual({
      posts: { kind: 'message', args: { count: { kind: 'number' }, author: { kind: 'text' }, day: { kind: 'date' } } },
      welcome: {
        kind: 'message',
        args: { gender: { kind: 'select', options: ['female', 'male'], open: true }, name: { kind: 'text' } },
      },
    });
  });

  // Each pair in both orders: the value a type allows must fit every use, in use-intl as in the browser's formatter.
  it.each([
    ['a text and a number', '{x}', '{x, number}', { kind: 'number' }],
    ['a text and a plural', '{x}', '{x, plural, one {#} many {#} other {#}}', { kind: 'number' }],
    ['a text and a choice', '{x}', '{x, select, a {A} other {B}}', { kind: 'select', options: ['a'], open: true }],
    ['a date and its time', '{x, date}', '{x, time}', { kind: 'date' }],
    ['a number and an open choice', '{x, number}', '{x, select, 1 {A} other {B}}', { kind: 'number' }],
    ['a number and a choice of numbers', '{x, number}', '{x, select, 1 {A} 2 {B}}', { kind: 'number', values: [1, 2] }],
    ['a number and a closed choice of words', '{x, number}', '{x, select, a {A} 01 {B}}', null],
    ['a date and a number', '{x, date}', '{x, number}', { kind: 'number' }],
    ['a date and a text', '{x, date}', '{x}', { kind: 'number' }, 'warning'],
    ['a date, a number and a text', '{x, date} {x, number}', '{x}', { kind: 'number' }, 'warning'],
    ['a date and an open choice', '{x, date}', '{x, select, a {A} other {B}}', { kind: 'number' }, 'warning'],
    ['a date and a closed choice of words', '{x, date}', '{x, select, a {A} b {B}}', null],
  ])('gives one type to an argument used as %s, or refuses it', (_, first, second, expected, doubt?: string) => {
    const fr = complete('Notes', '{count, plural, one {#} many {#} other {#}}');
    const en = complete('Patch notes', '{count, plural, one {#} other {#}}');

    group(fr, 'home')['welcome'] = `${first} ${second}`;
    group(en, 'home')['welcome'] = `${second} ${first}`;

    const { model, diagnostics } = analyzeMessages({
      locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
      tree: TREE,
      modules: { 'fr.ts': fr, 'en.ts': en },
    });

    const home = model.reference.children['home'];
    const welcome = home?.kind === 'group' ? home.children['welcome'] : undefined;

    const severity = expected === null ? 'error' : doubt;

    expect(codes(diagnostics)).toEqual(
      severity === undefined
        ? []
        : ['en.ts home.welcome message-argument-conflict', 'fr.ts home.welcome message-argument-conflict'],
    );
    expect(diagnostics.every((diagnostic) => diagnostic.severity === severity)).toBe(true);
    expect(welcome).toEqual({ kind: 'message', args: expected === null ? {} : { x: expected } });
  });

  // Each pair in both orders: the default locale's message, then a translation's.
  it.each([
    ['a date, and that date with its number', '{x, date}', '{x, date} {x, number}', { kind: 'number' }],
    ['an open choice, and a number', '{x, select, 1 {A} other {B}}', '{x, number}', { kind: 'number' }],
    [
      'a number, and a choice of numbers',
      '{x, number}',
      '{x, number} {x, select, 1 {A} 2 {B}}',
      { kind: 'number', values: [1, 2] },
    ],
    ['a text, and a number', '{x}', '{x, number}', null],
    ['a date, and an open choice', '{x, date}', '{x, select, a {A} other {B}}', null],
    ['an argument, and one more', '{x, date}', '{x, date} {constructor}', null],
  ])('tells whether two locales use an argument alike: %s', (_, one, other, expected) => {
    for (const [reference, translation] of [
      [one, other],
      [other, one],
    ]) {
      const fr = complete('Notes', '{count, plural, one {#} many {#} other {#}}');
      const en = complete('Patch notes', '{count, plural, one {#} other {#}}');

      group(fr, 'home')['welcome'] = reference;
      group(en, 'home')['welcome'] = translation;

      const { model, diagnostics } = analyzeMessages({
        locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
        tree: TREE,
        modules: { 'fr.ts': fr, 'en.ts': en },
      });

      const home = model.reference.children['home'];

      expect(codes(diagnostics)).toEqual(expected === null ? ['en.ts home.welcome message-arguments-mismatch'] : []);

      // The type generated from the default locale fits the translation too.
      if (expected !== null)
        expect(home?.kind === 'group' ? home.children['welcome'] : undefined).toEqual({
          kind: 'message',
          args: { x: expected },
        });
    }
  });

  it('rejects a top-level string default export as an invalid message module', () => {
    const { diagnostics } = analyzeMessages({
      locales,
      tree: TREE,
      modules: { ...VALID, 'en.ts': 'oops' },
    });

    expect(codes(diagnostics)).toEqual(['en.ts - invalid-message-module']);
  });

  it('rejects message keys containing dots to avoid path collisions', () => {
    const base = complete('Patch notes', '{count, plural, one {# post} other {# posts}}');

    const dotted = {
      ...base,
      home: { ...group(base, 'home'), 'a.b': 'oops' },
    };

    const { diagnostics } = analyzeMessages({
      locales,
      tree: TREE,
      modules: { ...VALID, 'en.ts': dotted },
    });

    expect(codes(diagnostics)).toEqual(['en.ts home.a.b invalid-message-module']);
  });
});
