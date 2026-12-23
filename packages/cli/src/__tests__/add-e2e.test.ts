import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Writable } from 'node:stream';

import { FileSystem } from '@japa/file-system';
import { applyPlan, catalog, createNodeFiles, resolve } from '@figatellultimate/scaffold';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { main, type MainIo } from '../main.js';

const VERSIONS = Object.fromEntries(
  catalog.list
    .flatMap((feature) => [...feature.dependencies, ...feature.devDependencies])
    .map((name) => [name, '1.0.0']),
);

const project = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

/** A project scaffolded with the pages only, in French and English. */
beforeEach(async () => {
  const plan = resolve(catalog, { name: 'site', features: ['pages'], locales: ['fr', 'en'] }, VERSIONS);

  if (!plan.ok) throw new Error('Precondition: the plan resolves.');

  await project.create('.keep', '');

  const applied = await applyPlan(plan.value, createNodeFiles(project.basePath));

  if (!applied.ok) throw new Error('Precondition: the project is scaffolded.');
});

afterEach(() => project.cleanup());

async function add(...args: string[]): Promise<{ code: number; output: string }> {
  return run(['add', ...args]);
}

async function run(argv: string[], io: Partial<MainIo> = {}): Promise<{ code: number; output: string }> {
  let output = '';

  const stdout = new Writable({
    write: (chunk: Buffer, _, done) => {
      output += chunk.toString();
      done();
    },
  });

  const code = await main(argv, { stdout, fancy: false, cwd: project.basePath, versions: VERSIONS, ...io });

  return { code, output };
}

/** Every file of the project with its last change, to tell a run that wrote nothing. */
function snapshot(folder = project.basePath): Map<string, number> {
  return new Map(
    readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((path) => [
      path,
      statSync(join(folder, path)).mtimeMs,
    ]),
  );
}

describe('figatellultimate add', () => {
  it('adds a section, its files and its trace, and says to install its packages', async () => {
    const { code, output } = await add('blog');
    const manifest: unknown = JSON.parse(readFileSync(join(project.basePath, 'package.json'), 'utf8'));

    expect(code).toBe(0);
    expect(existsSync(join(project.basePath, 'lib', 'blog.ts'))).toBe(true);
    expect(manifest).toMatchObject({ figatellultimate: { features: ['base', 'pages', 'blog'] } });
    expect(output).toContain('+ lib/blog.ts');
    expect(output).toMatch(/^ *\S+ install$/m);
  });

  it.each([
    ['its own lockfile', 'yarn.lock', '.', 'yarn install'],
    ['bun’s binary lockfile', 'bun.lockb', '.', 'bun install'],
    ['its own lockfile before a parent’s', 'package-lock.json', '.', 'npm install'],
    ['the lockfile of the monorepo it is in', 'yarn.lock', '..', 'yarn install', '{ "workspaces": ["site"] }'],
    // This repository's, above the disposable folder.
    ['the monorepo it is in, past the lockfile of a folder that is none', 'yarn.lock', '..', 'pnpm install', '{}'],
  ])('says to install with the package manager of %s', async (_, lockfile, folder, command, above = '') => {
    // The project is a folder of `site`, so that its parent is disposable too.
    const site = join(project.basePath, 'site');
    const plan = resolve(catalog, { name: 'site', features: ['pages'], locales: ['fr'] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    await applyPlan(plan.value, createNodeFiles(site));
    await project.create(folder === '.' ? 'pnpm-lock.yaml' : 'package.json', above);
    await project.create(folder === '.' ? 'pnpm-workspace.yaml' : 'README.md', '');
    await project.create(join('site', folder, lockfile), '');

    const { output } = await run(['add', 'blog'], { cwd: site });

    expect(output.split('\n').map((line) => line.trim())).toContain(command);
  });

  it.each([[['blog', 'search']], [['search', 'blog']]])(
    'names the blog in the search whichever comes last (%j)',
    async (features) => {
      for (const feature of features) expect((await add(feature)).code).toBe(0);

      expect(readFileSync(join(project.basePath, 'lib', 'site.tsx'), 'utf8')).toContain(
        "collections: (t) => ({ pages: t('ui.collections.pages'), blog: t('ui.collections.blog') })",
      );
    },
  );

  it('says where the search runs and Tailwind’s lines, which it leaves to the user', async () => {
    const { code, output } = await add('search', 'tailwind');

    expect(code).toBe(0);
    expect(output).toContain('node scripts/search.ts');
    expect(output).toContain("@import 'tailwindcss/utilities.css' layer(utilities);");
  });

  it.each([
    ['a feature the project has', ['pages'], 0, 'Already in the project: pages.'],
    ['a dry run', ['blog', '--dry-run'], 0, '+ lib/blog.ts'],
    ['a locale’s dry run', ['locale', 'de', '--dry-run'], 0, 'Nothing was written.'],
    ['an unknown feature', ['blgo'], 2, 'Did you mean blog?'],
    ['no feature, outside a terminal', [], 2, 'Name what to add'],
  ])('writes nothing for %s', async (_, args, exit, message) => {
    const before = snapshot();
    const { code, output } = await add(...args);

    expect([code, output.includes(message)]).toEqual([exit, true]);
    expect(snapshot()).toEqual(before);
  });

  it('writes nothing on a conflict, and prints the code to add by hand', async () => {
    await project.create('lib/blog.ts', 'export const mine = true;\n');

    const before = snapshot();
    const { code, output } = await add('blog');

    expect(code).toBe(1);
    expect(output).toContain('blog: lib/blog.ts exists with other content');
    expect(output).toContain('To add by hand');
    expect(snapshot()).toEqual(before);
  });

  it('adds the features picked from the menu', async () => {
    const { code } = await run(['add'], { choose: () => Promise.resolve(['landing']) });

    expect(code).toBe(0);
    expect(existsSync(join(project.basePath, 'app', '[locale]', 'lp', '[...url]', 'page.tsx'))).toBe(true);
  });

  it('adds a locale', async () => {
    const { code, output } = await add('locale', 'de');

    expect(code).toBe(0);
    expect(existsSync(join(project.basePath, 'messages', 'de.ts'))).toBe(true);
    expect(output).toContain('Translate messages/de.ts');
    expect(output).toContain('Added de.');
  });
});
