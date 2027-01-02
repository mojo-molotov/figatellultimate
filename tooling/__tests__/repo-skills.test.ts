/**
 * The repository's own skills (`.claude/skills/`), found and true: an agent reads a skill only when `CLAUDE.md` or its
 * description leads there, then follows it to the letter. The skill published for the library's users has its own
 * test (`skills.test.ts`).
 *
 *     CLAUDE.md, "Path-scoped rules" ──> one entry per rule      <──> .claude/rules/*.md (paths: match git ls-files)
 *     CLAUDE.md, whole    ──> its size, its sections             <──> the texts that quote one
 *     REVIEW.md           ──> its size, its links                <──> AGENTS.md, the gitflow skill
 *     a skill's text      ──> `references/…`, `scripts/…`, its links ──> files of the skill
 *                         ──> `packages/…`, `tooling/…`, `.github/…` ──> files of the repository
 *     ci-triage's table   ──> one row per workflow               <──> .github/workflows/*.yml
 *     a notice before a script ──> how to read it, the offer to review it, in the skills and rules that lead to one
 *     repo-audit's tables ──> one row per workflow, skill, check <──> the same, and package.json's scripts
 *     the texts agents read ──> no em dash, which `CLAUDE.md` forbids: they are the models of what gets written
 *     a skill's commands  ──> `gh search` scoped with `--repo`; `git worktree` linked to `gitflow` / `core.hooksPath`
 *
 * Key design decision: only whole paths are checked, those in inline code naming a file of a known folder. A pattern
 * (`*`, `<name>`) or a path of another project says nothing that could be looked up. A file git ignores counts as
 * missing: a tool may have generated it here, a fresh clone has none.
 *
 * `CLAUDE.md` is limited in lines, as Anthropic advises, and in characters: longer lines would meet the first limit
 * alone. A `SKILL.md` too, read whole each time its work comes up: what few tasks need goes into its `references/`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, matchesGlob } from 'node:path';

import { format } from 'prettier';
import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const SKILLS = join(ROOT, '.claude', 'skills');
const RULES = join(ROOT, '.claude', 'rules');

const skills = readdirSync(SKILLS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const folder = join(SKILLS, entry.name);

    const pages = readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((path) => path.endsWith('.md'))
      .map((path) => ({ path: join(folder, path), text: readFileSync(join(folder, path), 'utf8') }));

    return {
      name: entry.name,
      main: readFileSync(join(folder, 'SKILL.md'), 'utf8'),
      pages,
      text: pages.map(({ text }) => text).join('\n'),
    };
  });

const rulePages = readdirSync(RULES)
  .filter((file) => file.endsWith('.md'))
  .sort()
  .map((file) => ({ name: file, path: join(RULES, file), text: readFileSync(join(RULES, file), 'utf8') }));

/** A path to a file, whole: no pattern, no placeholder. */
const FILE = /`((?:packages|tooling|examples|\.github|\.claude)\/[\w./[\]-]+\.[a-z]+)`/g;
const NODE_CLAUDE_FILE = /\bnode\s+(\.claude\/[\w./[\]-]+\.[a-z]+)\b/g;

/** The repository's files, tracked or about to be: none that git ignores. */
const files = new Set(
  execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).split('\0'),
);

describe('the repository’s skills', () => {
  it('keep GitHub evidence readable without local files @allure.label.tag:docs', () => {
    // Only exempt the rule's own examples. A citation beside the rule still counts.
    const rule =
      /\bnever cite (?:gitignored or )?local-only files\s*\(`TODO\.md`, `\.tmp\/`, machine(?:-local)? paths\)/i;

    const citesLocalFile = (text: string) => /\bTODO\.md\b|\.tmp\//i.test(text.replace(rule, ''));

    for (const path of ['CLAUDE.md', '.claude/skills/experiments/SKILL.md']) {
      const guidance = readFileSync(join(ROOT, path), 'utf8');

      const instruction = guidance
        .split('\n')
        .find((line) => /\b(?:issues?|PRs?|comments?)\b/i.test(line) && rule.test(line));

      expect(instruction, path).toBeDefined();
      expect(citesLocalFile(instruction ?? ''), path).toBe(false);
    }

    const explanation = 'Never cite local-only files (`TODO.md`, `.tmp/`, machine paths) on GitHub.';

    expect(citesLocalFile(explanation)).toBe(false);
    expect(citesLocalFile('See `TODO.md` for the decision.')).toBe(true);
    expect(citesLocalFile('Logs are in [the report](.tmp/run.log).')).toBe(true);
    expect(citesLocalFile(explanation + '\nSee /work/.tmp/result.')).toBe(true);
  });

  it('previews issue evidence in an initialized directory before either public write @allure.label.tag:docs', () => {
    const guide = readFileSync(join(SKILLS, 'issue-delivery', 'SKILL.md'), 'utf8');
    const start = guide.indexOf('## Verify the change');
    const end = guide.indexOf('### Delivery lesson');

    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const section = guide.slice(start, end);
    const init = section.indexOf('review=$(mktemp -d)');
    const firstUse = section.indexOf('$review/');
    const report = section.indexOf('> "$review/report.md"');
    const preview = section.indexOf('cat "$review/report.md"');

    expect(init).toBeGreaterThanOrEqual(0);
    expect(firstUse).toBeGreaterThan(init);
    expect(report).toBeGreaterThan(init);
    expect(preview).toBeGreaterThan(report);
    expect(section.slice(0, preview)).not.toMatch(/--post|gh (?:pr|issue) comment/);
    expect(section.slice(preview)).toContain('gh pr comment');
    expect(section.slice(preview)).toContain('gh issue comment');
  });

  it('pair with path-scoped rules in .claude/rules/ whose paths: globs match tracked files @allure.label.tag:docs', async () => {
    const guide = readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8');
    const ruleFiles = rulePages.map(({ name }) => name);
    const tracked = [...files].filter((path) => path !== '' && existsSync(join(ROOT, path)));
    const section = /\n## Path-scoped rules\n([\s\S]*?)(?:\n## |$)/.exec(guide)?.[1] ?? '';
    const listed = [...section.matchAll(/`([a-z0-9-]+\.md)`/g)].map(([, name = '']) => name).sort();

    expect(guide).toContain('.claude/skills/<name>/SKILL.md');
    expect(guide).toContain('.claude/rules/*.md');
    expect(ruleFiles.length).toBeGreaterThan(0);
    expect(listed).toEqual(ruleFiles);

    for (const { name: file, text: content } of rulePages) {
      const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(content)?.[1] ?? '';
      const formatted = await format(frontmatter, { parser: 'yaml' });

      expect(formatted).toContain('paths:');

      const globs: string[] = [];
      let inPaths = false;

      for (const rawLine of formatted.split('\n')) {
        if (rawLine === 'paths:') {
          inPaths = true;
          continue;
        }

        if (!inPaths) continue;

        if (/^[A-Za-z0-9_-]/.test(rawLine)) break;

        const cleaned = rawLine.replace(/\s+#.*$/, '');
        const match = /^ {2}-\s+["']?([^"'\n]+?)["']?\s*$/.exec(cleaned);

        if (match?.[1] !== undefined) globs.push(match[1]);
      }

      expect(globs.length, `${file} must declare paths: globs`).toBeGreaterThan(0);

      for (const glob of globs) {
        expect(
          tracked.some((path) => matchesGlob(path, glob)),
          `${file} glob "${glob}" matched no tracked file`,
        ).toBe(true);
      }
    }
  });

  it('leave CLAUDE.md short: past its limits, a rule moves into a skill or .claude/rules/ @allure.label.tag:docs', () => {
    const guide = readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8');
    const remedy = 'CLAUDE.md is too long: read .claude/skills/skill-review/references/split-instructions.md';

    expect(guide.split('\n').length, remedy).toBeLessThanOrEqual(60);
    expect(guide.length, remedy).toBeLessThanOrEqual(5_000);
    expect(guide).toContain('never apply Anthropic recommendations without asking');
  });

  it('and the other texts quote sections CLAUDE.md still has @allure.label.tag:docs', () => {
    const guide = readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8');
    const titles = [...guide.matchAll(/^#+ (.+)$/gm)].map(([, title]) => title);

    const quoted = [...files]
      .filter((path) => /(?:\.(?:md|m?ts|tsx|yml)|^\.gitignore)$/.test(path) && existsSync(join(ROOT, path)))
      .flatMap((path) =>
        [...readFileSync(join(ROOT, path), 'utf8').matchAll(/CLAUDE\.md`?,? \(?"([^"\n]+)"/g)].map(([, title]) => ({
          path,
          title,
        })),
      );

    expect(quoted.length).toBeGreaterThan(5);
    expect(quoted.filter(({ title }) => !titles.includes(title))).toEqual([]);
  });

  it('are reached from AGENTS.md, for the tools that do not read CLAUDE.md, as REVIEW.md is @allure.label.tag:docs', () => {
    const linksOf = (path: string) =>
      [...readFileSync(join(ROOT, path), 'utf8').matchAll(/\]\(([^)]+)\)/g)].map(([, link]) => link ?? '');

    const links = linksOf('AGENTS.md');

    expect(links).toEqual(expect.arrayContaining(['CLAUDE.md', 'REVIEW.md']));
    expect([...links, ...linksOf('REVIEW.md')].filter((path) => !files.has(path))).toEqual([]);
    expect(linksOf('.claude/skills/gitflow/SKILL.md')).toContain('../../../REVIEW.md');
    // A review reads it beside the diff: long, it would dilute what matters.
    expect(readFileSync(join(ROOT, 'REVIEW.md'), 'utf8').length).toBeLessThan(4_000);
    expect(readFileSync(join(ROOT, 'REVIEW.md'), 'utf8')).toContain('## Fresh-Context Review Protocol');

    const indexSchema = v.object({
      version: v.literal(1),
      skills: v.array(
        v.object({
          name: v.string(),
          path: v.string(),
          userInvoked: v.boolean(),
          description: v.string(),
        }),
      ),
    });

    const parsedIndex = v.parse(indexSchema, JSON.parse(readFileSync(join(ROOT, '.agents/skills.json'), 'utf8')));

    const expectedIndex = skills
      .map(({ name, main }) => {
        const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(main)?.[1] ?? '';

        return {
          name,
          path: `.claude/skills/${name}/SKILL.md`,
          userInvoked: /^disable-model-invocation:\s*true$/m.test(frontmatter),
          description: /^description:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim() ?? '',
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    expect(parsedIndex.skills).toEqual(expectedIndex);
  });

  it.each(skills)(
    '$name: named after its folder, its description saying when to use it, short enough to read whole @allure.label.tag:docs',
    async (skill) => {
      const match = /^---\n([\s\S]*?)\n---\n/.exec(skill.main);
      const frontmatter = match?.[1] ?? '';
      const body = match ? skill.main.slice(match[0].length) : skill.main;
      const description = /^description:\s*(.+)$/m.exec(frontmatter)?.[1] ?? '';

      // Parsed as a tool does: a second colon, plain to read, had made one of them no YAML at all.
      await expect(format(frontmatter, { parser: 'yaml' })).resolves.toContain('description:');
      expect(/^name:\s*(.+)$/m.exec(frontmatter)?.[1]).toBe(skill.name);
      expect(description).toContain('Use this skill whenever');
      // The Agent Skills format's limit.
      expect(description.length).toBeLessThanOrEqual(1024);
      // Soft byte budgets to prevent runaway context growth (all skills sit comfortably below today).
      expect(Buffer.byteLength(description, 'utf8'), 'keep skill descriptions compact').toBeLessThanOrEqual(260);
      expect(Buffer.byteLength(body, 'utf8'), 'move what few tasks need into its references/').toBeLessThanOrEqual(
        20_000,
      );
      expect(skill.main.length, 'move what few tasks need into its references/').toBeLessThan(20_000);
    },
  );

  it('hold no em dash, as the texts beside them: an agent copies what it reads @allure.label.tag:docs', () => {
    const texts = [...files].filter(
      (path) =>
        /^(?:(?:CLAUDE|AGENTS|REVIEW|CONTRIBUTING)\.md|(?:\.claude|\.ai|\.github|docs)\/.+\.md)$/.test(path) &&
        existsSync(join(ROOT, path)),
    );

    const held = texts.flatMap((path) =>
      readFileSync(join(ROOT, path), 'utf8')
        .split('\n')
        .flatMap((line, index) => (line.includes('\u2014') ? [`${path}:${String(index + 1)}`] : [])),
    );

    expect(texts.length).toBeGreaterThan(skills.length);
    expect(held, 'a comma, a colon, parentheses or two sentences; to name the character, write U+2014').toEqual([]);
  });

  it.each(skills)(
    '$name: every file it names or links to exists @allure.label.tag:docs',
    ({ name, main, pages, text }) => {
      const own = [...main.matchAll(/(?<![\w/])((?:references|scripts)\/[\w-]+\.(?:md|m?[jt]s))/g)].map(
        ([, path]) => path ?? '',
      );

      const repository = [
        ...[...text.matchAll(FILE)].map(([, path]) => path ?? ''),
        ...[...text.matchAll(NODE_CLAUDE_FILE)].map(([, path]) => path ?? ''),
      ];

      // A link is read from the page that holds it: a line moved into `references/` keeps a path that no longer leads.
      const linked = pages.flatMap(({ path, text: page }) =>
        [...page.matchAll(/\]\((\.{1,2}\/[^)#\s]+)/g)].flatMap(([, link = '']) =>
          existsSync(join(dirname(path), link))
            ? []
            : [`${path.slice(SKILLS.length + 1).replaceAll('\\', '/')} -> ${link}`],
        ),
      );

      const missing = [
        ...linked,
        ...own.filter((path) => !skills.some((skill) => existsSync(join(SKILLS, skill.name, path)))),
        ...repository.filter((path) => !files.has(path) || !existsSync(join(ROOT, path))),
      ];

      expect({ name, missing: [...new Set(missing)] }).toEqual({ name, missing: [] });
    },
  );

  it('every path-scoped rule names and links only files that exist @allure.label.tag:docs', () => {
    const missing = rulePages.flatMap(({ name, path, text }) => {
      const repository = [
        ...[...text.matchAll(FILE)].map(([, target]) => target ?? ''),
        ...[...text.matchAll(NODE_CLAUDE_FILE)].map(([, target]) => target ?? ''),
      ].filter((target) => !files.has(target) || !existsSync(join(ROOT, target)));

      const linked = [...text.matchAll(/\]\((\.{1,2}\/[^)#\s]+)/g)].flatMap(([, link = '']) =>
        existsSync(join(dirname(path), link)) ? [] : [`${name} -> ${link}`],
      );

      return [...linked, ...repository.map((target) => `${name} -> ${target}`)];
    });

    expect([...new Set(missing)]).toEqual([]);
  });

  it('dates every skill review, the newest first, with its model and figures @allure.label.tag:docs', () => {
    const changelog = readFileSync(join(SKILLS, 'skill-review', 'references', 'changelog.md'), 'utf8');
    const headings = [...(changelog.split('\n## Reviews\n')[1] ?? '').matchAll(/^### (.+)$/gm)].map(([, text]) => text);
    const dates = headings.map((heading) => heading?.slice(0, 10));

    expect(headings.length).toBeGreaterThan(0);
    expect(dates).toEqual([...dates].sort().reverse());

    for (const heading of headings)
      expect(heading).toMatch(/^\d{4}-\d{2}-\d{2}, Claude [\w .]+, \d+ → \d+, \d+ → \d+, \d+ → \d+$/);
  });

  it('merge a pull request by the commands that check it, never by hand, as CLAUDE.md and docs/ do @allure.label.tag:docs', () => {
    const texts = [...files].filter(
      (path) => /^(?:CLAUDE\.md|(?:\.claude|docs)\/.+\.md)$/.test(path) && existsSync(join(ROOT, path)),
    );

    // The words of a command to run, a mention aside: what follows is a number, a placeholder or an option.
    const byHand = /gh pr merge [<\d"$-]|--match-head-commit [<"$]/;

    expect(texts.length).toBeGreaterThan(skills.length);
    expect(texts.filter((path) => byHand.test(readFileSync(join(ROOT, path), 'utf8')))).toEqual([]);
  });

  it('show a script before it runs, with the way to read it and the offer to review it, wherever they lead to one @allure.label.tag:docs', () => {
    const texts = [...files]
      .filter((path) => path.endsWith('.md') && existsSync(join(ROOT, path)))
      .map((path) => ({ path, text: readFileSync(join(ROOT, path), 'utf8') }));

    const shown = texts.flatMap(({ path, text }) =>
      [...text.matchAll(/\| ℹ️ \*\*READ IT FIRST\*\* \|\n(?:.*\|.*\n)*/g)].map(([notice]) => ({ path, notice })),
    );

    const leading = ['agent-code-review', 'npm-release', 'session-handoff'];

    expect(shown.length).toBeGreaterThan(1);
    expect(shown.filter(({ notice }) => !/`cat [^`]+`[\s\S]*"review it with me"/.test(notice))).toEqual([]);

    expect(
      leading.filter((name) => !skills.some((skill) => skill.name === name && skill.main.includes('/short-commands/'))),
    ).toEqual([]);
    expect(readFileSync(join(RULES, 'dependencies.md'), 'utf8')).toContain('/short-commands/');
  });

  it('ci-triage describes every workflow, repo-audit every workflow, skill and checking script, and none that is gone @allure.label.tag:docs', () => {
    const rowsOf = (text: string, pattern: RegExp): (string | undefined)[] =>
      [...text.matchAll(pattern)].map(([, name]) => name).sort();

    const workflows = readdirSync(join(ROOT, '.github', 'workflows')).filter((file) => file.endsWith('.yml'));
    const manifest: unknown = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    const { scripts } = v.parse(v.object({ scripts: v.record(v.string(), v.string()) }), manifest);

    const checks = Object.keys(scripts).filter((name) =>
      /^(?:check|format:check|depcruise|knip|graphs|project:audit|(?:lint|scan|test|typecheck)(?::.+)?)$/.test(name),
    );

    const triage = skills.find(({ name }) => name === 'ci-triage')?.main ?? '';
    const resources = readFileSync(join(SKILLS, 'repo-audit', 'references', 'resources.md'), 'utf8');
    const others = skills.map(({ name }) => name).filter((name) => name !== 'repo-audit');

    expect(rowsOf(triage, /^\| [^|]+ \| `([\w-]+\.yml)` \|/gm)).toEqual(workflows.sort());
    expect(rowsOf(resources, /^\| `([^`]+)` +\|/gm)).toEqual([...workflows, ...others, ...checks].sort());
  });

  it('scope gh search commands and link gitflow beside git worktree @allure.label.tag:docs', () => {
    const allPages = [...skills.flatMap(({ pages }) => pages), ...rulePages.map(({ path, text }) => ({ path, text }))];

    const searches = allPages.flatMap(({ path, text }) => {
      const file = path.slice(join(ROOT, '.claude').length + 1).replaceAll('\\', '/');
      const fenced = [...text.matchAll(/```[^\r\n]*\r?\n([\s\S]*?)```/g)].map(([, block = '']) => block);

      const matches = [
        ...[...text.matchAll(/`([^`\n]*\bgh search\b[^`\n]*)`/g)].map(([, command = '']) => command),
        ...fenced.flatMap((block) =>
          [...block.matchAll(/^[ \t]*(?:[^\r\n]*\b)?gh search[^\r\n]*(?:\\\r?\n[^\r\n]*)*/gm)].map(
            ([command]) => command,
          ),
        ),
      ];

      return [...new Set(matches)].map((command) => ({ file, command }));
    });

    const missingRepo = searches
      .filter(({ command }) => !/(?:^|\s)(?:-R|--repo)(?:=|\s|$)/.test(command))
      .map(({ file, command }) => `${file}: ${command}`);

    const worktreePages = [
      ...skills.filter(({ name }) => name !== 'gitflow').flatMap(({ pages }) => pages),
      ...rulePages.map(({ path, text }) => ({ path, text })),
    ];

    const worktrees = worktreePages.flatMap(({ path, text }) => {
      const file = path.slice(join(ROOT, '.claude').length + 1).replaceAll('\\', '/');
      const paragraphs = text.split(/\r?\n\r?\n/);

      return paragraphs.flatMap((paragraph, index) => {
        if (!/\bgit worktree\b(?!\s+list\b)/.test(paragraph)) return [];

        const context = paragraph.trimStart().startsWith('```')
          ? `${paragraphs[index - 1] ?? ''}\n${paragraph}`
          : paragraph;

        return [{ file, context }];
      });
    });

    const missingWorktreeWarning = worktrees
      .filter(({ context }) => !/gitflow|core\.hooksPath/.test(context))
      .map(({ file }) => file);

    expect(searches.length).toBeGreaterThan(0);
    expect(worktrees.length).toBeGreaterThan(0);
    expect(missingRepo).toEqual([]);
    expect(missingWorktreeWarning).toEqual([]);
  });
});
