/**
 * What CodeQL found, rule by rule: the security report shows each rule as a test.
 *
 *     codeql-action/analyze ──> *.sarif: the rules it ran ────────┐
 *                           └─> GitHub's Security tab             ├─> codeqlRules ──> one test per rule
 *                                 └─> the alerts still open ──────┘                   (`alerts.codeql.test.ts`)
 *
 * Key design decisions:
 *     - A number of alerts per rule, never where they are: the report is public, the Security tab is not. A hole is
 *       fixed before it is shown.
 *     - The alerts are GitHub's open ones, not the SARIF's results: a false positive is dismissed once in the Security
 *       tab, with its reason, and the report follows. The SARIF gives the rules, which the alerts alone would not.
 *
 * Invariants, checked by `__tests__/codeql.test.ts`:
 *     - Every rule CodeQL ran is listed, those without an alert included, and an alert's rule is never left out.
 */
import * as v from 'valibot';

const Rule = v.object({ id: v.string(), shortDescription: v.optional(v.object({ text: v.string() })) });
const Component = v.object({ rules: v.optional(v.array(Rule), []) });

const Sarif = v.object({
  runs: v.array(v.object({ tool: v.object({ driver: Component, extensions: v.optional(v.array(Component), []) }) })),
});

/** A rule CodeQL ran. */
export interface CodeqlRule {
  /** `js/xss`, `actions/untrusted-checkout`. */
  readonly id: string;
  readonly description: string;
  readonly alerts: number;
}

/**
 * The rules CodeQL ran, with their number of open alerts.
 *
 * @param files - The SARIF files, parsed, one per language.
 * @param alerts - The rule of each open alert, once per alert.
 * @returns Every rule, sorted by id.
 * @throws When a file is not CodeQL's SARIF.
 *
 * @example
 * codeqlRules([JSON.parse(readFileSync('javascript.sarif', 'utf8'))], ['js/xss']); // js/xss: 1 alert, the others: 0
 */
export function codeqlRules(files: readonly unknown[], alerts: readonly string[]): readonly CodeqlRule[] {
  const runs = files.flatMap((file) => v.parse(Sarif, file).runs);
  const rules = runs.flatMap(({ tool }) => [tool.driver, ...tool.extensions].flatMap((component) => component.rules));

  const descriptions = new Map([
    ...alerts.map((id) => [id, id] as const),
    ...rules.map(({ id, shortDescription }) => [id, shortDescription?.text ?? id] as const),
  ]);

  return [...descriptions]
    .map(([id, description]) => ({ id, description, alerts: alerts.filter((alert) => alert === id).length }))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
}
