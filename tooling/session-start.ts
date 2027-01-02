/**
 * Compact ground-truth session-start snapshot (`pnpm session:start`): prints ~10 lines summarizing the current branch,
 * HEAD SHA, working-tree cleanliness, `dev` sync status, worktree count, AFK guard state, open PRs, and `TODO.md`
 * freshness without dumping `TODO.md` contents.
 *
 *     git + gh + local guard/TODO metadata ──> collectSessionStart ──> formatSessionStart (~10 lines or --json)
 *
 * Key design decisions:
 *     - Never prints `TODO.md` task contents (reads only its first-line timestamp and periodic skill-review due dates
 *       when present), respecting the local-state rule.
 *     - Read-only and bounded: caps displayed open PRs to 5 with an explicit overflow count so session startup stays
 *       compact.
 *     - Deterministic exit codes: `0` when collected cleanly on an attached branch with valid hooks; `1` when detached
 *       HEAD, hook drift, or unreadable git state needs attention; `2` on invalid CLI arguments.
 *
 * Invariants, checked by `__tests__/session-start.test.ts`:
 *     - Output stays compact (<= 15 lines even with many open PRs) and never prints `TODO.md` task lines.
 *     - Invalid arguments exit `2`; detached HEAD or git failure returns exit `1`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { extractDoneWhenBoxes } from './evidence-check.ts';
import { areHooksOurs } from './git-hooks.ts';

/** A periodic skill review whose due date has been reached or passed. */
export interface DueSkillReview {
  readonly kind: 'weekly' | 'monthly';
  readonly dueDate: string;
}

/** A recently closed issue that still carries unsettled `Done when` boxes. */
export interface ClosedIssueWarning {
  readonly number: number;
  readonly openCount: number;
}

/** Ground-truth repository and GitHub state gathered at session start. */
export interface SessionSnapshot {
  readonly branch: string;
  readonly head: string;
  readonly dirtyFiles: number;
  readonly devSync: string;
  readonly worktrees: number;
  readonly hooksOk: boolean;
  readonly afk: 'On' | 'Off';
  readonly todoUpdated: string | null;
  readonly dueSkillReviews: readonly DueSkillReview[];
  readonly closedWithOpenBoxes?: readonly ClosedIssueWarning[] | undefined;
  readonly openPullRequests: readonly {
    readonly number: number;
    readonly head: string;
    readonly base: string;
    readonly title: string;
  }[];
  readonly ghError: string | null;
}

/** Injectable runtime dependencies for offline testing of `collectSessionStart`. */
export interface SessionStartDeps {
  readonly cwd: string;
  readonly home: string;
  readonly now?: () => Date;
  readonly run: (
    command: string,
    args: readonly string[],
  ) => { readonly status: number | null; readonly stdout: string; readonly stderr: string };
  readonly exists: (path: string) => boolean;
  readonly readText: (path: string) => string;
  readonly writeText?: ((path: string, content: string) => void) | undefined;
  readonly checkHooks: (root: string) => boolean;
}

const openPullsSchema = v.array(
  v.object({
    number: v.number(),
    headRefName: v.string(),
    baseRefName: v.string(),
    title: v.string(),
  }),
);

const closedIssueSchema = v.object({
  number: v.pipe(v.number(), v.integer(), v.minValue(1)),
  body: v.nullish(v.string(), ''),
  closedAt: v.string(),
  stateReason: v.optional(v.nullable(v.string())),
});

const AUDIT_STAMP_FILE = 'session-start-issue-audit.txt';
const DEFAULT_LOOKBACK_MS = 7 * 24 * 60 * 60 * 1000;

const WEEKLY_DUE = /(?:Next weekly review of the skills|Next tech-watch)\s*:[^(\n.;]*?(\d{4}-\d{2}-\d{2})/i;
const MONTHLY_DUE = /Next monthly(?: one| review(?: of the skills)?)?\s*:[^(\n.;]*?(\d{4}-\d{2}-\d{2})/i;
const LEGACY_MONTHLY_LINE = /Monthly review of the skills\s*:([^\n.;]*)/i;
const LEGACY_MONTHLY_NEXT = /\bnext\b[^(\n.;]*?(\d{4}-\d{2}-\d{2})/i;
const CHANGELOG_DATE = /^###\s+(\d{4}-\d{2}-\d{2})\b/m;

function parseMonthlyDue(todoText: string): string | undefined {
  const direct = MONTHLY_DUE.exec(todoText)?.[1];

  if (direct !== undefined) return direct;

  const legacySegment = LEGACY_MONTHLY_LINE.exec(todoText)?.[1];

  if (legacySegment === undefined) return undefined;

  const beforeParen = legacySegment.split('(')[0] ?? '';
  const explicitNext = LEGACY_MONTHLY_NEXT.exec(beforeParen)?.[1];

  if (explicitNext !== undefined) return explicitNext;

  return [...beforeParen.matchAll(/\d{4}-\d{2}-\d{2}/g)].at(-1)?.[0];
}

function addOneMonth(isoDate: string): string | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);

  if (!match) return undefined;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const targetYear = monthIndex === 11 ? year + 1 : year;
  const targetMonth = (monthIndex + 1) % 12;
  const daysInTarget = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, daysInTarget);

  return `${String(targetYear)}-${String(targetMonth + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

function collectDueSkillReviews(
  todoText: string | null,
  changelogText: string | null,
  todayIso: string,
): readonly DueSkillReview[] {
  const due: DueSkillReview[] = [];
  const weeklyDue = todoText === null ? undefined : WEEKLY_DUE.exec(todoText)?.[1];

  if (weeklyDue !== undefined && todayIso >= weeklyDue) due.push({ kind: 'weekly', dueDate: weeklyDue });

  const todoMonthly = todoText === null ? undefined : parseMonthlyDue(todoText);
  const lastChangelog = changelogText === null ? undefined : CHANGELOG_DATE.exec(changelogText)?.[1];
  const monthlyDue = todoMonthly ?? (lastChangelog === undefined ? undefined : addOneMonth(lastChangelog));

  if (monthlyDue !== undefined && todayIso >= monthlyDue) due.push({ kind: 'monthly', dueDate: monthlyDue });

  return due;
}

/**
 * Formats a `SessionSnapshot` into ~10 compact ground-truth lines.
 *
 * @param snapshot - Collected session snapshot.
 * @returns Compact multi-line summary (no `TODO.md` task text).
 *
 * @example
 * formatSessionStart({ branch: 'dev', head: '1234567890ab', dirtyFiles: 0, devSync: '0/0', worktrees: 1, hooksOk: true, afk: 'Off', todoUpdated: null, dueSkillReviews: [], openPullRequests: [], ghError: null });
 */
export function formatSessionStart(snapshot: SessionSnapshot): string {
  const lines = [
    `Branch: ${snapshot.branch} @ ${snapshot.head} (${snapshot.dirtyFiles === 0 ? 'clean' : `${String(snapshot.dirtyFiles)} dirty`})`,
    `Dev sync (ahead/behind origin/dev): ${snapshot.devSync}`,
    `Worktrees: ${String(snapshot.worktrees)} | Hooks: ${snapshot.hooksOk ? 'ok' : 'DRIFT'} | AFK: ${snapshot.afk}`,
    `TODO.md: ${snapshot.todoUpdated ?? 'absent'}`,
  ];

  if (snapshot.dueSkillReviews.length > 0) {
    const summary = snapshot.dueSkillReviews.map(({ kind, dueDate }) => `${kind} (due ${dueDate})`).join(', ');

    lines.push(`Skill reviews due: ${summary} (see skill-review)`);
  }

  const closedOpen = snapshot.closedWithOpenBoxes ?? [];

  if (closedOpen.length > 0) {
    const summary = closedOpen.map(({ number, openCount }) => `#${String(number)} (${String(openCount)})`).join(', ');

    lines.push(`Closed issues with open boxes: ${summary} (run pnpm issue:audit)`);
  }

  if (snapshot.ghError !== null) {
    lines.push(`Open PRs: unavailable (${snapshot.ghError})`);
  } else if (snapshot.openPullRequests.length === 0) {
    lines.push('Open PRs: none');
  } else {
    lines.push(`Open PRs (${String(snapshot.openPullRequests.length)}):`);

    for (const pr of snapshot.openPullRequests.slice(0, 5)) {
      const title = pr.title.length > 60 ? `${pr.title.slice(0, 59)}…` : pr.title;

      lines.push(`  #${String(pr.number)} ${pr.head} -> ${pr.base}: ${title}`);
    }

    if (snapshot.openPullRequests.length > 5) lines.push(`  …and ${String(snapshot.openPullRequests.length - 5)} more`);
  }

  return lines.join('\n');
}

const defaultDeps: SessionStartDeps = {
  cwd: process.cwd(),
  home: homedir(),
  run: (command, args) => {
    const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });

    if (result.error !== undefined) return { status: 1, stdout: '', stderr: result.error.message };

    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  },
  exists: (path) => existsSync(path),
  readText: (path) => readFileSync(path, 'utf8'),
  writeText: (path, content) => {
    writeFileSync(path, content, 'utf8');
  },
  checkHooks: (root) => {
    try {
      return areHooksOurs(root);
    } catch {
      return false;
    }
  },
};

/**
 * Collects live repository, guard, and open-PR state for session startup.
 *
 * @param deps - Injectable system seam for offline unit testing.
 * @returns Exit code (`0` clean/attached, `1` detached HEAD or git/hooks issue) and snapshot.
 *
 * @example
 * collectSessionStart();
 */
export function collectSessionStart(deps: SessionStartDeps = defaultDeps): {
  readonly exitCode: 0 | 1;
  readonly snapshot?: SessionSnapshot;
  readonly message: string;
} {
  const branchRes = deps.run('git', ['rev-parse', '--abbrev-ref', 'HEAD']);
  const headRes = deps.run('git', ['rev-parse', '--short=12', 'HEAD']);

  if (branchRes.status !== 0 || headRes.status !== 0)
    return { exitCode: 1, message: `Git repository check failed: ${(branchRes.stderr || headRes.stderr).trim()}` };

  const branch = branchRes.stdout.trim();
  const head = headRes.stdout.trim();
  const statusRes = deps.run('git', ['status', '--porcelain']);

  if (statusRes.status !== 0) return { exitCode: 1, message: `Git status check failed: ${statusRes.stderr.trim()}` };

  const dirtyFiles = statusRes.stdout.split(/\r?\n/).filter((line) => line.trim() !== '').length;

  const syncRes = deps.run('git', ['rev-list', '--left-right', '--count', 'dev...origin/dev']);
  const devSync = syncRes.status === 0 ? syncRes.stdout.trim().replace(/\s+/, '/') : 'unknown';

  const wtRes = deps.run('git', ['worktree', 'list', '--porcelain']);

  const worktrees =
    wtRes.status === 0 ? wtRes.stdout.split(/\r?\n/).filter((line) => line.startsWith('worktree ')).length : 1;

  const hooksOk = deps.checkHooks(deps.cwd);
  const afk: SessionSnapshot['afk'] = deps.exists(join(deps.home, '.agent-guard', 'afk')) ? 'On' : 'Off';

  let todoUpdated: string | null = null;
  let todoText: string | null = null;
  const todoPath = join(deps.cwd, 'TODO.md');

  if (deps.exists(todoPath)) {
    todoText = deps.readText(todoPath);
    const firstLine = todoText.split(/\r?\n/)[0]?.trim() ?? '';
    const dateMatch = /\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}[^\s)]*)?/.exec(firstLine);

    todoUpdated = dateMatch?.[0] ?? 'present';
  }

  const changelogPath = join(deps.cwd, '.claude', 'skills', 'skill-review', 'references', 'changelog.md');
  const changelogText = deps.exists(changelogPath) ? deps.readText(changelogPath) : null;
  const nowDate = (deps.now ?? (() => new Date()))();
  const todayIso = nowDate.toISOString().slice(0, 10);
  const dueSkillReviews = collectDueSkillReviews(todoText, changelogText, todayIso);

  const closedWithOpenBoxes: ClosedIssueWarning[] = [];
  const commonDirRes = deps.run('git', ['rev-parse', '--path-format=absolute', '--git-common-dir']);

  const stampPath =
    commonDirRes.status === 0 && commonDirRes.stdout.trim() !== ''
      ? join(commonDirRes.stdout.trim(), AUDIT_STAMP_FILE)
      : null;

  let sinceMs = nowDate.getTime() - DEFAULT_LOOKBACK_MS;

  if (stampPath !== null && deps.exists(stampPath)) {
    const parsedStamp = Date.parse(deps.readText(stampPath).trim());

    if (Number.isFinite(parsedStamp)) sinceMs = parsedStamp;
  }

  const sinceIso = new Date(sinceMs).toISOString();

  const closedRes = deps.run('gh', [
    'api',
    '--paginate',
    `repos/{owner}/{repo}/issues?state=closed&since=${encodeURIComponent(sinceIso)}&per_page=100`,
    '--jq',
    '.[] | select(.pull_request == null and .closed_at != null) | {number, body: (.body // ""), closedAt: .closed_at, stateReason: (.state_reason // null)}',
  ]);

  if (closedRes.status === 0) {
    try {
      const closedIssues = closedRes.stdout
        .split(/\r?\n/)
        .filter((line) => line.trim() !== '')
        .map((line) => v.parse(closedIssueSchema, JSON.parse(line)));

      for (const issue of closedIssues) {
        if (issue.stateReason === 'not_planned') continue;

        const closedAtMs = Date.parse(issue.closedAt);

        if (!Number.isFinite(closedAtMs) || closedAtMs < sinceMs) continue;

        const boxes = extractDoneWhenBoxes(issue.body, { includeLegacyHeadings: true, allSections: true });
        const unsettled = boxes.filter((box) => !box.settled || box.movedTo === issue.number);

        if (unsettled.length > 0) closedWithOpenBoxes.push({ number: issue.number, openCount: unsettled.length });
      }

      if (closedWithOpenBoxes.length === 0 && stampPath !== null && deps.writeText !== undefined) {
        try {
          deps.writeText(stampPath, nowDate.toISOString());
        } catch {
          // Keep session:start read-only safe when the git directory is not writable.
        }
      }
    } catch {
      // Ignore unexpected gh payloads so session:start stays resilient when offline or mocked.
    }
  }

  let openPullRequests: SessionSnapshot['openPullRequests'] = [];
  let ghError: string | null = null;

  const prRes = deps.run('gh', [
    'pr',
    'list',
    '--state',
    'open',
    '--limit',
    '20',
    '--json',
    'number,headRefName,baseRefName,title',
  ]);

  if (prRes.status === 0) {
    try {
      openPullRequests = v
        .parse(openPullsSchema, JSON.parse(prRes.stdout))
        .map(({ number, headRefName, baseRefName, title }) => ({
          number,
          head: headRefName,
          base: baseRefName,
          title,
        }));
    } catch (error) {
      ghError = error instanceof Error ? error.message : String(error);
    }
  } else {
    ghError = prRes.stderr.trim() || `gh exited ${String(prRes.status ?? 1)}`;
  }

  const snapshot: SessionSnapshot = {
    branch,
    head,
    dirtyFiles,
    devSync,
    worktrees,
    hooksOk,
    afk,
    todoUpdated,
    dueSkillReviews,
    closedWithOpenBoxes,
    openPullRequests,
    ghError,
  };

  const exitCode: 0 | 1 = branch === 'HEAD' || !hooksOk ? 1 : 0;

  return { exitCode, snapshot, message: formatSessionStart(snapshot) };
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      allowPositionals: false,
      options: {
        json: { type: 'boolean' },
      },
    });

    const outcome = collectSessionStart();

    if (values.json === true && outcome.snapshot !== undefined) {
      process.stdout.write(`${JSON.stringify(outcome.snapshot, null, 2)}\n`);
    } else if (outcome.exitCode === 0) {
      process.stdout.write(`${outcome.message}\n`);
    } else {
      process.stderr.write(`${outcome.message}\n`);
    }

    process.exitCode = outcome.exitCode;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 2;
  }
}
