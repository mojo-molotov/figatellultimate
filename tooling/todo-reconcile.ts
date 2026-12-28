/**
 * Read-only reconciler for a local task list (`pnpm todo:reconcile [path]`): checks every `#NNN` reference in the file
 * against GitHub and lists merged local branches/worktrees so finished items stop lingering as "in progress".
 *
 *     TODO.md + gh (issues/PRs) + git (branches/worktrees) ──> reconcileTodo ──> human report (or --json)
 *
 * Key design decisions:
 *     - Read-only by default: never edits `TODO.md` and never removes branches or worktrees.
 *     - A line is flagged as finished only when every `#NNN` it references is known and finished (PR `MERGED`, issue
 *       `CLOSED`). Lines with any open, closed-unmerged, or unknown reference stay untouched; unknown numbers are
 *       listed separately for inspection.
 *     - Reuses `judgeBranches` from `branches.ts` so squash-merged local branches and worktrees are caught too.
 *     - Deterministic exit codes: `0` on success; `1` when the task file cannot be read or `gh` fails; `2` on invalid
 *       CLI arguments.
 *
 * Invariants, checked by `__tests__/todo-reconcile.test.ts`:
 *     - Lines containing an open PR, open issue, closed-unmerged PR, or unknown `#NNN` are never marked finished.
 *     - Output never mutates the task file on disk.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { type Branch, judgeBranches, type Pull } from './branches.ts';

/** Resolved GitHub state for one `#NNN` reference. */
export type GitHubRefState =
  | { readonly kind: 'pr'; readonly state: 'OPEN' | 'MERGED' | 'CLOSED' }
  | { readonly kind: 'issue'; readonly state: 'OPEN' | 'CLOSED' };

/** A task line whose referenced PRs are all merged and issues are all closed. */
export interface StaleTodoLine {
  readonly lineNumber: number;
  readonly text: string;
  readonly refs: readonly { readonly number: number; readonly kind: 'pr' | 'issue'; readonly state: string }[];
}

/** A task line mentioning one or more `#NNN` numbers that could not be found on GitHub. */
export interface UnknownTodoLine {
  readonly lineNumber: number;
  readonly text: string;
  readonly missing: readonly number[];
}

/** A local branch or worktree whose pull request is already merged. */
export interface MergedLocalRef {
  readonly name: string;
  readonly worktree?: string;
  readonly why: string;
}

/** Full read-only reconciliation report. */
export interface TodoReconcileReport {
  readonly file: string;
  readonly staleLines: readonly StaleTodoLine[];
  readonly unknownLines: readonly UnknownTodoLine[];
  readonly mergedBranches: readonly MergedLocalRef[];
  readonly uncomparableBranches: readonly string[];
  readonly ghError: string | null;
  readonly gitError: string | null;
}

/** Injectable dependencies for offline testing. */
export interface TodoReconcileDeps {
  readonly cwd: string;
  readonly exists: (path: string) => boolean;
  readonly readText: (path: string) => string;
  readonly run: (
    command: string,
    args: readonly string[],
  ) => { readonly status: number | null; readonly stdout: string; readonly stderr: string };
}

const REF_PATTERN = /(?:^|[^\w/-])#([1-9]\d*)\b/g;

/**
 * Extract unique positive `#NNN` references from a single line of Markdown.
 *
 * @param line - One line from a local task file.
 * @returns Unique referenced numbers in first-seen order.
 *
 * @example
 * extractReferences(line);
 */
export function extractReferences(line: string): readonly number[] {
  const seen = new Set<number>();

  for (const match of line.matchAll(REF_PATTERN)) {
    const raw = match[1];

    if (raw !== undefined) seen.add(Number(raw));
  }

  return [...seen];
}

function isFinished(ref: GitHubRefState): boolean {
  return (ref.kind === 'pr' && ref.state === 'MERGED') || (ref.kind === 'issue' && ref.state === 'CLOSED');
}

/**
 * Classify task lines whose `#NNN` references are all finished, and those with unknown numbers.
 *
 * @param markdown - Full contents of the local task file.
 * @param states - Lookup map of resolved GitHub states by number.
 * @returns Finished lines and lines referencing unknown numbers.
 *
 * @example
 * classifyTodoLines(markdown, states);
 */
export function classifyTodoLines(
  markdown: string,
  states: ReadonlyMap<number, GitHubRefState>,
): { readonly staleLines: readonly StaleTodoLine[]; readonly unknownLines: readonly UnknownTodoLine[] } {
  const staleLines: StaleTodoLine[] = [];
  const unknownLines: UnknownTodoLine[] = [];
  const lines = markdown.split(/\r?\n/);
  let fence: '```' | '~~~' | null = null;

  for (const [index, text] of lines.entries()) {
    const trimmedStart = text.trimStart();

    if (trimmedStart.startsWith('```') || trimmedStart.startsWith('~~~')) {
      const marker = trimmedStart.startsWith('```') ? '```' : '~~~';

      if (fence === null) fence = marker;
      else if (fence === marker) fence = null;

      continue;
    }

    if (fence !== null) continue;

    if (/^\s*[-*]\s+\[[xX]\]\s+/.test(text)) continue;

    const refs = extractReferences(text);

    if (refs.length === 0) continue;

    const missing = refs.filter((number) => !states.has(number));

    if (missing.length > 0) {
      unknownLines.push({ lineNumber: index + 1, text: text.trim(), missing });
      continue;
    }

    const resolved = refs.map((number) => {
      const info = states.get(number);

      return info === undefined ? undefined : { number, ...info };
    });

    if (resolved.every((entry) => entry !== undefined && isFinished(entry))) {
      staleLines.push({
        lineNumber: index + 1,
        text: text.trim(),
        refs: resolved.filter((entry) => entry !== undefined),
      });
    }
  }

  return { staleLines, unknownLines };
}

/**
 * Format a reconciliation report as concise plain text.
 *
 * @param report - Output from `reconcileTodo`.
 * @returns Multi-line human-readable summary.
 *
 * @example
 * formatTodoReconcile({
 *   file: 'TODO.md',
 *   staleLines: [],
 *   unknownLines: [],
 *   mergedBranches: [],
 *   uncomparableBranches: [],
 *   ghError: null,
 *   gitError: null,
 * });
 */
export function formatTodoReconcile(report: TodoReconcileReport): string {
  const lines: string[] = [];

  if (report.ghError !== null) {
    lines.push(`GitHub lookup failed: ${report.ghError}`);

    return lines.join('\n');
  }

  if (report.gitError !== null) {
    lines.push(`Git lookup failed: ${report.gitError}`);

    return lines.join('\n');
  }

  lines.push(`Reconciled ${report.file} (read-only):`);

  if (report.staleLines.length === 0) {
    lines.push('  Finished lines: none');
  } else {
    lines.push(`  Finished lines (${String(report.staleLines.length)}):`);

    for (const line of report.staleLines) {
      const tags = line.refs.map((ref) => `#${String(ref.number)} ${ref.kind}:${ref.state}`).join(', ');

      lines.push(`    L${String(line.lineNumber)} [${tags}]: ${line.text}`);
    }
  }

  if (report.unknownLines.length > 0) {
    lines.push(`  Unknown references (${String(report.unknownLines.length)}):`);

    for (const line of report.unknownLines) {
      const missing = line.missing.map((number) => `#${String(number)}`).join(', ');

      lines.push(`    L${String(line.lineNumber)} [${missing}]: ${line.text}`);
    }
  }

  if (report.mergedBranches.length === 0) {
    lines.push('  Merged local branches/worktrees: none');
  } else {
    lines.push(`  Merged local branches/worktrees (${String(report.mergedBranches.length)}):`);

    for (const branch of report.mergedBranches) {
      lines.push(`    ${branch.name} — ${branch.why}`);
    }
  }

  if (report.uncomparableBranches.length > 0) {
    lines.push(`  Uncomparable branches (${String(report.uncomparableBranches.length)}):`);

    for (const entry of report.uncomparableBranches) {
      lines.push(`    ${entry}`);
    }
  }

  return lines.join('\n');
}

const pullListSchema = v.array(
  v.object({
    number: v.number(),
    headRefName: v.string(),
    baseRefName: v.string(),
    headRefOid: v.string(),
    state: v.picklist(['OPEN', 'MERGED', 'CLOSED']),
    isCrossRepository: v.boolean(),
  }),
);

const issueListSchema = v.array(
  v.object({
    number: v.number(),
    state: v.picklist(['OPEN', 'CLOSED']),
  }),
);

const defaultDeps: TodoReconcileDeps = {
  cwd: process.cwd(),
  exists: (path) => existsSync(path),
  readText: (path) => readFileSync(path, 'utf8'),
  run: (command, args) => {
    const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });

    if (result.error !== undefined) return { status: 1, stdout: '', stderr: result.error.message };

    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  },
};

function readLocalBranches(run: TodoReconcileDeps['run']): {
  readonly branches: readonly Branch[];
  readonly gitError: string | null;
} {
  const worktrees = new Map<string, string>();
  const wt = run('git', ['worktree', 'list', '--porcelain']);

  if (wt.status !== 0) {
    return { branches: [], gitError: wt.stderr.trim() || 'git worktree list failed' };
  }

  let currentPath: string | undefined;

  for (const line of wt.stdout.split(/\r?\n/)) {
    if (line.startsWith('worktree ')) currentPath = line.slice('worktree '.length);
    else if (line.startsWith('branch refs/heads/') && currentPath !== undefined)
      worktrees.set(line.slice('branch refs/heads/'.length), currentPath);
    else if (line === '') currentPath = undefined;
  }

  const refs = run('git', ['for-each-ref', '--format=%(refname:lstrip=2) %(objectname)', 'refs/heads']);

  if (refs.status !== 0) {
    return { branches: [], gitError: refs.stderr.trim() || 'git for-each-ref failed' };
  }

  const branches = refs.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .flatMap((line): Branch[] => {
      const [name, sha] = line.split(' ');

      if (name === undefined || sha === undefined) return [];

      const worktree = worktrees.get(name);

      return worktree === undefined ? [{ name, on: 'machine', sha }] : [{ name, on: 'machine', sha, worktree }];
    });

  return { branches, gitError: null };
}

function findMergedLocalBranches(
  branches: readonly Branch[],
  pulls: readonly Pull[],
  run: TodoReconcileDeps['run'],
): { readonly mergedBranches: readonly MergedLocalRef[]; readonly uncomparableBranches: readonly string[] } {
  const uncomparable = new Set<string>();

  const holds = (head: string, commit: string) => {
    if (head === commit) return true;

    const result = run('git', ['merge-base', '--is-ancestor', commit, head]);

    if (result.status === 0) return true;

    if (result.status !== 1) uncomparable.add(`${head.slice(0, 12)} vs ${commit.slice(0, 12)}`);

    return false;
  };

  const mergedBranches = judgeBranches(branches, pulls, holds)
    .filter((verdict) => verdict.why.startsWith('merged by #'))
    .map((verdict) =>
      verdict.worktree === undefined
        ? { name: verdict.name, why: verdict.why }
        : { name: verdict.name, worktree: verdict.worktree, why: verdict.why },
    );

  return { mergedBranches, uncomparableBranches: [...uncomparable] };
}

/**
 * Reconcile a local task file against GitHub issues/PRs and local git branches/worktrees.
 *
 * @param file - Path to the local task file (defaults to `TODO.md`).
 * @param deps - Optional injectable runtime dependencies.
 * @returns Read-only reconciliation report.
 *
 * @example
 * reconcileTodo('TODO.md');
 */
export function reconcileTodo(file = 'TODO.md', deps: TodoReconcileDeps = defaultDeps): TodoReconcileReport {
  const fullPath = resolve(deps.cwd, file);
  const markdown = deps.readText(fullPath);

  const prRes = deps.run('gh', [
    'pr',
    'list',
    '--state',
    'all',
    '--limit',
    '10000',
    '--json',
    'number,headRefName,baseRefName,headRefOid,state,isCrossRepository',
  ]);

  if (prRes.status !== 0) {
    return {
      file,
      staleLines: [],
      unknownLines: [],
      mergedBranches: [],
      uncomparableBranches: [],
      ghError: prRes.stderr.trim() || 'gh pr list failed',
      gitError: null,
    };
  }

  const issueRes = deps.run('gh', ['issue', 'list', '--state', 'all', '--limit', '10000', '--json', 'number,state']);

  if (issueRes.status !== 0) {
    return {
      file,
      staleLines: [],
      unknownLines: [],
      mergedBranches: [],
      uncomparableBranches: [],
      ghError: issueRes.stderr.trim() || 'gh issue list failed',
      gitError: null,
    };
  }

  let pulls: Pull[];
  let issues: { number: number; state: 'OPEN' | 'CLOSED' }[];

  try {
    pulls = v.parse(pullListSchema, JSON.parse(prRes.stdout));
    issues = v.parse(issueListSchema, JSON.parse(issueRes.stdout));
  } catch (error) {
    return {
      file,
      staleLines: [],
      unknownLines: [],
      mergedBranches: [],
      uncomparableBranches: [],
      ghError: error instanceof Error ? error.message : 'invalid GitHub JSON response',
      gitError: null,
    };
  }

  const states = new Map<number, GitHubRefState>();

  for (const pr of pulls) states.set(pr.number, { kind: 'pr', state: pr.state });

  for (const issue of issues) {
    if (!states.has(issue.number)) states.set(issue.number, { kind: 'issue', state: issue.state });
  }

  const { staleLines, unknownLines } = classifyTodoLines(markdown, states);
  const { branches, gitError } = readLocalBranches(deps.run);

  if (gitError !== null) {
    return {
      file,
      staleLines,
      unknownLines,
      mergedBranches: [],
      uncomparableBranches: [],
      ghError: null,
      gitError,
    };
  }

  const { mergedBranches, uncomparableBranches } = findMergedLocalBranches(branches, pulls, deps.run);

  return { file, staleLines, unknownLines, mergedBranches, uncomparableBranches, ghError: null, gitError: null };
}

if (import.meta.main) {
  let values: { json?: boolean } = {};
  let positionals: string[] = [];
  let parsed = false;

  try {
    ({ values, positionals } = parseArgs({
      args: process.argv.slice(2),
      allowPositionals: true,
      options: { json: { type: 'boolean' } },
      strict: true,
    }));
    parsed = true;
  } catch {
    process.stderr.write('Usage: node tooling/todo-reconcile.ts [path] [--json]\n');
    process.exitCode = 2;
  }

  if (parsed && positionals.length > 1) {
    process.stderr.write('Usage: node tooling/todo-reconcile.ts [path] [--json]\n');
    process.exitCode = 2;
  } else if (parsed) {
    const file = positionals[0] ?? 'TODO.md';
    const fullPath = resolve(defaultDeps.cwd, file);

    if (!defaultDeps.exists(fullPath)) {
      process.stderr.write(`Task file not found: ${file}\n`);
      process.exitCode = 1;
    } else {
      try {
        const report = reconcileTodo(file);
        const failed = report.ghError !== null || report.gitError !== null;

        if (values.json === true) {
          process.stdout.write(JSON.stringify(report, null, 2) + '\n');
        } else if (failed) {
          process.stderr.write(formatTodoReconcile(report) + '\n');
        } else {
          process.stdout.write(formatTodoReconcile(report) + '\n');
        }

        if (failed) process.exitCode = 1;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        process.stderr.write(`Failed to read task file ${file}: ${message}\n`);
        process.exitCode = 1;
      }
    }
  }
}
