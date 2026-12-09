import { describe, expect, it } from 'vitest';

import { rehypeCodeGroups, type CodeGroupNode } from '../code-groups.js';

const text = (value: string): CodeGroupNode => ({ type: 'text', value });

/** A highlighted block as MDX gives it: `<pre><code>` with the fence's meta (```sh pnpm). */
const block = (meta: string | undefined, code: string): CodeGroupNode => ({
  type: 'element',
  tagName: 'pre',
  children: [{ type: 'element', tagName: 'code', data: { meta }, children: [text(code)] }],
});

const p = (value: string): CodeGroupNode => ({ type: 'element', tagName: 'p', children: [text(value)] });

/** The tree after the plugin, as tags and labels: what a reader of the HTML sees. */
const shape = (node: CodeGroupNode): unknown =>
  node.type === 'text'
    ? (node.value ?? '').trim() || undefined
    : node.properties?.['dataCodeGroup'] !== undefined
      ? {
          group: node.properties['dataCodeGroup'],
          ...(node.properties['dataCodeGroupLabel'] === undefined
            ? {}
            : { label: node.properties['dataCodeGroupLabel'] }),
          ...(node.properties['dataCodeGroupRemembered'] === undefined ? {} : { remembered: true }),
          tabs: (node.children ?? []).map((tab) => tab.properties?.['dataLabel']),
        }
      : node.tagName === 'pre'
        ? 'pre'
        : { [node.tagName ?? node.type]: (node.children ?? []).map(shape).filter((child) => child !== undefined) };

const run = (children: CodeGroupNode[], options?: Parameters<typeof rehypeCodeGroups>[0]): unknown => {
  const tree: CodeGroupNode = { type: 'root', children };

  rehypeCodeGroups(options)(tree);

  return shape(tree);
};

describe('rehypeCodeGroups', () => {
  it('groups consecutive marked blocks, blank lines between them, each tab named by its marker', () => {
    expect(
      run([p('Installer :'), block('npm', 'npm i'), text('\n'), block('pnpm', 'pnpm add'), block('bun', 'bun add')]),
    ).toEqual({
      root: [{ p: ['Installer :'] }, { group: 'package-manager', remembered: true, tabs: ['npm', 'pnpm', 'bun'] }],
    });
  });

  it.each([
    ['a marked block alone', [block('npm', 'npm i')], { root: ['pre'] }],
    [
      'a block without a marker between two',
      [block('npm', 'a'), block(undefined, 'b'), block('pnpm', 'c')],
      { root: ['pre', 'pre', 'pre'] },
    ],
    [
      'a paragraph between two',
      [block('npm', 'a'), p('ou'), block('pnpm', 'c')],
      { root: ['pre', { p: ['ou'] }, 'pre'] },
    ],
    ['an unknown marker', [block('deno', 'a'), block('npm', 'b')], { root: ['pre', 'pre'] }],
  ])('leaves %s as plain blocks', (_, children, expected) => {
    expect(run(children)).toEqual(expected);
  });

  it('groups inside any element, e.g. a list item', () => {
    expect(run([{ type: 'element', tagName: 'li', children: [block('npm', 'a'), block('yarn', 'b')] }])).toEqual({
      root: [{ li: [{ group: 'package-manager', remembered: true, tabs: ['npm', 'yarn'] }] }],
    });
  });

  const groups = {
    routes: { label: 'Routes', tabs: { 'one-route': 'One route', 'per-base': 'One route per base' } },
    package: { tabs: { npm: 'npm', pnpm: 'pnpm' }, remembered: true },
  };

  it('takes the groups it is given, each block grouped with the blocks of its own group', () => {
    expect(
      run([block('one-route', 'a'), block('per-base', 'b'), block('npm', 'c'), block('pnpm', 'd')], { groups }),
    ).toEqual({
      root: [
        { group: 'routes', label: 'Routes', tabs: ['One route', 'One route per base'] },
        { group: 'package', remembered: true, tabs: ['npm', 'pnpm'] },
      ],
    });
  });

  it('leaves a block of another group alone between two', () => {
    expect(run([block('one-route', 'a'), block('npm', 'b'), block('per-base', 'c')], { groups })).toEqual({
      root: ['pre', 'pre', 'pre'],
    });
  });

  it('throws when a marker belongs to two groups, as its tab would be ambiguous', () => {
    expect(() => rehypeCodeGroups({ groups: { a: { tabs: { npm: 'npm' } }, b: { tabs: { npm: 'npm' } } } })).toThrow(
      /"npm".*"a".*"b"/,
    );
  });
});
