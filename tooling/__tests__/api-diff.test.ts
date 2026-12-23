import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

import { compareApis, type ApiChange } from '../api-diff.ts';

const fs = new FileSystem(join(tmpdir(), `figatellultimate-api-${String(process.pid)}`));

afterEach(() => fs.cleanup());

/** Compares two versions of a package, each given by the declarations of its entries. */
async function changesOf(
  before: Readonly<Record<string, string>>,
  after: Readonly<Record<string, string>>,
): Promise<readonly ApiChange[]> {
  for (const [version, entries] of Object.entries({ before, after })) {
    const exports: Record<string, { readonly types: string }> = {};

    for (const name of Object.keys(entries))
      exports[name === 'index' ? '.' : `./${name}`] = { types: `./dist/${name}.d.ts` };

    await fs.create(`${version}/package.json`, JSON.stringify({ name: 'pkg', exports }));

    for (const [name, text] of Object.entries(entries)) await fs.create(`${version}/dist/${name}.d.ts`, text);
  }

  // A dependency, which both versions share.
  await fs.create('after/node_modules/dep/package.json', '{"name":"dep","types":"./index.d.ts"}');
  await fs.create('after/node_modules/dep/index.d.ts', 'export declare const one: 1; export declare const two: 2;');

  // Written with their final separator: a folder is the same one however its path reads.
  const [old, next] = ['before', 'after'].map((version) => join(fs.basePath, version) + sep);

  return compareApis([{ name: 'pkg', before: old, after: next }]);
}

describe('compareApis', () => {
  it('gives no change for the same API, whatever its comments, its order and the names the bundler numbers', async () => {
    const changes = await changesOf(
      {
        index: `/** Old. */
interface Box$1 { a: string }
declare const KEY: unique symbol;
declare class Store { #private; read(): Box$1 }
export { type Box$1 as Box, KEY, Store };`,
      },
      {
        index: `declare class Store { #private; read(): Box }
declare const KEY: unique symbol;
/** New. */
interface Box { a: string }
export { Store, KEY, type Box };`,
      },
    );

    expect(changes).toEqual([]);
  });

  it('compares what a namespace declares, by its own name', async () => {
    const [change, ...others] = await changesOf(
      { index: 'export declare namespace ns { interface B { x: 1; y: 2 } }' },
      { index: 'export declare namespace ns { interface B { x: 1 } }' },
    );

    expect(others).toEqual([]);
    expect(change).toMatchObject({ name: 'ns.B', verdict: 'breaking', reason: 'lost y' });
  });

  it.each([
    [
      'a type nobody can import, lost in part by what takes it',
      'interface O { x: 1; y: 2 } export declare function a(o: O): 1; export {};',
      'interface O { x: 1 } export declare function a(o: O): 1; export {};',
      'changed',
      'breaking',
    ],
    [
      'a parameter that must now be given, undefined included',
      'export declare function a(x: 1, y?: 2): 3;',
      'export declare function a(x: 1, y: 2 | undefined): 3;',
      'changed',
      'breaking',
    ],
    [
      'a method that takes less, of a type both taken and given back',
      'interface O { m(x: string | number): void } export declare function a(o: O): O; export {};',
      'interface O { m(x: string): void } export declare function a(o: O): O; export {};',
      'changed',
      'breaking',
    ],
    [
      'a property that can no longer be written',
      'export interface a { x: 1 }',
      'export interface a { readonly x: 1 }',
      'changed',
      'check',
    ],
    [
      'a property that a mapped type makes read-only',
      'export type a = { x: 1 };',
      'export type a = Readonly<{ x: 1 }>;',
      'changed',
      'check',
    ],
    [
      'an accessor that lost its setter',
      'export declare class a { get x(): 1; set x(value: 1); }',
      'export declare class a { get x(): 1; }',
      'changed',
      'check',
    ],
    [
      'a property that can now be written',
      'export interface a { readonly x: 1 }',
      'export interface a { x: 1 }',
      'changed',
      'compatible',
    ],
    [
      'any key, no longer accepted',
      'export declare const a: { [k: string]: 1; x: 1 };',
      'export declare const a: { x: 1 };',
      'changed',
      'breaking',
    ],
    [
      'any key, whose values lost a property',
      'export declare const a: { [k: string]: { x: 1; y?: 2 } };',
      'export declare const a: { [k: string]: { x: 1 } };',
      'changed',
      'breaking',
    ],
    [
      'another export of a dependency under the same name',
      "export { one as a } from 'dep';",
      "export { two as a } from 'dep';",
      'changed',
      'breaking',
    ],
    [
      'an export of a dependency that is not there',
      "export { one as a } from 'absent';",
      "export { two as a } from 'absent';",
      'changed',
      'check',
    ],
    ['an export added', '', 'export declare const a: 1;', 'added', 'compatible'],
    ['an export removed', 'export declare const a: 1;', 'export {};', 'removed', 'breaking'],
    ['a value that is only a type', 'export declare class a {}', 'export interface a {}', 'changed', 'breaking'],
    ['a type that is only a value', 'export declare class a {}', 'export declare const a: 1;', 'changed', 'breaking'],
    [
      'a new optional parameter',
      'export declare function a(x: 1): 2;',
      'export declare function a(x: 1, y?: 3): 2;',
      'changed',
      'compatible',
    ],
    [
      'a new required parameter',
      'export declare function a(x: 1): 2;',
      'export declare function a(x: 1, y: 3): 2;',
      'changed',
      'breaking',
    ],
    ['a wider return', 'export declare function a(): 1;', 'export declare function a(): 1 | 2;', 'changed', 'breaking'],
    ['a property lost', 'export interface a { x: 1; y: 2 }', 'export interface a { x: 1 }', 'changed', 'breaking'],
    ['a new required property', 'export interface a { x: 1 }', 'export interface a { x: 1; y: 2 }', 'changed', 'check'],
    ['a wider union', 'export type a = 1 | 2;', 'export type a = 1 | 2 | 3;', 'changed', 'check'],
    [
      'a generic',
      'export declare function a<T>(x: T): T;',
      'export declare function a<T>(x: T, y?: T): T;',
      'changed',
      'check',
    ],
    ['a type turned into any', 'export declare const a: 1;', 'export declare const a: any;', 'changed', 'check'],
    // What the compiler accepts in place of the old type, and that breaks who used it all the same.
    [
      'a class that loses a method',
      'export declare class a { x(): 1; y(): 2 }',
      'export declare class a { x(): 1 }',
      'changed',
      'breaking',
    ],
    [
      'a class that gains one',
      'export declare class a { x(): 1 }',
      'export declare class a { x(): 1; y(): 2 }',
      'changed',
      'check',
    ],
    [
      'a private member lost',
      'export declare class a { x(): 1; private y; private z }',
      'export declare class a { x(): 1; private y }',
      'changed',
      'check',
    ],
    [
      'an enum that loses a member',
      'export declare enum a { X = 0, Y = 1 }',
      'export declare enum a { X = 0 }',
      'changed',
      'breaking',
    ],
    [
      'a parameter lost',
      'export declare function a(x: 1, y: 2): 3;',
      'export declare function a(x: 1): 3;',
      'changed',
      'breaking',
    ],
    [
      'an option lost',
      'export declare function a(o: { x?: 1; y?: 2 }): 3;',
      'export declare function a(o: { x?: 1 }): 3;',
      'changed',
      'breaking',
    ],
    [
      'an option added',
      'export declare function a(o: { x?: 1 }): 3;',
      'export declare function a(o: { x?: 1; y?: 2 }): 3;',
      'changed',
      'compatible',
    ],
    [
      'a tuple whose elements are a wider union',
      'export interface a { x: readonly [1 | 2, ...(1 | 2)[]] }',
      'export interface a { x: readonly [1 | 2 | 3, ...(1 | 2 | 3)[]] }',
      'changed',
      'check',
    ],
    [
      'a parameter that takes a tuple of more',
      'export declare function a(x: readonly [1 | 2, ...(1 | 2)[]]): 1;',
      'export declare function a(x: readonly [1 | 2 | 3, ...(1 | 2 | 3)[]]): 1;',
      'changed',
      'compatible',
    ],
    [
      'an option lost through an alias of the language',
      'export interface O { x: 1; y: 2 } export declare function a(o: Partial<O>): 3;',
      "export interface O { x: 1; y: 2 } export declare function a(o: Partial<Omit<O, 'y'>>): 3;",
      'changed',
      'breaking',
    ],
    [
      'an optional property lost',
      'export declare const a: { x: 1; y?: 2 };',
      'export declare const a: { x: 1 };',
      'changed',
      'breaking',
    ],
    [
      'a property lost in a promise',
      'export declare function a(): Promise<{ x: 1; y?: 2 }>;',
      'export declare function a(): Promise<{ x: 1 }>;',
      'changed',
      'breaking',
    ],
    [
      'a type that breaks under a value of its name',
      'export interface a { x: 1; y: 2 } export declare const a: 1;',
      'export interface a { x: 1 } export declare const a: 1;',
      'changed',
      'breaking',
    ],
    [
      'an any returned',
      'export declare function a(): string;',
      'export declare function a(): any;',
      'changed',
      'check',
    ],
    ['an any in a property', 'export interface a { x: string }', 'export interface a { x: any }', 'changed', 'check'],
    [
      'a method of a type that accepts less',
      'export interface a { m(x: string | number): void }',
      'export interface a { m(x: string): void }',
      'changed',
      'check',
    ],
    [
      'a method of a value that accepts less',
      'export declare const a: { m(x: string | number): void };',
      'export declare const a: { m(x: string): void };',
      'changed',
      'breaking',
    ],
    [
      'a callback given more',
      'export declare const a: { m(f: (e: { x: 1 }) => void): void };',
      'export declare const a: { m(f: (e: { x: 1; y: 2 }) => void): void };',
      'changed',
      'compatible',
    ],
    [
      'what an unreadable module gives',
      "import { Q } from 'gone'; export declare function a(q: Q): 1;",
      "import { R } from 'gone'; export declare function a(q: R): 1;",
      'changed',
      'check',
    ],
    [
      'a text that looks like a numbered name',
      'export declare const a: "US$1";',
      'export declare const a: "US$2";',
      'changed',
      'breaking',
    ],
    [
      'a type that holds itself',
      'export interface a { x?: 1; next: a }',
      'export interface a { x?: 1; y?: 2; next: a }',
      'changed',
      'compatible',
    ],
  ] as const)('%s', async (_, before, after, kind, verdict) => {
    expect(await changesOf({ index: before }, { index: after })).toEqual([
      expect.objectContaining({ pkg: 'pkg', entry: '.', name: 'a', kind, verdict }),
    ]);
  });

  it('compares what a namespace holds, one by one', async () => {
    const index = "export * as ns from './inner.js';";

    const changes = await changesOf(
      { index, inner: 'export declare const a: 1; export declare const b: 2; export { a as self };' },
      { index, inner: 'export declare const a: 1; export { a as self };' },
    );

    expect(changes.map(({ entry, name, kind, verdict }) => [entry, name, kind, verdict])).toEqual([
      ['.', 'ns.b', 'removed', 'breaking'],
      ['./inner', 'b', 'removed', 'breaking'],
    ]);
  });

  it('tells an entry added from an entry removed, the breaking one first', async () => {
    const changes = await changesOf({ index: '', old: 'export {};' }, { index: '', fresh: 'export {};' });

    expect(changes.map(({ entry, kind, verdict }) => [entry, kind, verdict])).toEqual([
      ['./old', 'removed', 'breaking'],
      ['./fresh', 'added', 'compatible'],
    ]);
  });

  it('names what changed under an export whose signature did not, through another entry of the package', async () => {
    const index = `import { Inner } from 'pkg/inner'; export declare function read(): Inner;`;

    const changes = await changesOf(
      { index, inner: 'export interface Inner { x: 1; y: 2 }' },
      { index, inner: 'export interface Inner { x: 1 }' },
    );

    expect(changes).toEqual([
      expect.objectContaining({ entry: './inner', name: 'Inner', verdict: 'breaking', reason: 'lost y' }),
      expect.objectContaining({ entry: '.', name: 'read', verdict: 'check', via: ['Inner'] }),
    ]);
  });

  it('refuses to answer for declarations it did not compare, rather than finding no change', async () => {
    const exports = { '.': { types: './lib/index.d.ts' } };

    for (const [version, text] of [
      ['before', 'export declare const a: 1;'],
      ['after', 'export declare const a: 2;'],
    ] as const) {
      await fs.create(`${version}/package.json`, JSON.stringify({ name: 'pkg', exports }));
      await fs.create(`${version}/lib/index.d.ts`, text);
    }

    const [before, after] = [join(fs.basePath, 'before'), join(fs.basePath, 'after')];

    expect(() => compareApis([{ name: 'pkg', before, after }])).toThrow(/lib\/index\.d\.ts.*not compared/);

    // Declared by the manifest and not built: nothing was read of it either.
    await fs.remove('after/lib/index.d.ts');
    expect(() => compareApis([{ name: 'pkg', before, after }])).toThrow(/lib\/index\.d\.ts.*does not exist/);

    // Without types any more, an entry is a break for who had them.
    await fs.create('after/package.json', JSON.stringify({ name: 'pkg', exports: { '.': './lib/index.js' } }));
    await fs.create('before/dist/index.d.ts', 'export {};');
    await fs.create(
      'before/package.json',
      JSON.stringify({ name: 'pkg', exports: { '.': { types: './dist/index.d.ts' } } }),
    );
    expect(compareApis([{ name: 'pkg', before, after }])).toEqual([
      expect.objectContaining({ entry: '.', kind: 'changed', verdict: 'breaking', reason: 'lost its types' }),
    ]);
  });
});
