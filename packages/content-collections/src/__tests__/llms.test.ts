import remarkGfm from 'remark-gfm';
import type { Processor } from 'unified';
import { describe, expect, it } from 'vitest';

import { llmsMarkdownOf } from '../llms.js';

describe('llmsMarkdownOf', () => {
  it('leaves out what <llm-exclude> holds, as a block or within a line, and keeps the rest', () => {
    const markdown = llmsMarkdownOf(
      [
        '# Installation',
        '',
        '<llm-exclude>',
        '',
        'Choisissez votre gestionnaire dans les onglets.',
        '',
        '</llm-exclude>',
        '',
        'Ajoutez la CLI<llm-exclude> (le bouton copie)</llm-exclude>.',
      ].join('\n'),
    );

    expect(markdown).toBe('# Installation\n\nAjoutez la CLI.\n');
  });

  it('keeps code blocks and code spans as written, a tag, an import or a component shown in them never applied', () => {
    const source = [
      'Un passage s’écarte par `<llm-exclude>`, un composant par `<Callout />`.',
      '',
      '```mdx',
      "import { Callout } from './callout';",
      '<llm-exclude>Pour les humains</llm-exclude>',
      '<Callout>Gardé</Callout>',
      '```',
      '',
      '## Suite',
    ].join('\n');

    const markdown = llmsMarkdownOf(source);

    expect(markdown).toContain('`<llm-exclude>`');
    expect(markdown).toContain('`<Callout />`');
    expect(markdown).toContain(
      [
        '```mdx',
        "import { Callout } from './callout';",
        '<llm-exclude>Pour les humains</llm-exclude>',
        '<Callout>Gardé</Callout>',
        '```',
      ].join('\n'),
    );
    expect(markdown).toContain('## Suite');
  });

  it("leaves out MDX's imports, exports, dynamic expressions and comments, but evaluates pure ones", () => {
    const markdown = llmsMarkdownOf(
      [
        "import { Note } from './note';",
        'export const meta = { draft: false };',
        '',
        '# Titre {props.suffix}',
        '',
        '{/* Une note pour les auteurs. */}',
        '',
        'Texte {1 + 1} suivi.',
      ].join('\n'),
    );

    expect(markdown).toBe('# Titre\n\nTexte 2 suivi.\n');
  });

  it('shows an unmapped component by its content, a self-closing one by nothing, an HTML element by its content', () => {
    const markdown = llmsMarkdownOf(
      [
        '<Callout type="warning">',
        '',
        'Le cœur ne lit **aucun** fichier.',
        '',
        '</Callout>',
        '',
        '<PackageTable />',
        '',
        'Un <span>mot</span> ici.',
      ].join('\n'),
    );

    expect(markdown).toBe('Le cœur ne lit **aucun** fichier.\n\nUn mot ici.\n');
  });

  it('writes a mapped component with its props, literal expressions read, and its content as Markdown', () => {
    const seen: unknown[] = [];

    const markdown = llmsMarkdownOf(
      [
        "<Callout type=\"warning\" open count={1 + 2} tags={['a', \"b\"]} meta={{ level: -1 }} titles={[{ title: 'A' }, { title: 'B' }].map(item => item.title)} computed={value} {...rest}>",
        '',
        'Le cœur ne lit **aucun** fichier.',
        '',
        '</Callout>',
      ].join('\n'),
      {
        components: {
          Callout: (props, content) => {
            seen.push(props);

            return `> **${String(props['type'])}:** ${content}`;
          },
        },
      },
    );

    // A dynamic prop (a variable, a spread) is left out: it has no value within the pure expression contract.
    expect(seen).toEqual([
      { type: 'warning', open: true, count: 3, tags: ['a', 'b'], meta: { level: -1 }, titles: ['A', 'B'] },
    ]);
    expect(markdown).toBe('> **warning:** Le cœur ne lit **aucun** fichier.\n');
  });

  it('converts the components inside a mapped one before giving it its content', () => {
    const markdown = llmsMarkdownOf('<Steps>\n\n<Step>Installer</Step>\n\n<Step>Configurer</Step>\n\n</Steps>', {
      components: {
        Steps: (_, content) => content.replaceAll('STEP ', '1. '),
        Step: (_, content) => `STEP ${content}`,
      },
    });

    expect(markdown).toBe('1. Installer\n\n1. Configurer\n');
  });

  it("applies the page's remark plugins before the components, which receive what the plugins made", () => {
    const shout = () => (tree: { children: { type: string; children?: { value?: string | undefined }[] }[] }) => {
      for (const { type, children = [] } of tree.children)
        if (type === 'paragraph') for (const child of children) child.value = child.value?.toUpperCase();

      tree.children.push({ type: 'thematicBreak' });
    };

    expect(llmsMarkdownOf('one\n\n<Note>two</Note>\n', { remarkPlugins: [shout] })).toBe('ONE\n\ntwo\n\n---\n');
    expect(llmsMarkdownOf('one\n\n<Note>two</Note>\n')).toBe('one\n\ntwo\n');

    // A plugin with a syntax of its own (`remark-math`) makes nodes that only it knows how to write.
    function formulas(this: Processor) {
      const handlers: Record<string, () => string> = { math: () => '$$x$$' };

      this.data('toMarkdownExtensions', [...(this.data('toMarkdownExtensions') ?? []), { handlers }]);

      return (tree: { children: { children?: { type: string }[] }[] }) => {
        for (const node of tree.children) node.children = [{ type: 'math' }];
      };
    }

    expect(
      llmsMarkdownOf('one\n\n<Note>\n\ntwo\n\n</Note>\n', {
        remarkPlugins: [formulas],
        components: { Note: (_, content) => `> ${content}` },
      }),
    ).toBe('$$x$$\n\n> $$x$$\n');

    // Options the page gives to GitHub's syntax, which this function also uses with its own defaults.
    const tildes = 'H~2~O <Note>H~2~O</Note>\n';

    expect(llmsMarkdownOf(tildes)).toBe('H~~2~~O H~~2~~O\n');
    expect(llmsMarkdownOf(tildes, { remarkPlugins: [[remarkGfm, { singleTilde: false }]] })).not.toContain('~~');
  });

  it('applies custom evaluation limits to text and component props', () => {
    const seen: unknown[] = [];

    const markdown = llmsMarkdownOf(
      'Avant {(() => { while (true) {} })()} après\n\n<Note value={(() => { while (true) {} })()} />',
      {
        evaluation: { timeoutMs: 1 },
        components: {
          Note: (props) => {
            seen.push(props);

            return 'Note';
          },
        },
      },
    );

    expect(markdown).toBe('Avant après\n\nNote\n');
    expect(seen).toEqual([{}]);
  });

  it("keeps GitHub's tables, a code block's meta and the typography as written", () => {
    const source = [
      'Un texte\u00a0: espacé\u202f!',
      '',
      '| Paquet | Rôle |',
      '| --- | --- |',
      '| `core` | Le cœur |',
      '',
      '```sh npm',
      'npm install -D @figatellultimate/cli',
      '```',
    ].join('\n');

    const markdown = llmsMarkdownOf(source);

    expect(markdown).toContain('Un texte\u00a0: espacé\u202f!');
    expect(markdown).toMatch(/\| Paquet +\| Rôle +\|/);
    expect(markdown).toContain('| `core` | Le cœur |');
    expect(markdown).toContain('```sh npm\nnpm install -D @figatellultimate/cli\n```');
  });
});
