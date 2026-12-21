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
