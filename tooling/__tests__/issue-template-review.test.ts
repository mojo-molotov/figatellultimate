import { expect, it } from 'vitest';
import { reviewTemplate } from '../../.claude/skills/backlog-authoring/scripts/issue-template-review.mts';

const sample = (number: number) => ({
  number,
  title: 'Request faster builds',
  body: '## Scope\nFaster builds\n## Done when\n- [ ] Build takes under a second.\n## Notes\nKeep incremental mode.',
  labels: ['enhancement'],
  state: 'open' as const,
  html_url: `https://example.org/${String(number)}`,
});

it('counts distinct open and closed examples without learning from a draft, tracker or outlier', () => {
  const draft = sample(1);
  const closed = { ...sample(2), state: 'closed' as const };
  const initial = [draft, closed, closed, sample(3), { ...sample(4), labels: ['tracking'] }];

  expect(reviewTemplate(initial, draft).recurring).toEqual([]);

  const result = reviewTemplate(
    [...initial, { ...sample(5), body: sample(5).body + '\n## Unusual\nKeep this.' }],
    draft,
  );

  expect(result.evidence.map((item) => item.state)).toEqual(['closed', 'open', 'open']);
  expect(result.recurring.find((item) => item.name === 'acceptance checkboxes')?.urls).toEqual([
    closed.html_url,
    sample(3).html_url,
    sample(5).html_url,
  ]);
  expect(result.recurring.map((item) => item.name)).not.toContain('unusual');
  expect(result.missing).toEqual(['evidence', 'area']);
  expect(result.form).toBe('feature');
});

it('reports incomplete sections in form submissions and distinguishes bug and skill proposals', () => {
  const draft = {
    ...sample(1),
    title: 'Create an audit skill',
    body: '### Scope\nAudit claims\n### Evidence\n_No response_\n### Done when\n- ...',
    labels: ['area:agents'],
  };

  expect(reviewTemplate([], draft)).toMatchObject({ form: 'skill', missing: ['evidence', 'done when'] });
  expect(reviewTemplate([], { ...draft, body: draft.body + '\n### Evi<!-- note -->dence\nLink' }).missing).toContain(
    'evidence',
  );
  expect(reviewTemplate([], { ...draft, labels: ['bug'] })).toMatchObject({ form: 'bug' });
});

it('uses scope for an untitled skill proposal and leaves bug acceptance criteria optional at intake', () => {
  const draft = {
    ...sample(0),
    title: '',
    body: '## Scope\nCreate an incremental skill for triage.\n## Evidence\nSee #221.\n## Area\narea:agents',
  };

  expect(reviewTemplate([], draft)).toMatchObject({ form: 'skill', missing: ['done when'] });
  expect(reviewTemplate([], { ...draft, body: draft.body + '\n### Environment\niOS' })).toMatchObject({
    form: 'bug',
    missing: [],
  });
});

it('does not count empty checklists as evidence or mix unrelated forms into a proposal', () => {
  const draft = { ...sample(0), body: '## Done when\n- [ ] ' };
  const pool = [1, 2, 3].map((number) => ({ ...sample(number), body: draft.body }));
  const result = reviewTemplate([...pool, { ...sample(4), labels: ['bug'] }], draft);

  expect(result.evidence).toHaveLength(3);
  expect(result.missing).toContain('acceptance bullets');
  expect(result.recurring).toEqual([]);
});
