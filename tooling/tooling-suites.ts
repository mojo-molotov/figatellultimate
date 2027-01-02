/**
 * Disjoint partition of the repository's tooling Vitest tests into six focused Turborepo suites so changes in one
 * surface (docs/skills, example app, GitHub workflows, packages, or pure tooling units) only invalidate the suites
 * that actually read those files.
 *
 *     node tooling/tooling-suites.ts <unit|github|docs-skills|example|packages|repo>
 *
 * Key design decisions:
 *     - Single source of truth: both `package.json` scripts and `tooling/__tests__/github-actions.test.ts` read
 *       `TOOLING_SUITES` here, while `vitest.config.ts` keeps the single `tooling` project intact for ad-hoc runs.
 *     - Invokes Vitest directly through `process.execPath` (`node_modules/vitest/vitest.mjs`) without a shell so
 *       argument forwarding stays identical across Linux, macOS, and Windows.
 *
 * Invariants, checked by `__tests__/github-actions.test.ts`:
 *     - Every tooling test file (excluding `codeql`, `conformance`, `lab`, and `cli` families) belongs to exactly one
 *       suite in `TOOLING_SUITES`.
 *     - Each suite's external repo-root reads are covered by its `//#test:tooling:<suite>` entry in `turbo.json`.
 */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import process from 'node:process';

/** All six disjoint tooling test suites, keyed by their `test:tooling:<suite>` suffix. */
export const TOOLING_SUITES: Readonly<Record<string, readonly string[]>> = {
  unit: [
    'tooling/__tests__/agent-guard-mod.test.ts',
    'tooling/__tests__/agent-guard.test.ts',
    'tooling/__tests__/api-diff.test.ts',
    'tooling/__tests__/api-reference.test.ts',
    'tooling/__tests__/article-calibration.test.ts',
    'tooling/__tests__/batch-preflight.test.ts',
    'tooling/__tests__/branches.test.ts',
    'tooling/__tests__/break-code.test.ts',
    'tooling/__tests__/bug-report.test.ts',
    'tooling/__tests__/bulk-issues-cli.test.ts',
    'tooling/__tests__/bulk-issues.test.ts',
    'tooling/__tests__/bundle-size.test.ts',
    'tooling/__tests__/canonical-hreflang.test.ts',
    'tooling/__tests__/check-external-links.test.ts',
    'tooling/__tests__/codeql.test.ts',
    'tooling/__tests__/commit-safe.test.ts',
    'tooling/__tests__/content-lint.test.ts',
    'tooling/__tests__/coverage-summary.test.ts',
    'tooling/__tests__/css-bundle.test.ts',
    'tooling/__tests__/dashboards.test.ts',
    'tooling/__tests__/dependency-graphs.test.ts',
    'tooling/__tests__/doctor.test.ts',
    'tooling/__tests__/evidence-check.test.ts',
    'tooling/__tests__/flaky-tests.test.ts',
    'tooling/__tests__/generate-favicons.test.ts',
    'tooling/__tests__/git-hooks.test.ts',
    'tooling/__tests__/gitflow-report.test.ts',
    'tooling/__tests__/graph-snapshots.test.ts',
    'tooling/__tests__/history-recovery.test.ts',
    'tooling/__tests__/issue-audit.test.ts',
    'tooling/__tests__/issue-readiness.test.ts',
    'tooling/__tests__/issue-settle.test.ts',
    'tooling/__tests__/issue-template-review.test.ts',
    'tooling/__tests__/license-check.test.ts',
    'tooling/__tests__/licenses.test.ts',
    'tooling/__tests__/lighthouse-history.test.ts',
    'tooling/__tests__/link-check-cache.test.ts',
    'tooling/__tests__/load-report.test.ts',
    'tooling/__tests__/macos-local-proof.test.ts',
    'tooling/__tests__/missing-translations.test.ts',
    'tooling/__tests__/nothing-read.test.ts',
    'tooling/__tests__/ocarina-run.test.ts',
    'tooling/__tests__/package-report.test.ts',
    'tooling/__tests__/pr-trust.test.ts',
    'tooling/__tests__/project-audit.test.ts',
    'tooling/__tests__/project-fields.test.ts',
    'tooling/__tests__/project-health.test.ts',
    'tooling/__tests__/project-link-check.test.ts',
    'tooling/__tests__/project-move.test.ts',
    'tooling/__tests__/project-tree.test.ts',
    'tooling/__tests__/report-motion.test.ts',
    'tooling/__tests__/reports-freshness.test.ts',
    'tooling/__tests__/reports-links.test.ts',
    'tooling/__tests__/roadmap.test.ts',
    'tooling/__tests__/rulesets-check.test.ts',
    'tooling/__tests__/sbom.test.ts',
    'tooling/__tests__/semgrep.test.ts',
    'tooling/__tests__/session-start.test.ts',
    'tooling/__tests__/sessions.test.ts',
    'tooling/__tests__/similarity-check.test.ts',
    'tooling/__tests__/skill-eval.test.ts',
    'tooling/__tests__/smells.test.ts',
    'tooling/__tests__/styling-breaks.test.ts',
    'tooling/__tests__/todo-reconcile.test.ts',
    'tooling/__tests__/translations-report.test.ts',
    'tooling/__tests__/vercel-leftovers.test.ts',
    'tooling/__tests__/work-claims.test.ts',
    'tooling/__tests__/zoom-dialog.test.ts',
    'tooling/boundaries/__tests__/browser-tests.test.ts',
    'tooling/boundaries/__tests__/environment.test.ts',
    'tooling/release/__tests__/announce.test.ts',
    'tooling/release/__tests__/verify-published.test.ts',
  ],
  github: [
    'tooling/__tests__/github-actions.test.ts',
    'tooling/__tests__/new-packages.test.ts',
    'tooling/__tests__/reports-index.test.ts',
    'tooling/__tests__/reports-publish.test.ts',
    'tooling/__tests__/train.test.ts',
    'tooling/__tests__/train-notice.test.ts',
    'tooling/__tests__/wait-pages-artifact.test.ts',
  ],
  'docs-skills': [
    'tooling/__tests__/gitflow.test.ts',
    'tooling/__tests__/llms-wiki.test.ts',
    'tooling/__tests__/main-merge.test.ts',
    'tooling/__tests__/slop-scan.test.ts',
    'tooling/__tests__/supported-versions.test.ts',
    'tooling/__tests__/todo-check.test.ts',
    'tooling/__tests__/train-merge.test.ts',
  ],
  example: [
    'tooling/__tests__/corsicamons.test.ts',
    'tooling/__tests__/example-browse.test.ts',
    'tooling/__tests__/example-report.test.ts',
    'tooling/__tests__/french-typography.test.ts',
    'tooling/__tests__/home-ai-chat.test.ts',
    'tooling/__tests__/home-ai-ready.test.ts',
    'tooling/__tests__/home-bgm.test.ts',
    'tooling/__tests__/home-cards.test.ts',
    'tooling/__tests__/home-cta-stage.test.ts',
    'tooling/__tests__/home-dialogue-rail.test.ts',
    'tooling/__tests__/home-dialogue.test.ts',
    'tooling/__tests__/home-finale.test.ts',
    'tooling/__tests__/iphone.test.ts',
    'tooling/__tests__/strollers.test.ts',
  ],
  packages: [
    'tooling/__tests__/american-spelling.test.ts',
    'tooling/__tests__/benchmarks.test.ts',
    'tooling/__tests__/coverage-config.test.ts',
    'tooling/__tests__/diagnostics-docs.test.ts',
    'tooling/__tests__/docs.test.ts',
    'tooling/__tests__/example-docs.test.ts',
    'tooling/__tests__/home-prompts.test.ts',
    'tooling/__tests__/home-tv.test.ts',
    'tooling/__tests__/journey-steps.test.ts',
    'tooling/__tests__/installs.test.ts',
    'tooling/__tests__/popups.test.ts',
    'tooling/__tests__/readmes.test.ts',
    'tooling/__tests__/route-files.test.ts',
    'tooling/__tests__/skills.test.ts',
    'tooling/__tests__/slots.test.ts',
    'tooling/__tests__/sources.test.ts',
    'tooling/__tests__/timeouts.test.ts',
    'tooling/boundaries/__tests__/boundaries.test.ts',
    'tooling/boundaries/__tests__/own-handlers.test.ts',
  ],
  repo: [
    'tooling/__tests__/agent-code.test.ts',
    'tooling/__tests__/agent-file-rules.test.ts',
    'tooling/__tests__/file-trees.test.ts',
    'tooling/__tests__/pr-labels.test.ts',
    'tooling/__tests__/repeated-mistakes.test.ts',
    'tooling/__tests__/repo-skills.test.ts',
    'tooling/__tests__/workspace.test.ts',
  ],
};

/** Ordered names of all tooling test suites. */
export const TOOLING_SUITE_NAMES: readonly string[] = Object.keys(TOOLING_SUITES);

if (import.meta.main) {
  const [suite, ...extra] = process.argv.slice(2);
  const files = suite !== undefined && Object.hasOwn(TOOLING_SUITES, suite) ? TOOLING_SUITES[suite] : undefined;

  if (files === undefined) {
    process.stderr.write(`Usage: node tooling/tooling-suites.ts <${TOOLING_SUITE_NAMES.join('|')}>\n`);
    process.exitCode = 2;
  } else {
    const root = join(import.meta.dirname, '..');
    const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');

    const result = spawnSync(process.execPath, [vitest, 'run', '--project', 'tooling', ...files, ...extra], {
      cwd: root,
      stdio: 'inherit',
    });

    if (result.error !== undefined) {
      process.stderr.write(`vitest failed to start: ${result.error.message}\n`);
      process.exitCode = 1;
    } else {
      process.exitCode = result.status ?? 1;
    }
  }
}
