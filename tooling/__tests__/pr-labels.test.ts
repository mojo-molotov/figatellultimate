/** The labels of a pull request (`../pr-labels.ts`), and the CI job that gives them. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { areaOf, defaultAssigneeOf, labelChangeOf, MAINTAINER_LOGIN } from '../pr-labels.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const core = { path: 'packages/core/src/index.ts', lines: 40 };

describe('labelChangeOf', () => {
  it.each([
    ['feat(core): add a field', [core], ['enhancement', 'area:core', 'size:S']],
    ['perf(core): group the terms', [core], ['enhancement', 'area:core', 'size:S']],
    ['fix(security): refuse a path', [core], ['bug', 'security', 'area:core', 'size:S']],
    ['test: cover the paths', [core], ['area:core', 'area:testing', 'size:S']],
    ['chore: train 2026-12-22', [core], ['area:core', 'size:S']],
    ['a title without a type', [core], ['area:core', 'size:S']],
    ['feat(core)!: rename a field', [core], ['enhancement', 'area:core', 'size:S', 'breaking']],
    [
      'feat(core): rename a field',
      [core, { path: '.changeset/rename.md', lines: 900, patch: "+---\n+'@figatellultimate/core': major\n+---" }],
      ['enhancement', 'area:core', 'size:S', 'breaking'],
    ],
    [
      'docs: explain a rule',
      [
        { path: 'CLAUDE.md', lines: 80 },
        { ...core, lines: 20 },
        { path: 'tooling/roadmap.ts', lines: 1 },
      ],
      ['documentation', 'area:agents', 'size:S'],
    ],
    ['fix: move an image', [{ path: 'examples/next/public/a.png', lines: 0 }], ['bug', 'area:core', 'size:XS']],
    ['build: update the lockfile', [{ path: 'pnpm-lock.yaml', lines: 5000 }], ['size:XS']],
  ])('%s', (title, files, add) => {
    expect(labelChangeOf({ title, labels: [], files })).toEqual({ add, remove: [] });
  });

  it.each([
    [29, 'size:XS'],
    [30, 'size:S'],
    [399, 'size:M'],
    [999, 'size:L'],
    [1000, 'size:XL'],
  ])('%i lines to read: %s', (lines, size) => {
    expect(labelChangeOf({ title: '', labels: [], files: [{ ...core, lines }] }).add).toContain(size);
  });

  it('keeps the type and the area chosen by hand, and replaces an outdated size', () => {
    const labels = ['documentation', 'area:studio', 'size:XL', 'breaking', 'help wanted'];

    expect(labelChangeOf({ title: 'feat(core): add a field', labels, files: [core] })).toEqual({
      add: ['size:S'],
      remove: ['size:XL', 'breaking'],
    });
  });

  it('draws again the type and the area CI put, once the title and the files say something else', () => {
    const labels = ['documentation', 'area:agents', 'size:S'];

    expect(labelChangeOf({ title: 'feat(core): add a field', labels, automatic: labels, files: [core] })).toEqual({
      add: ['enhancement', 'area:core'],
      remove: ['documentation', 'area:agents'],
    });
  });
});

it.each([
  ['tooling/dashboards/kit.ts', 'area:reports'],
  ['tooling/__tests__/dashboards.test.ts', 'area:reports'],
  ['.claude/skills/report-dashboards/SKILL.md', 'area:reports'],
  ['.claude/skills/commits/SKILL.md', 'area:agents'],
  ['AGENTS.md', 'area:agents'],
  ['.ai/wiki/platforms.md', 'area:agents'],
  ['packages/create-figatellultimate/src/bin.ts', 'area:scaffolding'],
  ['.github/workflows/release.yml', 'area:release'],
  ['.github/workflows/ci.yml', 'area:contributors'],
  ['tooling/train.ts', 'area:contributors'],
  ['tooling/conformance/site.ts', 'area:testing'],
  ['examples/next/content/pages/docs/index.mdx', 'area:editorial'],
  ['examples/next/vercel.json', 'area:deployment'],
  ['turbo.json', 'area:dx'],
  ['.changeset/a.md', undefined],
])('%s belongs to %s', (path, area) => {
  expect(areaOf(path)).toBe(area);
});

it('only gives areas the issue forms offer, to every file of the repository', () => {
  const form = readFileSync(join(ROOT, '.github', 'ISSUE_TEMPLATE', 'bug.yml'), 'utf8');

  const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 2 ** 26 }).split(
    '\0',
  );

  const areas = new Set(files.filter(Boolean).map(areaOf));

  expect(areas.size).toBeGreaterThan(5);

  for (const area of areas) if (area !== undefined) expect(form).toContain(`- ${area}\n`);
});

it('CI labels a pull request of the repository itself, never a fork nor Dependabot, whose token cannot write', () => {
  const ci = readFileSync(join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
  const step = ci.split(/^ {6}- /m).find((text) => text.includes('tooling/pr-labels.ts')) ?? '';

  expect(step).toContain('github.event.pull_request.head.repo.full_name == github.repository');
  expect(step).toContain("github.actor != 'dependabot[bot]'");
  expect(step).toContain('continue-on-error: true');
});

describe('defaultAssigneeOf', () => {
  it.each<[string, string, readonly string[], boolean, string | undefined]>([
    ['feature/new-panel', 'alice', [], false, 'alice'],
    ['fix/broken-link', 'alice', [], false, 'alice'],
    ['wagon/review-fix', 'alice', [], false, 'alice'],
    ['feature/bot-change', 'github-actions[bot]', [], false, undefined],
    ['train/2026-12-27', 'alice', [], false, 'alice'],
    ['train/2026-12-27', 'github-actions[bot]', [], false, MAINTAINER_LOGIN],
    ['train/dependabot-2026-12-27', 'alice', [], false, 'alice'],
    ['batch/2026-12-27', 'alice', [], false, MAINTAINER_LOGIN],
    ['release/1.2.3', 'alice', [], false, MAINTAINER_LOGIN],
    ['changeset-release/main', 'github-actions[bot]', [], false, MAINTAINER_LOGIN],
    ['hotfix/urgent-fix', 'alice', [], false, MAINTAINER_LOGIN],
    ['feature/already-assigned', 'alice', ['bob'], false, undefined],
    ['batch/2026-12-27', 'alice', ['bob'], false, undefined],
    ['feature/fork-pr', 'contributor', [], true, undefined],
    ['dependabot/npm_and_yarn/foo-1.2.3', 'dependabot[bot]', [], false, undefined],
    ['main', 'alice', [], false, undefined],
  ])('assigns %s by %s (existing=%j, fork=%s) -> %s', (headRef, author, assignees, isCrossRepository, expected) => {
    expect(defaultAssigneeOf({ headRef, author, assignees, isCrossRepository })).toBe(expected);
  });
});
