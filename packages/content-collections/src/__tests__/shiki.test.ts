import { describe, expect, it, vi } from 'vitest';

import { rehypeHighlight, shikiLanguages, UnlistedLanguageError, type RehypeHighlightOptions } from '../shiki.js';

type Tree = Parameters<ReturnType<typeof rehypeHighlight>>[0];

const THEMES = { light: 'github-light', dark: 'github-dark' } as const;

/** A page holding one block per `[language, code]`, as the MDX compiler gives it to rehype plugins. */
const pageOf = (...blocks: readonly (readonly [language: string, code: string])[]): Tree => ({
  type: 'root',
  children: blocks.map(([language, value]) => ({
    type: 'element',
    tagName: 'pre',
    properties: {},
    children: [
      {
        type: 'element',
        tagName: 'code',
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
  it('colors a page as Shiki with every language does, whatever was compiled before it @allure.label.severity:critical', async () => {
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

  it('refuses a block in a language the list leaves out, naming it @allure.label.severity:critical', async () => {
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
