/**
 * The example's documentation (the `docs` folders of `examples/next/content/pages`, in every language) stays true to
 * the code it describes. Every package, entry, export, generated module and command it names exists (`namedApi`,
 * `tooling/named-api.ts`, shared with the agent skills). Every meta description stays within 160 characters, the length
 * search engines show before cutting it.
 *
 * Key design decisions:
 *     - No page links another page of the documentation: each stands alone, saying the one fact it needs where a
 *       link would send the reader elsewhere. Code blocks aside, which show code, not links.
 *     - The overview is the exception, and its job: it links every page, under the page's own title, so that a new page
 *       cannot be left out of it nor a renamed one keep its old name there.
 *     - Every snippet of a file opens on a comment naming that file with its path (`// lib/site.ts`, `# content/…`
 *       under an MDX frontmatter's `---`): a reader copies it into the right file without guessing. Commands,
 *       terminal views and trees (`sh`, `text`, `tree`, `prompt`) are no file and name none.
 *     - Every command of a package manager is shown for npm, pnpm, Yarn and Bun, as tabs of the same command: npm's is
 *       the reference, the others are derived from it. What `npx` runs is a binary this project or Next.js installs:
 *       any other name would download a stranger's package.
 *     - What a snippet imports from the reader's own `lib/` is written by a snippet of some page: a created site has
 *       those modules, a reader adding the library to a project has only the pages.
 *     - No installation names a package that figatellultimate's own bring. The peers they require may be left out: a
 *       reader who adds a package to a Next.js project has them.
 *     - No page is longer than `LONGEST_PAGE` words, code included: past it, a reader looks for one option among twenty
 *       sections. The pages that were longer when the limit came are listed with their size, brought down as they are.
 *
 * Limitations: what the prose says of an option or a behavior is not checked; the names alone are.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { fromMarkdown } from 'mdast-util-from-markdown';
import { describe, expect, it } from 'vitest';

import { completionSpec } from '../../packages/cli/src/input/args.ts';
import { installFaults } from '../installs.ts';
import { namedApi } from '../named-api.ts';

const EXAMPLE = join(import.meta.dirname, '..', '..', 'examples', 'next');
const PAGES = join(EXAMPLE, 'content', 'pages');

/** The example's collections: each has its generated module (`#figatellultimate/blog`). */
const configSource = readFileSync(join(EXAMPLE, 'figatellultimate.config.ts'), 'utf8');

const collections = [
  ...new Set([
    ...[...configSource.matchAll(/^ {4}(\w+): (?:defineCollection|pagesCollection|landingPagesCollection)\(/gm)].map(
      ([, name]) => name ?? '',
    ),
    ...(configSource.includes('blogPreset(') ? ['blog'] : []),
  ]),
];

const pages = readdirSync(PAGES, { recursive: true, encoding: 'utf8' })
  .filter((path) => /(^|\/)docs\/.+\.mdx$/.test(path.split('\\').join('/')))
  .map((path) => ({ path: path.split('\\').join('/'), text: readFileSync(join(PAGES, path), 'utf8') }));

/** Words of a page, code included. Past it, the page is cut by subject, in both languages. */
const LONGEST_PAGE = 3000;

/** The pages still to cut, each with the size it may not go over. Removed from here once cut, never added. */
const STILL_TOO_LONG: ReadonlyMap<string, number> = new Map([
  ['docs/configuration.mdx', 6950],
  ['en/docs/configuration.mdx', 6700],
]);

/** How far under its recorded size such a page may be: past that, the record comes down with it. */
const SLACK = 150;

/** The documentation's first page, which presents the others. */
const isOverview = (path: string): boolean => path.endsWith('docs/overview.mdx');

const MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'] as const;

/** The binaries a reader's project has installed, the only ones `npx` may run. */
const BINARIES = ['figatellultimate', 'next', 'tsc'];

/** An npm command as another package manager writes it. */
function commandFor(manager: (typeof MANAGERS)[number], command: string): string {
  if (manager === 'npm') return command;

  const run = manager === 'bun' ? 'bun run' : manager;
  const execute = manager === 'bun' ? 'bunx' : manager;

  return command
    .replace(/^npx /, `${execute} `)
    .replace(/^npm run /, `${run} `)
    .replace(/^npm install -D /, `${manager} add ${manager === 'bun' ? '-d' : '-D'} `)
    .replace(/^npm install /, `${manager} add `)
    .replace(/^npm uninstall /, `${manager} remove `)
    .replace(/^npm create (\S+)@latest (\S+)(?: --)?/, `${manager} create $1 $2`);
}

interface Block {
  readonly language: string;
  readonly marker: string;
  readonly lines: readonly string[];
}

/** The page's code blocks, in runs: the blocks of a run follow each other with nothing between, as tabs do. */
function blockRuns(text: string): readonly (readonly Block[])[] {
  const runs: Block[][] = [];
  let end = -1;

  for (const match of text.matchAll(/^(`{3,})(\w*) ?(\S*)[^\n]*\n([\s\S]*?)^\1$/gm)) {
    const [whole, , language = '', marker = '', body = ''] = match;
    const block = { language, marker, lines: body.trimEnd().split('\n') };
    const run = runs.at(-1);

    if (run !== undefined && text.slice(end, match.index).trim() === '') run.push(block);
    else runs.push([block]);

    end = match.index + whole.length;
  }

  return runs;
}

/** The package manager commands of a block: a terminal's lines, or a workflow's `run:` steps. */
function commandsOf({ language, lines }: Block): readonly string[] {
  if (language !== 'sh' && language !== 'yaml') return [];

  return lines
    .map((line) => (language === 'yaml' ? (/^\s*- run: (.*)$/.exec(line)?.[1] ?? '') : line.trim()))
    .filter((line) => /^(?:npm|npx|pnpm|pnpx|yarn|bun|bunx) /.test(line));
}

describe("the example's documentation", () => {
  it('has no page too long to search by eye', () => {
    const sizes = new Map(pages.map(({ path, text }) => [path, text.split(/\s+/).filter(Boolean).length]));

    const tooLong = [...sizes]
      .filter(([path, words]) => words > (STILL_TOO_LONG.get(path) ?? LONGEST_PAGE))
      .map(([path, words]) => `${path}: ${String(words)} words, cut it by subject (docs-writing skill, "Long pages")`);

    const shorter = [...STILL_TOO_LONG].filter(([path, recorded]) => (sizes.get(path) ?? 0) < recorded - SLACK);

    expect(tooLong).toEqual([]);
    expect(shorter, 'shorter since: lower their size in STILL_TOO_LONG, or remove them once cut').toEqual([]);
  });

  it('has its pages in every language: the documentation read @allure.label.tag:docs', () => {
    // Precondition: the pages and the collections were found.
    expect(pages.filter((page) => page.path.startsWith('docs/')).length).toBeGreaterThan(5);
    expect(pages.filter((page) => page.path.startsWith('en/docs/')).length).toBeGreaterThan(5);
    expect(collections).toContain('blog');
  });

  it.each(['docs/cli.mdx', 'en/docs/cli.mdx'])(
    '%s lists every CLI command and flag in its reference tables @allure.label.tag:docs',
    (path) => {
      const spec = completionSpec();
      const text = readFileSync(join(PAGES, path), 'utf8');
      const lines = text.split('\n');

      const names = fromMarkdown(text)
        .children.filter((node) => node.type === 'paragraph')
        .flatMap((node) => node.children)
        .filter((node) => node.type === 'inlineCode')
        .filter(({ position }) => {
          if (!position) return false;

          const prefix = lines[position.start.line - 1]?.slice(0, position.start.column - 1);

          return prefix?.startsWith('|') && prefix.lastIndexOf('|') === 0;
        })
        .map(({ value }) =>
          value
            .split(' ')
            .slice(0, value.startsWith('-') ? 1 : 2)
            .join(' '),
        );

      const expected = [
        ...spec.commands.map((command) => `${spec.program} ${command}`),
        ...spec.options.flatMap(({ long, short }) => [`--${long}`, ...(short === undefined ? [] : [`-${short}`])]),
      ];

      expect(expected.filter((name) => !names.includes(name))).toEqual([]);
    },
  );

  it.each(pages)('$path: its meta description fits in 160 characters @allure.label.tag:docs', ({ text }) => {
    const description = /^metadescription: '(.*)'$/m.exec(text)?.[1];

    expect(description).toBeDefined();
    expect((description ?? '').length).toBeLessThanOrEqual(160);
  });

  it.each(pages)(
    '$path: every package, entry, export, generated module and command it names exists @allure.label.tag:docs',
    ({ text }) => {
      // `#figatellultimate/*` is the alias itself.
      expect(namedApi(text, [...collections, '*']).missing).toEqual([]);
    },
  );

  it.each(pages)(
    '$path: names the file of every snippet on its first line, with its path @allure.label.tag:docs',
    ({ text }) => {
      const unnamed = [...text.matchAll(/^```(\w*)[^\n]*\n([\s\S]*?)^```/gm)].flatMap(
        ([, language = '', body = '']) => {
          if (['', 'sh', 'bash', 'text', 'tree', 'prompt'].includes(language)) return [];

          const lines = body.split('\n');
          const first = (lines[0] === '---' ? lines[1] : lines[0]) ?? '';

          return /^(?:\/\/|\/\*|\{\/\*|#|<!--) ?[\w@.[\]-]+(?:\/[\w@.[\]-]+)*\.\w+/.test(first) ? [] : [first];
        },
      );

      expect(unnamed).toEqual([]);
    },
  );

  it.each(pages)(
    '$path: imports nothing of the reader’s own `lib/` that no page shows how to write @allure.label.tag:docs',
    ({ path, text }) => {
      const codeOf = (page: string): string[] =>
        [...page.matchAll(/^```\w[^\n]*\n(.*?)^```/gms)].map(([, code]) => code ?? '');

      const language = path.slice(0, path.lastIndexOf('/'));

      const shown = pages
        .filter((page) => page.path.slice(0, page.path.lastIndexOf('/')) === language)
        .flatMap((page) => codeOf(page.text));

      const missing = codeOf(text)
        .flatMap((code) => [...code.matchAll(/^import (?:type )?\{([^}]*)\} from '@\/(lib\/[^']+)';/gm)])
        .flatMap(([, names = '', file = '']) => names.split(',').map((name) => ({ name: name.trim(), file })))
        .filter(
          ({ name, file }) =>
            !shown.some(
              (code) =>
                new RegExp(`^// ${file}\\.tsx?\\b`).test(code) && new RegExp(`^export .*\\b${name}\\b`, 'm').test(code),
            ),
        );

      expect(missing).toEqual([]);
    },
  );

  it.each(pages)(
    '$path: shows every command for the four package managers, in tabs @allure.label.tag:docs',
    ({ text }) => {
      // A block of commands may be followed by what it prints, which is no tab.
      const commandRuns = blockRuns(text)
        .map((run) => run.filter((block) => commandsOf(block).length > 0))
        .filter((run) => run.length > 0);

      for (const run of commandRuns) {
        const reference = run[0] === undefined ? [] : commandsOf(run[0]);

        expect(
          run.map(({ marker }) => marker),
          reference.join(' && '),
        ).toEqual(MANAGERS);

        const executed = reference.flatMap((command) => /^npx (\S+)/.exec(command)?.[1] ?? []);

        expect(executed.filter((binary) => !BINARIES.includes(binary))).toEqual([]);

        // A workflow installs from the lockfile, each package manager with its own command: its steps are not compared.
        if (run[0]?.language === 'sh') {
          expect(run.map((block) => commandsOf(block))).toEqual(
            MANAGERS.map((manager) => reference.map((command) => commandFor(manager, command))),
          );
        }
      }
    },
  );

  it.each(pages)(
    '$path: installs nothing that a package it installs already brings @allure.label.tag:docs',
    ({ text }) => {
      const commands = blockRuns(text).flatMap((run) => run.flatMap(commandsOf));

      expect(commands.flatMap((command) => installFaults(command).brought)).toEqual([]);
    },
  );

  it.each(pages.filter(({ path }) => !isOverview(path)))(
    '$path: links no other page of the documentation @allure.label.tag:docs',
    ({ text }) => {
      const prose = text.replace(/^```[\s\S]*?^```/gm, '');

      expect(prose.match(/\]\((?:\.{1,2}\/|\/(?:en\/)?docs)[^)]*\)|href="\/(?:en\/)?docs[^"]*"/g) ?? []).toEqual([]);
    },
  );

  it.each(pages.filter(({ path }) => isOverview(path)))(
    '$path: links every other page, by its title @allure.label.tag:docs',
    ({ path, text }) => {
      const folder = path.slice(0, path.lastIndexOf('/') + 1);

      const others = pages
        .filter((page) => page.path.startsWith(folder) && !/\/(?:overview|index)\.mdx$/.test(page.path))
        .map((page) => `[${/^title: '(.+)'$/m.exec(page.text)?.[1] ?? ''}](/${page.path.replace(/\.mdx$/, '')})`);

      // Precondition: the folder's pages were read.
      expect(others.length).toBeGreaterThan(10);
      expect([...text.matchAll(/\[[^\]]+\]\(\/(?:en\/)?docs[^)]*\)/g)].map(([link]) => link).sort()).toEqual(
        others.sort(),
      );
    },
  );
});
