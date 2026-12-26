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
 *     - Flags missing rulesets, enforcement mismatches, bypass actor drift, extra/missing rules (including
 *       `required_linear_history`), strict policy drift, and unpinned or missing required status checks.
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

  const expBypass = JSON.stringify(expected.bypass_actors ?? []);
  const liveBypass = JSON.stringify(live.bypass_actors ?? []);

  if (expBypass !== liveBypass) {
    drift.push(`${label}: bypass_actors expected ${expBypass}, got ${liveBypass}`);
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
    const expStrict = expStatus.parameters?.['strict_required_status_checks_policy'];
    const liveStrict = liveStatus.parameters?.['strict_required_status_checks_policy'];

    if (expStrict !== liveStrict) {
      drift.push(
        `${label}: strict_required_status_checks_policy expected ${String(expStrict)}, got ${String(liveStrict)}`,
      );
    }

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
    const expApprovals = expPr.parameters?.['required_approving_review_count'];
    const liveApprovals = livePr.parameters?.['required_approving_review_count'];

    if (expApprovals !== liveApprovals) {
      drift.push(
        `${label}: required_approving_review_count expected ${String(expApprovals)}, got ${String(liveApprovals)}`,
      );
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
  const liveByName = new Map(live.map((ruleset) => [ruleset.name, ruleset]));

  return expected.flatMap((exp) => compareOneRuleset(exp, liveByName.get(exp.name)));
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
