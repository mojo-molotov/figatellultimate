/**
 * What CodeQL found, rule by rule, read from its SARIF files: the security report shows each rule as a test.
 *
 *     codeql-action/analyze ──> *.sarif ──> codeqlRules ──> one test per rule (`__tests__/alerts.codeql.test.ts`)
 *                           └─> GitHub's Security tab: each alert, its file and its line
 *
 * Key design decisions:
 *     - A number of alerts per rule, never where they are: the report is public, the Security tab is not. A hole is
 *       fixed before it is shown.
 *     - Read here rather than converted by a tool: the SARIF format is plain JSON, and three fields of it are enough.
 *
 * Invariants, checked by `__tests__/codeql.test.ts`:
 *     - Every rule CodeQL ran is listed, those without an alert included; a suppressed alert is not counted.
 *
 * Limitations:
 *     - An alert dismissed on GitHub is still in the next SARIF: it is suppressed in the code, by a comment with its
 *       reason, or fixed.
 */
import * as v from 'valibot';

const Rule = v.object({ id: v.string(), shortDescription: v.optional(v.object({ text: v.string() })) });
const Component = v.object({ rules: v.optional(v.array(Rule), []) });

const Sarif = v.object({
  runs: v.array(
    v.object({
      tool: v.object({ driver: Component, extensions: v.optional(v.array(Component), []) }),
      results: v.optional(
        v.array(v.object({ ruleId: v.string(), suppressions: v.optional(v.array(v.unknown()), []) })),
        [],
      ),
    }),
  ),
});

/** A rule CodeQL ran. */
export interface CodeqlRule {
  /** `js/xss`, `actions/untrusted-checkout`. */
  readonly id: string;
  readonly description: string;
  readonly alerts: number;
}

/**
 * The rules of CodeQL's results, with their number of alerts.
 *
 * @param files - The SARIF files, parsed, one per language.
 * @returns Every rule, sorted by id.
 * @throws When a file is not CodeQL's SARIF.
 *
 * @example
 * codeqlRules([JSON.parse(readFileSync('javascript.sarif', 'utf8'))]);
 */
export function codeqlRules(files: readonly unknown[]): readonly CodeqlRule[] {
  const runs = files.flatMap((file) => v.parse(Sarif, file).runs);
  const results = runs.flatMap((run) => run.results).filter(({ suppressions }) => suppressions.length === 0);
  const rules = runs.flatMap(({ tool }) => [tool.driver, ...tool.extensions].flatMap((component) => component.rules));
  const descriptions = new Map(rules.map(({ id, shortDescription }) => [id, shortDescription?.text ?? id]));

  return [...descriptions]
    .map(([id, description]) => ({ id, description, alerts: results.filter(({ ruleId }) => ruleId === id).length }))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
}
