/**
 * Labels a pull request from what it already says: its title, its files, its changesets.
 *
 *     title        `feat(…)!: …`  ──> enhancement, bug or documentation; `breaking`; `security`
 *     files        paths, lines   ──> `area:…` (the issues' own), `size:XS` to `size:XL`
 *     changesets   `major`        ──> `breaking`
 *
 * Key design decisions:
 *     - The issues' labels are reused, so that one filter finds an area's issues and its pull requests.
 *     - An area is given for a fifth of the changed lines or more: a dashboard's change that also corrects a skill is
 *       not a change of the agents' workflow. The largest area is always given.
 *     - A size says what there is to read: the lockfile, the changesets and generated files are not counted. `size:XL`
 *       starts at a thousand lines, where the gitflow skill finds a cloud review worth its cost.
 *     - A label put by hand wins: a type or an area is only added to a pull request where nobody chose one. Those CI
 *       put itself are drawn again at each push, as the size and `breaking` are: a branch changes subject as it grows.
 *     - It runs in CI's gitflow job, which every pull request starts anyway. Rejected: `pull_request_target`, which
 *       would label a fork's pull request too, but gives an outsider's run the right to write. Those, and Dependabot's,
 *       are labeled from the maintainer's machine, with the same command.
 *     - No dependency: that job installs none.
 *
 * Invariants, checked by `__tests__/pr-labels.test.ts`:
 *     - Every path of the repository belongs to an area, or is left out on purpose.
 *     - A type or an area chosen by hand is never replaced nor completed.
 */
import { execFileSync } from 'node:child_process';

/** A file of a pull request. */
export interface ChangedFile {
  readonly path: string;
  /** Lines added and removed. */
  readonly lines: number;
  /** The diff, absent for a binary or a very large file. */
  readonly patch?: string | undefined;
}

/** What the labels are drawn from. */
export interface LabeledPullRequest {
  readonly title: string;
  readonly labels: readonly string[];
  /** Those of its labels that CI put, not a person. */
  readonly automatic?: readonly string[] | undefined;
  readonly files: readonly ChangedFile[];
}

/** What to change on the pull request. */
export interface LabelChange {
  readonly add: readonly string[];
  readonly remove: readonly string[];
}

/** Default maintainer login for approval-gated branches and triaged external pull requests. */
export const MAINTAINER_LOGIN = 'mojo-molotov';

/** Input for determining a pull request's default assignee by branch class. */
export interface AssigneeInput {
  readonly headRef: string;
  readonly author: string;
  readonly assignees: readonly string[];
  readonly isCrossRepository: boolean;
  readonly maintainer?: string | undefined;
}

/**
 * Returns the default assignee for a same-repo pull request when none is assigned manually.
 * Never overrides an existing assignee, and returns `undefined` for fork or Dependabot pull requests
 * so CI never relies on `pull_request_target`.
 */
export function defaultAssigneeOf({
  headRef,
  author,
  assignees,
  isCrossRepository,
  maintainer = MAINTAINER_LOGIN,
}: AssigneeInput): string | undefined {
  if (assignees.length > 0 || isCrossRepository || headRef.startsWith('dependabot/')) return undefined;

  if (
    headRef.startsWith('batch/') ||
    headRef.startsWith('release/') ||
    headRef.startsWith('changeset-release/') ||
    headRef.startsWith('hotfix/')
  ) {
    return maintainer;
  }

  if (headRef.startsWith('train/')) {
    return author !== '' && !author.endsWith('[bot]') ? author : maintainer;
  }

  if (headRef.startsWith('feature/') || headRef.startsWith('fix/') || headRef.startsWith('wagon/')) {
    return author !== '' && !author.endsWith('[bot]') ? author : undefined;
  }

  return undefined;
}

const TYPES: Readonly<Record<string, string>> = {
  feat: 'enhancement',
  perf: 'enhancement',
  fix: 'bug',
  docs: 'documentation',
};

/** Nothing to review in them, or nothing written by hand. */
const UNCOUNTED = /^(?:pnpm-lock\.yaml|\.changeset\/|tooling\/styling-surface\.json$)|(?:^|\/)CHANGELOG\.md$/;

/** The first that matches gives the area. */
const AREAS: readonly (readonly [string, RegExp])[] = [
  [
    'area:release',
    /^(?:tooling\/release\/|\.github\/workflows\/release|\.claude\/skills\/npm-release\/|docs\/operations\/releases)/,
  ],
  [
    'area:scaffolding',
    /^(?:packages\/(?:scaffold|create-figatellultimate)\/|\.github\/workflows\/scaffold|\.claude\/rules\/scaffold\.md$|tooling\/(?:__tests__\/)?scaffold)/,
  ],
  [
    'area:reports',
    /^(?:tooling\/(?:__tests__\/)?(?:dashboards|assets|benchmarks?|reports?-|roadmap|gitflow-report|lighthouse|load-report|dependency-graphs|graph-|image-viewer|example-report)|\.github\/(?:actions\/reports|workflows\/(?:reports|graphs|roadmap|gitflow|lighthouse|benchmarks|load))|\.claude\/skills\/report-|docs\/operations\/reports)/,
  ],
  [
    'area:agents',
    /^(?:\.(?:claude|ai)\/|(?:AGENTS|CLAUDE)\.md$|tooling\/(?:__tests__\/)?agent-|docs\/contributing\/agent-|examples\/next\/public\/skills\/)/,
  ],
  [
    'area:contributors',
    /^(?:docs\/(?:contributing|operations|adr)\/|\.github\/|\.husky\/|[A-Z_]+\.md$|tooling\/(?:__tests__\/)?(?:gitflow|train|issue-|bulk-issues|pr-|project-))/,
  ],
  [
    'area:testing',
    /^(?:tooling\/(?:conformance\/|allure|timeouts|codeql|semgrep|smells|scanners\/|[\w.-]+\.setup\.ts$)|vitest|allurerc|playwright)/,
  ],
  ['area:deployment', /^(?:examples\/next\/(?:vercel\.json$|next\.config)|docs\/guides\/deployment)/],
  ['area:editorial', /^examples\/next\/content\//],
  ['area:core', /^(?:packages|examples)\//],
  ['area:dx', /./],
];

const SIZES = [
  ['size:XS', 30],
  ['size:S', 150],
  ['size:M', 400],
  ['size:L', 1000],
  ['size:XL', Number.POSITIVE_INFINITY],
] as const;

/** The share of the changed lines from which an area is given. */
const AREA_SHARE = 0.2;

/**
 * The area a file belongs to.
 *
 * @param path - The file's path, from the repository's root.
 * @returns The area's label, `undefined` for a file that says nothing of the change (the lockfile, a changeset).
 *
 * @example
 * areaOf('packages/core/src/index.ts'); // 'area:core'
 */
export function areaOf(path: string): string | undefined {
  return UNCOUNTED.test(path) ? undefined : AREAS.find(([, pattern]) => pattern.test(path))?.[0];
}

function areasOf(files: readonly ChangedFile[]): string[] {
  const lines = new Map<string, number>();

  for (const { path, lines: changed } of files) {
    const area = areaOf(path);

    // A renamed or binary file changes no line, and still counts for something.
    if (area !== undefined) lines.set(area, (lines.get(area) ?? 0) + Math.max(changed, 1));
  }

  const total = [...lines.values()].reduce((sum, count) => sum + count, 0);
  const sorted = [...lines].sort(([, a], [, b]) => b - a);

  return sorted.filter(([, count], index) => index === 0 || count / total >= AREA_SHARE).map(([area]) => area);
}

/**
 * The labels to add to a pull request and those to remove.
 *
 * @param pullRequest - Its title, its labels and its files.
 * @returns What to change, both lists empty when its labels are right.
 *
 * @example
 * labelChangeOf({ title: 'fix(ui): …', labels: [], files: [{ path: 'packages/ui/src/tabs.tsx', lines: 12 }] });
 * // { add: ['bug', 'area:core', 'size:XS'], remove: [] }
 */
export function labelChangeOf({ title, labels, automatic = [], files }: LabeledPullRequest): LabelChange {
  const [, type = '', scope = '', bang] = /^(\w+)(?:\(([^)]*)\))?(!)?:/.exec(title) ?? [];
  const counted = files.filter(({ path }) => !UNCOUNTED.test(path)).reduce((sum, { lines }) => sum + lines, 0);
  const size = SIZES.find(([, below]) => counted < below)?.[0] ?? 'size:XL';

  const major = files.some(
    ({ path, patch }) => path.startsWith('.changeset/') && /^\+['"][^'"]+['"]: major$/m.test(patch ?? ''),
  );

  const facts = [size, ...(bang !== undefined || major ? ['breaking'] : [])];
  const chosen = labels.filter((label) => !automatic.includes(label));
  const isType = (label: string): boolean => [...Object.values(TYPES), 'dependencies'].includes(label);
  const isArea = (label: string): boolean => label.startsWith('area:');

  const wanted = [
    ...(chosen.some(isType) ? [] : [TYPES[type]]),
    ...(scope === 'security' ? ['security'] : []),
    ...(chosen.some(isArea) ? [] : [...areasOf(files), ...(type === 'test' ? ['area:testing'] : [])]),
    ...facts,
  ].filter((label) => label !== undefined);

  return {
    add: [...new Set(wanted)].filter((label) => !labels.includes(label)),
    remove: labels.filter(
      (label) =>
        !wanted.includes(label) &&
        (label.startsWith('size:') ||
          label === 'breaking' ||
          (automatic.includes(label) && (isType(label) || isArea(label)))),
    ),
  };
}

function gh(...args: readonly string[]): string {
  return execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

/** The lines `--jq` writes, each a JSON array of texts whose shape the filter fixes. */
function rowsOf(output: string): string[][] {
  return output
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => {
      const row: unknown = JSON.parse(line);

      return Array.isArray(row) ? row.map(String) : [];
    });
}

if (import.meta.main) {
  const numbers = process.argv.slice(2);

  if (numbers.length === 0 || numbers.some((number) => !/^\d+$/.test(number))) {
    process.stderr.write('Usage: node tooling/pr-labels.ts <pull request number>…\n');
    process.exitCode = 2;
  } else {
    for (const number of numbers) {
      const pull = `repos/{owner}/{repo}/pulls/${number}`;

      const [[title = '', headRef = '', author = '', crossRepo = 'false', ...labels] = []] = rowsOf(
        gh(
          'api',
          pull,
          '--jq',
          '[.title, .head.ref, .user.login, (.head.repo.full_name != .base.repo.full_name | tostring), .labels[].name] | tojson',
        ),
      );

      const assignees = rowsOf(gh('api', pull, '--jq', '[.assignees[].login] | tojson'))[0] ?? [];

      const files = rowsOf(
        gh(
          'api',
          '--paginate',
          `${pull}/files?per_page=100`,
          '--jq',
          '.[] | [.filename, .changes, .patch // ""] | tojson',
        ),
      ).map(([path = '', lines = '0', patch = '']) => ({ path, lines: Number(lines), patch }));

      // Who put each label last: the events come oldest first.
      const authors = new Map(
        rowsOf(
          gh(
            'api',
            '--paginate',
            `repos/{owner}/{repo}/issues/${number}/events?per_page=100`,
            '--jq',
            '.[] | select(.event == "labeled") | [.label.name, .actor.login] | tojson',
          ),
        ).map(([label = '', author = '']) => [label, author]),
      );

      const automatic = labels.filter((label) => authors.get(label) === 'github-actions[bot]');
      const { add, remove } = labelChangeOf({ title, labels, automatic, files });
      const issue = `repos/{owner}/{repo}/issues/${number}/labels`;

      if (add.length > 0) gh('api', issue, ...add.flatMap((label) => ['-f', `labels[]=${label}`]), '--silent');

      for (const label of remove) gh('api', '-X', 'DELETE', `${issue}/${encodeURIComponent(label)}`, '--silent');

      const defaultAssignee = defaultAssigneeOf({
        headRef,
        author,
        assignees,
        isCrossRepository: crossRepo === 'true',
      });

      if (defaultAssignee !== undefined) {
        gh(
          'api',
          `repos/{owner}/{repo}/issues/${number}/assignees`,
          '-f',
          `assignees[]=${defaultAssignee}`,
          '--silent',
        );
      }

      const changes = [
        ...add.map((l) => `+${l}`),
        ...remove.map((l) => `-${l}`),
        ...(defaultAssignee === undefined ? [] : [`+assignee:${defaultAssignee}`]),
      ];

      process.stdout.write(`#${number} ${changes.join(' ') || 'unchanged'}\n`);
    }
  }
}
