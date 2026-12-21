/** Shared workspace and file inspector. Helpers are serialized into the standalone graph dashboard. */
import type { DashRuntime } from './kit.ts';

/** Shortest distances by number of imports, excluding the starting node on cycles. */
export function bfsReach(
  start: string,
  adj: ReadonlyMap<string, readonly string[]>,
  deep: boolean,
): Map<string, number> {
  if (!deep) return new Map((adj.get(start) ?? []).map((id) => [id, 1]));

  const dist = new Map<string, number>();
  const q: [string, number][] = [[start, 0]];

  while (q.length > 0) {
    const pair = q.shift();

    if (pair === undefined) break;

    for (const nxt of adj.get(pair[0]) ?? []) {
      if (nxt === start || dist.has(nxt)) continue;

      dist.set(nxt, pair[1] + 1);
      q.push([nxt, pair[1] + 1]);
    }
  }

  return dist;
}

/** Keep the induced subgraph and any explicitly traced path. */
export function isolateGraph<
  N extends { readonly id: string },
  A extends { readonly from: string; readonly to: string },
>(
  nodes: readonly N[],
  arrows: readonly A[],
  selected: string,
  outD: ReadonlyMap<string, number>,
  inD: ReadonlyMap<string, number>,
  enabled: boolean,
  path: readonly string[] = [],
) {
  if (!enabled || !nodes.some((n) => n.id === selected)) return { nodes, arrows };

  const keep = new Set([selected, ...outD.keys(), ...inD.keys(), ...path]);

  return {
    nodes: nodes.filter((n) => keep.has(n.id)),
    arrows: arrows.filter((a) => keep.has(a.from) && keep.has(a.to)),
  };
}

/** Show direct edge kinds and the distance of each indirect dependency or dependent. */
export function dependencyLists(
  rt: DashRuntime,
  selected: string,
  arrows: readonly { readonly from: string; readonly to: string; readonly types: boolean }[],
  outD: ReadonlyMap<string, number>,
  inD: ReadonlyMap<string, number>,
  labels: ReadonlyMap<string, string>,
  onPick: (id: string) => void,
): HTMLElement {
  const typeOut = new Set(arrows.filter((a) => a.types && a.from === selected).map((a) => a.to));
  const typeIn = new Set(arrows.filter((a) => a.types && a.to === selected).map((a) => a.from));
  const byHop = (a: [string, number], b: [string, number]): number => a[1] - b[1] || a[0].localeCompare(b[0]);
  const deps = [...outD].sort(byHop);
  const cons = [...inD].sort(byHop);

  const makeCol = (
    title: string,
    items: readonly [string, number][],
    cls: string,
    emptyMsg: string,
    typed: ReadonlySet<string>,
  ): HTMLElement => {
    const col = rt.el('div');

    col.append(rt.el('div', 'kpi-label', title));
    const wrap = rt.el('div', 'dep-list');

    if (items.length === 0) wrap.append(rt.el('span', 'muted', emptyMsg));
    else {
      for (const [id, hop] of items) {
        const btn = rt.el(
          'button',
          `mini-node ${cls}`,
          `${labels.get(id) ?? id}${hop > 1 ? ` · ${String(hop)} hops` : ''}${typed.has(id) ? ' · type-only' : ''}`,
        );

        btn.type = 'button';
        btn.addEventListener('click', () => {
          onPick(id);
        });
        wrap.append(btn);
      }
    }

    col.append(wrap);

    return col;
  };

  const cols = rt.el('div', 'inspector-cols');

  cols.append(
    makeCol(`Depends on (${String(deps.length)})`, deps, 'out', 'No dependencies', typeOut),
    makeCol(`Used by (${String(cons.length)})`, cons, 'in', 'No dependents', typeIn),
  );

  return cols;
}
