import { describe, expect, it } from 'vitest';

import { llmsMarkdownOf } from '../llms.js';
import { prepareStaticMdx } from '../static-mdx.js';

const problemsOf = (...args: Parameters<typeof prepareStaticMdx>) => prepareStaticMdx(...args).problems;

describe('prepareStaticMdx', () => {
  it('reports MDX imports and exports @allure.label.severity:critical', () => {
    expect(problemsOf("import { Note } from './note';\nexport const meta = {};\n\n# Title")).toEqual([
      { code: 'unsupported-mdx-esm', kind: 'import' },
      { code: 'unsupported-mdx-esm', kind: 'export' },
    ]);
  });

  it('reports flow and text expressions while allowing comments @allure.label.severity:critical', () => {
    expect(problemsOf('# Title {props.suffix}\n\n{items.map((item) => item)}\n\n{/* comment */}')).toEqual([
      { code: 'unsupported-mdx-expression', location: 'text' },
      { code: 'unsupported-mdx-expression', location: 'flow' },
    ]);
  });

  it('accepts literal and pure component props and rejects dynamic values and spreads @allure.label.severity:critical', () => {
    expect(
      problemsOf(
        "<Chart count={3 + 1} enabled tags={['a', \"b\"].filter(tag => tag === 'a')} meta={{ level: -1 }} title={`Literal`} />\n\n" +
          '<Chart value={computed} {...props} />',
      ),
    ).toEqual([
      { code: 'unsupported-mdx-prop', component: 'Chart', property: 'value' },
      { code: 'unsupported-mdx-prop', component: 'Chart', property: 'spread' },
    ]);
  });

  it('accepts pure expressions in flow and text @allure.label.severity:critical', () => {
    expect(problemsOf('Result: {2 + 2}\n\n{["a", "b"].join(", ")}')).toEqual([]);
  });

  it('applies custom evaluation limits to text and component props @allure.label.severity:critical', () => {
    expect(
      problemsOf('Avant {(() => { while (true) {} })()} après\n\n<Note value={(() => { while (true) {} })()} />', {
        timeoutMs: 1,
      }),
    ).toEqual([
      { code: 'unsupported-mdx-expression', location: 'text' },
      { code: 'unsupported-mdx-prop', component: 'Note', property: 'value' },
    ]);
  });

  it('freezes isolated text and JSX data while preserving the surrounding MDX @allure.label.severity:critical', () => {
    const result = prepareStaticMdx(
      'A value: {typeof setTimeout} and {Math.random()}\n\n<Demo options={ [{ enabled: true }] } label={undefined} />',
    );

    const value = /^A value: \{"undefined"\} and \{([^}]+)\}/.exec(result.content)?.[1];

    const markdown = llmsMarkdownOf(result.content, {
      components: { Demo: ({ options, label }) => `Options: ${JSON.stringify(options)} (${String(label)})` },
    });

    expect(result.problems).toEqual([]);
    expect(value).toBeDefined();
    expect(markdown).toContain(`A value: undefined and ${value ?? ''}`);
    expect(markdown).toContain('Options: [{"enabled":true}] (undefined)');
    expect(result.content).toContain('<Demo options={JSON.parse(');
    expect(result.content).toContain('label={void 0}');
  });

  it('rejects props that cannot be represented as JSON data @allure.label.severity:critical', () => {
    expect(problemsOf('<Demo date={new Date()} nested={{ value: undefined }} infinite={Infinity} />')).toEqual(
      ['date', 'nested', 'infinite'].map((property) => ({ code: 'unsupported-mdx-prop', component: 'Demo', property })),
    );
  });

  it('ignores ESM and expressions shown in code blocks and code spans @allure.label.severity:critical', () => {
    expect(
      problemsOf('```mdx\nimport { Note } from "./note";\n{items.map((item) => item)}\n```\n\n`export const x = 1`'),
    ).toEqual([]);
  });

  it.each([
    ['after a list', '- item\n\nimport { a } from "./a";', 'import'],
    ['after a Windows line end', 'Text.\r\n\r\nexport const a = 1;', 'export'],
    ['from a page starting with it', 'export const a = 1;', 'export'],
  ])('finds an import or an export %s @allure.label.severity:critical', (_, source, kind) => {
    expect(problemsOf(source)).toEqual([{ code: 'unsupported-mdx-esm', kind }]);
  });

  it('returns a body without anything to evaluate as it is, invalid syntax included', () => {
    for (const source of ['# Title\n\nText of an important export.', 'A <b>tag\n\nimportant: exported'])
      expect(prepareStaticMdx(source)).toEqual({ content: source, problems: [] });
  });
});
