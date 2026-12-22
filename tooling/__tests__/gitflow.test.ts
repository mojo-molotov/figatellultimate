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
    ['feature/series-panel', 'dev'],
    ['fix/lighthouse-history-colors', 'dev'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'dev'],
    ['main', 'dev'],
    ['train/2026-12-22', 'dev'],
    ['feature/series-panel', 'train/2026-12-22'],
    ['fix/lighthouse-history-colors', 'train/2026-12-22-2'],
    ['dependabot/npm_and_yarn/next-16.5.0', 'train/2026-12-22'],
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
    ['feature/panel', 'train/next', 'takes no pull request'],
    ['main', 'train/2026-12-22', 'cannot join "train/2026-12-22"'],
    ['train/2026-12-21', 'train/2026-12-22', 'cannot join "train/2026-12-22"'],
  ])('refuses %s into %s, saying what to do', (head, base, advice) => {
    expect(gitflowProblem(head, base)).toContain(advice);
  });
});

describe('gitflow in the repository', () => {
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

  it('spares a train the checks its pull requests passed one by one, on commits GitHub has squashed since', () => {
    const steps = read('.github/workflows/ci.yml').split(/\n {6}- /);

    const spared = steps.filter((step) =>
      step.includes("!(startsWith(github.head_ref, 'train/') && github.base_ref == 'dev')"),
    );

    expect(spared.map((step) => /^name: (.*)$/m.exec(step)?.[1])).toEqual(['Changesets', 'Conventional commits']);
  });

  it('sends Dependabot’s updates to dev', () => {
    const dependabot = read('.github/dependabot.yml');
    const updates = dependabot.match(/package-ecosystem:/g)?.length;

    expect(updates).toBeGreaterThan(0);
    expect(dependabot.match(/target-branch: dev/g)).toHaveLength(updates ?? 0);
  });

  it.skipIf(process.platform === 'win32').each([
    ['refs/heads/main', 1],
    ['refs/heads/dev', 1],
    ['refs/heads/feature/main', 0],
    ['refs/tags/v1.0.0', 0],
  ])('the hook answers a push to %s with the exit code %i', (ref, code) => {
    const { status } = spawnSync('sh', [join(ROOT, '.husky', 'pre-push'), 'origin', 'url'], {
      input: `refs/heads/here ${'1'.repeat(40)} ${ref} ${'0'.repeat(40)}\n`,
    });

    expect(status).toBe(code);
  });
});
