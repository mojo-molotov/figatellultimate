import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { drawTree, remarkFileTrees } from '../../examples/next/lib/file-trees.ts';
import { llmsMarkdownOf } from '../../packages/content-collections/src/llms.ts';
import { catalog, resolve } from '../../packages/scaffold/src/index.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const DOCS = 'examples/next/content/pages';

/** The lists of a page, each tree of a block apart. */
const treesOf = (page: string): string[] =>
  [...readFileSync(join(ROOT, page), 'utf8').matchAll(/^```tree.*\n([\s\S]*?)\n```$/gm)].flatMap(([, source = '']) =>
    source.split('\n\n'),
  );

/** The full paths a list gives, its folders ending in `/`. */
function pathsOf(source: string): string[] {
  const above: string[] = [];

  return source.split('\n').map((line) => {
    const [, indent = '', name = ''] = /^( *)(\S+)/.exec(line) ?? [];

    above.splice(indent.length / 2);
    above.push(name);

    return above.join('');
  });
}

describe('the file trees of the pages', () => {
  it('draws a list of files, its comments in a column, and leaves what a terminal printed as it is', () => {
    const list = [
      '# implicit',
      'content/blog/',
      '  news/',
      '    launch.mdx    # /blog/news/launch',
      '  guides/  ← new',
      'app/',
      '  [[...url]]/page.tsx',
      '',
      '',
      '$ figatellultimate build',
      '  content/blog',
      '      → write it',
      '',
      '    2  errors',
      '  see above',
    ].join('\n');

    const drawn = [
      '# implicit',
      'content/blog/',
      '├── news/',
      '│   └── launch.mdx  # /blog/news/launch',
      '└── guides/         ← new',
      'app/',
      '└── [[...url]]/page.tsx',
      '',
      '',
      '$ figatellultimate build',
      '  content/blog',
      '      → write it',
      '',
      '    2  errors',
      '  see above',
    ].join('\n');

    expect(drawTree(list)).toBe(drawn);

    // Another block is left alone.
    const code = { type: 'code', lang: 'tree', value: list };
    const other = { type: 'code', lang: 'sh', value: list };

    remarkFileTrees()({ type: 'root', children: [{ type: 'listItem', children: [code] }, other] });
    expect(code).toEqual({ type: 'code', lang: 'text', value: drawn });
    expect(other).toEqual({ type: 'code', lang: 'sh', value: list });
  });

  // Each place a block can take in a page, where a search for its first and last lines goes wrong.
  it.each([
    ['in a list', '- x\n\n  ```tree valid\n  a/\n    b\n  ```', '- x\n\n  ```text valid\n  a/\n  └── b\n  ```'],
    ['empty, before a command', '```tree\n```\n\n```sh\n  ls\n```', '```text\n```\n\n```sh\n  ls\n```'],
    ['shown in an example', '````mdx\n```tree\na/\n  b\n```\n````', '````mdx\n```tree\na/\n  b\n```\n````'],
  ])('gives LLMs the drawing of the page, a block %s included', (_, page, markdown) => {
    expect(llmsMarkdownOf(page, { remarkPlugins: [remarkFileTrees] })).toBe(`${markdown}\n`);
  });

  it.each(['a/\n    b', 'a/\n   b', '  a', 'a/\n\tb', 'a/\n \tb', 'a/\n\u00a0\u00a0b'])(
    'refuses %j, which is not one level of two spaces',
    (list) => {
      expect(() => drawTree(list)).toThrow('two spaces');
    },
  );

  it('keeps every name and comment, one line each, whatever the tree', () => {
    const line = fc.record({ deeper: fc.nat(6), name: fc.stringMatching(/^[a-z[\].]{1,8}$/), comment: fc.boolean() });

    fc.assert(
      fc.property(fc.array(line, { minLength: 1, maxLength: 12 }), (lines) => {
        let depth = -1;

        const list = lines.map(({ deeper, name, comment }) => {
          depth = Math.min(deeper, depth + 1);

          return { depth, name, comment: comment ? '# why' : undefined };
        });

        const source = list.map((item) => `${'  '.repeat(item.depth)}${item.name}${item.comment ? '  # why' : ''}`);

        const read = drawTree(source.join('\n'))
          .split('\n')
          .map((text) => {
            const [, branches = '', name, comment] = /^([│├└─ ]*)(\S+)(?: +(#.*))?$/.exec(text) ?? [];

            return { depth: branches.length / 4, name, comment };
          });

        expect(read).toEqual(list);
      }),
    );
  });

  it('are never drawn by hand, in any Markdown of the repository @allure.label.tag:docs', () => {
    // The files as they are on the disk: a page not added yet counts, a deleted one does not.
    const listed = ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '*.md', '*.mdx'];

    const drawn = execFileSync('git', listed, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
      .split('\0')
      .filter((file) => file !== '' && existsSync(join(ROOT, file)))
      .filter((file) => /[├└]── /.test(readFileSync(join(ROOT, file), 'utf8')));

    expect(drawn, 'write them as a list in a `tree` block').toEqual([]);
  });

  // The two trees of a site that `npm create figatellultimate` wrote: what they name is what it writes today.
  it.each([
    ['docs/installation.mdx', 'mon-site/'],
    ['en/docs/installation.mdx', 'my-site/'],
    ['docs/nextjs.mdx', 'lib/'],
    ['en/docs/nextjs.mdx', 'lib/'],
  ])('%s names files and folders that a created site has @allure.label.tag:docs', (page, root) => {
    const packages = catalog.list.flatMap((feature) => [...feature.dependencies, ...feature.devDependencies]);

    const plan = resolve(
      catalog,
      { name: 'my-site', features: ['pages', 'blog', 'landing', 'llms', 'search'], locales: ['fr', 'en'] },
      Object.fromEntries(packages.map((name) => [name, '1.0.0'])),
    );

    if (!plan.ok) throw new Error(JSON.stringify(plan.errors));

    const files = plan.value.files.map(({ path }) => path);
    const [tree] = treesOf(`${DOCS}/${page}`).filter((source) => source.startsWith(root));
    const paths = pathsOf(tree ?? '');
    // The site's own folder is the reader's to name.
    const named = root.endsWith('-site/') ? paths.slice(1).map((path) => path.slice(root.length)) : paths;

    expect(named.length).toBeGreaterThan(5);
    expect(
      named.filter((path) => !files.some((file) => (path.endsWith('/') ? file.startsWith(path) : file === path))),
    ).toEqual([]);
  });
});
