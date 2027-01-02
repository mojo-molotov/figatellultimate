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
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { afterEach, describe, expect, it } from 'vitest';

import { completionSpec } from '../../packages/cli/src/input/args.ts';
import {
  OWED_OPTIONS_BASELINE,
  PUBLIC_OPTION_EXAMPLES,
  type OptionRegistry,
  type PublicOptionType,
  validatePublicOptions,
} from '../example-public-options.ts';
import { installFaults } from '../installs.ts';
import { namedApi } from '../named-api.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const EXAMPLE = join(ROOT, 'examples', 'next');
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

describe('public option live examples', () => {
  const disposables: FileSystem[] = [];

  afterEach(async () => {
    for (const fs of disposables.splice(0)) await fs.cleanup();
  });

  /** Builds a minimal isolated repository tree with synthetic types, configs, pages and bilingual docs. */
  async function createFixture(files: Readonly<Record<string, string>>): Promise<string> {
    const fs = new FileSystem(join(import.meta.dirname, '..', '.tmp', randomUUID()));

    disposables.push(fs);

    const defaults: Record<string, string> = {
      'packages/core/src/config.ts': `export interface SampleConfig {
  readonly splitRoutes: boolean;
  readonly output?: string;
  readonly urls?: Record<string, unknown>;
  readonly search?: Record<string, unknown>;
}`,
      'examples/next/figatellultimate.config.ts': `export default defineConfig({
  splitRoutes: true,
  search: {},
  mdx: { clientComponents: { DemoWidget: './components/demo' } },
});`,
      'examples/next/content-collections.ts': `const transform = createMdxTransform({
  compile: compileMDX,
});`,
      'examples/next/demo-data.ts': `export const DEMO_AUTHOR_KEYS = ['napoleon'] as const;
export const DEMO_TAGS = ['accordion'] as const;`,
      'examples/next/app/[locale]/blog/[[...url]]/page.tsx': 'export default function Page() { return null; }',
      'examples/next/content/pages/index.mdx': `---
title: 'Accueil'
metaTitle: 'Titre complet'
---

<DemoWidget />`,
      'examples/next/content/pages/en/index.mdx': `---
title: 'Home'
metaTitle: 'Full title'
---

<DemoWidget />`,
      'examples/next/content/blog/maquis/vigils/post.mdx': `---
title: 'Article'
tags: [accordion]
---`,
      'examples/next/content/blog/maquis/vigils/en/post.mdx': `---
title: 'Post'
---`,
      'examples/next/content/pages/docs/configuration.mdx': `---
title: 'Configuration'
---

## Routes

Voir le [blog](/blog) et l'[accueil](/).`,
      'examples/next/content/pages/en/docs/configuration.mdx': `---
title: 'Configuration'
---

## Routes

See the [blog](/en/blog) and the [home](/en).`,
      'examples/next/content/pages/docs/search.mdx': `---
title: 'Recherche'
---

Pas encore de lien vers un exemple.`,
      'examples/next/content/pages/en/docs/search.mdx': `---
title: 'Search'
---

No live example link yet.`,
      ...files,
    };

    for (const [rel, content] of Object.entries(defaults)) await fs.create(rel, content);

    return fs.basePath;
  }

  const fixtureTypes: readonly PublicOptionType[] = [{ name: 'SampleConfig', file: 'packages/core/src/config.ts' }];

  const fixtureRegistry: OptionRegistry = {
    'SampleConfig.splitRoutes': {
      kind: 'shown',
      page: '/blog',
      doc: 'configuration',
      section: { fr: 'Routes', en: 'Routes' },
      proofs: [{ kind: 'split-route', routeFile: 'app/[locale]/blog/[[...url]]/page.tsx' }],
    },
    'SampleConfig.output': {
      kind: 'unshowable',
      reason: 'Filesystem destination for generated files; never appears on a rendered page.',
    },
    'SampleConfig.urls': {
      kind: 'owed',
      reason: 'Not set in examples/next config yet.',
      probe: { kind: 'config-property', file: 'figatellultimate', property: 'urls' },
    },
    'SampleConfig.search': {
      kind: 'owed',
      reason: 'Configured in examples/next, but docs/search.mdx links no live page yet.',
      probe: { kind: 'doc-has-any-example-link', doc: 'search' },
    },
  };

  const fixtureAllowedOwed = ['SampleConfig.urls', 'SampleConfig.search'];

  it('enforces live example and bilingual doc coverage for every option of the four public types @allure.label.tag:docs', () => {
    const result = validatePublicOptions(ROOT);
    const entries = Object.values(PUBLIC_OPTION_EXAMPLES);

    // Preconditions: all four public types and all three entry kinds are genuinely parsed and exercised.
    expect(result.discoveredOptions.length).toBeGreaterThanOrEqual(59);
    expect(result.discoveredOptions.some((key) => key.startsWith('FigatellultimateConfig.'))).toBe(true);
    expect(result.discoveredOptions.some((key) => key.startsWith('CollectionInput.'))).toBe(true);
    expect(result.discoveredOptions.some((key) => key.startsWith('MetadataFields.'))).toBe(true);
    expect(result.discoveredOptions.some((key) => key.startsWith('MdxTransformOptions.'))).toBe(true);
    expect(entries.some((entry) => entry.kind === 'shown')).toBe(true);
    expect(entries.some((entry) => entry.kind === 'unshowable')).toBe(true);
    expect(entries.some((entry) => entry.kind === 'owed')).toBe(true);
    expect(OWED_OPTIONS_BASELINE.length).toBe(entries.filter((entry) => entry.kind === 'owed').length);

    expect(result.errors).toEqual([]);
  });

  it('passes on a valid fixture and fails when a new unshown option is added to a public type @allure.label.tag:docs', async () => {
    const validRoot = await createFixture({});

    expect(
      validatePublicOptions(validRoot, {
        types: fixtureTypes,
        registry: fixtureRegistry,
        allowedOwed: fixtureAllowedOwed,
      }).errors,
    ).toEqual([]);

    const addedOptionRoot = await createFixture({
      'packages/core/src/config.ts': `export interface SampleConfig {
  readonly splitRoutes: boolean;
  readonly output?: string;
  readonly urls?: Record<string, unknown>;
  readonly search?: Record<string, unknown>;
  readonly brandNewOption?: boolean;
}`,
    });

    const { errors } = validatePublicOptions(addedOptionRoot, {
      types: fixtureTypes,
      registry: fixtureRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('SampleConfig.brandNewOption');
    expect(errors[0]).toContain("kind: 'shown'");
    expect(errors[0]).toContain("kind: 'unshowable'");
  });

  it('fails when a declared example page is renamed or no longer uses the option @allure.label.tag:docs', async () => {
    const renamedRoot = await createFixture({});

    const renamedRegistry: OptionRegistry = {
      ...fixtureRegistry,
      'SampleConfig.splitRoutes': {
        kind: 'shown',
        page: '/renamed-page',
        doc: 'configuration',
        section: { fr: 'Routes', en: 'Routes' },
        proofs: [{ kind: 'split-route', routeFile: 'app/[locale]/blog/[[...url]]/page.tsx' }],
      },
    };

    const renamed = validatePublicOptions(renamedRoot, {
      types: fixtureTypes,
      registry: renamedRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(renamed.errors.some((error) => error.includes('"/renamed-page" does not exist'))).toBe(true);

    // Page still exists, but the option was dropped from config and frontmatter/body.
    const unusedRoot = await createFixture({
      'examples/next/figatellultimate.config.ts': `export default defineConfig({
  splitRoutes: false,
  search: {},
  mdx: { clientComponents: { DemoWidget: './components/demo' } },
});`,
      'examples/next/content/pages/index.mdx': `---
title: 'Accueil'
---

Sans composant.`,
      'examples/next/content/pages/en/index.mdx': `---
title: 'Home'
---

No component.`,
    });

    const unusedRegistry: OptionRegistry = {
      ...fixtureRegistry,
      'SampleConfig.splitRoutes': {
        kind: 'shown',
        page: '/',
        doc: 'configuration',
        section: { fr: 'Routes', en: 'Routes' },
        proofs: [
          { kind: 'split-route', routeFile: 'app/[locale]/blog/[[...url]]/page.tsx' },
          { kind: 'frontmatter-field', field: 'metaTitle', bothLocales: true },
          { kind: 'mdx-client-component' },
        ],
      },
    };

    const unused = validatePublicOptions(unusedRoot, {
      types: fixtureTypes,
      registry: unusedRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(unused.errors.some((error) => error.includes('does not set splitRoutes: true'))).toBe(true);
    expect(unused.errors.some((error) => error.includes('does not set frontmatter field "metaTitle"'))).toBe(true);
    expect(unused.errors.some((error) => error.includes('renders none of mdx.clientComponents'))).toBe(true);
  });

  it('fails when either the French or English documentation omits the live example link in prose @allure.label.tag:docs', async () => {
    const missingEnRoot = await createFixture({
      'examples/next/content/pages/en/docs/configuration.mdx': `---
title: 'Configuration'
---

## Routes

Code block links do not count:

\`\`\`md
See [blog](/en/blog)
\`\`\`

Inline code links do not count: \`[blog](/en/blog)\`, \`\`[blog](/en/blog)\`\`, and \`<Link href="/en/blog">\`.

Image links do not count: ![cover](/en/blog)`,
    });

    const missingEn = validatePublicOptions(missingEnRoot, {
      types: fixtureTypes,
      registry: fixtureRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(missingEn.errors).toEqual([
      'SampleConfig.splitRoutes: en/docs/configuration.mdx must link to live example "/en/blog".',
    ]);

    const missingFrRoot = await createFixture({
      'examples/next/content/pages/docs/configuration.mdx': `---
title: 'Configuration'
---

## Routes

Aucun lien.`,
    });

    const missingFr = validatePublicOptions(missingFrRoot, {
      types: fixtureTypes,
      registry: fixtureRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(missingFr.errors).toEqual([
      'SampleConfig.splitRoutes: docs/configuration.mdx must link to live example "/blog".',
    ]);
  });

  it('fails when a new option is added to the owed list or an owed option stays after being shown @allure.label.tag:docs', async () => {
    const addedToOwedRoot = await createFixture({
      'packages/core/src/config.ts': `export interface SampleConfig {
  readonly splitRoutes: boolean;
  readonly output?: string;
  readonly urls?: Record<string, unknown>;
  readonly search?: Record<string, unknown>;
  readonly extra?: boolean;
}`,
    });

    const addedToOwed = validatePublicOptions(addedToOwedRoot, {
      types: fixtureTypes,
      registry: {
        ...fixtureRegistry,
        'SampleConfig.extra': {
          kind: 'owed',
          reason: 'Trying to defer a new option.',
          probe: { kind: 'config-property', file: 'figatellultimate', property: 'extra' },
        },
      },
      allowedOwed: fixtureAllowedOwed,
    });

    expect(addedToOwed.errors).toEqual([
      "SampleConfig.extra: cannot be added to the owed list. Show it on examples/next and link it from both languages' docs instead.",
    ]);

    // Both owed probes now turn true: `urls` was added to config and `search` gained bilingual doc links.
    const staleOwedRoot = await createFixture({
      'examples/next/figatellultimate.config.ts': `export default defineConfig({
  splitRoutes: true,
  urls: { trailingSlash: 'never' },
  search: {},
  mdx: { clientComponents: { DemoWidget: './components/demo' } },
});`,
      'examples/next/content/pages/docs/search.mdx': `---
title: 'Recherche'
---

Essayez la recherche sur le [blog](/blog).`,
      'examples/next/content/pages/en/docs/search.mdx': `---
title: 'Search'
---

Try search on the [blog](/en/blog).`,
    });

    const staleOwed = validatePublicOptions(staleOwedRoot, {
      types: fixtureTypes,
      registry: fixtureRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(staleOwed.errors.some((error) => error.includes('SampleConfig.urls: still listed as owed'))).toBe(true);
    expect(staleOwed.errors.some((error) => error.includes('SampleConfig.search: still listed as owed'))).toBe(true);

    // Frontmatter and preset/collection probes also trip once exercised; tightening ratchet flags stale baseline keys.
    const frontmatterAndCollectionRoot = await createFixture({
      'packages/core/src/config.ts': `export interface SampleConfig {
  readonly splitRoutes: boolean;
  readonly canonical?: string;
  readonly reserved?: readonly string[];
  readonly route?: readonly string[];
}`,
      'examples/next/figatellultimate.config.ts': `export default defineConfig({
  splitRoutes: true,
  collections: { pages: pagesCollection({ reserved: ['custom'] }) },
});`,
      'examples/next/content/pages/index.mdx': `---
title: 'Accueil'
canonical: 'https://example.org/original'
---`,
      'examples/next/content/pages/docs/configuration.mdx': `---
title: 'Configuration'
---

## Routes

Voir le [blog](/blog) et la [campagne](/lp/launch-v1).`,
      'examples/next/content/pages/en/docs/configuration.mdx': `---
title: 'Configuration'
---

## Routes

See the [blog](/en/blog) and the [campaign](/en/lp/launch-v1).`,
    });

    const probeRegistry: OptionRegistry = {
      'SampleConfig.splitRoutes': {
        kind: 'shown',
        page: '/blog',
        doc: 'configuration',
        section: { fr: 'Routes', en: 'Routes' },
        proofs: [{ kind: 'split-route', routeFile: 'app/[locale]/blog/[[...url]]/page.tsx' }],
      },
      'SampleConfig.canonical': {
        kind: 'owed',
        reason: 'No page sets canonical yet.',
        probe: { kind: 'any-frontmatter-field', field: 'canonical' },
      },
      'SampleConfig.reserved': {
        kind: 'owed',
        reason: 'Not set on any collection yet.',
        probe: { kind: 'preset-or-collection-property', property: 'reserved' },
      },
      'SampleConfig.route': {
        kind: 'owed',
        reason: 'Docs do not link to /lp/ yet.',
        probe: { kind: 'doc-links-prefix', doc: 'configuration', prefix: '/lp/' },
      },
    };

    const probeFailures = validatePublicOptions(frontmatterAndCollectionRoot, {
      types: fixtureTypes,
      registry: probeRegistry,
      allowedOwed: ['SampleConfig.canonical', 'SampleConfig.reserved', 'SampleConfig.route', 'SampleConfig.removed'],
    });

    expect(probeFailures.errors.some((error) => error.includes('SampleConfig.canonical: still listed as owed'))).toBe(
      true,
    );
    expect(probeFailures.errors.some((error) => error.includes('SampleConfig.reserved: still listed as owed'))).toBe(
      true,
    );
    expect(probeFailures.errors.some((error) => error.includes('SampleConfig.route: still listed as owed'))).toBe(true);
    expect(probeFailures.errors.some((error) => error.includes('SampleConfig.removed: no longer in owed'))).toBe(true);
  });

  it('fails when an owed doc probe references a missing or renamed doc section @allure.label.tag:docs', async () => {
    const driftedSectionRoot = await createFixture({
      'examples/next/content/pages/docs/search.mdx': `---
title: 'Recherche'
---

## Recherche renommee

Pas encore de lien.`,
      'examples/next/content/pages/en/docs/search.mdx': `---
title: 'Search'
---

## Renamed search

No link yet.`,
    });

    const driftedSection = validatePublicOptions(driftedSectionRoot, {
      types: fixtureTypes,
      registry: {
        ...fixtureRegistry,
        'SampleConfig.search': {
          kind: 'owed',
          reason: 'Section heading check.',
          probe: {
            kind: 'doc-has-any-example-link',
            doc: 'search',
            section: { fr: 'Recherche', en: 'Search' },
          },
        },
        'SampleConfig.urls': {
          kind: 'owed',
          reason: 'Missing doc check.',
          probe: { kind: 'doc-links-prefix', doc: 'missing-doc', prefix: '/lp/' },
        },
      },
      allowedOwed: fixtureAllowedOwed,
    });

    expect(
      driftedSection.errors.some((error) =>
        error.includes('SampleConfig.search: documentation page "docs/search.mdx" is missing section "## Recherche"'),
      ),
    ).toBe(true);
    expect(
      driftedSection.errors.some((error) =>
        error.includes('SampleConfig.search: documentation page "en/docs/search.mdx" is missing section "## Search"'),
      ),
    ).toBe(true);
    expect(
      driftedSection.errors.some((error) =>
        error.includes('SampleConfig.urls: documentation page "docs/missing-doc.mdx" does not exist'),
      ),
    ).toBe(true);
  });

  it('scopes owed doc probes to H3 subsections when level is 3 @allure.label.tag:docs', async () => {
    const h3Root = await createFixture({
      'examples/next/content/pages/docs/search.mdx': `---
title: 'Recherche'
---

## Mise en forme

### Notes

Voir [un exemple](/blog).

### Encadrés

Pas encore de lien.`,
      'examples/next/content/pages/en/docs/search.mdx': `---
title: 'Search'
---

## Formatting

### Footnotes

See [an example](/en/blog).

### Callouts

No link yet.`,
    });

    const registry: OptionRegistry = {
      ...fixtureRegistry,
      'SampleConfig.search': {
        kind: 'owed',
        reason: 'Scoped to H3 subsection.',
        probe: {
          kind: 'doc-has-any-example-link',
          doc: 'search',
          section: { fr: 'Encadrés', en: 'Callouts', level: 3 },
        },
      },
    };

    expect(
      validatePublicOptions(h3Root, {
        types: fixtureTypes,
        registry,
        allowedOwed: fixtureAllowedOwed,
      }).errors,
    ).toEqual([]);

    const linkedH3Root = await createFixture({
      'examples/next/content/pages/docs/search.mdx': `---
title: 'Recherche'
---

## Mise en forme

### Encadrés

Voir [un exemple](/blog).`,
      'examples/next/content/pages/en/docs/search.mdx': `---
title: 'Search'
---

## Formatting

### Callouts

See [an example](/en/blog).`,
    });

    const linked = validatePublicOptions(linkedH3Root, {
      types: fixtureTypes,
      registry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(linked.errors.some((error) => error.includes('SampleConfig.search: still listed as owed'))).toBe(true);
  });

  it('accepts French slugs starting with /en outside the /en/ locale prefix as live example links @allure.label.tag:docs', async () => {
    const frenchEnSlugRoot = await createFixture({
      'examples/next/content/pages/docs/search.mdx': `---
title: 'Recherche'
---

Voir la page [entreprise](/entreprise).`,
      'examples/next/content/pages/en/docs/search.mdx': `---
title: 'Search'
---

See the [company](/en/entreprise) page.`,
    });

    const frenchEnSlug = validatePublicOptions(frenchEnSlugRoot, {
      types: fixtureTypes,
      registry: fixtureRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(frenchEnSlug.errors.some((error) => error.includes('SampleConfig.search: still listed as owed'))).toBe(true);

    // An actual English route (/en or /en/blog) in French docs still does not count as a French live example link.
    const englishInFrenchRoot = await createFixture({
      'examples/next/content/pages/docs/search.mdx': `---
title: 'Recherche'
---

Lien anglais [home](/en) et [blog](/en/blog).`,
      'examples/next/content/pages/en/docs/search.mdx': `---
title: 'Search'
---

See [blog](/en/blog).`,
    });

    const englishInFrench = validatePublicOptions(englishInFrenchRoot, {
      types: fixtureTypes,
      registry: fixtureRegistry,
      allowedOwed: fixtureAllowedOwed,
    });

    expect(englishInFrench.errors).toEqual([]);
  });

  it('requires unshowable options to state why in one non-empty line @allure.label.tag:docs', async () => {
    const root = await createFixture({});

    const blank = validatePublicOptions(root, {
      types: fixtureTypes,
      registry: { ...fixtureRegistry, 'SampleConfig.output': { kind: 'unshowable', reason: '   ' } },
      allowedOwed: fixtureAllowedOwed,
    });

    expect(blank.errors).toEqual(['SampleConfig.output: unshowable option must state why in one non-empty line.']);

    const multiLine = validatePublicOptions(root, {
      types: fixtureTypes,
      registry: {
        ...fixtureRegistry,
        'SampleConfig.output': { kind: 'unshowable', reason: 'First line.\nSecond line.' },
      },
      allowedOwed: fixtureAllowedOwed,
    });

    expect(multiLine.errors).toEqual(['SampleConfig.output: unshowable option must state why in one non-empty line.']);
  });

  it('asks for the live example in the issue-delivery skill and PR template @allure.label.tag:docs', () => {
    const skill = readFileSync(join(ROOT, '.claude', 'skills', 'issue-delivery', 'SKILL.md'), 'utf8');
    const template = readFileSync(join(ROOT, '.github', 'pull_request_template.md'), 'utf8');

    expect(skill).toContain('live example');
    expect(skill).toContain('examples/next');
    expect(skill).toContain('Live example');
    expect(template).toContain('## Live example');
    expect(template).toMatch(/-\s+\*\*Page:\*\*/);
  });
});
