import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';

import { mdxExpressionOf, mdxLiteral, mdxText, UNKNOWN } from '../mdx-literals.js';

const field = (node: unknown, key: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, key) : undefined;

function evaluate(source: string): unknown {
  const tree = unified().use(remarkParse).use(remarkMdx).parse(`<X value={${source}} />`);
  const attributes = field(tree.children[0], 'attributes');
  const value = field(Array.isArray(attributes) ? attributes[0] : undefined, 'value');

  return mdxLiteral(mdxExpressionOf(field(field(value, 'data'), 'estree')));
}

describe('pure MDX expressions', () => {
  it.each([
    ['2 + 2', 4],
    ['2 ** 3', 8],
    ['!false', true],
    ["'Documentation' + ' — Next.js'", 'Documentation — Next.js'],
    ["`${'Documentation'} — Next.js`", 'Documentation — Next.js'],
    ["[1, 2].length > 1 ? 'full' : 'empty'", 'full'],
    ["({ title: 'Docs' }).title", 'Docs'],
    ['[1, 2, 3].slice(1).includes(2)', true],
    ["['a', 'b'].join(' / ')", 'a / b'],
    ['[1].map(item => item).join()', '1'],
    ["['a', 'b'].join(undefined)", 'a,b'],
    ["['a', 'b'][0]", 'a'],
    ["[{ title: 'A' }][0].title", 'A'],
    ['[[1, 2][0], 3].map((item, index) => item + index)', [1, 4]],
    ['[1, 2, 3].map((item, index) => `${index}:${item}`)', ['0:1', '1:2', '2:3']],
    [
      "[{ title: 'A', done: true }, { title: 'B', done: false }].filter(item => item.done).map(item => item.title).join(' / ')",
      'A',
    ],
    ["[{ title: 'A' }, { title: 'B' }].map(item => { return item.title })", ['A', 'B']],
    ["[1, 2, 3].map(item => item * 2).join(', ')", '2, 4, 6'],
  ])('evaluates %s', (source, expected) => {
    expect(evaluate(source)).toEqual(expected);
  });

  it.each([
    'computed',
    'process.env',
    'fetch("/api")',
    'Math.random()',
    'new Date()',
    '[...items]',
    'items.map(item => item)',
    '[1].map(async item => item)',
    '[1].map(item => { const next = item + 1; return next })',
    '[1].forEach(item => item)',
    "['a'][1]",
    '[1][true]',
  ])('rejects %s', (source) => {
    expect(evaluate(source)).toBe(UNKNOWN);
  });

  it('stops evaluation beyond the nesting limit', () => {
    expect(evaluate(`${'!'.repeat(101)}true`)).toBe(UNKNOWN);
  });

  it('stops evaluation when its operation budget is exhausted', () => {
    expect(evaluate(`[${'1,'.repeat(10_001)}1].map(item => item)`)).toBe(UNKNOWN);
  });

  it('renders only primitive values as text', () => {
    const tree = unified().use(remarkParse).use(remarkMdx).parse('Text {2 + 2}');
    const children = field(tree.children[0], 'children');

    const expression: unknown = Array.isArray(children)
      ? children.find((node) => field(node, 'type') === 'mdxTextExpression')
      : undefined;

    expect(mdxText(mdxExpressionOf(field(field(expression, 'data'), 'estree')))).toBe(4);
  });
});
