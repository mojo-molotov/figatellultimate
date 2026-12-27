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
          do_not_enforce_on_create: true,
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
          dismiss_stale_reviews_on_push: false,
          required_reviewers: [],
          require_code_owner_review: false,
          require_last_push_approval: false,
          required_review_thread_resolution: false,
          require_extra_approval_for_unattributed_changes: true,
          allowed_merge_methods: ['merge', 'squash', 'rebase'],
        },
      },
    ],
    ...overrides,
  };
}

describe('compareRulesets', () => {
  it('reports no drift when live matches expected regardless of check or bypass key ordering', () => {
    const expected = baseRuleset({
      bypass_actors: [
        { actor_id: 2, actor_type: 'Team', bypass_mode: 'always' },
        { actor_id: 1, actor_type: 'User', bypass_mode: 'always' },
      ],
    });

    const live = baseRuleset({
      bypass_actors: [
        { bypass_mode: 'always', actor_id: 1, actor_type: 'User' },
        { actor_type: 'Team', bypass_mode: 'always', actor_id: 2 },
      ],
      rules: [
        { type: 'non_fast_forward' },
        { type: 'deletion' },
        {
          type: 'required_status_checks',
          parameters: {
            strict_required_status_checks_policy: true,
            do_not_enforce_on_create: true,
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
            dismiss_stale_reviews_on_push: false,
            required_reviewers: [],
            require_code_owner_review: false,
            require_last_push_approval: false,
            required_review_thread_resolution: false,
            require_extra_approval_for_unattributed_changes: true,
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

  it('flags duplicate live ruleset names and unexpected rulesets targeting protected refs', () => {
    const expected = baseRuleset();

    const extra = baseRuleset({
      name: 'dev-override',
      conditions: { ref_name: { include: ['refs/heads/dev'], exclude: [] } },
      rules: [{ type: 'required_linear_history' }],
    });

    expect(compareRulesets([expected], [expected, baseRuleset(), extra])).toEqual([
      'dev: duplicate live ruleset name',
      'dev-override: unexpected live ruleset targeting protected ref [refs/heads/dev]',
    ]);
  });

  it('flags drift in all versioned status-check and pull-request parameters and bypass actors', () => {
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
            do_not_enforce_on_create: false,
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
            dismiss_stale_reviews_on_push: true,
            required_reviewers: [{ id: 7 }],
            require_code_owner_review: true,
            require_last_push_approval: true,
            required_review_thread_resolution: true,
            require_extra_approval_for_unattributed_changes: false,
            allowed_merge_methods: ['squash'],
          },
        },
      ],
    });

    expect(compareRulesets([expected], [drifted])).toEqual([
      'dev: bypass_actors expected [], got [{"actor_id":1,"actor_type":"User","bypass_mode":"always"}]',
      'dev: strict_required_status_checks_policy expected true, got false',
      'dev: do_not_enforce_on_create expected true, got false',
      'dev: missing required check "Review answered (integration_id=15368)"',
      'dev: unexpected required check "Review answered (integration_id=null)"',
      'dev: required_approving_review_count expected 0, got 1',
      'dev: dismiss_stale_reviews_on_push expected false, got true',
      'dev: require_code_owner_review expected false, got true',
      'dev: require_last_push_approval expected false, got true',
      'dev: required_review_thread_resolution expected false, got true',
      'dev: require_extra_approval_for_unattributed_changes expected true, got false',
      'dev: required_reviewers expected [], got [{"id":7}]',
      'dev: allowed_merge_methods expected [merge, rebase, squash], got [squash]',
    ]);
  });
});
