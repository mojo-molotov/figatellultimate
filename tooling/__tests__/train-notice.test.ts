/** What a pull request to `dev` is told, and what is marked as arriving by train (`../train-notice.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ARRIVAL, NOTICE, noticeOf, notify } from '../train-notice.ts';

const SHA = 'a'.repeat(40);

/** GitHub with one pull request on the commit; `written` is the notice it already has. */
function github(pull: readonly [head: string, own: boolean] | undefined, written?: string, author = '254146703') {
  const writes: string[][] = [];

  return {
    writes,
    gh: (args: readonly string[]): string => {
      if (!args.includes('--jq')) {
        writes.push([...args]);

        return '';
      }

      if (args.includes('graphql')) return `${JSON.stringify(['pull', SHA, author, 'someone', '', 0])}\n`;

      if (args.some((arg) => arg.includes('/pulls?')))
        return pull === undefined ? '' : `${JSON.stringify([7, ...pull])}\n`;

      return written === undefined ? '' : `${JSON.stringify([42, written])}\n`;
    },
  };
}

describe('notify', () => {
  it.each([
    ['feature/series', true],
    ['dependabot/npm_and_yarn/next-16.5.0', true],
    ['fix/feed', false],
    ['train/2026-12-22', false],
    ['main', false],
  ])(
    'tells the author of %s, of this repository or not (%s), and marks nothing @allure.label.tag:security',
    (...pull) => {
      const { gh, writes } = github(pull);

      expect(notify(SHA, gh)).toEqual(['#7: told']);
      expect(writes).toHaveLength(1);
      expect(writes[0]).toEqual(expect.arrayContaining(['repos/{owner}/{repo}/issues/7/comments', `body=${NOTICE}`]));
    },
  );

  it.each(['train/2026-12-22-2', 'train/dependabot-2026-12-22', 'main'])(
    'marks %s as arriving, without a word',
    (head) => {
      const { gh, writes } = github([head, true]);

      expect(notify(SHA, gh)).toEqual(['#7: arrives']);
      expect(writes).toHaveLength(1);
      expect(writes[0]).toEqual(
        expect.arrayContaining([`repos/{owner}/{repo}/statuses/${SHA}`, 'state=success', `context=${ARRIVAL}`]),
      );
    },
  );

  it('writes its comment once, and edits it only when its text changed', () => {
    const same = github(['fix/feed', true], NOTICE);
    const older = github(['fix/feed', true], `${NOTICE} Older.`);

    expect(notify(SHA, same.gh)).toEqual(['#7: told already']);
    expect(same.writes).toEqual([]);
    expect(notify(SHA, older.gh)).toEqual(['#7: told again']);
    expect(older.writes).toHaveLength(1);
    expect(older.writes[0]).toEqual(expect.arrayContaining(['PATCH', 'repos/{owner}/{repo}/issues/comments/42']));
  });

  it('says that a person must read a stranger’s, and edits a notice that did not @allure.label.tag:security', () => {
    const { gh, writes } = github(['fix/feed', false], NOTICE, '4602056');

    expect(notify(SHA, gh)).toEqual(['#7: told again']);
    expect(writes[0]?.join(' ')).toContain('A maintainer must read it before it boards');
    expect(writes[0]?.join(' ')).toContain('Its author, someone, is not a known contributor');
    expect(noticeOf([])).toBe(NOTICE);
  });

  it('does nothing for a commit without a pull request, and refuses what is not a full SHA', () => {
    const { gh, writes } = github(undefined);

    expect(notify(SHA, gh)).toEqual([]);
    expect(writes).toEqual([]);
    expect(() => notify('dev") or (true', gh)).toThrow('not the full SHA');
  });

  it('links to a heading the contributor guide has', () => {
    const guide = readFileSync(join(import.meta.dirname, '..', '..', 'CONTRIBUTING.md'), 'utf8');

    expect(NOTICE).toContain('CONTRIBUTING.md#gitflow-and-branches');
    expect(guide).toContain('\n## Gitflow and branches\n');
  });

  it('runs dev’s code alone, after a green CI, and is given nothing of the pull request but a SHA @allure.label.tag:security', () => {
    const workflow = readFileSync(
      join(import.meta.dirname, '..', '..', '.github', 'workflows', 'train-notice.yml'),
      'utf8',
    );

    expect(workflow.match(/^ +ref: .+$/gm)).toEqual(['          ref: dev']);
    expect(workflow.match(/uses: actions\/checkout@/g)).toHaveLength(1);
    expect(workflow).toContain("github.event.workflow_run.conclusion == 'success'");
    expect([...workflow.matchAll(/\$\{\{ ([^}]+) \}\}/g)].map(([, value]) => value).sort()).toEqual([
      'github.event.workflow_run.head_sha',
      'github.event.workflow_run.head_sha',
      'github.token',
    ]);
  });
});
