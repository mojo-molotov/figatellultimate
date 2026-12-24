import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { rename } from 'node:fs/promises';
import { join } from 'node:path';
import { Writable } from 'node:stream';

import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { EXIT, main } from '../main.js';

const project = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

/** Checks the project with this redirect table: the exit code, and the problems of the redirects. */
async function check(table: string) {
  let output = '';

  const stdout = new Writable({
    write(chunk: Buffer, _encoding, done) {
      output += chunk.toString();
      done();
    },
  });

  await project.create('redirects.json', table);

  const config = ['--config', join(project.basePath, 'figatellultimate.config.ts')];
  const code = await main(['check', ...config], { stdout, fancy: false, cwd: project.basePath });

  return { code, output };
}

const tableOf = (...redirects: readonly (readonly [string, string])[]): string =>
  JSON.stringify(redirects.map(([from, to]) => ({ from, to })));

const git = (...args: string[]): void => {
  const identity = ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false'];

  execFileSync('git', [...identity, ...args], { cwd: project.basePath, stdio: 'ignore' });
};

beforeAll(async () => {
  await project.create('package.json', JSON.stringify({ type: 'module' }));
  await project.create('.gitignore', 'node_modules/\n.figatellultimate/\n');

  for (const route of ['contact/page.tsx', 'terms/page.mdx', 'cities/[city]/map/page.tsx', '[[...url]]/page.tsx'])
    await project.create(`app/[locale]/${route}`, 'export default () => null;\n');

  for (const route of ['[country]/[city]', '[country]/settings', 'legal'])
    await project.create(`app/${route}/page.tsx`, 'export default () => null;\n');

  await project.create(
    'content/notes/2026/first.mdx',
    `---\ntitle: First\nauthors: [ada]\n---\n${'A first note. '.repeat(20)}\n`,
  );

  await project.create('content/pages/plan.mdx', '---\ntitle: Plan\ndraft: true\n---\nNot published yet.\n');

  for (const page of ['index', 'about', 'en/about', 'guide'])
    await project.create(`content/pages/${page}.mdx`, `---\ntitle: ${page}\n---\n${`The page ${page}. `.repeat(20)}\n`);

  await project.create(
    'content-collections.ts',
    `import { defineCollection, defineConfig } from '@content-collections/core';
import * as v from 'valibot';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';

const schema = v.object({ title: v.string(), draft: v.optional(v.boolean()), authors: v.optional(v.array(v.string())), content: v.string() });
const pages = withFigatellultimate(
  defineCollection({ name: 'pages', directory: 'content/pages', include: '**/*.mdx', schema }),
);
const notes = withFigatellultimate(
  defineCollection({ name: 'notes', directory: 'content/notes', include: '**/*.mdx', schema }),
);
export default defineConfig({ content: [pages, notes] });
`,
  );

  await project.create(
    'figatellultimate.config.ts',
    `import { join } from 'node:path';
import { defineCollection, defineConfig, defineLocales, defineTaxonomy, locale, rest, slug } from '@figatellultimate/core';
import { createContentCollectionsSource } from '@figatellultimate/content-collections';

export default defineConfig({
  locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
  splitRoutes: false,
  collections: {
    pages: defineCollection({ entry: 'page', base: '', grammar: [locale(), rest('path'), slug()], strict: false }),
    notes: defineCollection({ entry: 'note', base: 'notes', grammar: [locale(), rest('path'), slug()], strict: false, references: { authors: 'authors' } }),
  },
  taxonomies: { authors: defineTaxonomy(['ada', 'grace'], { pages: { base: 'authors', root: 'list' } }) },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
`,
  );
});
afterAll(() => project.cleanup());

describe('the redirect table, checked by the build', () => {
  it('accepts a redirect to a page of the content, of the app or of another site, and to a draft', async () => {
    const { code, output } = await check(
      tableOf(
        ['/old', '/about'],
        ['/en/old', '/en/about'],
        ['/write', '/contact'],
        ['/conditions', '/terms'],
        ['/code', 'https://example.com/code'],
        ['/project', '/plan'],
        // None of these is a page's own address, though a page has nearly the same.
        ['/en/legal', '/legal'],
        ['/fr/contact', '/contact'],
        ['/settings', '/about'],
        // Its list is asked for, and no page of the app shows it: there is none to hide.
        ['/authors', '/about'],
      ),
    );

    expect(output).not.toContain('redirect');
    expect(code).toBe(EXIT.ok);
  });

  it.each([
    ['a loop', tableOf(['/a', '/b'], ['/b', '/a']), 'comes back to where it started'],
    ['a chain', tableOf(['/older', '/old'], ['/old', '/about']), 'point it at the last address: "/about"'],
    ['a missing page', tableOf(['/old', '/notes/2026/frist']), 'did you mean "/notes/2026/first"'],
    ['a source written twice', tableOf(['/old', '/about'], ['/old', '/guide']), 'is redirected twice'],
    ['a page sent back to itself by a slash', tableOf(['/about/', '/about']), 'comes back to where it started'],
    ['a page sent back to itself by its capitals', tableOf(['/About', '/about']), 'comes back to where it started'],
    ['an old address with a query', tableOf(['/?p=123', '/about']), 'never applies'],
    ['a malformed address', tableOf(['old', '/about']), 'start both with "/"'],
    ['a table that is not a list', '{ "/old": "/about" }', 'is not a list of'],
  ])('fails on %s, naming the file and the fix', async (_fault, table, said) => {
    const { code, output } = await check(table);

    expect(code).toBe(EXIT.content);
    expect(output).toContain('redirects.json');
    expect(output.toLowerCase()).toContain(said.toLowerCase());
  });

  it.each([
    ['an address outside the collections', ['/old', '/abuot'], 'did you mean "/about"'],
    ['a page a parameter at the root may answer', ['/old', '/notes/rome'], 'only the app can tell'],
    ['the page of a term no article has yet', ['/old', '/authors/grace'], 'only the app can tell'],
    ["another writing of a page's address", ['/old', '/fr/about'], 'point it at the page\'s own address: "/about"'],
    ['a page of the content it hides', ['/about', '/guide'], '"/about" is the address of one'],
    ['a page it hides, written with a slash', ['/about/', '/guide'], '"/about/" is the address of one'],
    ['a page it hides, in other letters', ['/About', '/guide'], '"/About" is the address of one'],
    ['a page of the app it hides, in other letters', ['/Contact', '/about'], '"/Contact" is the address of one'],
    ['a page of the app it hides', ['/contact', '/about'], '"/contact" is the address of one'],
    ['a translated page of the app it hides', ['/en/contact', '/about'], '"/en/contact" is the address of one'],
    ['a page of the app without a language', ['/legal', '/about'], '"/legal" is the address of one'],
    ['a target with a slash the site leaves out', ['/old', '/about/'], 'point it at the page\'s own address: "/about"'],
    ['a page it sends back to itself', ['/about', '/fr/about'], '"/about" is the address of one'],
  ] as const)('warns about %s, and does not stop the build', async (_doubt, redirect, said) => {
    const { code, output } = await check(tableOf(redirect));

    expect(code).toBe(EXIT.ok);
    expect(output).toContain('[doubtful-redirect]');
    expect(output).toContain(said);
  });

  it('warns about a renamed page until its old address is redirected', async () => {
    await project.create('redirects.json', '[]');
    git('init', '-q');
    git('add', '-A');
    git('commit', '-q', '-m', 'content');

    expect((await check('[]')).output).not.toContain('missing-redirect');

    const pages = join(project.basePath, 'content', 'pages');

    await rename(join(pages, 'guide.mdx'), join(pages, 'handbook.mdx'));
    git('add', '-A');
    git('commit', '-q', '-m', 'rename');

    const forgotten = await check('[]');

    expect(forgotten.code).toBe(EXIT.ok);
    expect(forgotten.output).toContain('add { "from": "/guide", "to": "/handbook" }');
    expect(forgotten.output).toContain('[missing-redirect]');

    const redirected = await check(tableOf(['/guide', '/handbook']));

    expect(redirected.output).not.toContain('redirect');
  });
});
