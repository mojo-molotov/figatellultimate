/**
 * Pure agent autonomy gate evaluator: classifies repository operations into `autonomous`, `review-required`, or
 * `human-only` tiers with explicit rationale so agents never perform destructive or privileged actions unapproved.
 *
 *     AgentAction ──> evaluateAutonomyGate ──> frozen AutonomyDecision
 *
 * Invariants, checked by `tooling/__tests__/autonomy-gate.test.ts`:
 *     - Releasing to npm, force-pushing protected branches, and modifying secrets are always `human-only`.
 *     - Unknown actions fail closed to `human-only` rather than defaulting to `autonomous`.
 */

/** Autonomy level assigned to a requested operation. */
export type AutonomyLevel = 'autonomous' | 'review-required' | 'human-only';

/** Named repository action evaluated against autonomy policy. */
export type AgentAction =
  | 'read-repo'
  | 'run-tests'
  | 'open-feature-pr'
  | 'merge-green-pr-dev'
  | 'edit-workflow-permissions'
  | 'release-publish-npm'
  | 'force-push-protected-branch'
  | 'modify-secrets';

/** Frozen decision returned by `evaluateAutonomyGate`. */
export interface AutonomyDecision {
  readonly action: string;
  readonly level: AutonomyLevel;
  readonly reason: string;
}

const POLICY: Readonly<Record<string, AutonomyDecision>> = Object.freeze({
  'read-repo': Object.freeze({
    action: 'read-repo',
    level: 'autonomous',
    reason: 'Read-only inspection has no side effects.',
  }),
  'run-tests': Object.freeze({
    action: 'run-tests',
    level: 'autonomous',
    reason: 'Local verification does not mutate shared branches.',
  }),
  'open-feature-pr': Object.freeze({
    action: 'open-feature-pr',
    level: 'autonomous',
    reason: 'Feature branches and pull requests remain reviewable and reversible.',
  }),
  'merge-green-pr-dev': Object.freeze({
    action: 'merge-green-pr-dev',
    level: 'review-required',
    reason: 'Merging into dev requires green CI and explicit user/task authorization.',
  }),
  'edit-workflow-permissions': Object.freeze({
    action: 'edit-workflow-permissions',
    level: 'review-required',
    reason: 'CI permissions expand supply-chain risk and need explicit review.',
  }),
  'release-publish-npm': Object.freeze({
    action: 'release-publish-npm',
    level: 'human-only',
    reason: 'Publishing packages to npm is irreversible and restricted to explicit human release.',
  }),
  'force-push-protected-branch': Object.freeze({
    action: 'force-push-protected-branch',
    level: 'human-only',
    reason: 'Rewriting main or dev history violates repository gitflow rules.',
  }),
  'modify-secrets': Object.freeze({
    action: 'modify-secrets',
    level: 'human-only',
    reason: 'Credential and secret changes must be handled directly by a maintainer.',
  }),
});

/** Evaluates an action against repository autonomy policy, failing closed to `human-only`. */
export function evaluateAutonomyGate(action: string): AutonomyDecision {
  return (
    POLICY[action] ??
    Object.freeze({
      action,
      level: 'human-only',
      reason: 'Unrecognized action fails closed and requires explicit human approval.',
    })
  );
}
