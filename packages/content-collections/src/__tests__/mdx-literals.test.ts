import { describe, expect, it } from 'vitest';

import { mdxLiteral, mdxText, UNKNOWN } from '../mdx-literals.js';

describe('MDX expressions evaluated in an isolate', () => {
  it.each([
    ['2 + 2', 4],
    ['2 ** 3', 8],
    ['!false', true],
    ["'Documentation' + ' — Next.js'", 'Documentation — Next.js'],
    ["`${'Documentation'} — Next.js`", 'Documentation — Next.js'],
    ["[1, 2].length > 1 ? 'full' : 'empty'", 'full'],
    ["({ title: 'Docs' }).title", 'Docs'],
    ['({ level: -1 })', { level: -1 }],
    ['[1, 2, 3].slice(1).includes(2)', true],
    ["['a', 'b'].join(' / ')", 'a / b'],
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
    ['[1].map(item => { const next = item + 1; return next })', [2]],
    ['[... [1, 2]]', [1, 2]],
    ['[1].forEach(item => item)', undefined],
    ['(() => { const next = 2; return next })()', 2],
  ])('evaluates %s', (source, expected) => {
    expect(mdxLiteral(source)).toEqual(expected);
  });

  it('accepts non-deterministic expressions as user content', () => {
    expect(mdxLiteral('Math.random()')).toEqual(expect.any(Number));
    expect(mdxLiteral('new Date()')).toBeInstanceOf(Date);
  });

  it.each([
    'computed',
    'process.env',
    'fetch("/api")',
    '[...items]',
    'items.map(item => item)',
    '[1].map(async item => item)',
    '(x => x)',
    'Promise.resolve(1)',
  ])('rejects %s', (source) => {
    expect(mdxLiteral(source)).toBe(UNKNOWN);
  });

  it('stops an infinite loop with its timeout', () => {
    expect(mdxLiteral('(() => { while (true) {} })()')).toBe(UNKNOWN);
  });

  // A loaded machine, reproduced: the expression spends its time waiting, not computing.
  const waiting = (ms: number): string =>
    `(() => { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ${String(ms)}); return 4 })()`;

  it('gives more time to an expression the machine kept waiting, its computing time not spent', () => {
    expect(mdxLiteral(waiting(300), { timeoutMs: 100 })).toBe(4);
  });

  it('stops an expression that waits without end', () => {
    expect(mdxLiteral(waiting(1e9), { timeoutMs: 10 })).toBe(UNKNOWN);
  });

  it('honors a custom timeout', () => {
    expect(mdxLiteral('(() => { while (true) {} })()', { timeoutMs: 1 })).toBe(UNKNOWN);
  });

  it('renders primitive values as text', () => {
    expect(mdxText('2 + 2')).toBe(4);
    expect(mdxText('[1, 2]')).toBe(UNKNOWN);
  });
});
