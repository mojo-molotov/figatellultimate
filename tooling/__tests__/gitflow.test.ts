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
    ['feature/series-panel', 'develop'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'develop'],
    ['main', 'develop'],
    ['release/0.2.0', 'main'],
    ['release/1.0.0-beta.1', 'main'],
    ['hotfix/feed-encoding', 'main'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'main'],
  ])('lets %s join %s', (head, base) => {
    expect(gitflowProblem(head, base)).toBeUndefined();
  });

  it.each([
    ['feature/series-panel', 'main', 'joins "develop"'],
    ['develop', 'main', 'only release/<version>'],
    ['release/next', 'main', 'only release/<version>'],
    ['series-panel', 'develop', 'feature/<name>'],
    ['feature/Series_Panel', 'develop', 'feature/<name>'],
    ['release/0.2.0', 'develop', 'feature/<name>'],
    ['feature/panel', 'feature/series', 'takes no pull request'],
  ])('refuses %s into %s, saying what to do', (head, base, advice) => {
    expect(gitflowProblem(head, base)).toContain(advice);
  });
});

describe('gitflow in the repository', () => {
  it('is checked on every pull request, and CI runs on both long-lived branches', () => {
    const ci = read('.github/workflows/ci.yml');

    expect(ci).toMatch(/push:\n\s+branches: \[main, develop\]/);
    expect(ci).toContain('run: node tooling/gitflow.ts "$HEAD_REF" "$BASE_REF"');
  });

  it('sends Dependabot’s updates to develop', () => {
    const dependabot = read('.github/dependabot.yml');
    const updates = dependabot.match(/package-ecosystem:/g)?.length;

    expect(updates).toBeGreaterThan(0);
    expect(dependabot.match(/target-branch: develop/g)).toHaveLength(updates ?? 0);
  });

  it.skipIf(process.platform === 'win32').each([
    ['refs/heads/main', 1],
    ['refs/heads/develop', 1],
    ['refs/heads/feature/main', 0],
    ['refs/tags/v1.0.0', 0],
  ])('the hook answers a push to %s with the exit code %i', (ref, code) => {
    const { status } = spawnSync('sh', [join(ROOT, '.husky', 'pre-push'), 'origin', 'url'], {
      input: `refs/heads/here ${'1'.repeat(40)} ${ref} ${'0'.repeat(40)}\n`,
    });

    expect(status).toBe(code);
  });
});
