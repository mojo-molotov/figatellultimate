/**
 * Pure idempotent synchronization planner for GitHub Projects: computes which issues or pull requests need to be
 * added or updated on a project board without mutating GitHub state.
 *
 *     desiredItems + existingBoard ──> planProjectSync ──> frozen ProjectSyncPlan (toAdd, toUpdate, unchanged)
 *
 * Invariants, checked by `tooling/__tests__/project-sync-plan.test.ts`:
 *     - Re-running against an already synchronized board produces zero `toAdd` and zero `toUpdate` actions.
 *     - Returned plan and arrays are frozen and inputs are never mutated.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Minimal issue or PR item to synchronize with a GitHub Project. */
export interface SyncSourceItem {
  readonly number: number;
  readonly kind: 'issue' | 'pr';
  readonly title: string;
  readonly status: string;
  readonly milestone?: string | undefined;
}

/** Current item state on a GitHub Project board. */
export interface SyncBoardItem {
  readonly number: number;
  readonly kind: 'issue' | 'pr';
  readonly status: string;
  readonly milestone?: string | undefined;
}

/** One pending field update for an existing project board item. */
export interface SyncUpdate {
  readonly number: number;
  readonly kind: 'issue' | 'pr';
  readonly fromStatus: string;
  readonly toStatus: string;
  readonly fromMilestone?: string | undefined;
  readonly toMilestone?: string | undefined;
}

/** Frozen synchronization plan returned by `planProjectSync`. */
export interface ProjectSyncPlan {
  readonly toAdd: readonly SyncSourceItem[];
  readonly toUpdate: readonly SyncUpdate[];
  readonly unchanged: readonly number[];
  readonly ok: boolean;
}

const itemKey = (item: { readonly number: number; readonly kind: 'issue' | 'pr' }): string =>
  `${item.kind}:${String(item.number)}`;

/** Computes an idempotent add/update plan between repository items and current board items. */
export function planProjectSync(sources: readonly SyncSourceItem[], board: readonly SyncBoardItem[]): ProjectSyncPlan {
  const existing = new Map<string, SyncBoardItem>(board.map((item) => [itemKey(item), item]));
  const toAdd: SyncSourceItem[] = [];
  const toUpdate: SyncUpdate[] = [];
  const unchanged: number[] = [];

  for (const source of sources) {
    const current = existing.get(itemKey(source));

    if (current === undefined) {
      toAdd.push(Object.freeze({ ...source }));
      continue;
    }

    if (current.status !== source.status || current.milestone !== source.milestone) {
      toUpdate.push(
        Object.freeze({
          number: source.number,
          kind: source.kind,
          fromStatus: current.status,
          toStatus: source.status,
          fromMilestone: current.milestone,
          toMilestone: source.milestone,
        }),
      );
      continue;
    }

    unchanged.push(source.number);
  }

  toAdd.sort((a, b) => a.number - b.number);
  toUpdate.sort((a, b) => a.number - b.number);
  unchanged.sort((a, b) => a - b);

  return Object.freeze({
    toAdd: Object.freeze(toAdd),
    toUpdate: Object.freeze(toUpdate),
    unchanged: Object.freeze(unchanged),
    ok: toAdd.length === 0 && toUpdate.length === 0,
  });
}

/** Formats a `ProjectSyncPlan` as concise Markdown for human review before applying changes. */
export function formatProjectSyncMarkdown(plan: ProjectSyncPlan): string {
  const lines: string[] = ['# GitHub Project sync plan', ''];

  if (plan.ok) {
    lines.push(`Board is in sync (${String(plan.unchanged.length)} unchanged item(s)).`, '');

    return lines.join('\n');
  }

  if (plan.toAdd.length > 0) {
    lines.push('## To add', '');

    for (const item of plan.toAdd) {
      const milestone = item.milestone === undefined ? '' : `; milestone: ${item.milestone}`;

      lines.push(`- ${item.kind} #${String(item.number)}: ${item.title} (status: ${item.status}${milestone})`);
    }

    lines.push('');
  }

  if (plan.toUpdate.length > 0) {
    lines.push('## To update', '');

    for (const update of plan.toUpdate) {
      const parts: string[] = [];

      if (update.fromStatus !== update.toStatus) {
        parts.push(`status: ${update.fromStatus} -> ${update.toStatus}`);
      }

      if (update.fromMilestone !== update.toMilestone) {
        parts.push(`milestone: ${update.fromMilestone ?? 'unset'} -> ${update.toMilestone ?? 'unset'}`);
      }

      lines.push(`- ${update.kind} #${String(update.number)}: ${parts.join(', ')}`);
    }

    lines.push('');
  }

  lines.push(`Unchanged: ${String(plan.unchanged.length)} item(s).`, '');

  return lines.join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON array of `SyncSourceItem` objects without type assertions. */
export function parseSyncSources(raw: unknown): readonly SyncSourceItem[] {
  if (!Array.isArray(raw)) throw new TypeError('Expected sync sources to be a JSON array.');

  const out: SyncSourceItem[] = [];

  for (const [index, item] of raw.entries()) {
    if (!isRecord(item)) throw new TypeError(`Expected sync source at index ${String(index)} to be an object.`);

    const num = item['number'];
    const kind = item['kind'];
    const title = item['title'];
    const status = item['status'];
    const milestone = item['milestone'];

    if (
      typeof num !== 'number' ||
      (kind !== 'issue' && kind !== 'pr') ||
      typeof title !== 'string' ||
      typeof status !== 'string' ||
      (milestone !== undefined && typeof milestone !== 'string')
    ) {
      throw new TypeError(`Invalid sync source at index ${String(index)}.`);
    }

    out.push(Object.freeze({ number: num, kind, title, status, ...(milestone === undefined ? {} : { milestone }) }));
  }

  return Object.freeze(out);
}

/** Parses and validates a JSON array of `SyncBoardItem` objects without type assertions. */
export function parseSyncBoard(raw: unknown): readonly SyncBoardItem[] {
  if (!Array.isArray(raw)) throw new TypeError('Expected sync board to be a JSON array.');

  const out: SyncBoardItem[] = [];

  for (const [index, item] of raw.entries()) {
    if (!isRecord(item)) throw new TypeError(`Expected sync board item at index ${String(index)} to be an object.`);

    const num = item['number'];
    const kind = item['kind'];
    const status = item['status'];
    const milestone = item['milestone'];

    if (
      typeof num !== 'number' ||
      (kind !== 'issue' && kind !== 'pr') ||
      typeof status !== 'string' ||
      (milestone !== undefined && typeof milestone !== 'string')
    ) {
      throw new TypeError(`Invalid sync board item at index ${String(index)}.`);
    }

    out.push(Object.freeze({ number: num, kind, status, ...(milestone === undefined ? {} : { milestone }) }));
  }

  return Object.freeze(out);
}

function main(): void {
  const { values } = parseArgs({
    options: {
      sources: { type: 'string' },
      board: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  if (values.sources === undefined || values.board === undefined) {
    process.stderr.write(
      'Usage: node tooling/project-sync-plan.ts --sources <sources.json> --board <board.json> [--format markdown|json]\n',
    );
    process.exitCode = 1;

    return;
  }

  const sources = parseSyncSources(JSON.parse(readFileSync(values.sources, 'utf8')));
  const board = parseSyncBoard(JSON.parse(readFileSync(values.board, 'utf8')));
  const plan = planProjectSync(sources, board);

  process.stdout.write(
    values.format === 'json' ? `${JSON.stringify(plan, null, 2)}\n` : formatProjectSyncMarkdown(plan),
  );

  if (!plan.ok) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
