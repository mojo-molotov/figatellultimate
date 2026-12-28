import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { expect, it } from 'vitest';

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
