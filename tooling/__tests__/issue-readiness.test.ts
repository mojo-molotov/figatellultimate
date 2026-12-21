import { describe, expect, it } from 'vitest';

import { checkIssueReadiness, inspectGitHubIssue, type ReadyIssueInput } from '../issue-readiness.ts';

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
    '### Scope\r\n\r\nAdd --quiet.\r\n### Evidence\r\nRequested\r\n### Done when\r\n* [ ] Flag silences stdout.',
  ])('accepts a scoped unblocked issue with checkable criteria', (body) => {
    const result = checkIssueReadiness({ ...ready, body });

    expect(result.ready).toBe(true);
    expect(result.missing).toEqual([]);
    expect(Object.isFrozen(result.missing)).toBe(true);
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
