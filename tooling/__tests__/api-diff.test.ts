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

  it.each([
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
  ] as const)('%s', async (_, before, after, kind, verdict) => {
    expect(await changesOf({ index: before }, { index: after })).toEqual([
      expect.objectContaining({ pkg: 'pkg', entry: '.', name: 'a', kind, verdict }),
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
  });
});
