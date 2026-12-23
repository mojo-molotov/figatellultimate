/** What a batch, a hotfix and a version pull request need to join `main` (`../main-merge.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { BATCH_WORKFLOWS, mergeToMain, READY } from '../main-merge.ts';
import { COLUMNS } from '../train-merge.ts';
import { REQUIRED_CHECKS } from '../train.ts';

const HEAD = 'b'.repeat(40);
const OLDER = 'a'.repeat(40);
const FIX = { sha: 'c'.repeat(40), subject: 'fix: what the review found' };
const SKILLS = ['test-integrity'];

const table = (...passes: readonly string[]): string =>
  ['## Review', '', `| ${COLUMNS.join(' | ')} |`, '| --- | --- | --- | --- | --- | --- |', ...passes].join('\n');

const BATCH_BODY = '## Tests reviewed\n\nIn #885: two merged, none removed.';
const READ = `| 1 | \`${HEAD}\` | 0 | | | |`;

interface Situation {
  readonly head?: string;
  readonly base?: string;
  readonly body?: string;
  readonly bucket?: string;
  readonly fork?: boolean;
  /** Commits `dev` does not hold. */
  readonly added?: readonly { readonly sha: string; readonly subject: string }[];
  /** How a workflow stands on the head; green when it is not said. */
  readonly runs?: Readonly<Record<string, readonly (readonly [status: string, conclusion: string | null])[]>>;
  readonly files?: readonly string[];
}

/** GitHub with one pull request to `main`. */
function github({
  head = 'batch/2026-12-23',
  base = 'main',
  body = BATCH_BODY,
  bucket = 'pass',
  fork = false,
  added = [],
  runs = {},
  files = [],
}: Situation = {}) {
  const writes: string[] = [];

  return {
    writes,
    gh: (args: readonly string[]) => {
      const ok = (value: unknown) => ({ status: 0, stdout: JSON.stringify(value), stderr: '' });
      const call = args.join(' ');

      if (call.startsWith('pr checks')) return ok(REQUIRED_CHECKS.map((job) => ({ name: `${job}any)`, bucket })));

      if (call.includes('--json files')) return ok(files);

      if (call.startsWith('pr view'))
        return ok({
          state: writes.some((write) => write.startsWith('pr merge')) ? 'MERGED' : 'OPEN',
          baseRefName: base,
          headRefName: head,
          headRefOid: HEAD,
          isCrossRepository: fork,
          body,
        });

      if (call.includes(`/compare/dev...${HEAD}`)) return ok({ status: 'ahead', total: added.length, commits: added });

      if (call.includes(`/compare/${OLDER}...${HEAD}`) || call.includes(`/compare/main...${HEAD}`))
        return ok({ status: 'ahead', total: 1, commits: [FIX] });

      const [, workflow = ''] = /workflows\/([^/]+)\/runs\?head_sha=b{40}/.exec(call) ?? [];

      if (workflow !== '')
        return ok(
          (runs[workflow] ?? [['completed', 'success']]).map(([status, conclusion]) => ({ status, conclusion })),
        );

      writes.push(call);

      return { status: 0, stdout: '', stderr: '' };
    },
  };
}

describe('mergeToMain', () => {
  it.each<[string, Situation]>([
    ['a batch whose workflows are green, without reading its code again', {}],
    [
      'a batch merged knowing what is not green',
      {
        runs: { 'macos.yml': [['queued', null]] },
        body: `${BATCH_BODY}\n\n## Not green\n\n- \`macos.yml\`: GitHub gives no runner`,
      },
    ],
    [
      'a workflow green once started again',
      {
        runs: {
          'browsers.yml': [
            ['completed', 'success'],
            ['completed', 'failure'],
          ],
        },
      },
    ],
    ['a hotfix that was read', { head: 'hotfix/blank-page', body: table(READ) }],
    [
      'a hotfix whose last review names the commit that fixes it',
      {
        head: 'hotfix/blank-page',
        body: table(
          `| 1 | \`${OLDER}\` | 0 | | | |`,
          `| 2 | \`${OLDER}\` | 1 | a date | \`${FIX.sha.slice(0, 12)}\` | test-integrity |`,
        ),
      },
    ],
    [
      'a version pull request',
      {
        head: 'changeset-release/main',
        body: '',
        files: ['.changeset/a.md', 'packages/cli/package.json', 'packages/cli/CHANGELOG.md'],
      },
    ],
  ])('marks and merges %s', (_, situation) => {
    const { gh, writes } = github(situation);

    expect(mergeToMain('7', SKILLS, gh)).toEqual([]);
    expect(writes).toHaveLength(2);
    expect(writes[0]).toContain(`statuses/${HEAD}`);
    expect(writes[0]).toContain(`context=${READY}`);
    expect(writes[1]).toBe(`pr merge 7 --merge --match-head-commit ${HEAD}`);
  });

  it.each<[string, Situation, string]>([
    ['a hotfix nobody read', { head: 'hotfix/blank-page', body: 'It is urgent.' }, '## Review'],
    ['a hotfix read before its last commit', { head: 'hotfix/a', body: table(READ.replace(HEAD, OLDER)) }, FIX.subject],
    ['a batch with a commit of its own', { added: [FIX] }, FIX.subject],
    ['a batch whose tests nobody went through', { body: '## Tests reviewed\n\n## Not green' }, 'Tests reviewed'],
    ['a workflow that never ran on it', { runs: { 'security.yml': [] } }, 'security.yml: not run'],
    ['a workflow still running', { runs: { 'example.yml': [['in_progress', null]] } }, 'example.yml: in_progress'],
    [
      'a workflow red since it was started again',
      {
        runs: {
          'browsers.yml': [
            ['completed', 'failure'],
            ['completed', 'success'],
          ],
        },
      },
      'browsers.yml: failure',
    ],
    [
      'a workflow set aside without a reason',
      { runs: { 'macos.yml': [['queued', null]] }, body: `${BATCH_BODY}\n\n## Not green\n\n- \`macos.yml\`:` },
      'macos.yml: queued',
    ],
    ['a version pull request with code', { head: 'release/0.2.0', files: ['packages/cli/src/main.ts'] }, 'main.ts'],
    ['a check still running', { bucket: 'pending' }, 'pending'],
    ['a pull request to dev', { base: 'dev' }, 'targets dev'],
    ['a branch that does not join main', { head: 'feature/series' }, 'feature/series'],
    ['a fork that calls its branch a batch', { fork: true }, 'batch/2026-12-23'],
  ])('changes nothing for %s', (_, situation, reason) => {
    const { gh, writes } = github(situation);

    expect(mergeToMain('7', SKILLS, gh).join('\n')).toContain(reason);
    expect(writes).toEqual([]);
  });
});

it('the gitflow skill starts the workflows a batch waits for, and names what its description holds', () => {
  const skill = readFileSync(join(import.meta.dirname, '../../.claude/skills/gitflow/SKILL.md'), 'utf8');

  for (const said of [...BATCH_WORKFLOWS, '## Tests reviewed', '## Not green']) expect(skill).toContain(`\`${said}\``);
});
