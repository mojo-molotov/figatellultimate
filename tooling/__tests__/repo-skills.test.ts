/**
 * The repository's own skills (`.claude/skills/`), found and true: an agent reads a skill only when `CLAUDE.md` or its
 * description leads there, then follows it to the letter. The skill published for the library's users has its own
 * test (`skills.test.ts`).
 *
 *     CLAUDE.md, "Skills" ──> one row per skill                  <──> .claude/skills/<name>/SKILL.md
 *     a skill's text      ──> `references/…`, `scripts/…`, its links ──> files of the skill
 *                         ──> `packages/…`, `tooling/…`, `.github/…` ──> files of the repository
 *     ci-triage's table   ──> one row per workflow               <──> .github/workflows/*.yml
 *
 * Key design decision: only whole paths are checked, those in inline code naming a file of a known folder. A pattern
 * (`*`, `<name>`) or a path of another project says nothing that could be looked up. A file git ignores counts as
 * missing: a tool may have generated it here, a fresh clone has none.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const SKILLS = join(ROOT, '.claude', 'skills');

const skills = readdirSync(SKILLS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const folder = join(SKILLS, entry.name);

    const files = readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((path) => path.endsWith('.md'))
      .map((path) => readFileSync(join(folder, path), 'utf8'));

    return { name: entry.name, main: readFileSync(join(folder, 'SKILL.md'), 'utf8'), text: files.join('\n') };
  });

/** A path to a file, whole: no pattern, no placeholder. */
const FILE = /`((?:packages|tooling|examples|\.github)\/[\w./[\]-]+\.[a-z]+)`/g;

/** The repository's files, tracked or about to be: none that git ignores. */
const files = new Set(
  execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).split('\0'),
);

describe('the repository’s skills', () => {
  it('are all listed in CLAUDE.md, which lists no other', () => {
    const guide = readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8');
    const section = /\n## Skills\n([\s\S]*?)\n## /.exec(guide)?.[1] ?? '';
    const listed = [...section.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(([, name]) => name);

    expect(listed.length).toBeGreaterThan(0);
    expect(listed).toEqual(skills.map(({ name }) => name).sort());
  });

  it.each(skills)('$name: a frontmatter named after its folder, its description saying when to use it', (skill) => {
    const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(skill.main)?.[1] ?? '';
    const description = /^description:\s*(.+)$/m.exec(frontmatter)?.[1] ?? '';

    expect(/^name:\s*(.+)$/m.exec(frontmatter)?.[1]).toBe(skill.name);
    expect(description).toContain('Use this skill whenever');
    // The Agent Skills format's limit.
    expect(description.length).toBeLessThanOrEqual(1024);
  });

  it.each(skills)('$name: every file it names exists', ({ name, main, text }) => {
    const own = [...main.matchAll(/(?<![\w/])((?:references|scripts)\/[\w-]+\.(?:md|m?[jt]s))/g)].map(
      ([, path]) => path ?? '',
    );

    const repository = [...text.matchAll(FILE)].map(([, path]) => path ?? '');

    const missing = [
      ...own.filter((path) => !skills.some((skill) => existsSync(join(SKILLS, skill.name, path)))),
      ...repository.filter((path) => !files.has(path) || !existsSync(join(ROOT, path))),
    ];

    expect({ name, missing: [...new Set(missing)] }).toEqual({ name, missing: [] });
  });

  it('ci-triage describes every workflow, and none that is gone', () => {
    const table = skills.find(({ name }) => name === 'ci-triage')?.main ?? '';
    const described = [...table.matchAll(/^\| [^|]+ \| `([\w-]+\.yml)` \|/gm)].map(([, file]) => file);
    const workflows = readdirSync(join(ROOT, '.github', 'workflows')).filter((file) => file.endsWith('.yml'));

    expect(described.sort()).toEqual(workflows.sort());
  });
});
