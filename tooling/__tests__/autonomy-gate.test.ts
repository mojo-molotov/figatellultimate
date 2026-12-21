import { describe, expect, it } from 'vitest';

import { evaluateAutonomyGate, type AgentAction, type AutonomyDecision, type AutonomyLevel } from '../autonomy-gate.ts';

describe('autonomy-gate', () => {
  it('allows safe local/PR work autonomously and gates merges/workflow permissions', () => {
    const readAction: AgentAction = 'read-repo';
    const expected: AutonomyLevel = 'autonomous';
    const decision: AutonomyDecision = evaluateAutonomyGate(readAction);

    expect(decision.level).toBe(expected);
    expect(evaluateAutonomyGate('open-feature-pr').level).toBe('autonomous');
    expect(evaluateAutonomyGate('merge-green-pr-dev').level).toBe('review-required');
    expect(evaluateAutonomyGate('edit-workflow-permissions').level).toBe('review-required');
  });

  it('locks privileged actions to human-only and fails closed on unknown actions', () => {
    expect(evaluateAutonomyGate('release-publish-npm').level).toBe('human-only');
    expect(evaluateAutonomyGate('force-push-protected-branch').level).toBe('human-only');
    expect(evaluateAutonomyGate('modify-secrets').level).toBe('human-only');
    expect(evaluateAutonomyGate('delete-repository').level).toBe('human-only');
  });
});
