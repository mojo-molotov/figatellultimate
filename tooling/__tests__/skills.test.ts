/**
 * The agent skills of `examples/next/public/skills/`, true to the code they describe: an agent follows a skill to the
 * letter, so a name it gives that no longer exists sends it astray. Each skill is an Agent Skill (a `SKILL.md`, its
 * frontmatter's `name` and `description`), served directly by the example site and listed in its ARD manifest
 * (`/.well-known/ard.json`).
 *
 *     examples/next/public/skills/<name>/SKILL.md ──> its frontmatter            ──> the name its folder's, a description
 *                                                 ──> `@figatellultimate/x/y`    ──> a package and one of its entries
 *                                                 ──> `import { a } from '…'`    ──> an export of that package
 *                                                 ──> `#figatellultimate/x`      ──> a generated module
 *                                                 ──> `figatellultimate <cmd>`   ──> a command of the CLI
 *
 * A skill keeps its `SKILL.md` short and links to `references/*.md`, which an agent reads when its task needs them: the
 * names are checked in all of them, by `namedApi` (`tooling/named-api.ts`) as for the example's documentation, and each
 * reference is linked from the skill. The skill teaching figatellultimate covers the whole API a site uses: it names
 * every command of the CLI and every entry of every package (`unnamedApi`), but the packages only the CLI imports.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { namedApi, unnamedApi } from '../named-api.ts';

const SKILLS = join(import.meta.dirname, '..', '..', 'examples', 'next', 'public', 'skills');

/** The packages a site never imports: the CLI's own parts, which it runs for the site. */
const CLI_INTERNALS = [
  '@figatellultimate/codegen',
  '@figatellultimate/fs-node',
  '@figatellultimate/messages',
  '@figatellultimate/pagefind',
  '@figatellultimate/scaffold',
];

/** A skill's references, `references/*.md`, by their path from the skill's folder. */
const referencesOf = (folder: string): { path: string; text: string }[] => {
  const dir = join(SKILLS, folder, 'references');

  return existsSync(dir)
    ? readdirSync(dir)
        .filter((file) => file.endsWith('.md'))
        .map((file) => ({ path: `references/${file}`, text: readFileSync(join(dir, file), 'utf8') }))
    : [];
};

const skills = readdirSync(SKILLS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({
    folder: entry.name,
    text: readFileSync(join(SKILLS, entry.name, 'SKILL.md'), 'utf8'),
    references: referencesOf(entry.name),
  }));

describe('agent skills', () => {
  it('has at least one skill: the one the example site publishes @allure.label.tag:docs', () => {
    expect(skills.map((skill) => skill.folder)).toContain('use-figatellultimate');
  });

  it.each(skills)(
    '$folder: a frontmatter naming it after its folder, with a description to trigger it @allure.label.tag:docs',
    ({ folder, text }) => {
      const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
      const name = /^name:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim();
      const description = /^description:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim() ?? '';

      expect(name).toBe(folder);
      // The Agent Skills format: a lowercase, hyphenated name of 64 characters at most, a description of 1,024.
      expect(folder).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(folder.length).toBeLessThanOrEqual(64);
      expect(description.length).toBeGreaterThan(100);
      expect(description.length).toBeLessThanOrEqual(1024);
    },
  );

  it.each(skills)(
    '$folder: links each of its references, and links none that does not exist @allure.label.tag:docs',
    ({ text, references }) => {
      const linked = [...text.matchAll(/\]\((references\/[^)]+\.md)\)/g)].map(([, path]) => path ?? '');

      expect([...new Set(linked)].sort()).toEqual(references.map((reference) => reference.path).sort());
    },
  );

  it.each(skills)(
    '$folder: every package, entry, export, generated module and command it names exists, its references included @allure.label.tag:docs',
    ({ text, references }) => {
      // A collection's own module is named after it, shown as `<collection>`; `#figatellultimate/*` is the alias itself.
      const { counts, missing } = namedApi([text, ...references.map((reference) => reference.text)].join('\n'), [
        '<collection>',
        '*',
      ]);

      // Precondition: the skill names each kind at all.
      expect(Object.values(counts).every((count) => count > 0)).toBe(true);
      expect(missing).toEqual([]);
    },
  );

  it('refuses a name imported from an entry of the right package that does not export it @allure.label.tag:docs', () => {
    const importing = (entry: string): string => `import { createNextSite } from '@figatellultimate/next16/${entry}';`;

    expect(namedApi(importing('kit')).missing).toEqual([]);
    expect(namedApi(importing('config')).missing).toEqual(['export: @figatellultimate/next16/config createNextSite']);
  });

  it('use-figatellultimate names every command of the CLI and every entry a site imports @allure.label.tag:docs', () => {
    const skill = skills.find((one) => one.folder === 'use-figatellultimate');
    const text = [skill?.text ?? '', ...(skill?.references ?? []).map((reference) => reference.text)].join('\n');

    // Precondition: the skill was read, so that an empty text cannot leave nothing out by accident.
    expect(text.length).toBeGreaterThan(1000);
    expect(unnamedApi(text, CLI_INTERNALS)).toEqual([]);
  });
});
