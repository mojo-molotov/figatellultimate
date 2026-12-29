import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { extractWorkspaceApiDocs, formatApiReferenceMarkdown } from '../api-reference.ts';

const packages = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

/** Two packages: every form of export, and a name that comes from the other package. */
beforeAll(async () => {
  const manifest = (name: string, entries: Readonly<Record<string, string>>) =>
    JSON.stringify({
      name,
      type: 'module',
      exports: Object.fromEntries(
        Object.entries(entries).map(([entry, source]) => [entry, { '@figatellultimate/source': source }]),
      ),
    });

  await packages.create('one/package.json', manifest('one', { '.': './index.ts', './style.css': './style.css' }));
  await packages.create('two/package.json', manifest('two', { '.': './index.ts', './more': './more.ts' }));
  await packages.create('two/more.ts', '/** Another entry. */\nexport const more = 1;\n');
  await packages.create('two/index.ts', "export { more as renamed } from './more.js';\n");
  await packages.create(
    'one/parts.ts',
    [
      '/** Module header that must never leak onto exports. */',
      '',
      '/** Its own words. */',
      'export const plain = 1;',
      '/** Both halves. */',
      'export const { left, right } = { left: 1, right: 2 };',
      '/** A choice. */',
      'export enum Choice { One }',
      'export type Alias = string;',
      'export class Shape {}',
    ].join('\n'),
  );
  await packages.create(
    'one/index.ts',
    [
      "export * from './parts.js';",
      "export { left as start } from './parts.js';",
      'function hidden(): void {}',
      'hidden();',
      '/**',
      ' * Formats a greeting, `a | b`.',
      ' *',
      ' * @param name - Recipient name.',
      ' * @returns Greeting line.',
      ' * @example',
      " * export const shown = greet('Ada');",
      ' */',
      'export async function* greet(name: string): AsyncGenerator<string> { yield name; }',
      '/** Greeting options. */',
      'export interface GreetOptions { readonly name: string; }',
    ].join('\n'),
  );
});

afterAll(() => packages.cleanup());

describe('api-reference generator', () => {
  it('lists every form of export by its public name, sorted, with its text, and nothing an example shows', () => {
    const [one, two] = extractWorkspaceApiDocs(packages.basePath);

    expect(one?.entries.map(({ entry }) => entry)).toEqual(['.']);
    expect(one?.entries[0]?.symbols).toEqual([
      { name: 'Alias', kind: 'type', summary: '' },
      { name: 'Choice', kind: 'enum', summary: 'A choice.' },
      {
        name: 'greet',
        kind: 'function',
        summary: 'Formats a greeting, `a | b`.',
        example: "export const shown = greet('Ada');",
      },
      { name: 'GreetOptions', kind: 'interface', summary: 'Greeting options.' },
      { name: 'left', kind: 'const', summary: 'Both halves.' },
      { name: 'plain', kind: 'const', summary: 'Its own words.' },
      { name: 'right', kind: 'const', summary: 'Both halves.' },
      { name: 'Shape', kind: 'class', summary: '' },
      { name: 'start', kind: 'const', summary: 'Both halves.' },
    ]);
    expect(two?.entries.map(({ entry, symbols }) => [entry, symbols.map(({ name }) => name)])).toEqual([
      ['.', ['renamed']],
      ['./more', ['more']],
    ]);
  });

  it('formats a table and the examples', () => {
    const markdown = formatApiReferenceMarkdown(extractWorkspaceApiDocs(packages.basePath, 'one'));

    expect(markdown).toContain('## `one`');
    expect(markdown).not.toContain('## `two`');
    expect(markdown).toContain('| `Alias` | `type` | - |');
    expect(markdown).not.toContain('\u2014');
    expect(markdown).toContain('| `greet` | `function` | Formats a greeting, `a \\| b`. |');
    expect(markdown).toContain("#### Example: `greet`\n\n```ts\nexport const shown = greet('Ada');\n```");
  });

  it('refuses a package it does not know, with the closest name', () => {
    expect(() => extractWorkspaceApiDocs(packages.basePath, 'onee')).toThrow(
      'No published package "onee". Did you mean one?',
    );
  });
});
