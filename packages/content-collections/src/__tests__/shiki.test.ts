import { describe, expect, it, vi } from 'vitest';

import { rehypeHighlight, shikiLanguages, UnlistedLanguageError, type RehypeHighlightOptions } from '../shiki.js';

type Tree = Parameters<ReturnType<typeof rehypeHighlight>>[0];

const THEMES = { light: 'github-light', dark: 'github-dark' } as const;

/** A page holding one block per `[language, code]`, as the MDX compiler gives it to rehype plugins. */
const pageOf = (...blocks: readonly (readonly [language: string, code: string, meta?: string])[]): Tree => ({
  type: 'root',
  children: blocks.map(([language, value, meta]) => ({
    type: 'element',
    tagName: 'pre',
    properties: {},
    children: [
      {
        type: 'element',
        tagName: 'code',
        ...(meta === undefined ? {} : { data: { meta } }),
        properties: { className: [`language-${language}`] },
        children: [{ type: 'text', value }],
      },
    ],
  })),
});

/** The page once colored, serialized. */
async function colored(
  page: Tree,
  languages: RehypeHighlightOptions['languages'],
  options: Partial<RehypeHighlightOptions> = {},
): Promise<string> {
  const tree = structuredClone(page);

  // The transformer reads the tree only: unified's file and callback are not part of what it does.
  await Reflect.apply(rehypeHighlight({ themes: THEMES, ...options, languages }), undefined, [tree]);

  return JSON.stringify(tree);
}

const isColored = (html: string): boolean => html.includes('--shiki-dark');

/** Pages whose code embeds other languages, the ones Shiki leaves out by default among them. */
const PAGES = {
  'a fence in Markdown': pageOf(['md', '# Title\n\n```python\ndef f(): return 1\n```\n\n```js\nlet a = 1;\n```\n']),
  'a fence in MDX': pageOf(['mdx', '---\na: 1\n---\n\n<Note a={1} />\n\n```rust\nfn main() {}\n```\n']),
  'a style in Vue': pageOf(['vue', '<style lang="scss">\n$a: 1px;\n.b { .c { top: $a; } }\n</style>\n']),
  'two languages': pageOf(['ts', 'const a: number = 1;'], ['sh', 'ls -la | grep "a"']),
};

describe('rehypeHighlight', () => {
  it('labels the file and marks only the requested one-based lines while preserving site transformers', async () => {
    const meta = JSON.stringify({ filename: 'my file.ts', highlight: [2, 0, 9, '1'] });
    const code = 'const a = 1;\nconst b = 2;';
    const secondLines: string[] = [];

    const site: Partial<RehypeHighlightOptions> = {
      transformers: [
        {
          pre(node) {
            node.properties['data-site'] = 'kept';
            secondLines.push(JSON.stringify(this.lines[1]?.children));
          },
        },
      ],
    };

    await colored(pageOf(['ts', code]), 'auto-optimized', site);
    const html = await colored(pageOf(['ts', code, meta]), 'auto-optimized', site);

    expect(secondLines).toHaveLength(2);
    expect(secondLines[0]).toContain('--shiki-dark');
    expect(secondLines[1]).toBe(secondLines[0]);
    expect(html).toContain('"data-filename":"my file.ts"');
    expect(html).toContain('"data-site":"kept"');
    expect(html.match(/"role":"mark"/g)).toHaveLength(1);
    expect(html).toContain('highlighted');
    expect(html.indexOf('highlighted')).toBeGreaterThan(html.indexOf('const'));
    expect(html.indexOf('highlighted')).toBeLessThan(html.lastIndexOf('const'));
  });

  it.each(['npm', '{invalid}', '{"filename":4,"highlight":"1"}'])(
    'leaves unrelated fence metadata %s alone',
    async (meta) => {
      const page = pageOf(['ts', 'let i = 1;', meta]);

      expect(await colored(page, 'auto-optimized')).toBe(await colored(pageOf(['ts', 'let i = 1;']), 'auto-optimized'));
    },
  );

  it('colors a page as Shiki with every language does, whatever was compiled before it', async () => {
    const names = Object.entries(PAGES);
    const optimized = new Map<string, string>();

    // First, while only their own languages are loaded; all at once, as a build compiles them.
    await Promise.all(names.map(async ([name, page]) => optimized.set(name, await colored(page, 'auto-optimized'))));

    for (const [name, page] of names) {
      const everything = await colored(page, 'auto');

      expect(isColored(everything)).toBe(true);
      expect(optimized.get(name), name).toBe(everything);
      expect(await colored(page, 'auto-optimized'), name).toBe(everything);
    }
  });

  it('colors a page the same on a machine taking seconds per line @allure.label.severity:critical', async () => {
    const page = pageOf(['ts', 'const a: number = 1;']);
    const expected = await colored(page, 'auto-optimized');
    let now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => (now += 1000));

    try {
      // Precondition: Shiki's own limit, under this clock, gives other colors.
      expect(await colored(page, 'auto-optimized', { tokenizeTimeLimit: 500 })).not.toBe(expected);
      expect(await colored(page, 'auto-optimized')).toBe(expected);
    } finally {
      clock.mockRestore();
    }
  });

  it('loads every language when no choice is made', async () => {
    expect(await colored(pageOf(['haskell', 'main = print 1']), undefined)).toBe(
      await colored(pageOf(['haskell', 'main = print 1']), 'auto'),
    );
  });

  it.each(['auto', 'auto-optimized', shikiLanguages('ts')] as const)(
    'leaves a language Shiki does not know, and plain text, without colors (%j)',
    async (languages) => {
      const unknown = pageOf(['figatellu', 'a: 1']);

      expect(await colored(unknown, languages)).toBe(JSON.stringify(unknown));
      expect(await colored(pageOf(['text', 'a: 1']), languages)).toContain('a: 1');
    },
  );

  it('colors a block named by another name of a listed language', async () => {
    const page = pageOf(['typescript', 'const a = 1;']);

    expect(isColored(await colored(page, shikiLanguages('ts')))).toBe(true);
  });

  it('refuses a block in a language the list leaves out, naming it', async () => {
    const page = pageOf(['ts', 'const a = 1;'], ['python', 'a = 1']);

    await expect(colored(page, shikiLanguages('ts'))).rejects.toThrow(UnlistedLanguageError);
    await expect(colored(page, shikiLanguages('ts'))).rejects.toThrow(/"python".*add it to the list/);
  });

  it('reads the language of inline code and of an alias', async () => {
    const inline = {
      type: 'element',
      tagName: 'code',
      properties: {},
      children: [{ type: 'text', value: 'a = 1{:lua}' }],
    };

    const page: Tree = { type: 'root', children: [{ type: 'element', tagName: 'p', properties: {}, children: [] }] };

    Reflect.set(page.children[0] ?? {}, 'children', [inline]);

    const options = { inline: 'tailing-curly-colon' } as const;

    expect(isColored(await colored(page, 'auto-optimized', options))).toBe(true);
    expect(await colored(page, 'auto-optimized', options)).toBe(await colored(page, 'auto', options));
  });
});

describe('shikiLanguages', () => {
  it('keeps the names as written, frozen', () => {
    const languages = shikiLanguages('tsx', 'sh');

    expect(languages).toEqual(['tsx', 'sh']);
    expect(Object.isFrozen(languages)).toBe(true);
  });

  it('refuses two names of the same language', () => {
    expect(() => shikiLanguages('ts', 'sh', 'typescript')).toThrow(/"ts" and "typescript" are the same language/);
  });

  it.each([
    [['ts', 'ts'], /"ts" is listed twice/],
    [['ts', 'typoscript'], /no language "typoscript"/],
  ])('refuses at run time what the types refuse (%j)', (languages, message) => {
    expect(() => {
      Reflect.apply(shikiLanguages, undefined, languages);
    }).toThrow(message);
  });
});
