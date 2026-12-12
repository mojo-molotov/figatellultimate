import { describe, expect, it } from 'vitest';

import { staticMdxProblems } from '../static-mdx.js';

describe('staticMdxProblems', () => {
  it('reports MDX imports and exports', () => {
    expect(staticMdxProblems("import { Note } from './note';\nexport const meta = {};\n\n# Title")).toEqual([
      { code: 'unsupported-mdx-esm', kind: 'import' },
      { code: 'unsupported-mdx-esm', kind: 'export' },
    ]);
  });

  it('reports flow and text expressions while allowing comments', () => {
    expect(staticMdxProblems('# Title {props.suffix}\n\n{items.map((item) => item)}\n\n{/* comment */}')).toEqual([
      { code: 'unsupported-mdx-expression', location: 'text' },
      { code: 'unsupported-mdx-expression', location: 'flow' },
    ]);
  });

  it('accepts literal and pure component props and rejects dynamic values and spreads', () => {
    expect(
      staticMdxProblems(
        "<Chart count={3 + 1} enabled tags={['a', \"b\"].filter(tag => tag === 'a')} meta={{ level: -1 }} title={`Literal`} />\n\n" +
          '<Chart value={computed} {...props} />',
      ),
    ).toEqual([
      { code: 'unsupported-mdx-prop', component: 'Chart', property: 'value' },
      { code: 'unsupported-mdx-prop', component: 'Chart', property: 'spread' },
    ]);
  });

  it('accepts pure expressions in flow and text', () => {
    expect(staticMdxProblems('Result: {2 + 2}\n\n{["a", "b"].join(", ")}')).toEqual([]);
  });

  it('applies custom evaluation limits to text and component props', () => {
    expect(
      staticMdxProblems(
        'Avant {(() => { while (true) {} })()} après\n\n<Note value={(() => { while (true) {} })()} />',
        {
          timeoutMs: 1,
        },
      ),
    ).toEqual([
      { code: 'unsupported-mdx-expression', location: 'text' },
      { code: 'unsupported-mdx-prop', component: 'Note', property: 'value' },
    ]);
  });

  it('ignores ESM and expressions shown in code blocks and code spans', () => {
    expect(
      staticMdxProblems(
        '```mdx\nimport { Note } from "./note";\n{items.map((item) => item)}\n```\n\n`export const x = 1`',
      ),
    ).toEqual([]);
  });
});
