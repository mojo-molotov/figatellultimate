import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { extractDoneWhenCriteria } from '../evidence-check.ts';
import { checkIssueReadiness, inspectGitHubIssue, type ReadyIssueInput } from '../issue-readiness.ts';

const cli = join(import.meta.dirname, '..', 'issue-readiness.ts');
const run = (args: string[], input = '') => spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8' });

const ready: ReadyIssueInput = {
  number: 100,
  title: 'Add CLI flag',
  body: '## Scope\nAdd --quiet.\n## Done when\n- Flag silences stdout.\n',
  labels: ['effort:S'],
  milestone: 'CLI',
  openBlockers: 0,
};

describe('issue-readiness', () => {
  it.each([
    ready.body,
    '## Scope\n### Desktop\n1. Add links.\n## Done when\n- Links work.',
    '## Scope\n### Desktop\n- Add navigation.\n## Done when\n- Links work.',
    '### Scope\r\n#### Mobile\r\n##### Controls\r\nAdd links.\r\n### Done when\r\n- Links work.',
    '### Scope\r\n\r\nAdd --quiet.\r\n### Evidence\r\nRequested\r\n### Done when\r\n* [ ] Flag silences stdout.',
  ])('accepts a scoped unblocked issue with checkable criteria', (body) => {
    const result = checkIssueReadiness({ ...ready, body });

    expect(result.ready).toBe(true);
    expect(result.missing).toEqual([]);
    expect(Object.isFrozen(result.missing)).toBe(true);
  });

  it.each([
    ['a comment opened in a block', '```html\n<!-- start\n```'],
    ['a comment opened in a line’s code', 'Escape `<!--` in a title.'],
    ['a block closed by a longer fence', '```md\n## Done when\n- TBD\n`````'],
    ['a block that shows another one', '````md\n```sh\n## Done when\n- TBD\n```\n````'],
    ['a fence opened in a comment', '<!--\n```\n-->'],
    ['a quotation that leaves its block open, then a comment', '> ```\n> log\n\n<!--\n## Done when\n- TBD\n-->'],
    ['a quoted block that holds a comment', '> ```html\n> <!-- start\n> ```'],
    ['a list item that leaves its block open', '- ```sh\n  log'],
    ['a stray backquote, then a comment', 'Press ` to open.\n<!-- use `x` here\n## Done when\n- TBD\n-->'],
    ['two comments around a block', '<!-- a -->\n```html\n<!-- b\n```\n<!--\n## Done when\n- TBD\n-->'],
  ])('finds the scope and the criteria after %s', (_, example) => {
    const body = `## Scope\nAdd --quiet.\n${example}\n## Done when\n- \`pnpm check\` is green.\n`;

    expect(checkIssueReadiness({ ...ready, body }).missing).toEqual([]);
    expect(extractDoneWhenCriteria(body)).toEqual(['`pnpm check` is green.']);
  });

  it('returns all triage reasons even when more than one field is missing', () => {
    const result = checkIssueReadiness({
      ...ready,
      title: '',
      body: '## Done when\nTBD\n',
      labels: ['tracking', 'state:blocked', 'needs-triage'],
      milestone: null,
      openBlockers: 2,
    });

    expect(result.ready).toBe(false);

    for (const reason of [
      'title',
      'Tracking',
      'state:blocked',
      'needs-triage',
      'Scope',
      'testable bullet',
      'milestone',
      'effort',
      '2 open',
    ])
      expect(result.missing.join(' ')).toContain(reason);
  });

  it.each([['effort:S', 'effort:XL'], ['effort:XXL'], ['area:testing']])(
    'routes ambiguous or missing effort back to triage',
    (...labels) => {
      expect(checkIssueReadiness({ ...ready, labels }).ready).toBe(false);
    },
  );

  it.each([
    '## Scope\n### Desktop\n## Done when\n- Links work.',
    '## Scope\n### Desktop\nTBD\n### Mobile\n_No response_\n## Done when\n- Links work.',
    '## Scope\n### Desktop\n- [ ] ...\n### Notes\nOther text\n## Done when\n- Links work.',
    '## Scope\n### Evidence\nExample only\n## Done when\n- Links work.',
    '## Scope\n### Done when\n- Links work.',
    '### Scope\n### Desktop\nOther text\n### Done when\n- Links work.',
    '## Scope\n### Evidence ###\nExample only\n## Done when\n- Links work.',
    '## Scope\n### Desktop\n1. TBD\n## Done when\n- Links work.',
    '## Scope\n### Desktop\n2) [ ] ...\n## Done when\n- Links work.',
    ...['1.', '2)', '*', '+', '-', '1. ', '- [ ]', '1. [ ]', '* [x]'].map(
      (marker) => `## Scope\n### Desktop\n${marker}\n## Done when\n- Links work.`,
    ),
    '## Sco<!-- note -->pe\nFix it.\n## Done when\n- Tests pass',
    '## Scope\nFix it.\n<!-- Draft\n## Done when\n- Tests pass',
    '## Scope\nFix it.\n```md\n## Done when\n- Example outcome\n```',
    '## Scope\n\n## Done when\n- Tests pass',
    '### Scope\n_No response_\n### Done when\n- Tests pass',
    '## Scope\nFix it.\n## Done when\n- [ ] ...\n### Notes\n- Example',
    '## Scope\nFix it.\n## Done when\n- TBD\n- Another result',
    '## Scope\nFix it.\n## Done when\n### Notes\n- unrelated',
  ])('rejects placeholders and bullets from other sections', (body) => {
    expect(checkIssueReadiness({ ...ready, body }).ready).toBe(false);
  });
});

it('checks confirmed GitHub fields and fails closed on unknown dependencies', () => {
  const api = { ...ready, state: 'open', labels: [{ name: 'effort:S' }], milestone: { title: 'CLI' } };

  expect(() => inspectGitHubIssue(api)).toThrow();
  const open = { ...api, issue_dependencies_summary: { blocked_by: 0 } };

  expect(inspectGitHubIssue(open).ready).toBe(true);
  expect(inspectGitHubIssue({ ...open, issue_dependencies_summary: { blocked_by: 1 } }).ready).toBe(false);
  expect(() => inspectGitHubIssue({ ...open, pull_request: {} })).toThrow();
  expect(() => inspectGitHubIssue({ ...open, state: 'closed' })).toThrow();
});

it('fails fast with usage when called with arguments, rejects empty stdin, and accepts piped JSON', () => {
  const withArg = run(['100']);

  expect(withArg.status).toBe(2);
  expect(withArg.stderr).toContain('Usage:');

  const empty = run([]);

  expect(empty.status).toBe(2);
  expect(empty.stderr).toContain('Cannot verify an open issue');

  const api = {
    ...ready,
    state: 'open',
    labels: [{ name: 'effort:S' }],
    milestone: { title: 'CLI' },
    issue_dependencies_summary: { blocked_by: 0 },
  };

  const valid = run([], JSON.stringify(api));

  expect(valid.status).toBe(0);
  expect(JSON.parse(valid.stdout)).toMatchObject({ number: ready.number, ready: true, route: 'review' });
});
