import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, matchesGlob, relative } from 'node:path';

import ts from 'typescript';
import * as v from 'valibot';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';

import { FULL_MATRIX, isPlatformSensitive, LIGHT_MATRIX, selectCiMatrix } from '../ci-matrix.ts';
import { diagnostics, verifyInstalled, withCandidates } from '../release/candidate-site.mts';
import { TOOLING_SUITE_NAMES, TOOLING_SUITES } from '../tooling-suites.ts';

const ROOT = join(import.meta.dirname, '..', '..');

/** Every workflow and composite action file under `.github/`. */
const files = readdirSync(join(ROOT, '.github'), { recursive: true, encoding: 'utf8' })
  .filter((path) => /\.ya?ml$/.test(path))
  .map((path) => join(ROOT, '.github', path));

/** Every `uses:` of those files, where it is and what follows it on its line. */
const uses = files.flatMap((file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .flatMap((line, index) => {
      const match = /^\s*(?:-\s+)?uses:\s*(\S+)(.*)$/.exec(line);

      return match === null
        ? []
        : [{ at: `${relative(ROOT, file)}:${String(index + 1)}`, action: match[1] ?? '', rest: match[2] ?? '' }];
    }),
);

/** A reference GitHub cannot move: a full commit SHA, its version beside it in a comment. */
const PINNED = /^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/;
const VERSION_COMMENT = /^\s+#\s*v\d+\.\d+\.\d+\s*$/;

/** The actions allowed, ours aside. GitHub's own are named one by one, since one of them calls a model. A new one is added once known to call no agent nor model. */
const ALLOWED_ACTIONS: readonly string[] = [
  'actions/cache',
  'actions/checkout',
  'actions/configure-pages',
  'actions/deploy-pages',
  'actions/download-artifact',
  'actions/setup-node',
  'actions/setup-python',
  'actions/upload-artifact',
  'actions/upload-pages-artifact',
  'changesets/action',
  'docker/login-action',
  'github/codeql-action',
  'pnpm/action-setup',
  'SocketDev/action',
  'vercel/setup-turborepo-remote-cache-action',
];

/** An agent, a model or its key, in a workflow or a script it can call; `models:` is the right to GitHub's own. */
const AGENT =
  /(?<![\w.-])(?:claude|codex|gemini|copilot|grok|cursor-agent|aider|opencode|goose|ollama|llm)(?![\w./]*\.md)\b|anthropic|openai|openrouter|coderabbit|generativelanguage|@google\/gemini|(?:AI|GEMINI|CLAUDE|MISTRAL|GROQ|DEEPSEEK|LLM)_(?:API_)?KEY|\bmodels:\s*(?:read|write)\b/im;

const TURBO = v.object({
  tasks: v.record(
    v.string(),
    v.object({ inputs: v.optional(v.array(v.string())), outputs: v.optional(v.array(v.string())) }),
  ),
});

const MANIFEST = v.object({ name: v.string(), scripts: v.record(v.string(), v.string()) });

const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

/** What the packages' tests import or join from their folder outside their own package, by path from the root. */
const outsideReads = (): { readonly name: string; readonly path: string }[] =>
  readdirSync(join(ROOT, 'packages')).flatMap((folder) => {
    const { name } = v.parse(MANIFEST, JSON.parse(read(`packages/${folder}/package.json`)));

    return readdirSync(join(ROOT, 'packages', folder, 'src'), { recursive: true, encoding: 'utf8' })
      .filter((path) => /__tests__.*\.tsx?$/.test(path))
      .flatMap((path) => {
        const file = join(ROOT, 'packages', folder, 'src', path);
        const source = readFileSync(file, 'utf8');

        const joined = [...source.matchAll(/join\(\s*import\.meta\.dirname,((?:\s*'[^']+',?)+)\s*\)/g)].map(
          ([, parts = '']) => [...parts.matchAll(/'([^']+)'/g)].map(([, part = '']) => part).join('/'),
        );

        const imported = [...source.matchAll(/from '(\.\.\/[^']+)'/g)].map(([, target = '']) =>
          target.replace(/\.js$/, '.ts'),
        );

        return [...joined, ...imported].map((target) =>
          relative(ROOT, join(dirname(file), target)).replaceAll('\\', '/'),
        );
      })
      .filter((path) => path !== '' && path !== `packages/${folder}` && !path.startsWith(`packages/${folder}/`))
      .map((path) => ({ name, path }));
  });

describe('GitHub Actions', () => {
  it('reads the workflows and their actions', () => {
    // Precondition: the files were found and their steps read.
    expect(files.length).toBeGreaterThan(1);
    expect(uses.length).toBeGreaterThan(1);
  });

  it('bounds job duration and artifact retention and propagates download failures', () => {
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      const path = relative(ROOT, file);

      for (const job of text.split(/^ {2}[\w-]+:\n/m)) {
        if (/^ {4}runs-on:/m.test(job)) expect(job, path).toMatch(/^ {4}timeout-minutes: [1-9]\d*$/m);
      }

      for (const step of text.split(/^ {6}- /m)) {
        if (step.includes('uses: actions/upload-artifact@')) expect(step, path).toMatch(/retention-days: [1-9]\d*/);

        if (step.includes('uses: actions/download-artifact@'))
          expect(step, path).not.toContain('continue-on-error: true');
      }
    }
  });

  it('names every shell step instead of showing its first command as its label', () => {
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), relative(ROOT, file)).not.toMatch(/^\s+- run:/m);
    }
  });

  it('fails a step when any command of a pipe fails: by default GitHub keeps the status of the last one', () => {
    const silent = files.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/^( +)- .*\n(?:(?:\1 {2}.*)?\n)*/gm)].flatMap(([step]) => {
        const script = /^ +(?:- )?run:(?: [|>][+-]?$)?([\s\S]*)/m.exec(step)?.[1]?.replaceAll('||', '') ?? '';
        const name = /name: (.*)/.exec(step)?.[1] ?? step;

        // Any `|` counts, one in quotes too: what is asked for is one line, and no shell has to be read. What fails
        // inside `<(…)`, or before `&&` in a loop, is lost whatever the shell: the first is read into a variable, the
        // second takes a line of its own.
        return !/<\(|&& mv /.test(script) && (!script.includes('|') || /pipefail|^ +shell: bash$/m.test(step))
          ? []
          : [`${relative(ROOT, file).replaceAll('\\', '/')}: ${name}`];
      }),
    );

    expect(silent).toEqual([]);
  });

  it('pins every external action to a commit, its version in a comment (supply chain) @allure.label.tag:security', () => {
    const loose = uses
      .filter(({ action }) => !action.startsWith('./'))
      .filter(({ action, rest }) => !PINNED.test(action) || !VERSION_COMMENT.test(rest))
      .map(({ at, action }) => `${at} ${action}`);

    expect(loose).toEqual([]);
  });

  it('never runs an agent nor a model: its actions are all known, and nothing names one @allure.label.tag:security', () => {
    const unknown = uses.filter(
      ({ action }) =>
        !action.startsWith('./') &&
        !ALLOWED_ACTIONS.some((allowed) => action.startsWith(`${allowed}@`) || action.startsWith(`${allowed}/`)),
    );

    expect(unknown).toEqual([]);
    expect(ALLOWED_ACTIONS).not.toContain('actions/ai-inference');

    // Precondition: the pattern sees the usual ways in.
    for (const way of [
      'run: claude -p "review this"',
      'run: npx @openai/codex exec',
      'run: gh copilot suggest',
      'ANTHROPIC_API_KEY: x',
      'run: npx -y @google/gemini-cli -p "review this"',
      'run: npx @github/copilot -p x',
      'permissions: { contents: read, models: read }',
      'run: ./node_modules/.bin/claude',
      'GEMINI_API_KEY: x',
      'XAI_API_KEY: x',
      '      models: read',
    ])
      expect(way).toMatch(AGENT);

    const manifests = ['package.json', 'examples/next/package.json'].concat(
      readdirSync(join(ROOT, 'packages')).map((folder) => `packages/${folder}/package.json`),
    );

    const scripts = manifests.flatMap((path) =>
      Object.entries(v.parse(MANIFEST, JSON.parse(read(path))).scripts).map(([name, run]) => ({
        at: `${path} ${name}`,
        text: run,
      })),
    );

    const lines = files
      .filter((file) => !file.includes('ISSUE_TEMPLATE'))
      .flatMap((file) =>
        readFileSync(file, 'utf8')
          .split('\n')
          .map((text, index) => ({ at: `${relative(ROOT, file)}:${String(index + 1)}`, text })),
      );

    expect([...lines, ...scripts].filter(({ text }) => AGENT.test(text)).map(({ at }) => at)).toEqual([]);
  });

  it('keeps the full example matrix out of pull requests, so its name can read the matrix', () => {
    const weekly = read('.github/workflows/example.yml');
    const pullRequest = read('.github/workflows/example-pr.yml');

    expect(weekly).not.toMatch(/pull_request:/);
    expect(weekly).toContain("format('Example app ({0}{1})', matrix.os,");
    expect(weekly).toContain("os: [ubuntu-latest, windows-latest]\n        cache-components: ['0', '1']");
    expect(weekly).not.toMatch(/exclude:\n\s+- os: windows-latest\n\s+cache-components: '1'/);
    expect(pullRequest).toContain('pull_request:');
    expect(pullRequest).toContain('name: Example app (PR)');
    expect(pullRequest).not.toMatch(/matrix\./);
  });

  it('runs every job of a matrix to its end, whatever another one did: each is an environment of its own', () => {
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      const matrices = source.match(/^\s+matrix:/gm)?.length ?? 0;

      expect(source.match(/^\s+fail-fast: false$/gm)?.length ?? 0, relative(ROOT, file)).toBe(matrices);
    }
  });

  it('never cancels a run of main or dev for a newer commit: only a pull request replaces its older run', () => {
    for (const file of files) {
      expect(readFileSync(file, 'utf8'), relative(ROOT, file)).not.toMatch(/cancel-in-progress: true/);
    }

    // GitHub keeps one pending run per group, a newer one cancelling it: a run of main waiting behind another (a
    // rerun) was cancelled by the next commit. Outside a pull request, a group per commit.
    expect(readFileSync(join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf8')).toMatch(
      /^concurrency:\n {2}group: ci-\$\{\{ github\.event_name == 'pull_request' && github\.ref \|\| github\.sha \}\}$/m,
    );

    // Each pull request that boards a train pushes to it: without this, every older run goes on to its end.
    const onPullRequests = files.filter((file) => /^ {2}pull_request:/m.test(readFileSync(file, 'utf8')));

    expect(onPullRequests.length).toBeGreaterThan(1);

    // Two runs of the notice for one commit would each find no comment, and each write one.
    expect(readFileSync(join(ROOT, '.github', 'workflows', 'train-notice.yml'), 'utf8')).toMatch(
      /^concurrency:\n {2}group: train-notice-\$\{\{ github\.event\.workflow_run\.head_sha \}\}\n {2}cancel-in-progress: false$/m,
    );

    const reviewWorkflow = readFileSync(join(ROOT, '.github', 'workflows', 'review-answered.yml'), 'utf8');

    const devRuleset: unknown = JSON.parse(
      readFileSync(join(ROOT, '.github', 'branch-protection', 'dev.json'), 'utf8'),
    );

    const mainRuleset: unknown = JSON.parse(
      readFileSync(join(ROOT, '.github', 'branch-protection', 'main.json'), 'utf8'),
    );

    const rulesOf = (snapshot: unknown): unknown[] => {
      const rules: unknown = Reflect.get(Object(snapshot), 'rules');

      return Array.isArray(rules) ? rules : [];
    };

    const statusRuleOf = (snapshot: unknown): unknown =>
      rulesOf(snapshot).find((rule) => Reflect.get(Object(rule), 'type') === 'required_status_checks');

    const hasLinearHistory = (snapshot: unknown): boolean =>
      rulesOf(snapshot).some((rule) => Reflect.get(Object(rule), 'type') === 'required_linear_history');

    const devParams: unknown = Reflect.get(Object(statusRuleOf(devRuleset)), 'parameters');
    const mainParams: unknown = Reflect.get(Object(statusRuleOf(mainRuleset)), 'parameters');

    expect(reviewWorkflow).toMatch(/^ {4}name: Review answered$/m);
    // A contribution from a fork's own `main` is no train: this check can only fail on it.
    expect(reviewWorkflow).toContain('github.event.pull_request.head.repo.full_name == github.repository');
    expect(reviewWorkflow).toContain(
      'types: [opened, edited, synchronize, reopened, ready_for_review, assigned, unassigned]',
    );
    // Draft-skipped events must not share a concurrency group with live ready runs (a stale edited payload can arrive
    // after ready_for_review and cancel it, leaving the required check skipped).
    expect(reviewWorkflow).toMatch(
      /^concurrency:\n {2}group: review-answered-\$\{\{ github\.ref \}\}-\$\{\{ github\.event\.pull_request\.draft && 'draft' \|\| 'ready' \}\}\n {2}cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}$/m,
    );
    expect(reviewWorkflow).toContain("github.event.pull_request.state == 'open'");
    expect(reviewWorkflow).toContain('github.event.pull_request.draft == false');
    expect(reviewWorkflow).toContain('node tooling/train-merge.ts --check "$PR_NUMBER"');
    expect(reviewWorkflow).toContain('ref: dev');
    expect(reviewWorkflow).not.toMatch(/^\s*issue_comment:/m);
    expect(reviewWorkflow).not.toMatch(/^\s*checks:\s*write/m);
    expect(reviewWorkflow).toMatch(/creating, editing, or deleting a general PR comment/i);
    expect(reviewWorkflow).toContain('node tooling/train-merge.ts <n>');

    const trainGuide = readFileSync(join(ROOT, '.claude', 'skills', 'gitflow', 'references', 'train.md'), 'utf8');

    expect(trainGuide).toMatch(/creating, editing, or deleting a general PR comment \(`issue_comment`\)/i);
    expect(Reflect.get(Object(devRuleset), 'enforcement')).toBe('active');
    expect(Reflect.get(Object(devRuleset), 'bypass_actors')).toEqual([]);
    expect(hasLinearHistory(devRuleset)).toBe(false);
    expect(Reflect.get(Object(devParams), 'strict_required_status_checks_policy')).toBe(true);
    expect(Reflect.get(Object(devParams), 'required_status_checks')).toContainEqual({
      context: 'Review answered',
      integration_id: 15368,
    });
    expect(Reflect.get(Object(mainRuleset), 'enforcement')).toBe('active');
    expect(Reflect.get(Object(mainRuleset), 'bypass_actors')).toEqual([]);
    expect(hasLinearHistory(mainRuleset)).toBe(false);
    expect(Reflect.get(Object(mainParams), 'required_status_checks')).toContainEqual({
      context: 'Ready for main',
      integration_id: null,
    });

    for (const file of onPullRequests) {
      expect(readFileSync(file, 'utf8'), relative(ROOT, file)).toMatch(
        /^concurrency:\n {2}group: .*github\.ref.*\n {2}cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}$/m,
      );
    }
  });

  it("keeps every reports branch under GitHub's file limit, and from growing: compressed histories, a size guard, one commit", () => {
    const action = readFileSync(join(ROOT, '.github', 'actions', 'reports-publish', 'action.yml'), 'utf8');
    const publish = readFileSync(join(ROOT, '.github', 'actions', 'reports-publish', 'publish.sh'), 'utf8');

    expect(action).toMatch(/gunzip -c "\$history" > history\.jsonl/);
    expect(action).toMatch(/gzip -9 -c history\.jsonl > "\$history"/);
    expect(publish).toMatch(/-size \+90M/);
    expect(publish).toContain('git checkout -q --orphan "$branch"');
  });

  it('gives each family its own branch and concurrency group, so simultaneous publications never share a ref', () => {
    const action = readFileSync(join(ROOT, '.github', 'actions', 'reports-publish', 'action.yml'), 'utf8');
    const publish = readFileSync(join(ROOT, '.github', 'actions', 'reports-publish', 'publish.sh'), 'utf8');

    const publishers = files.filter((file) =>
      readFileSync(file, 'utf8').includes('uses: ./.github/actions/reports-publish'),
    );

    // Precondition: the workflows publishing a report were found.
    expect(publishers.length).toBeGreaterThanOrEqual(4);

    // A group per family serializes reruns of one report. Different families have different branches and cannot race.
    for (const file of publishers) {
      const source = readFileSync(file, 'utf8');
      const family = /family: ([\w-]+)/.exec(source)?.[1];

      expect(family, relative(ROOT, file)).toBeDefined();
      expect(source, relative(ROOT, file)).toMatch(
        new RegExp(`concurrency:\\n\\s+group: reports/${family ?? ''}\\n\\s+cancel-in-progress: false`),
      );
    }

    const branch = 'BRANCH: reports/${{ inputs.family }}';

    expect(action.split(branch)).toHaveLength(3);
    expect(publish).toContain('branch="$BRANCH"');
    expect(publish).toContain('git push -q --force-with-lease="$branch:$base" "$remote" "$branch"');
  });

  it("keeps Vercel from deploying the reports branches: a vercel.json in the app's folder turns their deployments off", () => {
    const publish = readFileSync(join(ROOT, '.github', 'actions', 'reports-publish', 'publish.sh'), 'utf8');
    const written = /echo '([^']+)' > \.allure-reports\/(\S+)\/vercel\.json/.exec(publish);

    // Vercel builds every pushed branch from the example's folder, its Root Directory, where it reads vercel.json.
    expect(written?.[2]).toBe('examples/next');
    expect(existsSync(join(ROOT, written?.[2] ?? '', 'package.json'))).toBe(true);
    expect(JSON.parse(written?.[1] ?? '{}')).toEqual({ git: { deploymentEnabled: false } });
  });

  it('assembles every family branch and deploys one Pages site, with only the latest deployment waiting', () => {
    const site = readFileSync(join(ROOT, '.github', 'workflows', 'reports-site.yml'), 'utf8');

    const publishers = files.filter((file) =>
      readFileSync(file, 'utf8').includes('uses: ./.github/actions/reports-publish'),
    );

    // Precondition: the workflows publishing a report were found.
    expect(publishers.length).toBeGreaterThanOrEqual(4);

    const expected = publishers.map((file) => /^name: (.+)$/m.exec(readFileSync(file, 'utf8'))?.[1]).sort();

    const declared = /workflows:\s+\[([^\]]+)]/
      .exec(site)?.[1]
      ?.split(',')
      .map((name) => name.trim())
      .filter((name) => name !== '')
      .sort();

    expect(declared).toEqual(expected);
    expect(site).toContain('mapfile -t families');
    expect(site).toContain('.github/workflows/*.yml | sort -u');
    expect(site).toMatch(/\n {2}cancel-in-progress: false/);

    // A run whose job is skipped never takes the place of the deployment that waits: the same condition on both.
    const flat = site.replaceAll(/\s+/g, ' ');
    const deploys = /if: >- \$\{\{ (.+?) \}\}/.exec(flat)?.[1] ?? '';

    expect(deploys).toContain("head_branch == 'dev'");
    expect(deploys).toContain("workflow_run.event == 'workflow_dispatch'");
    const [audit = '', report = ''] = read('.github/workflows/lighthouse.yml').split('\n  report:');

    expect(audit).toContain("(github.ref == 'refs/heads/dev' || github.event_name == 'workflow_dispatch')");
    expect(audit).toContain('node tooling/lighthouse-run.mts');
    expect(report).toContain(
      "if: always() && github.ref == 'refs/heads/dev' && github.repository_visibility != 'private'",
    );
    expect(report).not.toContain('workflow_dispatch');
    expect(flat).toContain(
      `group: >- \${{ (${deploys}) && 'reports-site' || format('reports-site-skipped-{0}', github.run_id) }}`,
    );
    expect(site).toContain('bash .github/actions/reports-publish/assemble.sh "$remote" "${families[@]}"');
    expect(site).toContain('actions/upload-pages-artifact@');

    // GitHub may not list yet the artifact it has just shown: a failed deployment is tried once more, and only the second
    // failure is the run's.
    const [, first = '', second = '', ...others] = site.split(/^(?= {6}- id: (?:deployment|retry)$)/m);

    expect(others).toEqual([]);
    expect(first).toMatch(/^ {8}continue-on-error: true\n {8}uses: actions\/deploy-pages@/m);
    expect(first).toMatch(/^ {8}if: steps\.deployment\.outcome == 'failure'\n {8}run: sleep \d+$/m);
    expect(second).toMatch(/^ {8}if: steps\.deployment\.outcome == 'failure'\n {8}uses: actions\/deploy-pages@/m);
    expect(second).not.toContain('continue-on-error');
    expect(site).toContain('ref: dev');

    // The job that writes the reports holds no other right, whatever the others of its workflow have.
    for (const file of publishers) {
      const source = readFileSync(file, 'utf8');
      const jobs = source.split(/^(?= {2}[\w-]+:\n {4}name: )/m).filter((job) => job.includes('contents: write'));

      expect(jobs, relative(ROOT, file)).toHaveLength(1);
      expect(jobs[0], relative(ROOT, file)).not.toContain('id-token: write');
      expect(source, relative(ROOT, file)).not.toMatch(/pages: write|environment:/);
    }
  });

  it('does not request another changeset from a version pull request, a train or the back-merge of main into dev', () => {
    const ci = read('.github/workflows/ci.yml');
    const changesets = /\n {6}- name: Changesets\n([\s\S]*?)\n {6}- name:/.exec(ci)?.[1] ?? '';

    expect(changesets).toContain("!startsWith(github.event.pull_request.head.ref, 'changeset-release/')");
    // This repository's own main alone: a fork can call its branch the same.
    expect(changesets).toContain(
      "!(github.head_ref == 'main' && github.base_ref == 'dev' && github.event.pull_request.head.repo.full_name == github.repository)",
    );

    // A train's pull requests had both checks one by one, on commits GitHub has squashed since.
    const messages = /\n {6}- name: Conventional commits\n([\s\S]*?)\n\n/.exec(ci)?.[1] ?? '';

    for (const step of [changesets, messages])
      expect(step).toContain("!(startsWith(github.head_ref, 'train/') && github.base_ref == 'dev')");
  });

  it('keeps the dependencies and the pinned actions up to date with Dependabot, its pull requests let through', () => {
    const dependabot = readFileSync(join(ROOT, '.github', 'dependabot.yml'), 'utf8');
    const ci = readFileSync(join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');

    // The packages (pnpm, from the root's lockfile) and the actions, the composite ones included, weekly, each commit a
    // Conventional one.
    expect(dependabot).toMatch(/package-ecosystem: npm\n\s+directory: \/\n\s+schedule:\n\s+interval: weekly/);
    expect(dependabot).toMatch(
      /package-ecosystem: npm\n\s+directory: \/\.github\/actions\/wait-pages-artifact\n\s+schedule:\n\s+interval: weekly/,
    );
    expect(dependabot).toMatch(
      /package-ecosystem: uv\n\s+directory: \/examples\/next\/ocarina\n\s+schedule:\n\s+interval: weekly/,
    );
    expect(dependabot).toMatch(
      /package-ecosystem: github-actions\n\s+directories:\n\s+- \/\n\s+- \/\.github\/actions\/\*/,
    );
    expect(dependabot).toMatch(
      /package-ecosystem: docker\n\s+directories:\n\s+- \/tooling\/conformance\n\s+- \/tooling\/scanners\/\*\n\s+schedule:\n\s+interval: weekly/,
    );
    // A week between a version's release and its proposal, for each of them.
    expect(dependabot.match(/cooldown:\n\s+default-days: 7/g)).toHaveLength(5);
    expect(dependabot.match(/commit-message:\n\s+prefix: (build|ci)\n\s+include: scope/g)).toHaveLength(5);

    // Match the groups to their owner. Moving them to the helper would leave the root lockfile ungrouped.
    const update = v.object({
      'package-ecosystem': v.string(),
      directory: v.optional(v.string()),
      directories: v.optional(v.array(v.string())),
      groups: v.optional(v.unknown()),
    });

    const { updates } = v.parse(v.object({ updates: v.array(update) }), parseYaml(dependabot));
    const grouped = updates.filter((entry) => entry.groups !== undefined);

    expect(grouped).toHaveLength(2);
    expect(grouped).toEqual(
      expect.arrayContaining([
        {
          'package-ecosystem': 'npm',
          directory: '/',
          groups: {
            'dev-updates': {
              'dependency-type': 'development',
              'update-types': ['minor', 'patch'],
              'exclude-patterns': ['playwright'],
            },
            'prod-patch': { 'dependency-type': 'production', 'update-types': ['patch'] },
          },
        },
        {
          'package-ecosystem': 'github-actions',
          directories: ['/', '/.github/actions/*'],
          groups: { actions: { 'update-types': ['minor', 'patch'] } },
        },
      ]),
    );
    // Its pull requests change packages without a changeset (none before the first release), their bodies quote
    // release notes over commitlint's line length: those two checks are skipped for them alone.
    // By the pull request's author, not the run's actor: a commit pushed on one by someone else keeps it Dependabot's.
    expect(
      ci.match(
        /if: github\.event_name == 'pull_request' && github\.event\.pull_request\.user\.login != 'dependabot\[bot\]'/g,
      ),
    ).toHaveLength(2);

    // What they bring is downloaded through Socket's firewall, as for anyone's: before any script, which would install
    // the packages around it.
    const scan = /\n {2}scan:\n([\s\S]*?)\n {2}\w+:\n/.exec(ci)?.[1] ?? '';
    const [first] = /^ +run: .+$/m.exec(scan) ?? [];

    expect(scan).not.toMatch(/^ {4}if:|dependabot\[bot\]/m);
    expect(first).toContain('test ! -e node_modules && sfw pnpm install --frozen-lockfile');

    // Docker Hub's authenticated pulls need no secret where GitHub provides none; the login is then skipped.
    expect(scan).toContain('DOCKERHUB_USERNAME: ${{ secrets.DOCKERHUB_USERNAME }}');
    expect(scan).toContain("if: env.DOCKERHUB_USERNAME != ''");
    expect(scan).toContain('password: ${{ secrets.DOCKERHUB_TOKEN }}');
    const login = scan.indexOf('docker/login-action@');

    expect(login).toBeGreaterThan(0);
    expect(login).toBeLessThan(scan.indexOf('name: Read the code with Semgrep'));
  });

  it("runs Playwright's image pinned by digest, of the repository's playwright release, so that its browsers match", () => {
    const manifest: unknown = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

    const dependencies: unknown =
      typeof manifest === 'object' && manifest !== null ? Reflect.get(manifest, 'devDependencies') : undefined;

    const version: unknown =
      typeof dependencies === 'object' && dependencies !== null ? Reflect.get(dependencies, 'playwright') : undefined;

    // Precondition: the repository's playwright was read.
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);

    const images = files.flatMap((file) => [
      ...readFileSync(file, 'utf8').matchAll(/image: (mcr\.microsoft\.com\/playwright\S*)/g),
    ]);

    // Precondition: the workflows running browsers use it.
    expect(images.length).toBeGreaterThanOrEqual(3);

    for (const [, image] of images) {
      expect(image).toMatch(
        new RegExp(`^mcr\\.microsoft\\.com/playwright:v${String(version)}-[a-z]+@sha256:[0-9a-f]{64}$`),
      );
    }
  });

  it('pins the images of the conformance tests and the scanners by digest, and what they install by commit, digest or version (supply chain) @allure.label.tag:security', () => {
    const folder = join(ROOT, 'tooling');

    const recipes = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) =>
      name.endsWith('Dockerfile'),
    );

    // Precondition: the images were found.
    expect(recipes.length).toBeGreaterThanOrEqual(4);

    for (const recipe of recipes) {
      const source = readFileSync(join(folder, recipe), 'utf8');
      const fetched = [...source.matchAll(/^ADD (.+)$/gm)].map(([, address]) => address ?? '');
      const installed = /^RUN pip install (.+)$/m.exec(source)?.[1]?.split(' ') ?? [];

      expect(source, recipe).toMatch(/^FROM [\w./-]+:[\w.-]+@sha256:[0-9a-f]{64}$/m);
      // A repository by its commit, a file by its digest.
      expect(fetched.filter((one) => !/^\S+#[0-9a-f]{40} |^--checksum=sha256:[0-9a-f]{64} https:/.test(one))).toEqual(
        [],
      );
      expect(installed.filter((part) => !part.startsWith('--') && !/^[\w-]+==[\d.]+$/.test(part))).toEqual([]);
    }

    // The validators' public images use the account's quota too, before any test builds them.
    const conformance = readFileSync(join(ROOT, '.github', 'workflows', 'conformance.yml'), 'utf8');
    const login = conformance.indexOf('docker/login-action@');

    expect(conformance).toContain('username: ${{ secrets.DOCKERHUB_USERNAME }}');
    expect(conformance).toContain('password: ${{ secrets.DOCKERHUB_TOKEN }}');
    expect(login).toBeGreaterThan(0);
    expect(login).toBeLessThan(conformance.indexOf('run: pnpm test:conformance'));
  });

  it('never interpolates untrusted inputs, branch refs, or tokens directly inside run: shell scripts @allure.label.tag:security', () => {
    const violations: string[] = [];

    for (const file of files) {
      const lines = readFileSync(file, 'utf8').split('\n');
      let runIndent: number | undefined;

      for (const [index, line] of lines.entries()) {
        if (runIndent !== undefined) {
          const trimmed = line.trim();
          const indent = line.length - line.trimStart().length;

          if (trimmed !== '' && indent <= runIndent) runIndent = undefined;
        }

        const runMatch = /^(\s*)(?:-\s+)?run:\s*(.*)$/.exec(line);

        if (runMatch !== null) {
          const inline = runMatch[2] ?? '';

          if (/^[|>][+-]?$/.test(inline)) {
            runIndent = (runMatch[1] ?? '').length;
          } else if (/\$\{\{\s*(?:inputs\.|github\.(?:base_ref|head_ref|token|event\.))/.test(inline)) {
            violations.push(`${relative(ROOT, file)}:${String(index + 1)}`);
          }

          continue;
        }

        if (runIndent !== undefined && /\$\{\{\s*(?:inputs\.|github\.(?:base_ref|head_ref|token|event\.))/.test(line)) {
          violations.push(`${relative(ROOT, file)}:${String(index + 1)}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('shares Turborepo’s cache without trusting it: written by main and dev, read by pull requests, one per platform @allure.label.tag:security', () => {
    const ci = readFileSync(join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf8').replaceAll(/\s+/g, ' ');
    const signed = ci.split('uses: vercel/setup-turborepo-remote-cache-action@').length - 1;

    // Nothing main or dev runs comes from the cache: a pull request could not make them pass.
    expect(ci).toContain(
      "TURBO_CACHE: >- ${{ (github.ref == 'refs/heads/main' || github.ref == 'refs/heads/dev') && 'local:rw,remote:w' || 'local:rw,remote:r' }}",
    );
    expect(signed).toBeGreaterThan(0);
    expect(ci.match(/CI_PLATFORM: /g)).toHaveLength(signed);
    expect(ci.match(/id-token: write/g)).toHaveLength(signed);
    expect(readFileSync(join(ROOT, 'turbo.json'), 'utf8')).toContain('"globalEnv": ["CI_PLATFORM"]');
  });

  it('runs every package test through Turborepo’s cache, the coverage included, knowing each file it reads elsewhere', () => {
    const turbo = v.parse(TURBO, ts.parseConfigFileTextToJson('turbo.json', read('turbo.json')).config);
    const { scripts } = v.parse(MANIFEST, JSON.parse(read('package.json')));
    const coverage = turbo.tasks['//#coverage'];

    // `--continue`: a failure of the one never cuts the other short, nor its report.
    const suiteTasks = TOOLING_SUITE_NAMES.map((name) => `test:tooling:${name}`).join(' ');

    expect(scripts['test:coverage']).toBe(`turbo run coverage ${suiteTasks} --continue`);
    expect(scripts['test:tooling']).toBe(`turbo run ${suiteTasks}`);
    expect(coverage?.outputs).toEqual(['coverage/**']);
    expect(turbo.tasks['//#typecheck:root']?.inputs?.length).toBeGreaterThan(0);
    expect(turbo.tasks['typecheck:coverage']).toBeDefined();
    expect(turbo.tasks['figatellultimate-example-next#example:typecheck']?.outputs).toEqual([
      '.figatellultimate/**',
      '.next/types/**',
    ]);

    const ci = read('.github/workflows/ci.yml');
    const testJob = /\n {2}test:\n([\s\S]*?)\n {2}coverage:\n/.exec(ci)?.[1] ?? '';
    const coverageJob = /\n {2}coverage:\n([\s\S]*?)\n {2}report:\n/.exec(ci)?.[1] ?? '';

    expect(testJob).not.toContain('pnpm typecheck');
    expect(testJob).not.toContain('pnpm build');
    expect(testJob).not.toContain('pnpm test:coverage');
    expect(testJob).toContain('needs: plan');
    expect(testJob).toContain('matrix: ${{ fromJson(needs.plan.outputs.test_matrix) }}');
    expect(testJob).toContain('run: pnpm test');
    expect(coverageJob).toContain("ALLURE: '0'");
    expect(ci).toContain('needs: [test, coverage]');
    expect(ci).toContain('run: node tooling/ci-matrix.ts >> "$GITHUB_OUTPUT"');

    // Moving a file out of a platform-sensitive directory into a non-sensitive one must keep the full 4x matrix.
    const renameRepo = mkdtempSync(join(tmpdir(), 'fig-ci-matrix-'));

    try {
      const gitEnv = {
        ...process.env,
        GIT_AUTHOR_NAME: 'Test',
        GIT_AUTHOR_EMAIL: 'test@example.com',
        GIT_COMMITTER_NAME: 'Test',
        GIT_COMMITTER_EMAIL: 'test@example.com',
      };

      execFileSync('git', ['init', '-q'], { cwd: renameRepo, env: gitEnv });
      // Never the developer's key: its agent runs out of memory when the whole gate runs at once.
      execFileSync('git', ['config', 'commit.gpgsign', 'false'], { cwd: renameRepo, env: gitEnv });
      mkdirSync(join(renameRepo, 'tooling'), { recursive: true });
      mkdirSync(join(renameRepo, 'docs'), { recursive: true });
      writeFileSync(join(renameRepo, 'tooling', 'helper.ts'), 'export const value = 1;\n');
      execFileSync('git', ['add', '.'], { cwd: renameRepo, env: gitEnv });
      execFileSync('git', ['commit', '-q', '-m', 'base'], { cwd: renameRepo, env: gitEnv });

      const baseSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: renameRepo, encoding: 'utf8' }).trim();

      execFileSync('git', ['mv', 'tooling/helper.ts', 'docs/helper.ts'], { cwd: renameRepo, env: gitEnv });
      execFileSync('git', ['commit', '-q', '-m', 'rename out of sensitive dir'], { cwd: renameRepo, env: gitEnv });

      const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: renameRepo, encoding: 'utf8' }).trim();

      const planOut = execFileSync(process.execPath, [join(ROOT, 'tooling', 'ci-matrix.ts')], {
        cwd: renameRepo,
        encoding: 'utf8',
        env: {
          ...gitEnv,
          EVENT_NAME: 'pull_request',
          HEAD_REF: 'feature/move-helper',
          BASE_REF: 'dev',
          BASE_SHA: baseSha,
          HEAD_SHA: headSha,
        },
      });

      expect(planOut).toContain('full_matrix=true');
    } finally {
      rmSync(renameRepo, { recursive: true, force: true });
    }

    // Fail-closed matrix gating: only verified non-platform-sensitive feature/fix/wagon PRs targeting dev or train/*
    // run the 1x cell; every other event, branch, base, author, diff error, or sensitive path runs the 4x matrix.
    const fullCases = [
      { eventName: 'push', headRef: 'dev', baseRef: 'dev', changedFiles: ['docs/README.md'] },
      { eventName: 'pull_request', headRef: 'train/2026-12-25', baseRef: 'dev', changedFiles: ['docs/README.md'] },
      { eventName: 'pull_request', headRef: 'batch/2026-12-25', baseRef: 'main', changedFiles: ['docs/README.md'] },
      { eventName: 'pull_request', headRef: 'hotfix/urgent', baseRef: 'main', changedFiles: ['docs/README.md'] },
      { eventName: 'pull_request', headRef: 'release/1.0.0', baseRef: 'main', changedFiles: ['docs/README.md'] },
      { eventName: 'pull_request', headRef: 'feature/docs', baseRef: 'main', changedFiles: ['docs/README.md'] },
      { eventName: 'pull_request', headRef: 'feature/docs', baseRef: undefined, changedFiles: ['docs/README.md'] },
      {
        eventName: 'pull_request',
        headRef: 'feature/docs',
        baseRef: 'dev',
        prAuthor: 'dependabot[bot]',
        changedFiles: ['docs/README.md'],
      },
      { eventName: 'pull_request', headRef: 'feature/docs', baseRef: 'dev', changedFiles: undefined },
      { eventName: 'pull_request', headRef: 'feature/docs', baseRef: 'dev', changedFiles: [] },
      { eventName: 'pull_request', headRef: 'feature/docs', baseRef: 'dev', changedFiles: ['tooling/train.ts'] },
    ];

    for (const input of fullCases) expect(selectCiMatrix(input)).toEqual({ fullMatrix: true, include: FULL_MATRIX });

    for (const sensitive of [
      '',
      'tooling\\train.ts',
      'packages/cli/src/index.ts',
      'packages/codegen/src/index.ts',
      'packages/next16/src/config.ts',
      'packages/messages/src/index.ts',
      '.github/workflows/ci.yml',
      '.gitattributes',
      '.node-version',
    ]) {
      expect(isPlatformSensitive(sensitive), sensitive).toBe(true);
    }

    for (const light of [
      {
        eventName: 'pull_request',
        headRef: 'feature/ui-polish',
        baseRef: 'dev',
        changedFiles: ['packages/ui/src/button.tsx', 'docs/README.md'],
      },
      {
        eventName: 'pull_request',
        headRef: 'wagon/fix-docs',
        baseRef: 'train/2026-12-25',
        changedFiles: ['docs/README.md'],
      },
    ]) {
      expect(selectCiMatrix(light)).toEqual({ fullMatrix: false, include: LIGHT_MATRIX });
    }

    const readers = outsideReads();

    const covers = (inputs: readonly string[] | undefined, path: string): boolean =>
      (inputs ?? []).some((input) => {
        const glob = input.replace('$TURBO_ROOT$/', '');

        return matchesGlob(path, glob) || matchesGlob(`${path}/file`, glob);
      });

    const config = ts.readConfigFile(join(ROOT, 'tsconfig.check.json'), (path) => ts.sys.readFile(path));
    const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, ROOT);
    const program = ts.createProgram(parsed.fileNames, parsed.options);

    const sources = program
      .getSourceFiles()
      .map((file) => relative(ROOT, file.fileName).replaceAll('\\', '/'))
      .filter((path) => !path.startsWith('../') && !path.split('/').includes('node_modules'));

    const inputsRoot = turbo.tasks['//#typecheck:root']?.inputs ?? [];

    expect(sources).toContain('examples/next/scripts/browse-anchor.ts');
    expect(
      sources.filter(
        (path) =>
          !covers(inputsRoot, path) ||
          inputsRoot.some((input) => input.startsWith('!') && matchesGlob(path, input.slice(1))),
      ),
    ).toEqual([]);
    expect(covers(turbo.tasks['//#test:tooling:repo']?.inputs, '.changeset/sample.md')).toBe(true);

    // Complete, disjoint partition of all tooling tests across the 6 Turbo suites.
    const discovered = readdirSync(join(ROOT, 'tooling'), { recursive: true, encoding: 'utf8' })
      .map((path) => `tooling/${path.replaceAll('\\', '/')}`)
      .filter(
        (path) => /\.test(?:-d)?\.tsx?$/.test(path) && !/\.(?:codeql|conformance|lab|cli)\.test\.tsx?$/.test(path),
      )
      .sort();

    const assigned = TOOLING_SUITE_NAMES.flatMap((suite) => TOOLING_SUITES[suite] ?? []);
    const counts = new Map<string, number>();

    for (const file of assigned) counts.set(file, (counts.get(file) ?? 0) + 1);

    expect([...counts.entries()].filter(([, count]) => count > 1)).toEqual([]);
    expect([...new Set(assigned)].sort()).toEqual(discovered);

    // Verify each suite declares its Turbo inputs, including previously omitted docs/skills/root inputs.
    const githubInputs = turbo.tasks['//#test:tooling:github']?.inputs;
    const docsSkillsInputs = turbo.tasks['//#test:tooling:docs-skills']?.inputs;
    const packagesInputs = turbo.tasks['//#test:tooling:packages']?.inputs;
    const repoInputs = turbo.tasks['//#test:tooling:repo']?.inputs;

    for (const input of [
      'vitest.codeql.config.ts',
      'vitest.conformance.config.ts',
      'eslint.config.ts',
      '.dependency-cruiser.mjs',
      '.dependency-cruiser.example.mjs',
      '.husky/pre-push',
      'turbo.json',
    ]) {
      expect(covers(githubInputs, input), `github:${input}`).toBe(true);
    }

    for (const input of ['.claude/skills/gitflow/SKILL.md', 'docs/README.md', '.ai/wiki/index.md', '.gitignore']) {
      expect(covers(docsSkillsInputs, input), `docs-skills:${input}`).toBe(true);
    }

    for (const input of [
      '.claude/skills/gitflow/SKILL.md',
      '.claude/skills/gitflow/references/pr-triage.md',
      '.claude/rules/dependencies.md',
      '.github/dependabot.yml',
      'SECURITY.md',
      'LICENSE',
    ]) {
      expect(covers(packagesInputs, input), `packages:${input}`).toBe(true);
    }

    for (const input of [
      '.agents/skills.json',
      '.claude/settings.json',
      'CLAUDE.md',
      'AGENTS.md',
      'REVIEW.md',
      'CONTRIBUTING.md',
      'README.md',
      'audit/quality-and-ci.md',
      'tsconfig.check.json',
      'allurerc.mjs',
    ]) {
      expect(covers(repoInputs, input), `repo:${input}`).toBe(true);
    }

    // Static check for literal `join/resolve(ROOT, ...)` paths in tests and transitive relative imports through
    // `tooling/` modules into files outside `tooling/` (dynamic `git ls-files` scans are verified explicitly above).
    const rootJoin = /(?:join|resolve)\(\s*ROOT,\s*('[^']+'(?:\s*,\s*'[^']+')*)\s*\)/g;
    const relativeImport = /\bfrom\s+'(\.\.?\/[^']+)'/g;

    for (const suite of TOOLING_SUITE_NAMES) {
      const inputs = turbo.tasks[`//#test:tooling:${suite}`]?.inputs;

      expect(inputs?.length, `//#test:tooling:${suite}`).toBeGreaterThan(0);

      const visited = new Set<string>();
      const queue = [...(TOOLING_SUITES[suite] ?? [])];

      for (let current = queue.pop(); current !== undefined; current = queue.pop()) {
        if (visited.has(current) || !existsSync(join(ROOT, current))) continue;

        visited.add(current);
        const source = read(current);
        const isTest = (TOOLING_SUITES[suite] ?? []).includes(current);

        const joined = isTest
          ? [...source.matchAll(rootJoin)].map(([, parts = '']) =>
              [...parts.matchAll(/'([^']+)'/g)].map(([, part = '']) => part).join('/'),
            )
          : [];

        const imported = [...source.matchAll(relativeImport)].map(([, specifier = '']) =>
          relative(ROOT, join(dirname(join(ROOT, current)), specifier)).replaceAll('\\', '/'),
        );

        for (const target of imported) {
          if (target.startsWith('tooling/') && existsSync(join(ROOT, target)) && !visited.has(target))
            queue.push(target);
        }

        for (const target of [...joined, ...imported]) {
          if (target === '' || target.startsWith('tooling/') || target === 'tooling' || !existsSync(join(ROOT, target)))
            continue;

          // `github-actions.test.ts` lists `packages/` solely to inspect each package's manifest and test files.
          if (current === 'tooling/__tests__/github-actions.test.ts' && target === 'packages') {
            expect(covers(inputs, 'packages/sample/package.json'), `${suite} missing packages/*/package.json`).toBe(
              true,
            );
            expect(
              covers(inputs, 'packages/sample/src/__tests__/sample.test.ts'),
              `${suite} missing packages/*/src/**/__tests__/**`,
            ).toBe(true);
            continue;
          }

          expect(covers(inputs, target), `${suite} (${current}) missing input ${target}`).toBe(true);
        }
      }
    }

    // Precondition: the files read outside were found.
    expect(readers.length).toBeGreaterThan(1);

    // A file missing here would give a pull request that changes it the result of before, always green.
    expect(
      readers.filter(
        ({ name, path }) => !covers(turbo.tasks[`${name}#test`]?.inputs, path) || !covers(coverage?.inputs, path),
      ),
    ).toEqual([]);
  });

  it('uploads Allure results and coverage only on the dev runs that publish them, a failed one included', () => {
    const publishers = files
      .map((file) => ({ file, source: readFileSync(file, 'utf8') }))
      .filter(({ source }) => source.includes('path: allure-results'));

    // Include all six families, even when a test fails and its partial results are all that is available.
    expect(publishers.length).toBeGreaterThanOrEqual(6);

    for (const { file, source } of publishers) {
      const ci = file === join(ROOT, '.github', 'workflows', 'ci.yml');
      const dev = "github.ref == 'refs/heads/dev' && github.repository_visibility != 'private'";
      const publish = ci ? `github.event_name != 'pull_request' && ${dev}` : dev;
      const [tests = '', report = ''] = source.split(/^ {2}report:$/m);
      const uploads = tests.split(/^ {6}- /m).filter((step) => step.includes('uses: actions/upload-artifact@'));

      const guards = (folder: string) =>
        uploads.filter((step) => step.includes(`path: ${folder}/`)).map((step) => /^ {8}if: (.+)$/m.exec(step)?.[1]);

      expect(/^ {4}if: (.+)$/m.exec(report)?.[1], file).toBe(`always() && ${publish}`);
      expect(guards('allure-results'), file).toEqual([`always() && ${publish}`]);
      expect(guards('coverage'), file).toEqual(ci ? [`always() && ${publish}`] : []);
    }

    // An artifact asked for by its name stops the job when the run failed before leaving it: the red run would be the
    // one without a report. A pattern that matches nothing goes on.
    const downloads = files.flatMap((file) => {
      const [, report = ''] = readFileSync(file, 'utf8').split(/^ {2}report:$/m);

      return report
        .split(/^ {6}- /m)
        .filter((step) => step.includes('uses: actions/download-artifact@'))
        .map((step) => ({ file: relative(ROOT, file), byPattern: /^ {10}pattern: /m.test(step) }));
    });

    expect(downloads.length).toBeGreaterThanOrEqual(10);
    expect(downloads.filter(({ byPattern }) => !byPattern)).toEqual([]);
  });

  it('builds the default site and checks example parity on each desktop platform', () => {
    const workflow: unknown = parseYaml(read('.github/workflows/scaffold.yml'));

    const step = v.object({
      run: v.optional(v.string()),
      if: v.optional(v.string()),
      id: v.optional(v.string()),
      env: v.optional(v.object({ PARITY_OUTCOME: v.optional(v.string()) })),
      'working-directory': v.optional(v.string()),
    });

    const job = v.object({ steps: v.array(step) });
    const { jobs } = v.parse(v.object({ jobs: v.object({ parity: job, scaffold: job }) }), workflow);
    const { steps } = jobs.parity;
    const [catalog, pack, create, build] = steps.slice(-4);

    expect(workflow).toMatchObject({
      jobs: {
        parity: {
          'runs-on': '${{ matrix.os }}',
          strategy: { matrix: { os: ['ubuntu-latest', 'windows-latest', 'macos-latest'] } },
        },
      },
    });

    const comparison = jobs.scaffold.steps.find(({ run }) => run?.includes('node tooling/site-parity.ts'));

    expect(comparison?.if).toBe("matrix.name == 'every section and brick'");
    const report = jobs.scaffold.steps.find(({ run }) => run?.includes('scaffolding-report/results.json'));

    expect(comparison?.id).toBe('parity');
    expect(comparison?.run).toContain('parity.log');
    expect(report?.env?.PARITY_OUTCOME).toBe('${{ steps.parity.outcome }}');
    expect(report?.run).toContain('case "$PARITY_OUTCOME"');
    expect(report?.run).toContain('$parity_result');
    expect(report?.run).toContain('scaffolding-report/parity.log');
    expect(comparison?.run).toContain('example:build');
    expect(comparison?.run).toContain('"$RUNNER_TEMP/site');
    expect(catalog?.run).toContain('catalog.test.ts');
    expect(pack?.run).toContain('pnpm pack');
    expect(create?.run).toContain('node tooling/release/local-registry.mts');
    expect(create?.run).toContain('--scaffold --verdaccio');
    // A public version with the same number would block the local publish or mask a missing tarball.
    const local = { access: '$all', publish: '$authenticated' };
    const registry: unknown = parseYaml(read('.github/verdaccio.yaml'));

    expect(read('tooling/release/local-registry.mts')).toContain('../../.github/verdaccio.yaml');
    expect(registry).toMatchObject({
      packages: { '@figatellultimate/*': local, 'create-figatellultimate': local, '**': { proxy: 'npmjs' } },
    });
    expect(registry).not.toHaveProperty(['packages', '@figatellultimate/*', 'proxy']);
    expect(registry).not.toHaveProperty(['packages', 'create-figatellultimate', 'proxy']);
    expect(create?.run).toContain('npm create figatellultimate@latest site -- --yes');
    expect(build).toEqual({
      'working-directory': '${{ runner.temp }}/site',
      run: 'npm run build\nnpm run typecheck\n',
    });
  });

  it('holds a successful candidate install or build for unexpected output', () => {
    expect(diagnostics('added 2 packages in 340ms\n', '', true)).toEqual([]);
    expect(
      diagnostics(
        'added 1 package in 1s\n> dep@1 install\nunexpected text',
        'npm warn deprecated old\r\nnpm warn install-scripts new text',
        true,
      ),
    ).toEqual(['npm warn deprecated old', 'npm warn install-scripts new text', '> dep@1 install', 'unexpected text']);
    expect(
      diagnostics(
        'Compiled successfully\n\u001b[33m⚠ New diagnostic\u001b[0m\nERROR in page',
        'unclassified stderr',
        false,
      ),
    ).toEqual(['unclassified stderr', '⚠ New diagnostic', 'ERROR in page']);
  });

  it('lets a healthy candidate through, and holds a line that changed', () => {
    const known = [
      '⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache',
      '0 errors, 0 warnings, 4 info in 4 files',
    ];

    const scripts = [
      '> esbuild@0.25.12 postinstall',
      '> node install.js',
      'npm warn install-scripts   esbuild@0.99.1 (postinstall: node install.js)',
      'npm warn install-scripts',
    ];

    expect(diagnostics(known.join('\n'), '', false)).toEqual([]);
    expect(diagnostics(scripts.join('\r\n'), '', true)).toEqual([]);

    const changed = [
      '1 errors, 0 warnings, 4 info in 4 files',
      '0 errors, 1 warnings, 4 info in 4 files',
      '⚠ No build cache found. Something else.',
    ];

    const unknown = [
      '> esbuild@0.25.12 preinstall',
      '> node install.js --fetch',
      'npm warn install-scripts   esbuild@0.25.12 (postinstall: node other.js)',
      'npm warn install-scripts   other@1.0.0 (postinstall: node install.js)',
      'npm warn install-scripts 5 packages have install scripts not yet covered by allowScripts:',
      'npm warn deprecated uuid@8.0.0: uuid@10 and below is no longer supported.',
    ];

    expect(diagnostics(changed.join('\n'), '', false)).toEqual(changed);
    expect(diagnostics('', unknown.join('\n'), true)).toEqual(unknown);
  });

  it('moves a site made by the published scaffolder to the packages being released', () => {
    const site = { name: 'site', dependencies: { '@example/ui': '0.1.0', next: '16.0.0' }, devDependencies: {} };

    expect(withCandidates(site, [{ name: '@example/ui', version: '0.1.1' }])).toEqual({
      ...site,
      dependencies: { '@example/ui': '0.1.1', next: '16.0.0' },
    });
  });

  it('checks nested and direct candidate bytes while allowing unchanged packages from npm', () => {
    const candidate = { name: '@example/site', version: '1.2.3', integrity: 'sha512-candidate' };
    const installed = { 'node_modules/@example/site': candidate, 'node_modules/other': { version: '1.0.0' } };

    expect(() => {
      verifyInstalled(installed, [candidate]);
    }).not.toThrow();

    for (const entry of [{ ...candidate, integrity: 'sha512-other' }, { ...candidate, version: '1.2.2' }, {}]) {
      expect(() => {
        verifyInstalled({ ...installed, 'node_modules/other/node_modules/@example/site': entry }, [candidate]);
      }).toThrow('Expected the packed @example/site@1.2.3');
    }
  });

  it('publishes to npm by hand only, what was verified, the right to publish given to one job @allure.label.tag:security', async () => {
    const release = readFileSync(join(ROOT, '.github', 'workflows', 'release.yml'), 'utf8');
    const [head = '', ...jobs] = release.split(/^(?= {2}[\w-]+:\n {4}name: )/m);
    const publish = jobs.find((job) => job.startsWith('  publish:')) ?? '';
    const releases = jobs.find((job) => job.startsWith('  releases:')) ?? '';
    const published = jobs.find((job) => job.startsWith('  published:')) ?? '';
    const announce = jobs.find((job) => job.startsWith('  announce:')) ?? '';

    // Precondition: the jobs were read.
    expect(jobs.map((job) => job.trim().split(':')[0])).toEqual([
      'plan',
      'version',
      'pack',
      'verify',
      'publish',
      'releases',
      'published',
      'announce',
    ]);

    // A push would publish every package at 0.0.0: without a changeset, what npm does not have is to be published.
    expect(head).toMatch(/^on:\n {2}workflow_dispatch:\n/m);
    expect(head).not.toMatch(/^ {2}(?:push|pull_request|schedule|workflow_run|release):/m);
    expect(head).toMatch(/default: rehearse/);
    expect(head).toMatch(/^permissions: \{\}$/m);

    // Skipped when a job it needs failed: `if` holds no status function, which would lift that.
    expect(publish).toContain('needs: [pack, verify]');
    expect(publish).toMatch(/^ {4}if: inputs\.mode == 'release'$/m);
    expect(publish).toContain('environment: npm');
    expect(publish).toContain('--ignore-scripts');
    // GitHub releases must be created with SBOMs attached before publication (Immutable Releases reject post-publish uploads).
    expect(publish).toContain('create-github-releases: false');
    expect(publish).toContain('push-git-tags: true');
    expect(publish).toContain('published: ${{ steps.publish.outputs.published }}');
    expect(publish).toContain('published-packages: ${{ steps.publish.outputs.published-packages }}');

    // Releases run outside `publish` so SBOM attachment never shares a job with trusted publishing.
    expect(releases).toContain('needs: [pack, publish]');
    expect(releases).toMatch(/^ {4}if: inputs\.mode == 'release' && needs\.publish\.outputs\.published == 'true'$/m);
    expect(releases).toContain('contents: write');
    expect(releases).not.toContain('id-token');
    expect(releases).toContain('PUBLISHED_PACKAGES: ${{ needs.publish.outputs.published-packages }}');
    expect(releases).toContain('node tooling/release/github-releases.mts "$RUNNER_TEMP/sbom"');

    // npm's trusted publishing: one job holds the right, in one workflow, and no token or shared cache comes near it.
    expect(
      files
        .filter((file) => /id-token: write/.test(readFileSync(file, 'utf8')))
        .map((file) => relative(ROOT, file).replaceAll('\\', '/'))
        .sort(),
    ).toEqual(['.github/workflows/ci.yml', '.github/workflows/release.yml', '.github/workflows/reports-site.yml']);
    expect(release.match(/id-token: write/g)).toHaveLength(1);
    expect(publish).toContain('id-token: write');
    expect(release).not.toMatch(
      /NPM_TOKEN|NODE_AUTH_TOKEN|registry-url:|cache: pnpm|actions\/cache|TURBO_|remote-cache/,
    );

    for (const script of ['check-tarballs.mts', 'local-registry.mts', 'smoke-consumer.mts']) {
      expect(release).toContain(`node tooling/release/${script}`);
    }

    // What npm serves is read back after the publish, by a job that holds no right to publish.
    expect(published).toContain('needs: [publish]');
    const step = v.object({ run: v.optional(v.string()), 'working-directory': v.optional(v.string()) });

    const schema = v.object({
      jobs: v.object({
        verify: v.object({ steps: v.array(step) }),
        published: v.object({ steps: v.array(step) }),
      }),
    });

    const { verify, published: after } = v.parse(schema, parseYaml(release)).jobs;

    expect(verify.steps.at(-1)?.run).toContain(
      'node tooling/release/local-registry.mts "$RUNNER_TEMP/pack" -- node tooling/release/smoke-consumer.mts "$RUNNER_TEMP/pack" --bins --build-site',
    );
    const { steps } = after;
    const [install, verifyStep, create, build, browse] = steps.slice(-5);

    expect(install?.run).toContain('pnpm exec playwright install --with-deps chromium');
    expect(verifyStep?.run).toContain('node tooling/release/verify-published.mts');
    expect(create?.['working-directory']).toBe('${{ runner.temp }}');
    expect(create?.run).toContain('/packages/create-figatellultimate/package.json');
    expect(create?.run).toContain('npm create "figatellultimate@$version" site -- --yes');
    expect(build).toEqual({ 'working-directory': '${{ runner.temp }}/site', run: 'npm run build' });
    expect(browse?.run).toBe('node tooling/site-a11y.ts "$RUNNER_TEMP/site" --navigation');
    // Nothing is announced before npm serves it and the GitHub releases exist.
    expect(announce).toContain('needs: [published, releases]');
    expect(announce).toContain('node tooling/release/announce.mts --post');
    expect(release.match(/discussions: write/g)).toHaveLength(1);
    expect(published).not.toContain('id-token');

    // Windows must run npm/npx through their Node entry points: a shell would emit DEP0190 and concatenate arguments.
    for (const script of ['local-registry.mts', 'smoke-consumer.mts']) {
      expect(read(`tooling/release/${script}`)).not.toMatch(/\bshell:/);
    }

    const { NPM_CLI, NPX_CLI } = await import('../release/npm-cli.mts');

    expect(existsSync(NPM_CLI)).toBe(true);
    expect(existsSync(NPX_CLI)).toBe(true);
  });
});
