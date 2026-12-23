import { describe, expect, it } from 'vitest';

import { defineFeature, defineFeatures } from '../../features/define.js';
import type { SourceEdit } from '../../features/edits.js';
import { resolve, type Plan } from '../../plan/resolve.js';
import { applyPlan } from '../apply.js';
import { readInstalled } from '../installed.js';
import { applyEdit, createSourceProject } from '../source.js';

import { memoryFiles } from './memory-files.js';

const CONFIG = 'figatellultimate.config.ts';

const CONFIG_TEMPLATE = `import { defineConfig, defineLocales } from '@figatellultimate/core';

export default defineConfig({
  locales: defineLocales(['fr']),
  collections: {},
});
`;

const MESSAGES_TEMPLATE = `const nav = { home: 'Accueil' } as const;

export default { nav } as const;
`;

const REGISTRY = defineFeatures([
  defineFeature({
    id: 'base',
    kind: 'addon',
    summary: 'The project',
    dependencies: ['@figatellultimate/core'],
    files: ({ selection }) => [
      { path: 'package.json', content: `{\n  "name": "${selection.name}",\n  "private": true\n}\n` },
      { path: CONFIG, content: CONFIG_TEMPLATE },
      { path: 'messages/fr.ts', content: MESSAGES_TEMPLATE },
    ],
    detect: [{ kind: 'file', path: CONFIG }],
  }),
  defineFeature({
    id: 'pages',
    kind: 'section',
    summary: 'Pages',
    requires: ['base'],
    dependencies: ['@figatellultimate/site'],
    files: () => [{ path: 'content/pages/index.mdx', content: '# Accueil\n' }],
    edits: () => [
      { kind: 'import', file: CONFIG, from: '@figatellultimate/site', names: ['pagesCollection'] },
      {
        kind: 'entry',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['collections'],
        key: 'pages',
        value: "pagesCollection({ directory: 'pages' })",
      },
    ],
    detect: [{ kind: 'key', file: CONFIG, root: { kind: 'default-export' }, path: ['collections'], key: 'pages' }],
  }),
  defineFeature({
    id: 'blog',
    kind: 'section',
    summary: 'A blog',
    requires: ['base'],
    dependencies: ['@figatellultimate/site'],
    files: () => [{ path: 'content/blog/hello.mdx', content: '# Bonjour\n' }],
    edits: () => [
      { kind: 'import', file: CONFIG, from: '@figatellultimate/site', names: ['blogPreset'] },
      { kind: 'statement', file: CONFIG, code: "const blog = blogPreset({ directory: 'blog' });" },
      {
        kind: 'item',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['collections'],
        value: '...blog.collections',
      },
      {
        kind: 'item',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['navigation'],
        value: '...blog.navigation',
      },
      {
        kind: 'entry',
        file: 'messages/fr.ts',
        root: { kind: 'const', name: 'nav' },
        path: [],
        key: 'blog',
        value: "'Blog'",
      },
    ],
    detect: [{ kind: 'import', file: CONFIG, name: 'blogPreset' }],
    scripts: () => ({ feed: 'node scripts/feed.ts' }),
  }),
  defineFeature({
    id: 'broken',
    kind: 'addon',
    summary: 'Edits places that are not there',
    requires: ['base'],
    files: () => [{ path: 'README.md', content: '# Autre\n' }],
    edits: () => [
      { kind: 'entry', file: CONFIG, root: { kind: 'const', name: 'missing' }, path: [], key: 'a', value: '1' },
      { kind: 'entry', file: CONFIG, root: { kind: 'default-export' }, path: ['locales'], key: 'a', value: '1' },
      { kind: 'statement', file: 'next.config.ts', code: 'export default {};' },
    ],
  }),
]);

const VERSIONS = { '@figatellultimate/core': '0.1.0', '@figatellultimate/site': '0.1.0' };

function planOf(features: readonly string[]): Plan<(typeof REGISTRY.list)[number]['id']> {
  const result = resolve(REGISTRY, { name: 'my-site', features, locales: ['fr'] }, VERSIONS);

  if (!result.ok) throw new Error(`Precondition: the plan resolves (${JSON.stringify(result.errors)}).`);

  return result.value;
}

/** A project's file, its `package.json` indented otherwise. */
function indented(path: string, text: string, indent: number | string): string {
  return path === 'package.json' ? `${JSON.stringify(JSON.parse(text), null, indent)}\n` : text;
}

describe('applyPlan', () => {
  it('creates a project: the files, the edits that combine features, the packages and the trace', async () => {
    const files = memoryFiles({});
    const result = await applyPlan(planOf(['pages', 'blog']), files);

    expect(result.ok ? result.value : result.errors).toEqual({
      created: ['content/blog/hello.mdx', 'content/pages/index.mdx', CONFIG, 'messages/fr.ts', 'package.json'],
      changed: [],
      written: true,
    });
    expect(files.contents.get(CONFIG)).toBe(`import { defineConfig, defineLocales } from '@figatellultimate/core';
import { pagesCollection, blogPreset } from '@figatellultimate/site';

const blog = blogPreset({ directory: 'blog' });

export default defineConfig({
  locales: defineLocales(['fr']),
  collections: {
    pages: pagesCollection({ directory: 'pages' }),
    ...blog.collections,
  },
  navigation: [...blog.navigation],
});
`);
    expect(files.contents.get('messages/fr.ts')).toBe(`const nav = { home: 'Accueil', blog: 'Blog' } as const;

export default { nav } as const;
`);
    expect(JSON.parse(files.contents.get('package.json') ?? '')).toEqual({
      name: 'my-site',
      private: true,
      dependencies: { '@figatellultimate/core': '0.1.0', '@figatellultimate/site': '0.1.0' },
      scripts: { feed: 'node scripts/feed.ts' },
      figatellultimate: { features: ['base', 'pages', 'blog'] },
    });
  });

  it('reports a script the project runs otherwise, and keeps one it runs the same way', async () => {
    const files = memoryFiles({});

    await applyPlan(planOf(['pages']), files);
    const manifest = files.contents.get('package.json') ?? '';

    files.contents.set(
      'package.json',
      manifest.replace('"private": true', '"private": true,\n  "scripts": { "feed": "rss" }'),
    );
    const result = await applyPlan(planOf(['pages', 'blog']), files, { installed: ['base', 'pages'] });

    expect(result.ok ? [] : result.errors).toEqual([
      {
        code: 'script-differs',
        data: { feature: 'blog', script: 'feed', found: 'rss' },
        fragment: '"feed": "node scripts/feed.ts"',
      },
    ]);
  });

  it('adds a feature to a project, skipping the features already installed and keeping the user’s versions', async () => {
    const files = memoryFiles({});

    await applyPlan(planOf(['pages']), files);
    // The user pinned another version since, and replaced a package by theirs.
    files.contents.set(
      'package.json',
      (files.contents.get('package.json') ?? '')
        .replace('"@figatellultimate/core": "0.1.0"', '"@figatellultimate/core": "0.0.9"')
        .replace('"@figatellultimate/site": "0.1.0"', '"zod": "4.0.0"'),
    );
    files.writes.length = 0;
    const result = await applyPlan(planOf(['pages', 'blog']), files, { installed: ['base', 'pages'] });

    expect(result.ok ? result.value : result.errors).toEqual({
      created: ['content/blog/hello.mdx'],
      changed: [CONFIG, 'messages/fr.ts', 'package.json'],
      written: true,
    });
    expect(JSON.parse(files.contents.get('package.json') ?? '')).toMatchObject({
      dependencies: { '@figatellultimate/core': '0.0.9', '@figatellultimate/site': '0.1.0', zod: '4.0.0' },
      figatellultimate: { features: ['base', 'pages', 'blog'] },
    });
    // In the order npm and pnpm write them, the new one among the others.
    expect(files.contents.get('package.json')).toMatch(
      /core": "0\.0\.9",\s+"@figatellultimate\/site": "0\.1\.0",\s+"zod"/,
    );
  });

  it.each<[string, (path: string, text: string) => string]>([
    ['Windows line endings', (_, text) => text.replaceAll('\n', '\r\n')],
    ['a package.json indented with four spaces', (path, text) => indented(path, text, 4)],
    ['a package.json indented with tabs', (path, text) => indented(path, text, '\t')],
  ])('keeps %s, and changes nothing the second time', async (_, styled) => {
    const [plain, own] = [memoryFiles({}), memoryFiles({})];

    await applyPlan(planOf(['pages']), plain);

    for (const [path, text] of plain.contents) own.contents.set(path, styled(path, text));

    expect(own.contents).not.toEqual(plain.contents);

    for (const files of [plain, own]) {
      await applyPlan(planOf(['pages', 'blog']), files, { installed: ['base', 'pages'] });
    }

    for (const path of [CONFIG, 'messages/fr.ts', 'package.json']) {
      expect(own.contents.get(path)).toBe(styled(path, plain.contents.get(path) ?? ''));
    }

    own.writes.length = 0;
    await applyPlan(planOf(['pages', 'blog']), own, {});

    expect(own.writes).toEqual([]);

    // A plan may copy the project's own files, in its own style: the copy that is there is the same.
    const plan = planOf(['pages', 'blog']);
    const copies = plan.files.map((file) => ({ ...file, content: own.contents.get(file.path) ?? file.content }));
    const again = await applyPlan({ ...plan, files: copies }, own, {});

    expect(again.ok).toBe(true);
  });

  it('changes nothing when a feature is applied twice: its files and edits are there already', async () => {
    const files = memoryFiles({});

    await applyPlan(planOf(['pages', 'blog']), files);
    // Laid out by a person: nothing to add is no reason to lay it out again.
    files.contents.set('package.json', JSON.stringify(JSON.parse(files.contents.get('package.json') ?? '')));
    const before = new Map(files.contents);

    files.writes.length = 0;
    const result = await applyPlan(planOf(['pages', 'blog']), files, { installed: ['base'] });

    expect(result.ok ? result.value : result.errors).toEqual({ created: [], changed: [], written: true });
    expect(files.writes).toEqual([]);
    expect(files.contents).toEqual(before);
  });

  it('writes feature files before package.json so a failed write does not mark the feature installed and can be replayed', async () => {
    const files = memoryFiles({});

    await applyPlan(planOf(['pages']), files);

    const planWithLateFile = {
      ...planOf(['pages', 'blog']),
      files: [
        ...planOf(['pages', 'blog']).files,
        { path: 'src/blog-view.tsx', content: 'export const BlogView = () => null;\n', feature: 'blog' },
      ],
    };

    let shouldFail = true;

    const flakyFiles = {
      read: (path: string) => files.read(path),
      write: async (path: string, content: string) => {
        if (shouldFail && path === 'src/blog-view.tsx') throw new Error('ENOSPC');

        await files.write(path, content);
      },
    };

    await expect(applyPlan(planWithLateFile, flakyFiles, { installed: ['base', 'pages'] })).rejects.toThrow('ENOSPC');
    expect(JSON.parse(files.contents.get('package.json') ?? '')).toMatchObject({
      figatellultimate: { features: ['base', 'pages'] },
    });
    expect(files.contents.has('src/blog-view.tsx')).toBe(false);

    shouldFail = false;
    const replay = await applyPlan(planWithLateFile, flakyFiles, { installed: ['base', 'pages'] });

    expect(replay.ok).toBe(true);
    expect(files.contents.get('src/blog-view.tsx')).toBe('export const BlogView = () => null;\n');
    expect(JSON.parse(files.contents.get('package.json') ?? '')).toMatchObject({
      figatellultimate: { features: ['base', 'pages', 'blog'] },
    });
  });

  it('writes nothing and lists every conflict, each with the code to add by hand', async () => {
    const files = memoryFiles({});

    await applyPlan(planOf(['pages']), files);
    files.contents.set('README.md', '# Mine\n');
    const before = new Map(files.contents);

    files.writes.length = 0;
    const result = await applyPlan(planOf(['pages', 'broken']), files, { installed: ['base', 'pages'] });

    expect(result.ok ? [] : result.errors).toEqual([
      {
        code: 'file-exists',
        data: { feature: 'broken', file: 'README.md' },
        fragment: '# Autre\n',
      },
      {
        code: 'missing-root',
        data: { feature: 'broken', file: CONFIG, root: 'const missing' },
        fragment: 'a: 1',
      },
      {
        code: 'unexpected-shape',
        data: { feature: 'broken', file: CONFIG, root: 'export default', path: ['locales'], expected: 'object' },
        fragment: 'a: 1',
      },
      {
        code: 'missing-file',
        data: { feature: 'broken', file: 'next.config.ts' },
        fragment: 'export default {};',
      },
    ]);
    expect(files.writes).toEqual([]);
    expect(files.contents).toEqual(before);
  });

  it.each<[string, SourceEdit, string, string]>([
    [
      'an entry whose value differs',
      {
        kind: 'entry',
        file: 'messages/fr.ts',
        root: { kind: 'const', name: 'nav' },
        path: [],
        key: 'home',
        value: "'Home'",
      },
      'entry-differs',
      "home: 'Home'",
    ],
    [
      'a name imported from another module',
      { kind: 'import', file: CONFIG, from: 'elsewhere', names: ['defineConfig'] },
      'import-clash',
      "import { defineConfig } from 'elsewhere';",
    ],
    [
      'a type imported from another module',
      { kind: 'import', file: CONFIG, from: 'elsewhere', names: ['defineConfig'], typeOnly: true },
      'import-clash',
      "import type { defineConfig } from 'elsewhere';",
    ],
    [
      'an entry of a missing file, its key quoted',
      {
        kind: 'entry',
        file: 'next.config.ts',
        root: { kind: 'default-export' },
        path: [],
        key: 'my-key',
        value: '1',
      },
      'missing-file',
      "'my-key': 1",
    ],
    [
      'a type import of a missing file',
      { kind: 'import', file: 'next.config.ts', from: 'next', names: ['NextConfig'], typeOnly: true },
      'missing-file',
      "import type { NextConfig } from 'next';",
    ],
    [
      'an item of a missing file',
      { kind: 'item', file: 'next.config.ts', root: { kind: 'default-export' }, path: ['plugins'], value: 'mdx()' },
      'missing-file',
      'mdx()',
    ],
  ])('reports %s as a conflict, with the code to add by hand', async (_, edit, code, fragment) => {
    const registry = defineFeatures([
      ...REGISTRY.list,
      defineFeature({ id: 'clash', kind: 'addon', summary: 'Clashes', requires: ['base'], edits: () => [edit] }),
    ]);

    const files = memoryFiles({});

    await applyPlan(planOf(['pages']), files);
    const plan = resolve(registry, { name: 'my-site', features: ['pages', 'clash'], locales: ['fr'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const result = await applyPlan(plan.value, files, { installed: ['base', 'pages'] });

    expect(result.ok ? [] : result.errors.map((error) => [error.code, error.fragment])).toEqual([[code, fragment]]);
  });

  it('puts an object on a member per line once a new member would take it past 120 columns', async () => {
    const description =
      'Les nouvelles de l’Empire, de ses décrets à ses îles, de son académie au maquis, et de ses ports.';

    const registry = defineFeatures([
      ...REGISTRY.list,
      defineFeature({
        id: 'long',
        kind: 'addon',
        summary: 'A long message',
        requires: ['base'],
        edits: () => [
          {
            kind: 'entry',
            file: 'messages/fr.ts',
            root: { kind: 'const', name: 'nav' },
            path: [],
            key: 'about',
            value: `'${description}'`,
          },
        ],
      }),
    ]);

    const plan = resolve(registry, { name: 'my-site', features: ['pages', 'long'], locales: ['fr'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    expect(files.contents.get('messages/fr.ts')).toBe(`const nav = {
  home: 'Accueil',
  about: '${description}',
} as const;

export default { nav } as const;
`);
  });

  it('puts an array, and the object holding it, a member per line once it would go past 120 columns', async () => {
    const paths = [
      '/llms.txt',
      '/llms-full.txt',
      '/feed.xml',
      '/((?!_next|pagefind).*\\.md)',
      '/a-rather-long-path/to-a-file-of-its-own',
    ];

    const registry = defineFeatures([
      ...REGISTRY.list,
      defineFeature({
        id: 'paths',
        kind: 'addon',
        summary: 'Paths',
        requires: ['base'],
        edits: () =>
          paths.map((path) => ({
            kind: 'item',
            file: 'messages/fr.ts',
            root: { kind: 'const', name: 'nav' },
            path: ['matcher'],
            value: `'${path}'`,
          })),
      }),
    ]);

    const plan = resolve(registry, { name: 'my-site', features: ['pages', 'paths'], locales: ['fr'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    expect(
      `const nav = { home: 'Accueil', matcher: [${paths.map((path) => `'${path}'`).join(', ')}] } as const;`.length,
    ).toBeGreaterThan(120);
    expect(files.contents.get('messages/fr.ts')).toBe(`const nav = {
  home: 'Accueil',
  matcher: [
${paths.map((path) => `    '${path}',`).join('\n')}
  ],
} as const;

export default { nav } as const;
`);
  });

  it('lists an import a name per line once a new name would take it past 120 columns', async () => {
    const names = ['landingPagesCollection', 'documentationCollection', 'glossaryCollection', 'changelogCollection'];

    const registry = defineFeatures([
      ...REGISTRY.list,
      defineFeature({
        id: 'names',
        kind: 'addon',
        summary: 'Names',
        requires: ['base'],
        edits: () => [{ kind: 'import', file: CONFIG, from: '@figatellultimate/core', names }],
      }),
    ]);

    const plan = resolve(registry, { name: 'my-site', features: ['pages', 'names'], locales: ['fr'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const all = ['defineConfig', 'defineLocales', ...names];

    expect(`import { ${all.join(', ')} } from '@figatellultimate/core';`.length).toBeGreaterThan(120);
    expect(files.contents.get(CONFIG)).toContain(
      `import {\n${all.map((name) => `  ${name},`).join('\n')}\n} from '@figatellultimate/core';\n`,
    );
  });

  it('reaches an object through a call’s first object argument and an arrow function’s body', async () => {
    const kit = `export const siteKit = createNextSite(siteCore, {
  search: { collections: (t) => ({ pages: t('ui.collections.pages') }) },
});
`;

    const registry = defineFeatures([
      ...REGISTRY.list,
      defineFeature({
        id: 'kit',
        kind: 'addon',
        summary: 'The kit',
        requires: ['base'],
        files: () => [{ path: 'lib/site.tsx', content: kit }],
      }),
      defineFeature({
        id: 'more',
        kind: 'addon',
        summary: 'One more collection',
        requires: ['kit'],
        edits: () => [
          {
            kind: 'entry',
            file: 'lib/site.tsx',
            root: { kind: 'const', name: 'siteKit' },
            path: ['search', 'collections'],
            key: 'blog',
            value: "t('ui.collections.blog')",
          },
        ],
      }),
    ]);

    const plan = resolve(registry, { name: 'my-site', features: ['pages', 'more'], locales: ['fr'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    expect(files.contents.get('lib/site.tsx')).toBe(`export const siteKit = createNextSite(siteCore, {
  search: { collections: (t) => ({ pages: t('ui.collections.pages'), blog: t('ui.collections.blog') }) },
});
`);
  });

  it('reports a package.json that cannot be read as JSON', async () => {
    const files = memoryFiles({ 'package.json': '{ not json', [CONFIG]: CONFIG_TEMPLATE });
    const result = await applyPlan(planOf(['pages']), files, { installed: ['base'] });

    expect(result.ok ? [] : result.errors).toEqual([
      { code: 'unreadable-package-json', data: { file: 'package.json' }, fragment: '' },
    ]);
  });

  it('only reports what it would write on a dry run', async () => {
    const files = memoryFiles({});
    const result = await applyPlan(planOf(['pages']), files, { dryRun: true });

    expect(result.ok ? result.value.created : []).toContain(CONFIG);
    expect(result.ok ? result.value.written : true).toBe(false);
    expect(files.contents.size).toBe(0);
  });
});

describe('source edits', () => {
  it('keeps a default import when adding named imports', () => {
    const source = createSourceProject().createSourceFile(
      'config.ts',
      "import core, { defineConfig } from '@figatellultimate/core';\n",
    );

    applyEdit(
      source,
      { kind: 'import', file: 'config.ts', from: '@figatellultimate/core', names: ['defineLocales'] },
      'pages',
    );

    expect(source.getFullText()).toBe("import core, { defineConfig, defineLocales } from '@figatellultimate/core';\n");
  });

  it('promotes a type-only import from the same module without creating a duplicate identifier', () => {
    const single = createSourceProject().createSourceFile(
      'single.ts',
      "import type { pagesCollection } from '@figatellultimate/site';\n",
    );

    expect(
      applyEdit(
        single,
        { kind: 'import', file: 'single.ts', from: '@figatellultimate/site', names: ['pagesCollection'] },
        'pages',
      ),
    ).toBeUndefined();
    expect(single.getFullText()).toBe("import { pagesCollection } from '@figatellultimate/site';\n");

    const multi = createSourceProject().createSourceFile(
      'multi.ts',
      "import type { pagesCollection, BlogPost } from '@figatellultimate/site';\n",
    );

    expect(
      applyEdit(
        multi,
        { kind: 'import', file: 'multi.ts', from: '@figatellultimate/site', names: ['pagesCollection'] },
        'pages',
      ),
    ).toBeUndefined();
    expect(multi.getFullText()).toBe(
      "import type { BlogPost } from '@figatellultimate/site';\nimport { pagesCollection } from '@figatellultimate/site';\n",
    );

    const inlineType = createSourceProject().createSourceFile(
      'inline.ts',
      "import { type pagesCollection, blogPreset } from '@figatellultimate/site';\n",
    );

    expect(
      applyEdit(
        inlineType,
        { kind: 'import', file: 'inline.ts', from: '@figatellultimate/site', names: ['pagesCollection'] },
        'pages',
      ),
    ).toBeUndefined();
    expect(inlineType.getFullText()).toBe("import { pagesCollection, blogPreset } from '@figatellultimate/site';\n");
  });

  it('reports an import clash when the same identifier is type-imported from another module', () => {
    const source = createSourceProject().createSourceFile(
      'config.ts',
      "import type { pagesCollection } from 'other-module';\n",
    );

    expect(
      applyEdit(
        source,
        { kind: 'import', file: 'config.ts', from: '@figatellultimate/site', names: ['pagesCollection'] },
        'pages',
      ),
    ).toMatchObject({ code: 'import-clash', data: { name: 'pagesCollection', from: 'other-module' } });
  });

  it.each<[string, string, SourceEdit, string]>([
    [
      'a type import of the same name as a default import',
      "import type blogPreset from '@figatellultimate/site';\n",
      { kind: 'import', file: CONFIG, from: '@figatellultimate/site', names: ['blogPreset'] },
      'import-clash',
    ],
    [
      'an item for a place that holds no list',
      "export default { navigation: 'none' };\n",
      { kind: 'item', file: CONFIG, root: { kind: 'default-export' }, path: ['navigation'], value: 'blog' },
      'unexpected-shape',
    ],
    [
      'a path through a shorthand property',
      'const collections = {};\n\nexport default { collections };\n',
      {
        kind: 'entry',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['collections'],
        key: 'blog',
        value: 'blog',
      },
      'unexpected-shape',
    ],
    [
      'an entry whose string differs only by its spaces',
      "export default { labels: { blog: 'Le blog' } };\n",
      {
        kind: 'entry',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['labels'],
        key: 'blog',
        value: "'Leblog'",
      },
      'entry-differs',
    ],
    [
      'a string in double quotes that differs only by its spaces',
      'export default { labels: { blog: "Le blog" } };\n',
      {
        kind: 'entry',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['labels'],
        key: 'blog',
        value: '"Leblog"',
      },
      'entry-differs',
    ],
    [
      'a template that differs only by its spaces',
      'export default { labels: { blog: `Le blog` } };\n',
      {
        kind: 'entry',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['labels'],
        key: 'blog',
        value: '`Leblog`',
      },
      'entry-differs',
    ],
    [
      'a string that differs only by its spaces, after an escaped quote',
      "export default { labels: { blog: 'L\\'eau douce' } };\n",
      {
        kind: 'entry',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['labels'],
        key: 'blog',
        value: "'L\\'eaudouce'",
      },
      'entry-differs',
    ],
  ])('reports %s, the file left as it was', (_, code, edit, conflict) => {
    const source = createSourceProject().createSourceFile('config.ts', code);

    expect(applyEdit(source, edit, 'blog')).toMatchObject({ code: conflict });
    expect(source.getFullText()).toBe(code);
  });

  it('reaches a default export through the variable it names', () => {
    const source = createSourceProject().createSourceFile(
      'config.ts',
      'const config = { collections: {} };\n\nexport default config;\n',
    );

    const conflict = applyEdit(
      source,
      {
        kind: 'entry',
        file: CONFIG,
        root: { kind: 'default-export' },
        path: ['collections'],
        key: 'blog',
        value: 'blogCollection',
      },
      'blog',
    );

    expect(conflict).toBeUndefined();
    expect(source.getFullText()).toBe(
      'const config = {\n  collections: {\n    blog: blogCollection,\n  },\n};\n\nexport default config;\n',
    );
  });

  it('does not merge named type imports onto a default type-only import (TS1363)', () => {
    const source = createSourceProject().createSourceFile(
      'config.ts',
      "import type Site from '@figatellultimate/site';\n",
    );

    expect(
      applyEdit(
        source,
        { kind: 'import', file: 'config.ts', from: '@figatellultimate/site', names: ['BlogPost'], typeOnly: true },
        'pages',
      ),
    ).toBeUndefined();
    expect(source.getFullText()).toBe(
      "import type Site from '@figatellultimate/site';\nimport type { BlogPost } from '@figatellultimate/site';\n",
    );
  });
});

describe('readInstalled', () => {
  it('trusts the trace of package.json, ignoring the ids it does not know', async () => {
    const files = memoryFiles({
      'package.json': JSON.stringify({ figatellultimate: { features: ['base', 'gone', 'blog'] } }),
    });

    expect(await readInstalled(REGISTRY, files)).toEqual({ source: 'trace', features: ['base', 'blog'] });
  });

  it('recognizes the features from the project’s files when there is no trace', async () => {
    const files = memoryFiles({});

    await applyPlan(planOf(['pages']), files);
    files.contents.set('package.json', '{ "name": "my-site" }');

    expect(await readInstalled(REGISTRY, files)).toEqual({ source: 'detection', features: ['base', 'pages'] });
  });

  it('finds nothing in an empty folder', async () => {
    expect(await readInstalled(REGISTRY, memoryFiles({}))).toEqual({ source: 'detection', features: [] });
  });
});

describe('preserving existing agent configuration', () => {
  it('refuses to overwrite existing CLAUDE.md, .cursorrules, AGENTS.md, or skill files and writes nothing', async () => {
    const registry = defineFeatures([
      defineFeature({
        id: 'base',
        kind: 'section',
        summary: 'Base with agent docs',
        dependencies: ['@figatellultimate/core'],
        files: () => [
          { path: 'package.json', content: '{\n  "name": "my-site",\n  "private": true\n}\n' },
          { path: 'CLAUDE.md', content: '# Generated CLAUDE\n' },
          { path: 'AGENTS.md', content: '# Generated AGENTS\n' },
          { path: '.cursorrules', content: 'generated rules\n' },
          { path: '.claude/skills/custom/SKILL.md', content: '# Generated skill\n' },
        ],
        detect: [{ kind: 'file', path: 'CLAUDE.md' }],
      }),
    ]);

    const existing = {
      'CLAUDE.md': '# User CLAUDE instructions\n',
      'AGENTS.md': '# User AGENTS instructions\n',
      '.cursorrules': 'user rules\n',
      '.claude/skills/custom/SKILL.md': '# User skill\n',
    };

    const files = memoryFiles(existing);

    const plan = resolve(
      registry,
      { name: 'my-site', locales: ['fr'], features: ['base'] },
      {
        '@figatellultimate/core': '0.1.0',
      },
    );

    expect(plan.ok ? [] : plan.errors).toEqual([]);

    if (!plan.ok) return;

    const result = await applyPlan(plan.value, files);

    expect(result.ok).toBe(false);

    if (result.ok) return;

    expect(result.errors.map((conflict) => conflict.code)).toEqual([
      'file-exists',
      'file-exists',
      'file-exists',
      'file-exists',
    ]);
    expect(result.errors.map((conflict) => ('file' in conflict.data ? conflict.data.file : ''))).toEqual([
      '.claude/skills/custom/SKILL.md',
      '.cursorrules',
      'AGENTS.md',
      'CLAUDE.md',
    ]);

    for (const [path, content] of Object.entries(existing)) {
      expect(files.contents.get(path)).toBe(content);
    }

    expect(files.contents.has('package.json')).toBe(false);
  });
});
