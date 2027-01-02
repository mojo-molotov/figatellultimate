import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { expect, it } from 'vitest';

import { auditClosedIssues, runIssueAudit } from '../issue-audit.ts';

const cli = join(import.meta.dirname, '..', 'issue-audit.ts');

const run = (input: string, args: string[] = []) =>
  spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8' });

it('lists only closed issues with unchecked outcomes in the snapshot', () => {
  const body = [
    '### Done when',
    '- [X] Done',
    '- Plain',
    '* [ ] Pending',
    '  continuation',
    '- [x] Verified',
    '  unrelated detail',
    '~~~',
    '- [ ] Example',
    '~~~',
    '<!-- - [ ] Hidden -->',
    '## Notes',
    '- [ ] Later',
  ].join('\r\n');

  const snapshot = [
    { number: 1, state: 'OPEN', body },
    {
      number: 6,
      state: 'CLOSED',
      body: '## Acceptance criteria\n- [x] Old\n## Done when\n- [ ] Later\n### Done when\n- [ ] Last',
    },
    { number: 2, state: 'CLOSED', body },
    { number: 3, state: 'CLOSED', body: body.replace('* [ ]', '* [x]') },
    { number: 5, state: 'CLOSED', body: '## Acceptance criteria\n- [ ] Legacy\n## Plan\n- [ ] Ignore' },
    { number: 4, state: 'CLOSED', body: '## Done when\n1. [ ] First\n+ [ ] Second' },
  ];

  const result = run(JSON.stringify(snapshot));

  expect(result.status).toBe(0);
  expect(JSON.parse(result.stdout)).toEqual([
    { number: 6, unchecked: ['Later', 'Last'] },
    { number: 2, unchecked: ['Pending continuation'] },
    { number: 5, unchecked: ['Legacy'] },
    { number: 4, unchecked: ['First', 'Second'] },
  ]);
});

it('distinguishes an empty audit from invalid input and unexpected arguments', () => {
  expect(run('[]')).toMatchObject({ status: 0, stdout: '[]\n' });
  expect(run('[{}]')).toMatchObject({ status: 2, stdout: '' });
  expect(run('[]', ['unexpected'])).toMatchObject({ status: 2, stdout: '' });
});

it('counts moved and declined boxes as settled while reporting incomplete strikethrough, self-moved, and refused boxes', () => {
  const issues = [
    {
      number: 10,
      state: 'CLOSED' as const,
      body: [
        '## Done when',
        '- [x] Met item',
        '- [ ] ~~Deferred item',
        '  on two lines~~ moved to #99: deferred',
        '- [ ] ~~Dropped item~~ declined: not needed',
      ].join('\n'),
    },
    {
      number: 11,
      state: 'CLOSED' as const,
      body: [
        '## Done when',
        '- [ ] ~~No reason or link~~',
        '- [ ] ~~Self moved~~ moved to #11: loop',
        '- [x] ~~Checked and struck~~',
      ].join('\n'),
    },
    {
      number: 12,
      state: 'CLOSED' as const,
      stateReason: 'not_planned',
      body: '## Done when\n- [ ] Intentionally skipped\n',
    },
  ];

  expect(auditClosedIssues(issues)).toEqual([
    {
      number: 11,
      unchecked: ['~~No reason or link~~', '~~Self moved~~ moved to #11: loop', '~~Checked and struck~~'],
    },
  ]);
});

it('reads closed issues directly from GitHub when no snapshot is piped on stdin', () => {
  const calls: string[] = [];

  const result = runIssueAudit({
    gh: (args) => {
      calls.push(args.join(' '));

      return {
        status: 0,
        stdout: [
          JSON.stringify({
            number: 20,
            state: 'CLOSED',
            body: '## Done when\n- [ ] ~~Moved~~ moved to #21: split out\n',
            stateReason: 'completed',
          }),
          JSON.stringify({
            number: 22,
            state: 'CLOSED',
            body: '## Done when\n- [ ] Forgotten box\n',
            stateReason: 'completed',
          }),
        ].join('\n'),
        stderr: '',
      };
    },
  });

  expect(calls[0]).toContain('repos/{owner}/{repo}/issues?state=closed&per_page=100');
  expect(result).toEqual([{ number: 22, unchecked: ['Forgotten box'] }]);
});
