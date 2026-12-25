/**
 * The READMEs stay true to the packages they describe. npm shows a package's README as its page and its
 * `description` in search results, and both are written by hand, so each drifts as soon as a package changes.
 *
 * Key design decisions:
 *     - One shape for every published package README: its name, its description, a short paragraph, then
 *       "Installation", "Usage", an "Entries" table when it has several, and "License" last. A reader finds the same
 *       thing in the same place on every page, and a missing part fails here.
 *     - The first paragraph is the manifest's `description`, word for word: npm shows one in search results and the
 *       other on the page, so they cannot disagree.
 *     - An "Entries" table lists every entry of `exports` and nothing else: it is the one place a reader learns which
 *       import path holds what, and an entry added or removed would otherwise go unmentioned.
 *     - An installation names every peer its package requires, and nothing the package brings (`tooling/installs.ts`).
 *     - The names a README gives of the API are checked by `namedApi` (`tooling/named-api.ts`), as for the
 *       documentation and the agent skills.
 *
 * Limitations: `docs-writing` (`references/readme-writing.md`) compiles TypeScript examples on demand via
 * `readme-examples.mts` against the generated example site. These tests run before that site is built.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import { installFaults } from '../installs.ts';
import { namedApi } from '../named-api.ts';

const ROOT = join(import.meta.dirname, '..', '..');

/** The part of a manifest the READMEs depend on. */
interface Manifest {
  readonly name: string;
  readonly description: string;
  readonly license: string;
  readonly private: boolean;
  readonly entries: readonly string[];
}

/** A manifest's fields, read without trusting their types. */
function manifestOf(folder: string): Manifest {
  const json: unknown = JSON.parse(readFileSync(join(ROOT, 'packages', folder, 'package.json'), 'utf8'));

  const field = (key: string): unknown =>
    typeof json === 'object' && json !== null ? Reflect.get(json, key) : undefined;

  const text = (key: string): string => {
    const value = field(key);

    return typeof value === 'string' ? value : '';
  };

  const exports = field('exports');

  return {
    name: text('name'),
    description: text('description'),
    license: text('license'),
    private: field('private') === true,
    entries:
      typeof exports === 'object' && exports !== null
        ? Object.keys(exports).filter((entry) => entry !== './package.json')
        : [],
  };
}

const packages = readdirSync(join(ROOT, 'packages'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const manifest = manifestOf(entry.name);

    return {
      folder: entry.name,
      ...manifest,
      readme: readFileSync(join(ROOT, 'packages', entry.name, 'README.md'), 'utf8'),
    };
  });

const published = packages.filter((pkg) => !pkg.private);

const readmes = [
  { path: 'README.md', text: readFileSync(join(ROOT, 'README.md'), 'utf8') },
  { path: 'examples/next/README.md', text: readFileSync(join(ROOT, 'examples', 'next', 'README.md'), 'utf8') },
  ...packages.map((pkg) => ({ path: `packages/${pkg.folder}/README.md`, text: pkg.readme })),
];

/** A README's prose: its code blocks and inline code removed. */
const proseOf = (text: string): string => text.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`]*`/g, '');

/** A README's level-two headings, in order. */
const headingsOf = (text: string): readonly string[] =>
  [...proseOf(text).matchAll(/^## (.+)$/gm)].map(([, heading]) => heading ?? '');

describe('the READMEs', () => {
  it('cover every package: the packages and their READMEs read @allure.label.tag:docs', () => {
    // Precondition: a workspace was found, with private and published packages.
    expect(published.length).toBeGreaterThan(10);
    expect(packages.some((pkg) => pkg.private)).toBe(true);

    for (const pkg of published) {
      const usage = pkg.readme.split('## Usage')[1]?.split('\n## ')[0] ?? '';
      const shell = ['cli', 'create-figatellultimate'].includes(pkg.folder);

      expect(usage, pkg.name).toMatch(shell ? /^```sh\n[^\n]/m : /^```tsx?\n[^\n]/m);
    }
  });

  it.each(packages)(
    '$folder: opens with its name, then its manifest description word for word @allure.label.tag:docs',
    (pkg) => {
      const [title, , description] = pkg.readme.split('\n');

      expect(title).toBe(`# ${pkg.name}`);
      expect(pkg.description).not.toBe('');
      expect(description).toBe(pkg.description);
    },
  );

  it.each(published.filter((pkg) => !pkg.name.startsWith('create-')))(
    '$folder: has its installation, its usage, its entries when it has several, and its license last @allure.label.tag:docs',
    (pkg) => {
      const expected = ['Installation', 'Usage', ...(pkg.entries.length > 1 ? ['Entries'] : []), 'License'];

      expect(headingsOf(pkg.readme).filter((heading) => expected.includes(heading))).toEqual(expected);
      expect(headingsOf(pkg.readme).at(-1)).toBe('License');
      expect(pkg.readme).toContain(`add ${pkg.folder === 'cli' ? '-D ' : ''}`);
      expect(pkg.readme.trimEnd().endsWith(pkg.license)).toBe(true);
    },
  );

  it.each(published)(
    '$folder: its installation names the peers it requires, and nothing it brings @allure.label.tag:docs',
    (pkg) => {
      const command = /^pnpm add .*$/m.exec(pkg.readme)?.[0] ?? '';

      expect(installFaults(command)).toEqual({ brought: [], missing: [] });
    },
  );

  it.each(published.filter((pkg) => headingsOf(pkg.readme).includes('Entries')))(
    '$folder: its entries table lists every entry of its exports, and only those @allure.label.tag:docs',
    (pkg) => {
      const table = pkg.readme.split('## Entries')[1]?.split('\n## ')[0] ?? '';
      const listed = [...table.matchAll(/^\| `([^`]+)` \|/gm)].map(([, entry]) => entry ?? '');
      const expected = pkg.entries.map((entry) => (entry === '.' ? pkg.name : `${pkg.name}/${entry.slice(2)}`));

      expect([...listed].sort()).toEqual([...expected].sort());
    },
  );

  it('the root README opens with its centered logo and ends with documentation, quality reports and its license @allure.label.tag:docs', () => {
    const root = readmes[0]?.text ?? '';

    expect(root.startsWith('<p align="center">\n  <img src="figatellultimate-logo.png"')).toBe(true);
    expect(root).toContain('<p align="center">The Next.js site generator approved by Napoleon</p>');
    expect(root).toContain('\n<hr />\n');
    expect(headingsOf(root)).toEqual([
      'Documentation',
      'Architecture',
      'Quality reports',
      'Roadmap',
      'Contributing',
      'License',
    ]);
    expect([...root.matchAll(/^### (.+)$/gm)].map(([, heading]) => heading)).toEqual([
      'Unit, integration and functional',
      'End-to-end and acceptance',
      'Performance',
      'Security',
      'Conformance and interoperability',
    ]);

    // Every report a workflow publishes is linked, under its own path.
    const families = readdirSync(join(ROOT, '.github', 'workflows')).flatMap((file) =>
      [...readFileSync(join(ROOT, '.github', 'workflows', file), 'utf8').matchAll(/^\s+family: ([\w-]+)$/gm)].map(
        ([, family]) => family ?? '',
      ),
    );

    expect(families.length).toBeGreaterThan(0);
    expect(families.filter((family) => !root.includes(`github.io/figatellultimate/${family}/)`))).toEqual([]);
    expect(root.trimEnd().endsWith('[MIT](LICENSE)')).toBe(true);
  });

  it.each(readmes)(
    '$path: every package, entry, export, generated module and command it names exists @allure.label.tag:docs',
    ({ text }) => {
      expect(namedApi(text, ['*', '<collection>']).missing).toEqual([]);
    },
  );

  it.each(readmes)('$path: never addresses the reader @allure.label.tag:docs', ({ text }) => {
    expect(proseOf(text).match(/\b(?:you|your|yours)\b/gi) ?? []).toEqual([]);
  });

  it.each(readmes)(
    '$path: relative links and images resolve cleanly (and stay inside the package for npm) @allure.label.tag:docs',
    ({ path, text }) => {
      const baseDir = dirname(join(ROOT, path));
      const inPackage = path.startsWith('packages/');
      const broken: string[] = [];

      for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
        const target = match[1];

        if (target === undefined || /^(?:https?:|mailto:|#)/.test(target)) continue;

        const resolved = resolve(baseDir, target);

        if (inPackage && resolved !== baseDir && !resolved.startsWith(`${baseDir}${sep}`)) {
          broken.push(`${target} (escapes package directory)`);
        } else if (!existsSync(resolved)) {
          broken.push(`${target} (missing)`);
        }
      }

      expect(broken).toEqual([]);
    },
  );
});
