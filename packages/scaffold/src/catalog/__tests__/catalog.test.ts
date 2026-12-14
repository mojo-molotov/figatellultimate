import { posix } from 'node:path';

import { DiagnosticCategory } from 'ts-morph';
import { describe, expect, it } from 'vitest';

import { applyPlan } from '../../apply/apply.js';
import { memoryFiles } from '../../apply/__tests__/memory-files.js';
import { createSourceProject } from '../../apply/source.js';
import { resolve } from '../../plan/resolve.js';
import type { SelectionInput } from '../../plan/selection.js';
import { catalog } from '../registry.js';
import { TAILWIND_CSS } from '../tailwind.js';

/** Every package of the catalog at one version: the versions table is checked elsewhere. */
const VERSIONS = Object.fromEntries(
  catalog.list
    .flatMap((feature) => [...feature.dependencies, ...feature.devDependencies])
    .map((name) => [name, '1.0.0']),
);

const SELECTIONS: readonly [string, SelectionInput][] = [
  ['one locale', { name: 'my-site', features: ['pages'], locales: ['en'] }],
  [
    'French first, then English',
    { name: 'mon-site', features: ['pages'], locales: ['fr', 'en'], origin: 'https://mon-site.fr' },
  ],
  [
    'a locale without its own texts',
    { name: 'site', features: ['blog'], locales: ['de', 'fr-ca'], defaultLocale: 'fr-ca' },
  ],
  [
    'the default locale in its own folder',
    { name: 'site', features: ['blog', 'landing', 'llms'], locales: ['fr', 'en'], notation: 'explicit' },
  ],
  ['every brick', { name: 'site', features: ['blog', 'landing', 'search', 'llms', 'tailwind'], locales: ['en', 'fr'] }],
];

describe('the catalog', () => {
  it.each(SELECTIONS)('scaffolds an empty folder without conflict, every module parsing (%s)', async (_, input) => {
    const plan = resolve(catalog, input, VERSIONS);

    if (!plan.ok) throw new Error(`Precondition: the plan resolves (${JSON.stringify(plan.errors)}).`);

    const files = memoryFiles({});
    const result = await applyPlan(plan.value, files);

    expect(result.ok ? [] : result.errors).toEqual([]);

    const project = createSourceProject();

    const broken = [...files.contents]
      .filter(([path]) => /\.tsx?$/.test(path))
      .flatMap(([path, content]) =>
        project
          .createSourceFile(path, content, { overwrite: true })
          .getPreEmitDiagnostics()
          // Syntax errors only (codes below 2000): types need the generated code, checked by the weekly workflow.
          .filter((diagnostic) => diagnostic.getCategory() === DiagnosticCategory.Error && diagnostic.getCode() < 2000)
          .map((diagnostic) => {
            const message = diagnostic.getMessageText();

            return `${path}: ${typeof message === 'string' ? message : message.getMessageText()}`;
          }),
      );

    expect(broken).toEqual([]);
    expect(files.contents.get('package.json')).toContain(`"name": "${input.name}"`);
  });

  it.each(SELECTIONS)('imports by relative path only files it writes (%s)', async (_, input) => {
    const plan = resolve(catalog, input, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const project = createSourceProject();

    const imports = [...files.contents]
      .filter(([path]) => /\.tsx?$/.test(path))
      .flatMap(([path, content]) =>
        project
          .createSourceFile(path, content, { overwrite: true })
          .getImportDeclarations()
          .map((declaration) => declaration.getModuleSpecifierValue())
          .filter((specifier) => specifier.startsWith('.'))
          .map((specifier) => ({ path, specifier, target: posix.join(posix.dirname(path), specifier) })),
      );

    // Precondition: the project's modules import each other.
    expect(imports.length).toBeGreaterThan(0);
    expect(
      imports
        .filter(({ target }) => !['', '.ts', '.tsx'].some((extension) => files.contents.has(`${target}${extension}`)))
        .map(({ path, specifier }) => `${path}: ${specifier}`),
    ).toEqual([]);
  });

  it.each([
    ['my-site', "'My site'"],
    ['@acme/mon_site', "'Mon site'"],
  ])('names the site after the project %s', async (name, expected) => {
    const plan = resolve(catalog, { name, features: ['pages'], locales: ['en'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    expect(files.contents.get('site.ts')).toContain(`name: ${expected}`);
  });

  it('says to replace the placeholder origin, and only the placeholder', async () => {
    const origins = await Promise.all(
      [undefined, 'https://mon-site.fr'].map(async (origin) => {
        const plan = resolve(catalog, { name: 'site', features: ['pages'], locales: ['en'], origin }, VERSIONS);

        if (!plan.ok) throw new Error('Precondition: the plan resolves.');

        const files = memoryFiles({});

        await applyPlan(plan.value, files);

        return files.contents.get('site-origin.ts') ?? '';
      }),
    );

    expect(origins).toEqual([
      "// The site's public address: replace it before publishing.\nexport const SITE_ORIGIN = 'https://example.com';\n",
      "// The site's public address.\nexport const SITE_ORIGIN = 'https://mon-site.fr';\n",
    ]);
  });

  it.each([
    [[], undefined, 'next build'],
    [['search'], 'node scripts/search.ts', 'next build && node scripts/search.ts'],
  ])('builds the search index after the pages when it is chosen (%j)', async (features, search, build) => {
    const plan = resolve(catalog, { name: 'site', features: ['pages', ...features], locales: ['en'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const manifest: unknown = JSON.parse(files.contents.get('package.json') ?? '{}');

    expect(manifest).toMatchObject({ scripts: { build, ...(search === undefined ? {} : { search }) } });
  });

  it('compiles MDX with the code groups and the evaluation limits its configuration declares', async () => {
    const plan = resolve(catalog, { name: 'site', features: ['pages'], locales: ['en'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const content = files.contents.get('content-collections.ts');

    expect(content).toContain("import config from './figatellultimate.config.ts';");
    expect(content).toMatch(/createMdxTransform\(\{[^]*codeGroups: config\.mdx\?\.codeGroups,/);
    expect(content).toMatch(/createMdxTransform\(\{[^]*evaluation: config\.mdx\?\.evaluation,/);
  });

  it('wires the Markdown exclusion flag declared by the base schema', async () => {
    const plan = resolve(catalog, { name: 'site', features: ['pages', 'llms'], locales: ['en'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    expect(files.contents.get('content-collections.ts')).toContain('llmExclude:');
    expect(files.contents.get('figatellultimate.config.ts')).toContain(
      "llms: { include: ['docs', 'docs/*'], exclude: 'llmExclude' }",
    );
  });

  it('indexes the pages of every route, the same script with or without the blog', async () => {
    const scripts = await Promise.all(
      [['pages'], ['blog']].map(async (features) => {
        const plan = resolve(catalog, { name: 'site', features: [...features, 'search'], locales: ['en'] }, VERSIONS);

        if (!plan.ok) throw new Error('Precondition: the plan resolves.');

        const files = memoryFiles({});

        await applyPlan(plan.value, files);

        return files.contents.get('scripts/search.ts');
      }),
    );

    expect(scripts[0]).toContain('indexNextSearch({');
    expect(scripts[1]).toBe(scripts[0]);
  });

  it.each([
    [{}, ['maquis', 'palette-maquis'], undefined],
    [
      { theme: 'scandola', palette: 'calanque' },
      ['scandola', 'palette-calanque'],
      "layouts: ['scandola', 'maquis'],\n  palettes: ['calanque', 'maquis', 'scandola'],\n  ownPalette: { ...THEME_OWN_PALETTE, scandola: 'calanque' },",
    ],
  ])('loads the chosen theme and palette first (%j)', async (appearance, stylesheets, order) => {
    const plan = resolve(catalog, { name: 'site', features: ['pages'], locales: ['en'], ...appearance }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const css = files.contents.get('app/globals.css') ?? '';
    const site = files.contents.get('site.ts') ?? '';

    expect([...css.matchAll(/@figatellultimate\/themes\/(?!base)([\w-]+)\.css/g)].map(([, name]) => name)).toEqual(
      stylesheets,
    );
    expect(order === undefined ? site.includes('layouts:') : site.includes(order)).toBe(order !== undefined);
  });

  it('wires Tailwind’s layers around figatellultimate’s when it is chosen', async () => {
    const plan = resolve(catalog, { name: 'site', features: ['pages', 'tailwind'], locales: ['en'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const css = files.contents.get('app/globals.css') ?? '';

    expect(TAILWIND_CSS.filter((line) => !css.includes(line))).toEqual([]);
    expect(css.indexOf("'tailwindcss/utilities.css'")).toBeGreaterThan(css.indexOf('palette-maquis.css'));
  });

  it.each([
    ['implicit', 'content/pages/index.mdx', 'content/blog/news/first-post.mdx'],
    ['explicit', 'content/pages/fr/index.mdx', 'content/blog/news/fr/first-post.mdx'],
  ] as const)('writes the default locale’s content where the %s notation puts it', async (notation, home, post) => {
    const plan = resolve(catalog, { name: 'site', features: ['blog'], locales: ['fr', 'en'], notation }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    expect([
      files.contents.has(home),
      files.contents.has(post),
      files.contents.has('content/pages/en/index.mdx'),
    ]).toEqual([true, true, true]);
    expect(files.contents.get('figatellultimate.config.ts')?.includes("notation: 'explicit'")).toBe(
      notation === 'explicit',
    );
  });

  it('names the demo content in English whatever the locales, its URLs alike', async () => {
    const plan = resolve(
      catalog,
      { name: 'site', features: ['blog', 'landing', 'llms'], locales: ['fr', 'de'] },
      VERSIONS,
    );

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const paths = [...files.contents.keys()].filter(
      (path) => path.startsWith('content/') || path.startsWith('public/'),
    );

    expect(
      paths.filter((path) => /actualites|billet|lancement|bienvenue|premiers-pas|redaction|annonce/.test(path)),
    ).toEqual([]);
    expect(
      [
        'content/blog/news/first-post.mdx',
        'content/blog/news/de/second-post.mdx',
        'content/landing-pages/launch/welcome.mdx',
        'content/pages/docs/getting-started.mdx',
        'public/authors/editors.svg',
      ].filter((path) => !files.contents.has(path)),
    ).toEqual([]);
  });
});
