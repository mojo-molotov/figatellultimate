/** The deployments the dependabot skill may delete on Vercel: a pull request's own, never the site's. */
import { describe, expect, it } from 'vitest';

import { isDependabotAuthor, leftoversOf } from '../vercel-leftovers.ts';

const BRANCH = 'dependabot/npm_and_yarn/next-16.5.0';
const PULL = { number: 44, branch: BRANCH };

const deployment = (uid: string, created: number, branch = BRANCH, pull = '44', target: string | null = null) => ({
  uid,
  url: '',
  created,
  target,
  meta: { githubCommitRef: branch, githubPrId: pull },
});

describe('leftoversOf', () => {
  it('lists the pull request’s own previews, and nothing else @allure.label.severity:critical', () => {
    const deployments = [
      deployment('latest', 9, 'dev', ''),
      deployment('second', 4),
      deployment('other-pull', 3, BRANCH, '12'),
      deployment('other-branch', 3, 'feature/series', '44'),
      deployment('first', 2),
      deployment('production', 1, 'main', '', 'production'),
    ];

    expect(leftoversOf(deployments, PULL, 'production').map(({ uid }) => uid)).toEqual(['second', 'first']);
  });

  it('keeps production and the latest deployment, even built from the pull request @allure.label.severity:critical', () => {
    const deployments = [
      deployment('latest', 9),
      deployment('served', 4),
      deployment('target', 3, BRANCH, '44', 'production'),
      deployment('preview', 2),
    ];

    expect(leftoversOf(deployments, PULL, 'served').map(({ uid }) => uid)).toEqual(['preview']);
  });

  it('lists nothing for a branch that is not Dependabot’s', () => {
    const deployments = [deployment('latest', 9), deployment('preview', 2), deployment('dev', 1, 'dev')];

    expect(leftoversOf(deployments, { number: 44, branch: 'dev' }, 'served')).toEqual([]);
  });
});

describe('isDependabotAuthor', () => {
  it('accepts only exact Dependabot bot logins', () => {
    expect(isDependabotAuthor('app/dependabot')).toBe(true);
    expect(isDependabotAuthor('dependabot[bot]')).toBe(true);
    expect(isDependabotAuthor('not-dependabot')).toBe(false);
    expect(isDependabotAuthor('dependabot-helper')).toBe(false);
  });
});
