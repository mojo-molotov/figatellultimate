/**
 * Read-only drift check between versioned GitHub Ruleset snapshots and live repository rulesets.
 *
 *     .github/branch-protection/{dev,main}.json ──> expected normalized rulesets
 *     gh api repos/:owner/:repo/rulesets        ──> live repository rulesets
 *         └──> compareRulesets() ──> zero exit when identical, drift list + exit 1 otherwise
 *
 * Invariants, checked by `__tests__/rulesets-check.test.ts`:
 *     - Strictly read-only: only calls `gh api` GET endpoints and never mutates GitHub settings.
 *     - Ignores ephemeral server fields (`id`, `node_id`, timestamps, `_links`, `source*`).
 *     - Compares required status checks as sorted `(context, integration_id)` pairs so ordering noise never drifts.
 *     - Canonicalizes `bypass_actors` by sorted stable-key JSON so ordering noise never causes false drift.
 *     - Flags duplicate live ruleset names and unexpected live rulesets targeting protected refs.
 *     - Flags missing rulesets, enforcement mismatches, bypass actor drift, extra/missing rules (including
 *       `required_linear_history`), all versioned `required_status_checks` and `pull_request` parameters, and
 *       unpinned or missing required status checks.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import * as v from 'valibot';

const ROOT = join(import.meta.dirname, '..');

const RulesetCheckSchema = v.object({
  context: v.string(),
  integration_id: v.optional(v.nullable(v.number())),
});

const RulesetRuleSchema = v.object({
  type: v.string(),
  parameters: v.optional(v.record(v.string(), v.unknown())),
});

const RulesetSnapshotSchema = v.object({
  name: v.string(),
  target: v.string(),
  enforcement: v.string(),
  conditions: v.optional(
    v.object({
      ref_name: v.optional(
        v.object({
          include: v.optional(v.array(v.string())),
          exclude: v.optional(v.array(v.string())),
        }),
      ),
    }),
  ),
  rules: v.array(RulesetRuleSchema),
  bypass_actors: v.optional(v.array(v.unknown())),
});

const RulesetListSchema = v.array(v.object({ id: v.number() }));

/** One rule entry inside a GitHub Ruleset. */
export type RulesetRule = v.InferOutput<typeof RulesetRuleSchema>;

/** Normalized subset of a GitHub Ruleset used for drift checking. */
export type RulesetSnapshot = v.InferOutput<typeof RulesetSnapshotSchema>;

const STATUS_SCALAR_PARAMS = ['strict_required_status_checks_policy', 'do_not_enforce_on_create'] as const;

const PR_SCALAR_PARAMS = [
  'required_approving_review_count',
  'dismiss_stale_reviews_on_push',
  'require_code_owner_review',
  'require_last_push_approval',
  'required_review_thread_resolution',
  'require_extra_approval_for_unattributed_changes',
] as const;

function stableJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item: unknown) => stableJson(item)).join(',')}]`;
  }

  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => `${JSON.stringify(key)}:${stableJson(val)}`);

    return `{${entries.join(',')}}`;
  }

  return JSON.stringify(value);
}

function canonicalList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];

  return values.map((item: unknown) => stableJson(item)).sort();
}

function sortedChecks(rule: RulesetRule | undefined): string[] {
  const raw = rule?.parameters?.['required_status_checks'];

  if (!Array.isArray(raw)) return [];

  return raw
    .map((entry: unknown) => {
      const check = v.parse(RulesetCheckSchema, entry);
      const integration = check.integration_id ?? null;

      return `${check.context} (integration_id=${String(integration)})`;
    })
    .sort();
}

function sortedStrings(values: unknown): string[] {
  if (!Array.isArray(values)) return [];

  return values.map((item: unknown) => String(item)).sort();
}

function compareScalarParams(
  label: string,
  expParams: Record<string, unknown> | undefined,
  liveParams: Record<string, unknown> | undefined,
  keys: readonly string[],
  drift: string[],
): void {
  for (const key of keys) {
    const expectedValue = expParams?.[key];
    const liveValue = liveParams?.[key];

    if (expectedValue !== undefined && expectedValue !== liveValue) {
      drift.push(`${label}: ${key} expected ${stableJson(expectedValue)}, got ${stableJson(liveValue)}`);
    }
  }
}

function compareOneRuleset(expected: RulesetSnapshot, live: RulesetSnapshot | undefined): string[] {
  const label = expected.name;

  if (!live) return [`${label}: missing live ruleset`];

  const drift: string[] = [];

  if (live.target !== expected.target) {
    drift.push(`${label}: target expected "${expected.target}", got "${live.target}"`);
  }

  if (live.enforcement !== expected.enforcement) {
    drift.push(`${label}: enforcement expected "${expected.enforcement}", got "${live.enforcement}"`);
  }

  const expInclude = sortedStrings(expected.conditions?.ref_name?.include);
  const liveInclude = sortedStrings(live.conditions?.ref_name?.include);

  if (JSON.stringify(expInclude) !== JSON.stringify(liveInclude)) {
    drift.push(`${label}: include refs expected [${expInclude.join(', ')}], got [${liveInclude.join(', ')}]`);
  }

  const expExclude = sortedStrings(expected.conditions?.ref_name?.exclude);
  const liveExclude = sortedStrings(live.conditions?.ref_name?.exclude);

  if (JSON.stringify(expExclude) !== JSON.stringify(liveExclude)) {
    drift.push(`${label}: exclude refs expected [${expExclude.join(', ')}], got [${liveExclude.join(', ')}]`);
  }

  const expBypass = canonicalList(expected.bypass_actors);
  const liveBypass = canonicalList(live.bypass_actors);

  if (JSON.stringify(expBypass) !== JSON.stringify(liveBypass)) {
    drift.push(`${label}: bypass_actors expected [${expBypass.join(', ')}], got [${liveBypass.join(', ')}]`);
  }

  const expByType = new Map(expected.rules.map((rule) => [rule.type, rule]));
  const liveByType = new Map(live.rules.map((rule) => [rule.type, rule]));

  for (const type of liveByType.keys()) {
    if (!expByType.has(type)) {
      drift.push(`${label}: unexpected live rule "${type}"`);
    }
  }

  for (const type of expByType.keys()) {
    if (!liveByType.has(type)) {
      drift.push(`${label}: missing live rule "${type}"`);
    }
  }

  const expStatus = expByType.get('required_status_checks');
  const liveStatus = liveByType.get('required_status_checks');

  if (expStatus && liveStatus) {
    compareScalarParams(label, expStatus.parameters, liveStatus.parameters, STATUS_SCALAR_PARAMS, drift);

    const expChecks = sortedChecks(expStatus);
    const liveChecks = sortedChecks(liveStatus);

    for (const check of expChecks) {
      if (!liveChecks.includes(check)) {
        drift.push(`${label}: missing required check "${check}"`);
      }
    }

    for (const check of liveChecks) {
      if (!expChecks.includes(check)) {
        drift.push(`${label}: unexpected required check "${check}"`);
      }
    }
  }

  const expPr = expByType.get('pull_request');
  const livePr = liveByType.get('pull_request');

  if (expPr && livePr) {
    compareScalarParams(label, expPr.parameters, livePr.parameters, PR_SCALAR_PARAMS, drift);

    const expReviewers = expPr.parameters?.['required_reviewers'];

    if (expReviewers !== undefined) {
      const expCanonical = canonicalList(expReviewers);
      const liveCanonical = canonicalList(livePr.parameters?.['required_reviewers']);

      if (JSON.stringify(expCanonical) !== JSON.stringify(liveCanonical)) {
        drift.push(
          `${label}: required_reviewers expected [${expCanonical.join(', ')}], got [${liveCanonical.join(', ')}]`,
        );
      }
    }

    const expMethods = sortedStrings(expPr.parameters?.['allowed_merge_methods']);
    const liveMethods = sortedStrings(livePr.parameters?.['allowed_merge_methods']);

    if (JSON.stringify(expMethods) !== JSON.stringify(liveMethods)) {
      drift.push(
        `${label}: allowed_merge_methods expected [${expMethods.join(', ')}], got [${liveMethods.join(', ')}]`,
      );
    }
  }

  return drift;
}

/** Compare expected ruleset snapshots against live GitHub rulesets, returning human-readable drift messages. */
export function compareRulesets(expected: readonly RulesetSnapshot[], live: readonly RulesetSnapshot[]): string[] {
  const drift: string[] = [];
  const expectedNames = new Set(expected.map((ruleset) => ruleset.name));
  const protectedRefs = new Set(expected.flatMap((ruleset) => ruleset.conditions?.ref_name?.include ?? []));
  const liveByName = new Map<string, RulesetSnapshot>();
  const duplicateNames = new Set<string>();

  for (const ruleset of live) {
    if (liveByName.has(ruleset.name)) {
      duplicateNames.add(ruleset.name);
      drift.push(`${ruleset.name}: duplicate live ruleset name`);
    } else {
      liveByName.set(ruleset.name, ruleset);
    }

    if (!expectedNames.has(ruleset.name)) {
      const overlapping = (ruleset.conditions?.ref_name?.include ?? []).filter((ref) => protectedRefs.has(ref));

      if (overlapping.length > 0) {
        drift.push(`${ruleset.name}: unexpected live ruleset targeting protected ref [${overlapping.join(', ')}]`);
      }
    }
  }

  for (const exp of expected) {
    if (!duplicateNames.has(exp.name)) {
      drift.push(...compareOneRuleset(exp, liveByName.get(exp.name)));
    }
  }

  return drift;
}

function readSnapshot(name: 'dev' | 'main'): RulesetSnapshot {
  const path = join(ROOT, '.github', 'branch-protection', `${name}.json`);

  return v.parse(RulesetSnapshotSchema, JSON.parse(readFileSync(path, 'utf8')));
}

function fetchLiveRulesets(): RulesetSnapshot[] {
  const listRaw = execFileSync('gh', ['api', 'repos/:owner/:repo/rulesets'], { encoding: 'utf8' });
  const list = v.parse(RulesetListSchema, JSON.parse(listRaw));

  return list.map(({ id }) => {
    const raw = execFileSync('gh', ['api', `repos/:owner/:repo/rulesets/${String(id)}`], { encoding: 'utf8' });

    return v.parse(RulesetSnapshotSchema, JSON.parse(raw));
  });
}

function main(): void {
  const expected = [readSnapshot('dev'), readSnapshot('main')];
  const live = fetchLiveRulesets();
  const drift = compareRulesets(expected, live);

  if (drift.length === 0) {
    console.log('Rulesets match .github/branch-protection/{dev,main}.json (no drift).');

    return;
  }

  console.error(`Ruleset drift detected (${String(drift.length)}):`);

  for (const line of drift) {
    console.error(`  - ${line}`);
  }

  process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main();
}
