import { describe, expect, it } from 'vitest';

import { compareRulesets, type RulesetSnapshot } from '../rulesets-check.ts';

function baseRuleset(overrides: Partial<RulesetSnapshot> = {}): RulesetSnapshot {
  return {
    name: 'dev',
    target: 'branch',
    enforcement: 'active',
    conditions: { ref_name: { include: ['refs/heads/dev'], exclude: [] } },
    bypass_actors: [],
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      {
        type: 'required_status_checks',
        parameters: {
          strict_required_status_checks_policy: true,
          required_status_checks: [
            { context: 'Checks (lint, boundaries, dead code, packages)', integration_id: 15368 },
            { context: 'Review answered', integration_id: 15368 },
          ],
        },
      },
      {
        type: 'pull_request',
        parameters: {
          required_approving_review_count: 0,
          allowed_merge_methods: ['merge', 'squash', 'rebase'],
        },
      },
    ],
    ...overrides,
  };
}

describe('compareRulesets', () => {
  it('reports no drift when live matches expected regardless of check ordering', () => {
    const expected = baseRuleset();

    const live = baseRuleset({
      rules: [
        { type: 'non_fast_forward' },
        { type: 'deletion' },
        {
          type: 'required_status_checks',
          parameters: {
            strict_required_status_checks_policy: true,
            required_status_checks: [
              { context: 'Review answered', integration_id: 15368 },
              { context: 'Checks (lint, boundaries, dead code, packages)', integration_id: 15368 },
            ],
          },
        },
        {
          type: 'pull_request',
          parameters: {
            required_approving_review_count: 0,
            allowed_merge_methods: ['rebase', 'merge', 'squash'],
          },
        },
      ],
    });

    expect(compareRulesets([expected], [live])).toEqual([]);
  });

  it('flags missing ruleset, enforcement drift, and accidental linear history', () => {
    const expected = baseRuleset();

    expect(compareRulesets([expected], [])).toEqual(['dev: missing live ruleset']);

    const drifted = baseRuleset({
      enforcement: 'disabled',
      rules: [...expected.rules, { type: 'required_linear_history' }],
    });

    expect(compareRulesets([expected], [drifted])).toEqual([
      'dev: enforcement expected "active", got "disabled"',
      'dev: unexpected live rule "required_linear_history"',
    ]);
  });

  it('flags strict policy drift, unpinned check source, and bypass actors', () => {
    const expected = baseRuleset();

    const drifted = baseRuleset({
      bypass_actors: [{ actor_id: 1, actor_type: 'User', bypass_mode: 'always' }],
      rules: [
        { type: 'deletion' },
        { type: 'non_fast_forward' },
        {
          type: 'required_status_checks',
          parameters: {
            strict_required_status_checks_policy: false,
            required_status_checks: [
              { context: 'Checks (lint, boundaries, dead code, packages)', integration_id: 15368 },
              { context: 'Review answered', integration_id: null },
            ],
          },
        },
        {
          type: 'pull_request',
          parameters: {
            required_approving_review_count: 1,
            allowed_merge_methods: ['squash'],
          },
        },
      ],
    });

    expect(compareRulesets([expected], [drifted])).toEqual([
      'dev: bypass_actors expected [], got [{"actor_id":1,"actor_type":"User","bypass_mode":"always"}]',
      'dev: strict_required_status_checks_policy expected true, got false',
      'dev: missing required check "Review answered (integration_id=15368)"',
      'dev: unexpected required check "Review answered (integration_id=null)"',
      'dev: required_approving_review_count expected 0, got 1',
      'dev: allowed_merge_methods expected [merge, rebase, squash], got [squash]',
    ]);
  });
});
