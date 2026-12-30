/** Gitflow's rules (`../gitflow.ts`), and where the repository applies them: CI, the hook and Dependabot. */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { gitflowProblem } from '../gitflow.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

describe('gitflowProblem', () => {
  it.each([
    ['pr-ai/1399-18f57d04a59f1635', 'dev'],
    ['patch-1', 'train/2026-12-22'],
    ['main', 'dev'],
    ['Fix_The_Feed', 'dev'],
  ])('lets a fork call its branch %s to join %s', (head, base) => {
    expect(gitflowProblem(head, base, true)).toBeUndefined();
  });

  it.each([
    ['fix/feed', 'main', 'targets "dev"'],
    ['hotfix/feed', 'main', 'targets "dev"'],
    ['batch/2026-12-16', 'main', 'targets "dev"'],
    ['patch-1', 'train/dependabot-2026-12-22', 'targets "dev"'],
    ['train/2026-12-22', 'dev', 'uses that prefix'],
    ['Train/2026-12-22', 'dev', 'uses that prefix'],
    ['wagon/review', 'train/2026-12-22', 'uses that prefix'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'dev', 'uses that prefix'],
    ['changeset-release/main', 'dev', 'uses that prefix'],
  ])('refuses a fork’s %s into %s @allure.label.tag:security', (head, base, reason) => {
    expect(gitflowProblem(head, base, true)).toContain(reason);
  });

  it.each([
    ['feature/series-panel', 'dev'],
    ['fix/lighthouse-history-colors', 'dev'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'dev'],
    ['main', 'dev'],
    ['train/2026-12-22', 'dev'],
    ['feature/series-panel', 'train/2026-12-22'],
    ['fix/lighthouse-history-colors', 'train/2026-12-22-2'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'train/dependabot-2026-12-22'],
    ['dependabot/docker/tooling/qlty-0.682.1', 'train/dependabot-2026-12-22-2'],
    ['wagon/review-findings', 'train/2026-12-22'],
    ['wagon/commitlint-sibling', 'train/dependabot-2026-12-22'],
    ['train/dependabot-2026-12-22', 'dev'],
    ['batch/2026-12-16', 'main'],
    ['batch/2026-12-16-2', 'main'],
    ['release/0.2.0', 'main'],
    ['release/1.0.0-beta.1', 'main'],
    ['changeset-release/main', 'main'],
    ['hotfix/feed-encoding', 'main'],
  ])('lets %s join %s', (head, base) => {
    expect(gitflowProblem(head, base)).toBeUndefined();
  });

  it.each([
    ['feature/series-panel', 'main', 'joins "dev"'],
    ['fix/lighthouse-history-colors', 'main', 'only batch/<date>'],
    ['dev', 'main', 'only batch/<date>'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'main', 'only batch/<date>'],
    ['batch/stable', 'main', 'only batch/<date>'],
    ['batch/2026-12-16', 'dev', 'feature/<name>'],
    ['release/next', 'main', 'only batch/<date>'],
    ['series-panel', 'dev', 'feature/<name>'],
    ['feature/Series_Panel', 'dev', 'feature/<name>'],
    ['release/0.2.0', 'dev', 'feature/<name>'],
    ['changeset-release/main', 'dev', 'feature/<name>'],
    ['feature/panel', 'feature/series', 'takes no pull request'],
    ['train/2026-12-22', 'main', 'only batch/<date>'],
    ['train/next', 'dev', 'feature/<name>'],
    ['train/dependabot-next', 'dev', 'feature/<name>'],
    ['train/dependabot-2026-12-22', 'main', 'only batch/<date>'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'train/2026-12-22', 'their own trains'],
    ['feature/series-panel', 'train/dependabot-2026-12-22', 'a Dependabot train takes'],
    ['fix/feed', 'train/dependabot-2026-12-22', 'a Dependabot train takes'],
    ['feature/panel', 'train/next', 'takes no pull request'],
    ['wagon/review-findings', 'dev', 'joins that train alone'],
    ['wagon/review-findings', 'main', 'joins that train alone'],
    ['wagon/Review_Findings', 'train/2026-12-22', 'a train takes feature/<name>'],
    ['main', 'train/2026-12-22', 'a train takes feature/<name>'],
    ['train/2026-12-21', 'train/2026-12-22', 'a train takes feature/<name>'],
  ])('refuses %s into %s, saying what to do', (head, base, advice) => {
    expect(gitflowProblem(head, base)).toContain(advice);
  });
});

describe('gitflow in the repository', () => {
  it('is what the gitflow skill’s table of branches says, row by row', () => {
    const example = (branch: string): string =>
      branch
        .replace('<date>', '2026-12-22')
        .replace('<version>', '0.2.0')
        .replace('<name>', 'series')
        .replace('…', 'npm/next');

    const skill = read('.claude/skills/gitflow/SKILL.md');

    const rows = [
      ...skill.matchAll(/^\| `([a-z-]+(?:\/[^`]+)?)`[^|]*\| `[^|]+\| ([^|]+) \| (?:squash|merge commit) \|$/gm),
    ].map(([, head = '', joins = '']) => ({
      head: example(head),
      // "that train" names no branch: its row starts from one.
      joins: joins.startsWith('that train') ? 'train/2026-12-22' : (/`(dev|main)`/.exec(joins)?.[1] ?? ''),
    }));

    // Precondition: every kind of branch the check knows has its row.
    expect(rows.map(({ head }) => head.split('/')[0]).sort()).toEqual([
      'batch',
      'dependabot',
      'feature',
      'fix',
      'hotfix',
      'main',
      'release',
      'train',
      'wagon',
    ]);

    for (const { head, joins } of rows)
      for (const base of ['dev', 'main', 'train/2026-12-22', 'train/dependabot-2026-12-22']) {
        const boards =
          base === 'train/2026-12-22'
            ? /^(?:feature|fix)\//.test(head)
            : base.startsWith('train/') && /^(?:dependabot|wagon)\//.test(head);

        expect({ head, base, joins: gitflowProblem(head, base) === undefined }).toEqual({
          head,
          base,
          joins: base === joins || boards,
        });
      }
  });

  it('is checked on every pull request, and CI runs on both long-lived branches', () => {
    const ci = read('.github/workflows/ci.yml');

    expect(ci).toMatch(/push:\n\s+branches: \[main, dev\]/);
    expect(ci).toContain('run: node tooling/gitflow.ts "$HEAD_REF" "$BASE_REF"');
  });

  it('has Vercel deploy main and the batches that feed it alone, never a train: the site, and a preview before it changes', () => {
    // A branch is deployed as soon as one rule it matches is true, and by default when it matches none: a
    // `train/<date>` matches `**` alone.
    expect(JSON.parse(read('examples/next/vercel.json'))).toHaveProperty('git.deploymentEnabled', {
      '**': false,
      main: true,
      'batch/**': true,
    });
  });

  it('sends Dependabot’s updates to dev', () => {
    const dependabot = read('.github/dependabot.yml');
    const updates = dependabot.match(/package-ecosystem:/g)?.length;

    expect(updates).toBeGreaterThan(0);
    expect(dependabot.match(/target-branch: dev/g)).toHaveLength(updates ?? 0);
  });

  const NEW = '0'.repeat(40);
  const EXISTING = '2'.repeat(40);
  const PUSHED = '1'.repeat(40);
  const DELETED = NEW;

  it.skipIf(process.platform === 'win32').each([
    ['refs/heads/main', PUSHED, EXISTING, 1],
    ['refs/heads/main', DELETED, EXISTING, 1],
    ['refs/heads/dev', PUSHED, EXISTING, 1],
    ['refs/heads/train/2026-12-22', PUSHED, EXISTING, 1],
    ['refs/heads/train/2026-12-22', PUSHED, NEW, 0],
    ['refs/heads/train/2026-12-22', DELETED, EXISTING, 0],
    ['refs/heads/feature/main', PUSHED, EXISTING, 0],
    ['refs/tags/v1.0.0', PUSHED, NEW, 0],
  ])('the hook answers a push to %s of %s, at %s on GitHub, with the exit code %i', (ref, pushed, remote, code) => {
    const { status } = spawnSync('sh', [join(ROOT, '.husky', 'pre-push'), 'origin', 'url'], {
      input: `refs/heads/here ${pushed} ${ref} ${remote}\n`,
    });

    expect(status).toBe(code);
  });
});
