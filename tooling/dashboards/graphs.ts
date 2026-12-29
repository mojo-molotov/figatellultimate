/**
 * Dedicated mobile-first Architecture and dependencies (`arch-graphs/index.html`).
 *
 * Modular tabs: Map (full-width spacious layered SVG with port-distributed arrows & tiered arcs + Direct /
 * Transitive blast radius + Shortest Path A -> B tracer + zoom + SVG export + multi-column inspector), Package
 * Explorer (mobile select + desktop rail + full-width airy file-dependency SVG + table), Matrix (spacious
 * cross-highlighted heatmap + Instability), Cycles and violations (shown only when non-empty), and Rendered/Raw
 * `architecture.md`.
 */
import { bfsReach, isolateGraph, dependencyLists } from './graph-inspector.ts';
import {
  arr,
  counted,
  type DashboardKpi,
  type DashboardRun,
  type DashRuntime,
  f,
  renderDashboardPage,
  runOf,
  str,
} from './kit.ts';

import { compareGraphs, mountComparison, revisionDiagram, revisionGraphs } from './graph-comparison.ts';
import { MERMAID_SCRIPT, renderMermaidLib } from './mermaid.ts';

interface WsNode {
  readonly id: string;
  readonly label: string;
  readonly group: string;
  readonly href: string;
}

interface WsArrow {
  readonly from: string;
  readonly to: string;
  readonly types: boolean;
  readonly exports: boolean;
}

interface PkgFileNode {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

interface PkgFileArrow {
  readonly types: boolean;
  readonly from: string;
  readonly to: string;
}

interface GraphPos {
  readonly x: number;
  readonly y: number;
}

const GRAPHS_STYLE = `
.revision-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin:16px 0}
.revision-controls label{display:grid;gap:6px;min-width:0;font-size:14px}
.revision-controls select{max-width:100%;min-width:0}
.revision-list{overflow-wrap:anywhere;line-height:1.75;padding-left:20px}
#panel-compare .svg-canvas{margin-top:16px}
#panel-compare svg{max-width:none}
.svg-canvas{border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch;padding:8px}
.svg-canvas.compact{max-height:520px;margin-bottom:20px}
.svg-canvas [role="button"]{cursor:pointer;outline-offset:3px}
.svg-canvas [role="button"]:focus-visible{outline:2px solid var(--accent)}
.svg-node{cursor:pointer}.svg-node text{pointer-events:none;font-family:var(--mono)}.svg-edge{fill:none;pointer-events:none}
.pan-hint{margin:8px 0 0;font-size:13px;color:var(--muted)}
.inspector{margin-top:20px;padding:20px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);display:grid;gap:20px}
.inspector-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
.inspector h3{margin:0;font:600 20px var(--mono)}
.inspector-cols{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
.stat-mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.stat-box{padding:12px 10px;border-radius:var(--r-md);background:var(--surface);border:1px solid var(--border-soft);text-align:center}
.stat-num{font:600 20px var(--mono);font-variant-numeric:tabular-nums}.stat-lbl{font:500 12.5px var(--sans);color:var(--muted);margin-top:4px}
.dep-list{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.mini-node,.file-strip,.inspector{overflow-wrap:anywhere;min-width:0}.mini-node{max-width:100%;white-space:normal;min-height:36px;padding:4px 12px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--surface);color:var(--fg);font:500 13px var(--mono);cursor:pointer}
.mini-node:hover{border-color:var(--border)}
.mini-node.out{border-color:var(--ok);background:var(--ok-soft);color:var(--ok)}
.mini-node.in{border-color:var(--warn);background:var(--warn-soft);color:var(--warn)}
.mini-node.path{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}
.path-box{padding:14px 16px;border:1px solid var(--border-soft);border-left:3px solid var(--accent);border-radius:var(--r-md);background:var(--surface)}
.path-trail{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px;font:500 13.5px var(--mono)}
.layer-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.layer-btn{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 12px;border-radius:var(--r-md);border:1px solid var(--border-soft);background:var(--bg);font:500 13.5px var(--mono);color:var(--fg-soft);cursor:pointer}
.layer-btn .swatch{width:10px;height:10px;border-radius:2px}.layer-btn[aria-pressed='false']{opacity:.38}
.matrix-table{border-collapse:separate;border-spacing:3px}
.matrix-table th,.matrix-table td{padding:8px 6px;min-width:calc(var(--label-width) + 12px);text-align:center;font:500 12.5px var(--mono);border:0;border-radius:var(--r-sm)}
.matrix-table td.has-edge{background:var(--accent);color:var(--accent-fg)}.matrix-table td.diag{background:var(--surface-alt)}
.matrix-table th.hl,.matrix-table td.hl{background:var(--accent-soft);color:var(--fg)}.matrix-table td.has-edge.hl{background:var(--fg);color:var(--bg)}
.doc-pre{margin:0;padding:18px 20px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);font:400 13.5px/1.65 var(--mono);overflow-x:auto;white-space:pre-wrap}
.doc-render{display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;gap:16px;font-size:15px;line-height:1.65}
.doc-render h1,.doc-render h2,.doc-render h3{margin:10px 0 4px;letter-spacing:-.018em}
.doc-render h1{font-size:22px}.doc-render h2{font-size:18px;padding-top:12px;border-top:1px solid var(--border-soft)}
.doc-render p{margin:0;color:var(--fg-soft)}
.pkg-split{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;align-items:start}
.pkg-mobile-sel{width:100%}
.pkg-sidebar{display:none;gap:6px;max-height:clamp(240px,calc(100vh - 240px),680px);overflow-y:auto}
.pkg-item{display:flex;justify-content:space-between;align-items:center;min-height:40px;padding:8px 12px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);color:var(--fg);font:500 13.5px var(--mono);cursor:pointer;text-align:left}
.pkg-item:hover{border-color:var(--border);background:var(--surface-alt)}
.pkg-item[aria-pressed='true']{background:var(--fg);border-color:var(--fg);color:var(--bg)}
.file-strip{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:12px 16px;margin-bottom:16px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);font-size:14px}
.mermaid-details{margin-top:14px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg)}
.mermaid-details summary{padding:10px 14px;cursor:pointer;font:500 13.5px var(--sans);color:var(--fg-soft);user-select:none}
.mermaid-details .doc-pre{border:0;border-top:1px solid var(--border-soft);border-radius:0 0 var(--r-md) var(--r-md)}
.adj-details{margin-top:16px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg)}
.adj-details summary{padding:10px 14px;cursor:pointer;font:500 13.5px var(--sans);color:var(--fg-soft);user-select:none}
.adj-details .table-wrap{border-top:1px solid var(--border-soft);padding:10px}
.search-results[hidden],.search-results:empty{display:none}
.search-results{margin:0 0 20px;padding:8px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--surface);display:grid;gap:6px;max-height:260px;overflow-y:auto}
.search-hit{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:38px;padding:6px 10px;border:1px solid var(--border-soft);border-radius:var(--r-sm);background:var(--bg);color:var(--fg);font:500 13px var(--mono);text-align:left;cursor:pointer}
.search-hit:hover,.search-hit:focus-visible{border-color:var(--accent);background:var(--accent-soft)}
.search-hit .pkg-tag{color:var(--muted);font-size:12px;white-space:nowrap}
.notice-bar{margin:0 0 20px;padding:10px 14px;border:1px solid var(--warn);border-left-width:3px;border-radius:var(--r-md);background:var(--warn-soft);color:var(--warn);font:500 13.5px var(--sans)}
.edge-tag{display:inline-block;margin-left:4px;padding:1px 6px;border-radius:var(--r-sm);font:500 11.5px var(--sans);background:var(--surface-alt);color:var(--muted)}
.edge-tag.bad{background:var(--bad-soft,var(--warn-soft));color:var(--bad,var(--warn))}
@media(min-width:860px){.inspector-cols{grid-template-columns:repeat(2,minmax(0,1fr))}.pan-hint{display:none}}
@media(min-width:1024px){.pkg-split{grid-template-columns:240px minmax(0,1fr)}.select-field:has(>.pkg-mobile-sel){display:none}.pkg-sidebar{display:grid}}
`;

function shortestPath(start: string, goal: string, adj: ReadonlyMap<string, readonly string[]>): readonly string[] {
  if (start.length === 0 || goal.length === 0 || start === goal) return [];

  const prev = new Map<string, string>([[start, '']]);
  const q: string[] = [start];

  while (q.length > 0) {
    const cur = q.shift();

    if (cur === undefined) break;

    if (cur === goal) {
      const out: string[] = [];
      let p = cur;

      while (p.length > 0) {
        out.push(p);
        p = prev.get(p) ?? '';
      }

      return out.reverse();
    }

    for (const nxt of adj.get(cur) ?? []) {
      if (prev.has(nxt)) continue;

      prev.set(nxt, cur);
      q.push(nxt);
    }
  }

  return [];
}

function groupEdgePorts(
  edges: readonly { readonly from: string; readonly to: string }[],
  pos: ReadonlyMap<string, GraphPos>,
  axis: 'x' | 'y',
): { readonly outBy: Map<string, string[]>; readonly inBy: Map<string, string[]> } {
  const outBy = new Map<string, string[]>();
  const inBy = new Map<string, string[]>();

  for (const e of edges) {
    if (e.from === e.to || !pos.has(e.from) || !pos.has(e.to)) continue;

    const ol = outBy.get(e.from) ?? [];

    ol.push(e.to);
    outBy.set(e.from, ol);

    const il = inBy.get(e.to) ?? [];

    il.push(e.from);
    inBy.set(e.to, il);
  }

  const cmp = (a: string, b: string): number => (pos.get(a)?.[axis] ?? 0) - (pos.get(b)?.[axis] ?? 0);

  for (const list of outBy.values()) list.sort(cmp);

  for (const list of inBy.values()) list.sort(cmp);

  return { outBy, inBy };
}

/**
 * Routes top-to-bottom edges: ports spread along each box's side and tiered arcs between boxes of one row, so arrows
 * never overlap or pile onto a single point; each ends in a straight run under its arrowhead.
 *
 * @param edges - The edges to draw.
 * @param pos - Each box's top-left corner.
 * @param nw - A box's width, in pixels.
 * @param nh - A box's height, in pixels.
 * @returns Each edge's SVG path, keyed `from→to`; an edge to itself or to a box without a position is left out.
 */
export function routeEdgePaths(
  edges: readonly { readonly from: string; readonly to: string }[],
  pos: ReadonlyMap<string, GraphPos>,
  nw: number,
  nh: number,
): Map<string, string> {
  const { outBy, inBy } = groupEdgePorts(edges, pos, 'x');
  // Every edge ends in a straight run longer than its arrowhead (6.5 marker units at a 2.2 stroke): the head sits on
  // a straight line's axis, never on a curve still bending under it. Local, as this function is shipped as source.
  const ARROW_RUN = 16;

  const portX = (nodeId: string, peerId: string, map: ReadonlyMap<string, readonly string[]>): number => {
    const p = pos.get(nodeId);

    if (p === undefined) return 0;

    const peers = map.get(nodeId) ?? [];
    const idx = Math.max(0, peers.indexOf(peerId));

    if (peers.length <= 1) return p.x + nw / 2;

    const inset = Math.min(34, nw * 0.18);
    const span = nw - inset * 2;

    return p.x + inset + (span * idx) / (peers.length - 1);
  };

  const result = new Map<string, string>();
  const rowEdgeCounts = new Map<number, number>();

  for (const e of edges) {
    const p1 = pos.get(e.from);
    const p2 = pos.get(e.to);

    if (p1 === undefined || p2 === undefined || e.from === e.to) continue;

    const key = `${e.from}→${e.to}`;
    const x1 = portX(e.from, e.to, outBy);
    const x2 = portX(e.to, e.from, inBy);

    if (Math.abs(p1.y - p2.y) < 10) {
      const rowKey = Math.round(p1.y);
      const rank = rowEdgeCounts.get(rowKey) ?? 0;

      rowEdgeCounts.set(rowKey, rank + 1);
      const span = Math.abs(x2 - x1);
      const lift = Math.min(82, 26 + span * 0.11 + (rank % 4) * 11);
      const yTop = p1.y - 4;

      result.set(
        key,
        `M${x1.toFixed(1)},${yTop.toFixed(1)} C${((x1 + x2) / 2).toFixed(1)},${(yTop - lift).toFixed(1)} ${x2.toFixed(1)},${(yTop - lift).toFixed(1)} ${x2.toFixed(1)},${(yTop - 3 - ARROW_RUN).toFixed(1)} L${x2.toFixed(1)},${(yTop - 3).toFixed(1)}`,
      );
    } else {
      const down = p1.y < p2.y;
      const y1 = down ? p1.y + nh + 2 : p1.y - 2;
      const y2 = down ? p2.y - 7 : p2.y + nh + 7;
      const midY = (y1 + y2) / 2;

      const yRun = down ? y2 - ARROW_RUN : y2 + ARROW_RUN;
      // The curve's last control point stays behind the run, so the curve enters it along its axis, rows close or not.
      const yPull = down ? Math.min(midY, yRun - ARROW_RUN) : Math.max(midY, yRun + ARROW_RUN);

      result.set(
        key,
        `M${x1.toFixed(1)},${y1.toFixed(1)} C${x1.toFixed(1)},${midY.toFixed(1)} ${x2.toFixed(1)},${yPull.toFixed(1)} ${x2.toFixed(1)},${yRun.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`,
      );
    }
  }

  return result;
}

interface MermaidParsed {
  readonly dir: 'LR' | 'TD';
  readonly nodes: readonly { readonly id: string; readonly label: string }[];
  readonly edges: readonly {
    readonly from: string;
    readonly to: string;
    readonly dashed: boolean;
    readonly label: string;
  }[];
}

function splitRowChunks<T>(items: readonly T[], maxPerRow: number): readonly (readonly T[])[] {
  if (items.length <= maxPerRow) return [items];

  const split = Math.ceil(items.length / Math.ceil(items.length / maxPerRow));
  const chunks: T[][] = [];

  for (let i = 0; i < items.length; i += split) chunks.push(items.slice(i, i + split));

  return chunks;
}

function parseMermaidFlowchart(code: string): MermaidParsed {
  let dir: 'LR' | 'TD' = 'LR';
  const nodeMap = new Map<string, string>();
  const edges: { from: string; to: string; dashed: boolean; label: string }[] = [];

  for (const rawLine of code.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (line.length === 0 || line.startsWith('%%')) continue;

    const hdr = /^(?:flowchart|graph)\s+(LR|RL|TD|TB)\b/i.exec(line);

    if (hdr !== null) {
      dir = (hdr[1] ?? 'LR').toUpperCase() === 'LR' ? 'LR' : 'TD';
      continue;
    }

    const edge = /^([A-Za-z0-9_.-]+)\s*(-->|-\.->)(?:\|([^|]*)\|)?\s*([A-Za-z0-9_.-]+)/.exec(line);

    if (edge !== null) {
      const from = edge[1] ?? '';
      const to = edge[4] ?? '';

      if (!nodeMap.has(from)) nodeMap.set(from, from);

      if (!nodeMap.has(to)) nodeMap.set(to, to);

      edges.push({ from, to, dashed: edge[2] === '-.->', label: (edge[3] ?? '').trim() });
      continue;
    }

    const decl = /^([A-Za-z0-9_.-]+)\s*(?:\["([^"]+)"\]|\[([^\]]+)\]|\("([^"]+)"\)|\(\(([^)]+)\)\))/.exec(line);

    if (decl !== null) {
      const id = decl[1] ?? '';
      const lbl = decl[2] ?? decl[3] ?? decl[4] ?? decl[5] ?? id;

      nodeMap.set(id, lbl);
    }
  }

  return {
    dir,
    nodes: [...nodeMap.entries()].map(([id, label]) => ({ id, label })),
    edges,
  };
}

/**
 * Routes left-to-right edges: ports spread along each box's side, each edge ending in a straight run under its
 * arrowhead.
 *
 * @param edges - The edges to draw.
 * @param pos - Each box's top-left corner.
 * @param nw - A box's width, in pixels.
 * @param nh - A box's height, in pixels.
 * @returns Each edge's SVG path, keyed `from→to`; an edge to itself or to a box without a position is left out.
 */
export function routeLrEdges(
  edges: readonly { readonly from: string; readonly to: string }[],
  pos: ReadonlyMap<string, GraphPos>,
  nw: number,
  nh: number,
): Map<string, string> {
  const { outBy, inBy } = groupEdgePorts(edges, pos, 'y');
  // A straight run under the arrowhead, as in `routeEdgePaths`.
  const ARROW_RUN = 16;

  const portY = (id: string, peer: string, map: ReadonlyMap<string, readonly string[]>): number => {
    const p = pos.get(id);

    if (p === undefined) return 0;

    const peers = map.get(id) ?? [];
    const idx = Math.max(0, peers.indexOf(peer));

    return peers.length <= 1 ? p.y + nh / 2 : p.y + 10 + ((nh - 20) * idx) / (peers.length - 1);
  };

  const out = new Map<string, string>();

  for (const e of edges) {
    const p1 = pos.get(e.from);
    const p2 = pos.get(e.to);

    if (p1 === undefined || p2 === undefined || e.from === e.to) continue;

    const x1 = p1.x + nw + 2;
    const x2 = p2.x - 7;
    const y1 = portY(e.from, e.to, outBy);
    const y2 = portY(e.to, e.from, inBy);
    const midX = (x1 + x2) / 2;

    out.set(
      `${e.from}→${e.to}`,
      `M${x1.toFixed(1)},${y1.toFixed(1)} C${midX.toFixed(1)},${y1.toFixed(1)} ${Math.min(midX, x2 - 2 * ARROW_RUN).toFixed(1)},${y2.toFixed(1)} ${(x2 - ARROW_RUN).toFixed(1)},${y2.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`,
    );
  }

  return out;
}

function layoutMermaidNodes(
  parsed: MermaidParsed,
  dir: 'LR' | 'TD',
  nw: number,
  nh: number,
): { readonly pos: Map<string, GraphPos>; readonly sw: number; readonly sh: number } {
  const rank = new Map<string, number>(parsed.nodes.map((n) => [n.id, 0]));

  for (let pass = 0; pass < Math.min(12, parsed.nodes.length); pass += 1) {
    for (const e of parsed.edges) {
      if (e.from === e.to) continue;

      const nextR = (rank.get(e.from) ?? 0) + 1;

      if ((rank.get(e.to) ?? 0) < nextR && nextR < 10) rank.set(e.to, nextR);
    }
  }

  const groups = new Map<number, { id: string; label: string }[]>();

  for (const node of parsed.nodes) {
    const r = rank.get(node.id) ?? 0;
    const list = groups.get(r) ?? [];

    list.push(node);
    groups.set(r, list);
  }

  const rankKeys = [...groups.keys()].sort((a, b) => a - b);
  const pos = new Map<string, GraphPos>();

  if (dir === 'LR') {
    const gx = 120;
    const gy = 30;
    const padX = 40;
    const padY = 44;
    const maxRows = Math.max(1, ...rankKeys.map((k) => groups.get(k)?.length ?? 0));
    const sw = Math.max(760, padX * 2 + rankKeys.length * nw + Math.max(0, rankKeys.length - 1) * gx);
    const sh = Math.max(380, padY * 2 + maxRows * nh + Math.max(0, maxRows - 1) * gy);

    rankKeys.forEach((rk, colIdx) => {
      const items = (groups.get(rk) ?? []).sort((a, b) => a.label.localeCompare(b.label));
      const colH = items.length * nh + Math.max(0, items.length - 1) * gy;
      const startY = (sh - colH) / 2;

      items.forEach((it, rowIdx) => pos.set(it.id, { x: padX + colIdx * (nw + gx), y: startY + rowIdx * (nh + gy) }));
    });

    return { pos, sw, sh };
  }

  const maxPerRow = 5;
  const gx = 32;
  const gy = 100;
  const subGy = 64;
  const padX = 40;
  const sw = padX * 2 + maxPerRow * nw + (maxPerRow - 1) * gx;
  let curY = 68;

  rankKeys.forEach((rk, rIdx) => {
    if (rIdx > 0) curY += gy;

    const items = (groups.get(rk) ?? []).sort((a, b) => a.label.localeCompare(b.label));

    splitRowChunks(items, maxPerRow).forEach((chunk, subIdx) => {
      if (subIdx > 0) curY += nh + subGy;

      const rowW = chunk.length * nw + (chunk.length - 1) * gx;
      const sx = (sw - rowW) / 2;

      chunk.forEach((it, cIdx) => pos.set(it.id, { x: sx + cIdx * (nw + gx), y: curY }));
    });
    curY += nh;
  });

  return { pos, sw, sh: Math.max(380, curY + 52) };
}

// Scale the current SVG in place so zoom never restarts Mermaid or loses a selection.
export function graphZoom(rt: Pick<DashRuntime, 'el'>, canvas: HTMLElement) {
  const out = rt.el('button', 'ctl-btn', '−');
  const reset = rt.el('button', 'ctl-btn', '100%');
  const plus = rt.el('button', 'ctl-btn', '+');
  const fit = rt.el('button', 'ctl-btn', 'Fit to width');
  let scale = 1;
  let fitWidth = false;

  out.setAttribute('aria-label', 'Zoom out');
  reset.setAttribute('aria-label', 'Reset zoom');
  plus.setAttribute('aria-label', 'Zoom in');

  const apply = (value?: number): void => {
    const svg = canvas.querySelector('svg');

    if (svg === null) return;

    const base = svg.viewBox.baseVal.width;

    if (base <= 0) return;

    if (value !== undefined) fitWidth = false;

    const style = getComputedStyle(canvas);
    const available = canvas.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);

    if (fitWidth && available <= 0) return;

    scale = fitWidth ? available / base : Math.min(2, Math.max(0.01, value ?? scale));
    fit.setAttribute('aria-pressed', String(fitWidth));
    svg.style.width = svg.style.minWidth = `${String(Math.floor(base * scale))}px`;
    reset.textContent = `${String(Math.round(scale * 100))}%`;
    reset.setAttribute('aria-label', `${reset.textContent} Reset zoom`);
    // Not `disabled`: a button reached by keyboard would lose the focus at the very press that takes it to its bound.
    out.setAttribute('aria-disabled', String(scale <= 0.25));
    plus.setAttribute('aria-disabled', String(scale >= 2));
  };

  const restore = (): void => {
    apply(1);
    canvas.scrollLeft = 0;
  };

  reset.addEventListener('click', restore);
  plus.addEventListener('click', () => {
    // Already larger when fitted to a wide screen: zooming in never shrinks.
    if (scale < 2) apply(scale + 0.15);
  });
  out.addEventListener('click', () => {
    // Already smaller when fitted to a narrow screen: zooming out never enlarges.
    if (scale > 0.25) apply(Math.max(0.25, scale - 0.15));
  });
  fit.addEventListener('click', () => {
    fitWidth = true;
    apply();
  });
  new ResizeObserver(() => {
    if (fitWidth) apply();
  }).observe(canvas);

  return { buttons: [out, reset, plus, fit], apply, restore };
}

function bindFlowNode(node: SVGElement, label: string, pick: () => void): void {
  node.setAttribute('role', 'button');
  node.setAttribute('tabindex', '0');
  node.setAttribute('aria-label', label);
  node.addEventListener('click', (event) => {
    event.stopPropagation();
    pick();
  });
  node.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    const panel = node.closest('[role="tabpanel"]');
    const id = node.dataset['id'];

    pick();

    // Native SVG selection redraws the graph. Keep keyboard focus on the same node.
    if (!node.isConnected && id !== undefined)
      panel?.querySelector<SVGElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  });
}

/** Lets go of what is selected in a drawing: by a click where nothing is drawn, or by Escape, the focus kept. */
function bindLetGo(canvas: HTMLElement, clear: () => void): void {
  canvas.addEventListener('click', clear);
  canvas.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    const node = document.activeElement;
    const id = node instanceof SVGElement ? node.dataset['id'] : undefined;
    const panel = canvas.closest('[role="tabpanel"]');

    clear();

    if (node?.isConnected === false && id !== undefined)
      panel?.querySelector<SVGElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  });
}

function drawMermaidFlowchartSvg(
  rt: DashRuntime,
  code: string,
  opts: {
    readonly dirOverride?: 'LR' | 'TD' | undefined;
    readonly selectedId?: string | undefined;
    readonly onPick?: ((id: string) => void) | undefined;
  } = {},
): SVGElement {
  const parsed = parseMermaidFlowchart(code);
  const dir = opts.dirOverride ?? parsed.dir;
  const nw = 212;
  const nh = 46;
  const { pos, sw, sh } = layoutMermaidNodes(parsed, dir, nw, nh);
  const outAdj = new Map<string, string[]>(parsed.nodes.map((n) => [n.id, []]));
  const inAdj = new Map<string, string[]>(parsed.nodes.map((n) => [n.id, []]));

  for (const e of parsed.edges) {
    if (e.from === e.to) continue;

    outAdj.get(e.from)?.push(e.to);
    inAdj.get(e.to)?.push(e.from);
  }

  const svg = rt.svg('svg', {
    viewBox: `0 0 ${String(sw)} ${String(sh)}`,
    class: 'svg-chart',
    style: `width:${String(Math.round(sw))}px;min-width:${String(Math.round(sw))}px;max-width:none`,
  });

  const prefix = opts.onPick === undefined ? 'doc' : 'mm';

  rt.arrowDefs(svg, prefix);
  const selId = opts.selectedId ?? '';
  const hasSel = selId.length > 0 && pos.has(selId);
  const selOut = new Set(outAdj.get(selId) ?? []);
  const selIn = new Set(inAdj.get(selId) ?? []);
  const edgeD = dir === 'TD' ? routeEdgePaths(parsed.edges, pos, nw, nh) : routeLrEdges(parsed.edges, pos, nw, nh);

  for (const e of parsed.edges) {
    const d = edgeD.get(`${e.from}→${e.to}`);

    if (d === undefined) continue;

    const isOut = hasSel && e.from === selId;
    const isIn = hasSel && e.to === selId;

    svg.append(
      rt.svg('path', {
        d,
        class: 'svg-edge',
        stroke: isOut ? 'var(--ok)' : isIn ? 'var(--warn)' : 'var(--ink-bar)',
        'stroke-width': isOut || isIn ? '2.4' : '1.4',
        'stroke-dasharray': e.dashed ? '6 4' : '',
        opacity: !hasSel ? '0.58' : isOut || isIn ? '0.96' : '0.08',
        'marker-end': `url(#${prefix}-${isOut ? 'out' : isIn ? 'in' : 'muted'})`,
      }),
    );
  }

  for (const node of parsed.nodes) {
    const p = pos.get(node.id);

    if (p === undefined) continue;

    const isSel = hasSel && node.id === selId;
    const isOut = hasSel && selOut.has(node.id);
    const isIn = hasSel && selIn.has(node.id);
    const dim = hasSel && !isSel && !isOut && !isIn;

    const g = rt.svg('g', {
      class: 'svg-node',
      transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`,
      opacity: dim ? '0.35' : '1',
    });

    g.append(
      rt.svg('rect', {
        width: String(nw),
        height: String(nh),
        rx: '8',
        fill: isSel ? 'var(--fg)' : isOut ? 'var(--ok-soft)' : isIn ? 'var(--warn-soft)' : 'var(--surface)',
        stroke: isSel ? 'var(--fg)' : isOut ? 'var(--ok)' : isIn ? 'var(--warn)' : 'var(--border)',
        'stroke-width': isSel || isOut || isIn ? '2.2' : '1.4',
      }),
    );

    const t = rt.svg('text', {
      x: String(nw / 2),
      y: '28',
      'text-anchor': 'middle',
      fill: isSel ? 'var(--bg)' : 'var(--fg)',
      'font-size': '13.5',
      'font-weight': '600',
    });

    t.textContent = node.label.length > 24 ? `${node.label.slice(0, 23)}…` : node.label;
    g.append(t);

    if (opts.onPick !== undefined) {
      const pick = opts.onPick;

      g.setAttribute('aria-pressed', String(isSel));
      g.setAttribute('data-id', node.id);
      bindFlowNode(g, node.label, () => {
        pick(node.id);
      });
    }

    g.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${node.label}\nOutgoing: ${String((outAdj.get(node.id) ?? []).length)}, Incoming: ${String((inAdj.get(node.id) ?? []).length)}`,
        );
    });
    g.addEventListener('mouseleave', rt.hideTip);
    svg.append(g);
  }

  svg.addEventListener('click', () => {
    if (selId) opts.onPick?.('');
  });

  return svg;
}

/** Mermaid 13 annotates each edge with its source and target. Keep selection on the rendered layout. */
function traceMermaid(svg: SVGElement, selected: string, onSelect: (id: string) => void): void {
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'Dependency flow');
  const nodes = [...svg.querySelectorAll<SVGElement>('g.node[data-id]')];
  const edges = [...svg.querySelectorAll<SVGElement>('g.edge[data-ast]')];

  const highlight = (id: string): void => {
    selected = id;
    const visible = new Set([id]);

    for (const edge of edges) {
      const pair = (edge.dataset['ast'] ?? '').slice(2).split('>');
      const active = pair.includes(id);

      if (active) for (const peer of pair) visible.add(peer);

      edge.style.opacity = id === '' || active ? '1' : '0.08';
    }

    for (const node of nodes) {
      const key = node.dataset['id'] ?? '';

      node.setAttribute('aria-pressed', String(id === key));
      node.style.opacity = id === '' || visible.has(key) ? '1' : '0.3';
      node.style.outline = id === key ? '2px solid var(--accent)' : '';
    }
  };

  for (const node of nodes) {
    const id = node.dataset['id'] ?? '';

    bindFlowNode(node, node.textContent.trim() || id, () => {
      highlight(selected === id ? '' : id);
      onSelect(selected);
    });
  }

  svg.addEventListener('click', () => {
    highlight('');
    onSelect('');
  });
  // Here rather than by a redraw, which would take the focused node away.
  svg.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    event.stopPropagation();
    highlight('');
    onSelect('');
  });
  highlight(selected);
}

function renderWorkspaceInspector(
  rt: DashRuntime,
  inspector: HTMLElement,
  sel: WsNode | undefined,
  opts: {
    readonly arrows: readonly WsArrow[];
    readonly targetId: string;
    readonly pathNodes: readonly string[];
    readonly pathReversed: boolean;
    readonly outD: ReadonlyMap<string, number>;
    readonly inD: ReadonlyMap<string, number>;
    readonly dOut: number;
    readonly dIn: number;
    readonly transitive: boolean;
    readonly labelById: ReadonlyMap<string, string>;
    readonly pkgNames: ReadonlySet<string>;
    readonly onPick: (id: string) => void;
    readonly onClearTarget: () => void;
  },
): void {
  inspector.textContent = '';

  if (sel === undefined) {
    inspector.append(
      rt.el('h3', undefined, 'All packages'),
      rt.el('p', 'card-note', 'Select a package above to see its dependencies, or the path to another one.'),
    );

    return;
  }

  const inst = opts.dOut + opts.dIn === 0 ? 0 : opts.dOut / (opts.dOut + opts.dIn);

  const head = rt.el('div', 'inspector-head');
  const titleBox = rt.el('div', 'controls');

  titleBox.append(rt.el('h3', undefined, sel.label), rt.el('span', 'chip chip-neutral', sel.group));

  const actions = rt.el('div', 'controls');

  if (opts.pkgNames.has(sel.label)) {
    const btn = rt.el('button', 'ctl-btn', 'Explore files →');

    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'true');
    btn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('graphs:pkg', { detail: sel.label }));
      window.dispatchEvent(new CustomEvent('dash:goto', { detail: 'explorer' }));
    });
    actions.append(btn);
  }

  const svgLink = rt.el('a', 'pill-link', 'Graphviz SVG ↗');

  svgLink.href = `files/${encodeURIComponent(sel.label)}.svg`;
  actions.append(svgLink);

  if (sel.href.length > 0) {
    const src = rt.el('a', 'pill-link', 'Source ↗');

    src.href = sel.href;
    actions.append(src);
  }

  head.append(titleBox, actions);
  inspector.append(head, rt.el('div', 'mono', sel.id));

  const stats = rt.el('div', 'stat-mini');

  for (const [v, l] of [
    [String(opts.outD.size), opts.transitive ? 'Transitive reach' : 'Fan-out'],
    [String(opts.inD.size), opts.transitive ? 'Blast radius' : 'Fan-in'],
    [inst.toFixed(2), 'Instability'],
  ] as const) {
    const b = rt.el('div', 'stat-box');

    b.append(rt.el('div', 'stat-num', v), rt.el('div', 'stat-lbl', l));
    stats.append(b);
  }

  inspector.append(stats);

  if (opts.targetId.length > 0 && opts.targetId !== sel.id) {
    const pBox = rt.el('div', 'path-box');
    const pHead = rt.el('div', 'inspector-head');
    const clrBtn = rt.el('button', 'ctl-btn', 'Clear path');
    const tLbl = opts.labelById.get(opts.targetId) ?? opts.targetId;

    clrBtn.type = 'button';
    clrBtn.addEventListener('click', opts.onClearTarget);
    pHead.append(
      rt.el(
        'span',
        'kpi-label',
        opts.pathNodes.length > 0
          ? `${opts.pathReversed ? 'Reverse path' : 'Shortest path'} (${String(opts.pathNodes.length - 1)} hops)`
          : `Path to ${tLbl}`,
      ),
      clrBtn,
    );
    pBox.append(pHead);

    if (opts.pathNodes.length === 0) {
      pBox.append(rt.el('p', 'card-note', `No directed dependency path between ${sel.label} and ${tLbl}.`));
    } else {
      const trail = rt.el('div', 'path-trail');

      opts.pathNodes.forEach((id, idx) => {
        if (idx > 0) trail.append(rt.el('span', 'muted', '→'));

        const btn = rt.el('button', 'mini-node path', opts.labelById.get(id) ?? id);

        btn.type = 'button';
        btn.addEventListener('click', () => {
          opts.onPick(id);
        });
        trail.append(btn);
      });
      pBox.append(trail);
    }

    inspector.append(pBox);
  }

  inspector.append(dependencyLists(rt, sel.id, opts.arrows, opts.outD, opts.inD, opts.labelById, opts.onPick));
}

function drawWorkspaceSvg(
  rt: DashRuntime,
  visNodes: readonly WsNode[],
  visArrows: readonly WsArrow[],
  opts: {
    readonly selectedId: string;
    readonly pathNodes: readonly string[];
    readonly query: string;
    readonly transitive: boolean;
    readonly outAdj: ReadonlyMap<string, readonly string[]>;
    readonly inAdj: ReadonlyMap<string, readonly string[]>;
    readonly outD: ReadonlyMap<string, number>;
    readonly inD: ReadonlyMap<string, number>;
    readonly onToggleNode: (id: string) => void;
  },
): SVGElement {
  const layerOrder = ['core', 'runtime', 'kit', 'adapter', 'tooling'];
  const layerColor = (g: string): string => `var(--g-${layerOrder.includes(g) ? g : 'tooling'})`;
  const maxPerRow = 5;
  const nw = 204;
  const nh = 48;
  const gx = 28;
  const gy = 112;
  const subGy = 78;
  const padX = 104;
  const padR = 24;
  const sw = padX + maxPerRow * nw + (maxPerRow - 1) * gx + padR;

  const lanes: { readonly layer: string; readonly rows: readonly (readonly WsNode[])[] }[] = [];

  for (const layer of [...layerOrder].reverse()) {
    const items = visNodes.filter((n) => n.group === layer).sort((a, b) => a.label.localeCompare(b.label));

    if (items.length === 0) continue;

    lanes.push({ layer, rows: splitRowChunks(items, maxPerRow) });
  }

  const pos = new Map<string, GraphPos>();
  const laneMeta: { readonly layer: string; readonly y: number; readonly sepY: number | undefined }[] = [];
  let curY = 88;

  lanes.forEach((lane, lIdx) => {
    if (lIdx > 0) curY += gy;

    const sepY = lIdx > 0 ? curY - gy / 2 : undefined;

    laneMeta.push({ layer: lane.layer, y: curY, sepY });

    lane.rows.forEach((chunk, subIdx) => {
      if (subIdx > 0) curY += nh + subGy;

      const rowW = chunk.length * nw + (chunk.length - 1) * gx;
      const sx = padX + (sw - padX - padR - rowW) / 2;

      chunk.forEach((it, col) => pos.set(it.id, { x: sx + col * (nw + gx), y: curY }));
    });
    curY += nh;
  });

  const sh = Math.max(420, curY + 56);

  const svg = rt.svg('svg', {
    viewBox: `0 0 ${String(sw)} ${String(sh)}`,
    class: 'svg-chart',
    style: `width:${String(Math.round(sw))}px;min-width:${String(Math.round(sw))}px;max-width:none`,
  });

  rt.arrowDefs(svg, 'ws');

  for (const lm of laneMeta) {
    if (lm.sepY !== undefined) {
      svg.append(
        rt.svg('line', {
          x1: '16',
          x2: String(sw - 24),
          y1: lm.sepY.toFixed(1),
          y2: lm.sepY.toFixed(1),
          stroke: 'var(--border-soft)',
          'stroke-dasharray': '4 6',
        }),
      );
    }

    const lbl = rt.svg('text', {
      x: '18',
      y: String(lm.y + 29),
      fill: layerColor(lm.layer),
      'font-size': '13.5',
      'font-weight': '600',
    });

    lbl.textContent = lm.layer;
    svg.append(lbl);
  }

  const hasSel = opts.selectedId.length > 0 && pos.has(opts.selectedId);
  const hasPath = opts.pathNodes.length >= 2;
  const pathNodeSet = new Set(opts.pathNodes);
  const pathEdgeSet = new Set<string>();

  for (let i = 0; i < opts.pathNodes.length - 1; i += 1)
    pathEdgeSet.add(`${opts.pathNodes[i] ?? ''}→${opts.pathNodes[i + 1] ?? ''}`);

  const paths = routeEdgePaths(visArrows, pos, nw, nh);

  for (const a of visArrows) {
    const d = paths.get(`${a.from}→${a.to}`);

    if (d === undefined) continue;

    const isPath = hasPath && pathEdgeSet.has(`${a.from}→${a.to}`);

    const isOut =
      !hasPath &&
      hasSel &&
      (a.from === opts.selectedId || (opts.transitive && opts.outD.has(a.from) && opts.outD.has(a.to)));

    const isIn =
      !hasPath &&
      hasSel &&
      (a.to === opts.selectedId || (opts.transitive && opts.inD.has(a.from) && opts.inD.has(a.to)));

    const active = isPath || isOut || isIn;
    let stroke = 'var(--border)';
    let marker = 'url(#ws-muted)';

    if (isPath) {
      stroke = 'var(--accent)';
      marker = 'url(#ws-path)';
    } else if (isOut) {
      stroke = 'var(--ok)';
      marker = 'url(#ws-out)';
    } else if (isIn) {
      stroke = 'var(--warn)';
      marker = 'url(#ws-in)';
    }

    svg.append(
      rt.svg('path', {
        d,
        class: 'svg-edge',
        stroke,
        'stroke-width': isPath ? '2.8' : active ? '2.2' : '1.2',
        'stroke-dasharray': a.types ? '5 4' : '',
        opacity: !hasSel && !hasPath ? '0.42' : active ? '0.94' : '0.07',
        'marker-end': marker,
      }),
    );
  }

  for (const item of visNodes) {
    const p = pos.get(item.id);

    if (p === undefined) continue;

    const isSel = hasSel && item.id === opts.selectedId;
    const onPath = hasPath && pathNodeSet.has(item.id);
    const outH = hasPath ? undefined : opts.outD.get(item.id);
    const inH = hasPath ? undefined : opts.inD.get(item.id);

    const dim =
      (hasPath && !onPath) ||
      (!hasPath && hasSel && !isSel && outH === undefined && inH === undefined) ||
      (opts.query.length > 0 && !item.label.toLowerCase().includes(opts.query));

    let fill = 'var(--surface)';
    let border = layerColor(item.group);
    let swNode = '1.4';

    if (isSel) {
      fill = 'var(--fg)';
      border = 'var(--fg)';
      swNode = '2.2';
    } else if (onPath) {
      fill = 'var(--accent-soft)';
      border = 'var(--accent)';
      swNode = '2.2';
    } else if (outH !== undefined) {
      fill = 'var(--ok-soft)';
      border = 'var(--ok)';
      swNode = '2.2';
    } else if (inH !== undefined) {
      fill = 'var(--warn-soft)';
      border = 'var(--warn)';
      swNode = '2.2';
    }

    const g = rt.svg('g', {
      class: 'svg-node',
      transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`,
      opacity: dim ? '0.34' : '1',
    });

    g.append(
      rt.svg('rect', {
        width: String(nw),
        height: String(nh),
        rx: '8',
        fill,
        stroke: border,
        'stroke-width': swNode,
      }),
    );
    const hop = outH ?? inH;

    const t = rt.svg('text', {
      x: String(nw / 2),
      y: '29',
      'text-anchor': 'middle',
      fill: isSel ? 'var(--bg)' : 'var(--fg)',
      'font-size': '14',
      'font-weight': '600',
    });

    const maxChars = 24;

    t.textContent = `${item.label.length > maxChars ? `${item.label.slice(0, maxChars - 1)}…` : item.label}${opts.transitive && hop !== undefined && hop > 1 ? ` (${String(hop)}h)` : ''}`;
    g.append(t);
    g.setAttribute('data-id', item.id);
    g.setAttribute('aria-pressed', String(isSel));
    bindFlowNode(g, item.label, () => {
      opts.onToggleNode(item.id);
    });
    g.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${item.label} (${item.group})\nOut: ${String((opts.outAdj.get(item.id) ?? []).length)}, In: ${String((opts.inAdj.get(item.id) ?? []).length)}`,
        );
    });
    g.addEventListener('mouseleave', rt.hideTip);
    svg.append(g);
  }

  return svg;
}

function drawPackageFileSvg(
  rt: DashRuntime,
  pkgNodes: readonly PkgFileNode[],
  pkgArrows: readonly PkgFileArrow[],
  opts: {
    readonly selectedFile: string;
    readonly outD: ReadonlyMap<string, number>;
    readonly inD: ReadonlyMap<string, number>;
    readonly transitive: boolean;
    readonly query: string;
    readonly fOut: ReadonlyMap<string, readonly string[]>;
    readonly fIn: ReadonlyMap<string, readonly string[]>;
    readonly onPickFile: (id: string) => void;
  },
): SVGElement {
  const depth = new Map<string, number>(pkgNodes.map((n) => [n.id, 0]));

  for (let pass = 0; pass < Math.min(8, pkgNodes.length); pass += 1) {
    for (const a of pkgArrows) {
      if (a.from === a.to) continue;

      const dF = depth.get(a.from) ?? 0;

      if ((depth.get(a.to) ?? 0) < dF + 1 && dF < 7) depth.set(a.to, dF + 1);
    }
  }

  const byLayer = new Map<number, PkgFileNode[]>();

  for (const fn of pkgNodes) {
    const d = depth.get(fn.id) ?? 0;
    const list = byLayer.get(d) ?? [];

    list.push(fn);
    byLayer.set(d, list);
  }

  const keys = [...byLayer.keys()].sort((a, b) => a - b);
  const maxPerRow = 4;
  const nw = 196;
  const nh = 44;
  const gx = 30;
  const gy = 86;
  const subGy = 58;
  const sw = 48 + maxPerRow * nw + (maxPerRow - 1) * gx;
  const pos = new Map<string, GraphPos>();
  let curY = 64;

  keys.forEach((k, rIdx) => {
    if (rIdx > 0) curY += gy;

    const items = (byLayer.get(k) ?? []).sort((a, b) => a.label.localeCompare(b.label));

    splitRowChunks(items, maxPerRow).forEach((chunk, subIdx) => {
      if (subIdx > 0) curY += nh + subGy;

      const rowW = chunk.length * nw + (chunk.length - 1) * gx;
      const sx = (sw - rowW) / 2;

      chunk.forEach((fn, cIdx) => pos.set(fn.id, { x: sx + cIdx * (nw + gx), y: curY }));
    });
    curY += nh;
  });

  const sh = Math.max(260, curY + 48);

  const pkgSvg = rt.svg('svg', {
    viewBox: `0 0 ${String(sw)} ${String(sh)}`,
    class: 'svg-chart',
    style: `width:${String(sw)}px;min-width:${String(sw)}px;max-width:none`,
  });

  rt.arrowDefs(pkgSvg, 'pk');
  const hasSel = opts.selectedFile.length > 0 && pos.has(opts.selectedFile);
  const selOut = opts.outD;
  const selIn = opts.inD;
  const paths = routeEdgePaths(pkgArrows, pos, nw, nh);

  for (const a of pkgArrows) {
    const d = paths.get(`${a.from}→${a.to}`);

    if (d === undefined) continue;

    const isOut =
      hasSel && (a.from === opts.selectedFile || (opts.transitive && selOut.has(a.from) && selOut.has(a.to)));

    const isIn = hasSel && (a.to === opts.selectedFile || (opts.transitive && selIn.has(a.from) && selIn.has(a.to)));

    pkgSvg.append(
      rt.svg('path', {
        d,
        class: 'svg-edge',
        'stroke-dasharray': a.types ? '5 4' : 'none',
        stroke: isOut ? 'var(--ok)' : isIn ? 'var(--warn)' : 'var(--border)',
        'stroke-width': isOut || isIn ? '2.2' : '1.2',
        opacity: !hasSel ? '0.45' : isOut || isIn ? '0.95' : '0.07',
        'marker-end': isOut ? 'url(#pk-out)' : isIn ? 'url(#pk-in)' : 'url(#pk-muted)',
      }),
    );
  }

  for (const fn of pkgNodes) {
    const p = pos.get(fn.id);

    if (p === undefined) continue;

    const isSel = hasSel && fn.id === opts.selectedFile;
    const isOut = hasSel && selOut.has(fn.id);
    const isIn = hasSel && selIn.has(fn.id);

    const dim =
      (hasSel && !isSel && !isOut && !isIn) ||
      (opts.query.length > 0 && !`${fn.label} ${fn.id}`.toLowerCase().includes(opts.query));

    const g = rt.svg('g', {
      class: 'svg-node',
      transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`,
      opacity: dim ? '0.35' : '1',
    });

    g.append(
      rt.svg('rect', {
        width: String(nw),
        height: String(nh),
        rx: '8',
        fill: isSel ? 'var(--fg)' : isOut ? 'var(--ok-soft)' : isIn ? 'var(--warn-soft)' : 'var(--surface)',
        stroke: isSel ? 'var(--fg)' : isOut ? 'var(--ok)' : isIn ? 'var(--warn)' : 'var(--border)',
        'stroke-width': isSel || isOut || isIn ? '2' : '1.3',
      }),
    );

    const t = rt.svg('text', {
      x: String(nw / 2),
      y: '26',
      'text-anchor': 'middle',
      fill: isSel ? 'var(--bg)' : 'var(--fg)',
      'font-size': '13',
      'font-weight': '600',
    });

    t.textContent = fn.label.length > 20 ? `${fn.label.slice(0, 19)}…` : fn.label;
    g.append(t);
    g.setAttribute('data-id', fn.id);
    g.setAttribute('aria-pressed', String(isSel));
    bindFlowNode(g, fn.id, () => {
      opts.onPickFile(fn.id);
    });
    g.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${fn.id}\nImports: ${String((opts.fOut.get(fn.id) ?? []).length)}, Imported by: ${String((opts.fIn.get(fn.id) ?? []).length)}`,
        );
    });
    g.addEventListener('mouseleave', rt.hideTip);
    pkgSvg.append(g);
  }

  return pkgSvg;
}

function graphUrlParams(): { readonly graph: string; readonly node: string; readonly tab: string } {
  const params = new URLSearchParams(window.location.search);
  const raw = window.location.hash.slice(1);
  const panel = raw.length > 0 ? document.getElementById(raw)?.closest<HTMLElement>('[role="tabpanel"]') : null;
  const tab = panel?.id.startsWith('panel-') ? panel.id.slice(6) : raw;

  return {
    graph: params.get('graph') ?? '',
    node: params.get('node') ?? '',
    tab,
  };
}

function setGraphUrlParams(tab: string, graph: string, node: string, replace: boolean): void {
  const url = new URL(window.location.href);

  if (graph.length > 0) url.searchParams.set('graph', graph);
  else url.searchParams.delete('graph');

  if (node.length > 0) url.searchParams.set('node', node);
  else url.searchParams.delete('node');

  const currentHash = window.location.hash.slice(1);

  const currentPanel =
    currentHash.length > 0 ? document.getElementById(currentHash)?.closest<HTMLElement>('[role="tabpanel"]') : null;

  const currentTab = currentPanel?.id.startsWith('panel-') ? currentPanel.id.slice(6) : currentHash;

  url.hash = currentTab === tab && currentHash.length > 0 ? currentHash : tab;

  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (next === current) return;

  if (replace) window.history.replaceState(null, '', next);
  else window.history.pushState(null, '', next);
}

interface AdjEntry {
  readonly id: string;
  readonly label: string;
  readonly out: readonly { readonly id: string; readonly label: string; readonly tags: readonly string[] }[];
  readonly incoming: readonly { readonly id: string; readonly label: string; readonly tags: readonly string[] }[];
  readonly flagged: readonly string[];
}

function buildAdjacencyDetails(
  rt: DashRuntime,
  summary: string,
  entries: readonly AdjEntry[],
  onPick: (id: string) => void,
): HTMLDetailsElement {
  const details = rt.el('details', 'adj-details');

  details.append(rt.el('summary', undefined, summary));
  const wrap = rt.el('div', 'table-wrap');
  const table = rt.el('table');

  table.setAttribute('aria-label', summary);
  const thead = rt.el('thead');
  const hr = rt.el('tr');

  for (const h of ['Node (full path)', 'Outgoing relationships', 'Incoming relationships', 'Status'])
    hr.append(rt.el('th', undefined, h));

  thead.append(hr);
  const tbody = rt.el('tbody');

  const renderRefs = (
    items: readonly { readonly id: string; readonly label: string; readonly tags: readonly string[] }[],
    cls: string,
  ): HTMLTableCellElement => {
    const td = rt.el('td');

    if (items.length === 0) {
      td.append(rt.el('span', 'muted', 'None'));

      return td;
    }

    const box = rt.el('div', 'dep-list');

    for (const item of items) {
      const btn = rt.el('button', `mini-node ${cls}`, item.label);

      btn.type = 'button';
      btn.setAttribute('aria-label', `${item.label}${item.tags.length > 0 ? ` (${item.tags.join(', ')})` : ''}`);
      btn.addEventListener('click', () => {
        onPick(item.id);
      });
      box.append(btn);

      for (const tag of item.tags) {
        box.append(rt.el('span', tag === 'cycle' || tag === 'violation' ? 'edge-tag bad' : 'edge-tag', tag));
      }
    }

    td.append(box);

    return td;
  };

  for (const entry of entries) {
    const tr = rt.el('tr');
    const tdNode = rt.el('td', 'mono');
    const pickBtn = rt.el('button', 'mini-node', entry.id);

    pickBtn.type = 'button';
    pickBtn.addEventListener('click', () => {
      onPick(entry.id);
    });
    tdNode.append(pickBtn);
    const tdStatus = rt.el('td');

    if (entry.flagged.length === 0) tdStatus.append(rt.el('span', 'muted', 'OK'));
    else {
      for (const flag of entry.flagged) tdStatus.append(rt.el('span', 'edge-tag bad', flag));
    }

    tr.append(tdNode, renderRefs(entry.out, 'out'), renderRefs(entry.incoming, 'in'), tdStatus);
    tbody.append(tr);
  }

  table.append(thead, tbody);
  wrap.append(table);
  details.append(wrap);

  return details;
}

/** A box's place on the vertical axis, in pixels. */
interface VerticalBox {
  readonly top: number;
  readonly bottom: number;
}

/**
 * How far a list scrolls to show one of its rows: to the middle of the list when any of it is cut off, not at all
 * when it is whole.
 *
 * @param list - The list's visible box.
 * @param row - The row's box, on the same axis.
 * @returns The distance to add to the list's scroll position, in pixels.
 * @example
 * listScrollBy({ top: 0, bottom: 400 }, { top: 600, bottom: 640 }); // 420: the row comes to the middle
 */
export function listScrollBy(list: VerticalBox, row: VerticalBox): number {
  if (row.top >= list.top && row.bottom <= list.bottom) return 0;

  return (row.top + row.bottom - list.top - list.bottom) / 2;
}

function bindSearchListKeys(input: HTMLInputElement, box: HTMLElement): void {
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') box.hidden = true;
    else if (ev.key === 'ArrowDown' && !box.hidden) {
      ev.preventDefault();
      box.querySelector<HTMLButtonElement>('button')?.focus();
    }
  });
  box.addEventListener('keydown', (ev) => {
    const items = [...box.querySelectorAll<HTMLButtonElement>('button')];
    const idx = items.findIndex((b) => b === document.activeElement);

    if (ev.key === 'Escape') {
      box.hidden = true;
      input.focus();
    } else if (ev.key === 'ArrowDown' && idx >= 0) {
      ev.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (ev.key === 'ArrowUp' && idx >= 0) {
      ev.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    }
  });
}

function mountWorkspaceMap(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-map');

  if (panel === null) return;

  const ws = rt.f(rt.f(raw, 'graph'), 'workspace');
  const allPackages = rt.arr(rt.f(rt.f(raw, 'graph'), 'packages'));
  const pkgNames = new Set(allPackages.map((p) => rt.s(rt.f(p, 'name'))));
  const wsCycles = rt.arr(rt.f(ws, 'cycles')).map((c) => rt.arr(c).map((x) => rt.s(x)));
  const allViolations = rt.arr(rt.f(rt.f(raw, 'graph'), 'violations'));

  const nodes: WsNode[] = rt.arr(rt.f(ws, 'nodes')).map((n) => ({
    id: rt.s(rt.f(n, 'id')),
    label: rt.s(rt.f(n, 'label')),
    group: rt.s(rt.f(n, 'group')) || 'tooling',
    href: rt.s(rt.f(n, 'href')),
  }));

  const arrows: WsArrow[] = rt.arr(rt.f(ws, 'arrows')).map((a) => ({
    from: rt.s(rt.f(a, 'from')),
    to: rt.s(rt.f(a, 'to')),
    types: rt.b(rt.f(a, 'types')),
    exports: rt.b(rt.f(a, 'exports')),
  }));

  const fileSearchIndex = allPackages.flatMap((pkg) => {
    const pkgName = rt.s(rt.f(pkg, 'name'));

    return rt.arr(rt.f(pkg, 'nodes')).map((fn) => ({
      pkg: pkgName,
      id: rt.s(rt.f(fn, 'id')),
      label: rt.s(rt.f(fn, 'label')),
    }));
  });

  const layerOrder = ['core', 'runtime', 'kit', 'adapter', 'tooling'];
  const labelById = new Map(nodes.map((n) => [n.id, n.label]));

  const card = rt.el('section', 'card');

  card.id = 'graphs-map';
  const head = rt.el('div', 'card-head');
  const left = rt.el('div');

  left.append(
    rt.el('h2', undefined, 'Dependencies between packages'),
    rt.el(
      'p',
      'card-note',
      'Select a package to see what it imports and what imports it. Transitive adds the indirect ones.',
    ),
  );
  const toolbar = rt.el('div', 'controls');
  const search = rt.search('Find package or file path');
  const pathSel = rt.el('select', 'select-input');
  const transBtn = rt.el('button', 'ctl-btn', 'Transitive');
  const isolateBtn = rt.el('button', 'ctl-btn', 'Isolate');
  const edgeBtn = rt.el('button', 'ctl-btn', 'Type/export');

  const canvas = rt.el('div', 'svg-canvas');
  const zoom = graphZoom(rt, canvas);
  const expBtn = rt.el('button', 'ctl-btn', 'Export SVG');
  const copyLinkBtn = rt.copyBtn('Copy link', () => window.location.href);
  const resetBtn = rt.el('button', 'ctl-btn', 'Reset');

  const emptyOpt = rt.el('option', undefined, 'Path to: none');

  emptyOpt.value = '';
  pathSel.append(emptyOpt);

  for (const n of [...nodes].sort((a, b) => a.label.localeCompare(b.label))) {
    const opt = rt.el('option', undefined, `Path to: ${n.label}`);

    opt.value = n.id;
    pathSel.append(opt);
  }

  for (const b of [transBtn, isolateBtn, edgeBtn, ...zoom.buttons, expBtn, resetBtn]) b.type = 'button';

  transBtn.setAttribute('aria-pressed', 'false');
  isolateBtn.setAttribute('aria-pressed', 'false');
  edgeBtn.setAttribute('aria-pressed', 'true');
  toolbar.append(
    search,
    rt.labeled(pathSel, 'Trace shortest path to target package'),
    transBtn,
    isolateBtn,
    edgeBtn,
    ...zoom.buttons,
    expBtn,
    copyLinkBtn,
    resetBtn,
  );
  head.append(left, toolbar);

  const searchHitsBox = rt.el('div', 'search-results');

  searchHitsBox.setAttribute('role', 'listbox');
  searchHitsBox.setAttribute('aria-label', 'Search results');
  searchHitsBox.hidden = true;

  const noticeBox = rt.el('div', 'notice-bar');

  noticeBox.setAttribute('role', 'status');
  noticeBox.hidden = true;

  const layerBar = rt.el('div', 'layer-bar');
  const activeLayers = new Set(layerOrder);
  let showSpecial = true;
  let transitive = false;

  const initParams = graphUrlParams();
  let selectedId = nodes.find((n) => n.label === 'cli')?.id ?? nodes[0]?.id ?? '';
  let noticeMsg = '';

  if ((initParams.tab === '' || initParams.tab === 'map') && initParams.node.length > 0) {
    if (nodes.some((n) => n.id === initParams.node)) selectedId = initParams.node;
    else {
      selectedId = '';
      noticeMsg = `Package "${initParams.node}" was not found; showing the full workspace graph.`;
    }
  }

  let targetId = '';
  let latestSvg: SVGElement | undefined;

  const panHint = rt.el('p', 'pan-hint', 'Swipe sideways to see the whole diagram.');
  const inspector = rt.el('aside', 'inspector');
  const adjContainer = rt.el('div');

  const syncNotice = (): void => {
    noticeBox.hidden = noticeMsg.length === 0;
    noticeBox.textContent = noticeMsg;
  };

  const renderSearchHits = (q: string): void => {
    searchHitsBox.textContent = '';

    if (q.length === 0) {
      searchHitsBox.hidden = true;

      return;
    }

    const pkgMatches = nodes.filter((n) => `${n.label} ${n.id}`.toLowerCase().includes(q));
    const fileMatches = fileSearchIndex.filter((fn) => `${fn.pkg} ${fn.label} ${fn.id}`.toLowerCase().includes(q));

    if (pkgMatches.length === 0 && fileMatches.length === 0) {
      searchHitsBox.hidden = false;
      searchHitsBox.append(rt.el('div', 'muted', `No packages or files match "${search.value.trim()}".`));

      return;
    }

    searchHitsBox.hidden = false;

    for (const pm of pkgMatches.slice(0, 8)) {
      const btn = rt.el('button', 'search-hit');

      btn.type = 'button';
      btn.setAttribute('role', 'option');
      btn.append(rt.el('span', undefined, pm.id), rt.el('span', 'pkg-tag', `package, ${pm.group}`));
      btn.addEventListener('click', () => {
        selectedId = pm.id;
        noticeMsg = '';
        searchHitsBox.hidden = true;
        setGraphUrlParams('map', 'workspace', pm.id, false);
        draw();
      });
      searchHitsBox.append(btn);
    }

    for (const fm of fileMatches.slice(0, 12)) {
      const btn = rt.el('button', 'search-hit');

      btn.type = 'button';
      btn.setAttribute('role', 'option');
      btn.append(rt.el('span', undefined, fm.id), rt.el('span', 'pkg-tag', `file, ${fm.pkg}`));
      btn.addEventListener('click', () => {
        searchHitsBox.hidden = true;
        setGraphUrlParams('explorer', fm.pkg, fm.id, false);
        window.dispatchEvent(new CustomEvent('graphs:open', { detail: { pkg: fm.pkg, node: fm.id } }));
        window.dispatchEvent(new CustomEvent('dash:goto', { detail: 'explorer' }));
      });
      searchHitsBox.append(btn);
    }
  };

  const draw = (): void => {
    syncNotice();
    const visNodes = nodes.filter((n) => activeLayers.has(n.group));
    const visSet = new Set(visNodes.map((n) => n.id));

    const visArrows = arrows.filter(
      (a) => a.from !== a.to && visSet.has(a.from) && visSet.has(a.to) && (showSpecial || (!a.types && !a.exports)),
    );

    const outAdj = new Map<string, string[]>(visNodes.map((n) => [n.id, []]));
    const inAdj = new Map<string, string[]>(visNodes.map((n) => [n.id, []]));

    for (const a of visArrows) {
      outAdj.get(a.from)?.push(a.to);
      inAdj.get(a.to)?.push(a.from);
    }

    const hasSel = selectedId.length > 0 && visSet.has(selectedId);
    const outD = hasSel ? bfsReach(selectedId, outAdj, transitive) : new Map<string, number>();
    const inD = hasSel ? bfsReach(selectedId, inAdj, transitive) : new Map<string, number>();
    let pathNodes: readonly string[] = [];
    let pathReversed = false;

    if (hasSel && targetId.length > 0 && targetId !== selectedId && visSet.has(targetId)) {
      const fwd = shortestPath(selectedId, targetId, outAdj);

      if (fwd.length > 0) pathNodes = fwd;
      else {
        const rev = shortestPath(targetId, selectedId, outAdj);

        if (rev.length > 0) {
          pathNodes = rev;
          pathReversed = true;
        }
      }
    }

    const query = search.value.trim().toLowerCase();

    isolateBtn.disabled = !hasSel;

    const visible = isolateGraph(
      visNodes,
      visArrows,
      selectedId,
      outD,
      inD,
      isolateBtn.getAttribute('aria-pressed') === 'true',
      pathNodes,
    );

    latestSvg = drawWorkspaceSvg(rt, visible.nodes, visible.arrows, {
      selectedId,
      pathNodes,
      query,
      transitive,
      outAdj,
      inAdj,
      outD,
      inD,
      onToggleNode: (id) => {
        selectedId = selectedId === id ? '' : id;
        noticeMsg = '';
        setGraphUrlParams('map', 'workspace', selectedId, false);
        draw();
      },
    });

    canvas.textContent = '';
    canvas.append(latestSvg);
    zoom.apply();

    const sel = nodes.find((n) => n.id === selectedId);

    renderWorkspaceInspector(rt, inspector, sel, {
      arrows: visArrows,
      targetId,
      pathNodes,
      pathReversed,
      outD,
      inD,
      dOut: sel === undefined ? 0 : (outAdj.get(sel.id) ?? []).length,
      dIn: sel === undefined ? 0 : (inAdj.get(sel.id) ?? []).length,
      transitive,
      labelById,
      pkgNames,
      onPick: (id) => {
        selectedId = id;
        noticeMsg = '';
        setGraphUrlParams('map', 'workspace', id, false);
        draw();
      },
      onClearTarget: () => {
        targetId = '';
        pathSel.value = '';
        draw();
      },
    });

    adjContainer.textContent = '';
    const cycleSet = new Set(wsCycles.flat());
    const violationSet = new Set<string>();

    for (const v of allViolations) {
      violationSet.add(rt.s(rt.f(v, 'from')));
      violationSet.add(rt.s(rt.f(v, 'to')));
    }

    const wsEntries: AdjEntry[] = [...visNodes]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((n) => {
        const out = visArrows
          .filter((a) => a.from === n.id)
          .map((a) => ({
            id: a.to,
            label: a.to,
            tags: [
              ...(a.types ? ['type-only'] : []),
              ...(a.exports ? ['re-export'] : []),
              ...(cycleSet.has(n.id) && cycleSet.has(a.to) ? ['cycle'] : []),
            ],
          }));

        const incoming = visArrows
          .filter((a) => a.to === n.id)
          .map((a) => ({
            id: a.from,
            label: a.from,
            tags: [
              ...(a.types ? ['type-only'] : []),
              ...(a.exports ? ['re-export'] : []),
              ...(cycleSet.has(n.id) && cycleSet.has(a.from) ? ['cycle'] : []),
            ],
          }));

        const flagged = [...(cycleSet.has(n.id) ? ['cycle'] : []), ...(violationSet.has(n.id) ? ['violation'] : [])];

        return { id: n.id, label: n.label, out, incoming, flagged };
      });

    adjContainer.append(
      buildAdjacencyDetails(
        rt,
        `Accessible textual adjacency view (${String(visNodes.length)} packages, ${String(visArrows.length)} relationships)`,
        wsEntries,
        (id) => {
          selectedId = id;
          noticeMsg = '';
          setGraphUrlParams('map', 'workspace', id, false);
          draw();
        },
      ),
    );
  };

  for (const layer of layerOrder) {
    if (!nodes.some((n) => n.group === layer)) continue;

    const btn = rt.el('button', 'layer-btn');
    const sw = rt.el('span', 'swatch');

    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'true');
    sw.style.background = `var(--g-${layer})`;
    btn.append(sw, layer);
    btn.addEventListener('click', () => {
      if (activeLayers.has(layer) && activeLayers.size > 1) activeLayers.delete(layer);
      else activeLayers.add(layer);

      btn.setAttribute('aria-pressed', String(activeLayers.has(layer)));
      draw();
    });
    layerBar.append(btn);
  }

  bindLetGo(canvas, () => {
    if (selectedId === '') return;

    selectedId = '';
    noticeMsg = '';
    setGraphUrlParams('map', 'workspace', '', false);
    draw();
  });
  search.addEventListener('input', () => {
    renderSearchHits(search.value.trim().toLowerCase());
    draw();
  });
  bindSearchListKeys(search, searchHitsBox);
  window.addEventListener('popstate', () => {
    const p = graphUrlParams();

    if (p.tab !== '' && p.tab !== 'map') return;

    if (p.node.length === 0) {
      selectedId = '';
      noticeMsg = '';
    } else if (nodes.some((n) => n.id === p.node)) {
      selectedId = p.node;
      noticeMsg = '';
    } else {
      selectedId = '';
      noticeMsg = `Package "${p.node}" was not found; showing the full workspace graph.`;
    }

    draw();
  });
  pathSel.addEventListener('change', () => {
    targetId = pathSel.value;
    draw();
  });
  transBtn.addEventListener('click', () => {
    transitive = !transitive;
    transBtn.setAttribute('aria-pressed', String(transitive));
    draw();
  });
  isolateBtn.addEventListener('click', () => {
    isolateBtn.setAttribute('aria-pressed', String(isolateBtn.getAttribute('aria-pressed') !== 'true'));
    draw();
  });
  edgeBtn.addEventListener('click', () => {
    showSpecial = !showSpecial;
    edgeBtn.setAttribute('aria-pressed', String(showSpecial));
    draw();
  });
  expBtn.addEventListener('click', () => {
    if (latestSvg !== undefined) rt.exportSvg(latestSvg, 'workspace-graph.svg');
  });
  resetBtn.addEventListener('click', () => {
    selectedId = '';
    targetId = '';
    noticeMsg = '';
    pathSel.value = '';
    search.value = '';
    searchHitsBox.hidden = true;
    setGraphUrlParams('map', 'workspace', '', false);
    isolateBtn.setAttribute('aria-pressed', 'false');
    zoom.restore();

    draw();
  });

  draw();
  card.append(head, searchHitsBox, noticeBox, layerBar, canvas, panHint, inspector, adjContainer);
  panel.append(card);
}

function mountPackageExplorer(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-explorer');

  if (panel === null) return;

  const packages = rt
    .arr(rt.f(rt.f(raw, 'graph'), 'packages'))
    .map((pkg) => ({
      name: rt.s(rt.f(pkg, 'name')),
      nodes: rt.arr(rt.f(pkg, 'nodes')).map((n) => ({
        id: rt.s(rt.f(n, 'id')),
        label: rt.s(rt.f(n, 'label')),
        href: rt.s(rt.f(n, 'href')),
      })),
      arrows: rt
        .arr(rt.f(pkg, 'arrows'))
        .map((a) => ({ from: rt.s(rt.f(a, 'from')), to: rt.s(rt.f(a, 'to')), types: rt.b(rt.f(a, 'types')) })),
      cycles: rt.arr(rt.f(pkg, 'cycles')).map((c) => rt.arr(c).map((x) => rt.s(x))),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const pkgByName = new Map(packages.map((p) => [p.name, p]));
  const initParams = graphUrlParams();
  let activeName = packages[0]?.name ?? '';
  let selectedFile = '';
  let noticeMsg = '';

  if (initParams.graph.length > 0 && initParams.graph !== 'workspace') {
    const matchedPkg = pkgByName.get(initParams.graph);

    if (matchedPkg !== undefined) {
      activeName = matchedPkg.name;

      if (initParams.node.length > 0) {
        if (matchedPkg.nodes.some((n) => n.id === initParams.node)) selectedFile = initParams.node;
        else noticeMsg = `Node "${initParams.node}" was not found in ${matchedPkg.name}; showing the package graph.`;
      }
    } else {
      noticeMsg = `Package "${initParams.graph}" was not found; showing ${activeName}.`;
    }
  }

  const card = rt.el('section', 'card');

  card.id = 'graphs-explorer';
  const head = rt.el('div', 'card-head');
  const headCtls = rt.el('div', 'controls');
  const fileSearch = rt.search('Filter files by full path');
  const copyLinkBtn = rt.copyBtn('Copy link', () => window.location.href);

  const transitiveBtn = rt.el('button', 'ctl-btn', 'Transitive');
  const isolateBtn = rt.el('button', 'ctl-btn', 'Isolate');

  headCtls.append(fileSearch, transitiveBtn, isolateBtn, copyLinkBtn);
  head.append(rt.el('h2', undefined, 'Files of a package'), headCtls);

  const searchHitsBox = rt.el('div', 'search-results');

  searchHitsBox.setAttribute('role', 'listbox');
  searchHitsBox.setAttribute('aria-label', 'File search results across all packages');
  searchHitsBox.hidden = true;

  const noticeBox = rt.el('div', 'notice-bar');

  noticeBox.setAttribute('role', 'status');
  noticeBox.hidden = true;

  const mobileSel = rt.el('select', 'select-input pkg-mobile-sel');

  for (const p of packages) {
    const opt = rt.el('option', undefined, `${p.name} (${counted(p.nodes.length, 'file')})`);

    opt.value = p.name;
    mobileSel.append(opt);
  }

  const split = rt.el('div', 'pkg-split');
  const sidebar = rt.el('div', 'pkg-sidebar');
  const content = rt.el('div');

  const renderGlobalHits = (q: string): void => {
    searchHitsBox.textContent = '';

    if (q.length === 0) {
      searchHitsBox.hidden = true;

      return;
    }

    const hits = packages.flatMap((p) =>
      p.nodes
        .filter((fn) => `${p.name} ${fn.label} ${fn.id}`.toLowerCase().includes(q))
        .map((fn) => ({ pkg: p.name, fn })),
    );

    searchHitsBox.hidden = false;

    if (hits.length === 0) {
      searchHitsBox.append(
        rt.el('div', 'muted', `No files match "${fileSearch.value.trim()}" across workspace packages.`),
      );

      return;
    }

    for (const hit of hits.slice(0, 16)) {
      const btn = rt.el('button', 'search-hit');

      btn.type = 'button';
      btn.setAttribute('role', 'option');
      btn.append(rt.el('span', undefined, hit.fn.id), rt.el('span', 'pkg-tag', hit.pkg));
      btn.addEventListener('click', () => {
        activeName = hit.pkg;
        toPlace = true;
        selectedFile = hit.fn.id;
        noticeMsg = '';
        searchHitsBox.hidden = true;
        setGraphUrlParams('explorer', activeName, selectedFile, false);
        draw();
      });
      searchHitsBox.append(btn);
    }
  };

  // A package chosen elsewhere than in the list, still to be shown there. A click in the list or a redraw for another
  // reason leaves the list where the reader put it.
  let toPlace = true;
  // Whether the reader has the package's row before their eyes: a window made shorter must not take it away.
  let isRowShown = false;

  const activeRow = (): HTMLElement | null => sidebar.querySelector<HTMLElement>('.pkg-item[aria-pressed="true"]');

  const noteRow = (): void => {
    const row = activeRow();

    if (row !== null && sidebar.clientHeight > 0)
      isRowShown = listScrollBy(sidebar.getBoundingClientRect(), row.getBoundingClientRect()) === 0;
  };

  /** Scrolls the list, never the page, to the package: the reader sees what the control carried over. */
  const placeSidebar = (): void => {
    const row = activeRow();

    // No height while its tab is hidden or the screen too narrow for it: placed once it shows.
    if (!toPlace || row === null || sidebar.clientHeight === 0) return;

    toPlace = false;
    sidebar.scrollTop += listScrollBy(sidebar.getBoundingClientRect(), row.getBoundingClientRect());
    noteRow();
  };

  const draw = (): void => {
    noticeBox.hidden = noticeMsg.length === 0;
    noticeBox.textContent = noticeMsg;
    mobileSel.value = activeName;
    const hadFocus = sidebar.contains(document.activeElement);
    const scrolled = sidebar.scrollTop;

    sidebar.textContent = '';

    for (const p of packages) {
      const b = rt.el('button', 'pkg-item');

      b.type = 'button';
      b.setAttribute('aria-pressed', String(p.name === activeName));
      b.append(rt.el('span', undefined, p.name), rt.el('span', undefined, String(p.nodes.length)));
      b.addEventListener('click', () => {
        activeName = p.name;
        selectedFile = '';
        noticeMsg = '';
        setGraphUrlParams('explorer', activeName, '', false);
        draw();
      });
      sidebar.append(b);
    }

    // The rows are new: the list keeps its place, and the keyboard its row.
    sidebar.scrollTop = scrolled;

    if (hadFocus) activeRow()?.focus({ preventScroll: true });

    noteRow();
    placeSidebar();

    content.textContent = '';
    const pkg = pkgByName.get(activeName);

    if (pkg === undefined) return;

    const fOut = new Map<string, string[]>(pkg.nodes.map((n) => [n.id, []]));
    const fIn = new Map<string, string[]>(pkg.nodes.map((n) => [n.id, []]));

    for (const a of pkg.arrows) {
      if (a.from === a.to) continue;

      fOut.get(a.from)?.push(a.to);
      fIn.get(a.to)?.push(a.from);
    }

    const q = fileSearch.value.trim().toLowerCase();

    const transitive = transitiveBtn.getAttribute('aria-pressed') === 'true';
    const outD = bfsReach(selectedFile, fOut, transitive);
    const inD = bfsReach(selectedFile, fIn, transitive);

    isolateBtn.disabled = selectedFile === '';

    const visible = isolateGraph(
      pkg.nodes,
      pkg.arrows,
      selectedFile,
      outD,
      inD,
      isolateBtn.getAttribute('aria-pressed') === 'true',
    );

    const pkgSvg = drawPackageFileSvg(rt, visible.nodes, visible.arrows, {
      outD,
      inD,
      transitive,
      selectedFile,
      query: q,
      fOut,
      fIn,
      onPickFile: (id) => {
        selectedFile = selectedFile === id ? '' : id;
        noticeMsg = '';
        setGraphUrlParams('explorer', activeName, selectedFile, false);
        draw();
      },
    });

    const sub = rt.el('div', 'card-head');
    const subCtls = rt.el('div', 'controls');
    const expBtn = rt.el('button', 'ctl-btn', 'Export SVG');
    const openSvg = rt.el('a', 'pill-link', `Graphviz ${pkg.name}.svg ↗`);

    expBtn.type = 'button';
    expBtn.addEventListener('click', () => {
      rt.exportSvg(pkgSvg, `${pkg.name}-files.svg`);
    });
    openSvg.href = `files/${encodeURIComponent(pkg.name)}.svg`;
    subCtls.append(expBtn, openSvg);
    sub.append(
      rt.el(
        'div',
        'mono',
        `${pkg.name}, ${counted(pkg.nodes.length, 'file')}, ${counted(pkg.arrows.length, 'import')}${pkg.cycles.length > 0 ? `, ${counted(pkg.cycles.length, 'cycle')}` : ''}`,
      ),
      subCtls,
    );
    const pkgCanvas = rt.el('div', 'svg-canvas compact');

    bindLetGo(pkgCanvas, () => {
      if (selectedFile === '') return;

      selectedFile = '';
      noticeMsg = '';
      setGraphUrlParams('explorer', activeName, '', false);
      draw();
    });

    pkgCanvas.append(pkgSvg);
    content.append(sub, pkgCanvas);

    const sel = pkg.nodes.find((fn) => fn.id === selectedFile);

    if (sel !== undefined) {
      const strip = rt.el('div', 'file-strip');

      strip.append(
        rt.el(
          'span',
          'mono',
          `${sel.id}, imports ${String((fOut.get(sel.id) ?? []).length)}, imported by ${String((fIn.get(sel.id) ?? []).length)}`,
        ),
      );

      if (sel.href.length > 0) {
        const gh = rt.el('a', 'pill-link', 'Open on GitHub ↗');

        gh.href = sel.href;
        strip.append(gh);
      }

      const inspector = rt.el('div', 'inspector');

      inspector.append(
        strip,
        dependencyLists(rt, sel.id, pkg.arrows, outD, inD, new Map<string, string>(), (id) => {
          selectedFile = id;
          setGraphUrlParams('explorer', activeName, id, false);
          draw();
          content.querySelector<SVGElement>(`[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
        }),
      );
      content.append(inspector);
    }

    const wrap = rt.el('div', 'table-wrap');
    const table = rt.el('table');
    const thead = rt.el('thead');
    const hr = rt.el('tr');

    for (const h of ['File (full path)', 'Imports', 'Imported by', 'Source'])
      hr.append(rt.el('th', h === 'Imports' || h === 'Imported by' ? 'num' : undefined, h));

    thead.append(hr);
    const tbody = rt.el('tbody');
    const labelCounts = new Map<string, number>();

    for (const fn of pkg.nodes) labelCounts.set(fn.label, (labelCounts.get(fn.label) ?? 0) + 1);

    for (const fn of pkg.nodes
      .filter((x) => `${x.label} ${x.id}`.toLowerCase().includes(q))
      .sort((a, b) => (fIn.get(b.id)?.length ?? 0) - (fIn.get(a.id)?.length ?? 0))) {
      const tr = rt.el('tr');

      tr.style.cursor = 'pointer';
      tr.addEventListener('click', () => {
        selectedFile = selectedFile === fn.id ? '' : fn.id;
        noticeMsg = '';
        setGraphUrlParams('explorer', activeName, selectedFile, false);
        draw();
      });
      const tdS = rt.el('td');

      if (fn.href.length > 0) {
        const a = rt.el('a', undefined, 'GitHub ↗');

        a.href = fn.href;
        a.addEventListener('click', (e) => {
          e.stopPropagation();
        });
        tdS.append(a);
      }

      const display = (labelCounts.get(fn.label) ?? 0) > 1 ? fn.id : fn.id || fn.label;

      tr.append(
        rt.el('td', 'mono', display),
        rt.el('td', 'num', String((fOut.get(fn.id) ?? []).length)),
        rt.el('td', 'num', String((fIn.get(fn.id) ?? []).length)),
        tdS,
      );
      tbody.append(tr);
    }

    table.append(thead, tbody);
    wrap.append(table);
    content.append(wrap);

    const cycleSet = new Set(pkg.cycles.flat());

    const adjEntries: AdjEntry[] = [...pkg.nodes]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((fn) => ({
        id: fn.id,
        label: fn.id,
        out: pkg.arrows
          .filter((a) => a.from === fn.id && a.from !== a.to)
          .map((a) => ({
            id: a.to,
            label: a.to,
            tags: [...(a.types ? ['type-only'] : []), ...(cycleSet.has(fn.id) && cycleSet.has(a.to) ? ['cycle'] : [])],
          })),
        incoming: pkg.arrows
          .filter((a) => a.to === fn.id && a.from !== a.to)
          .map((a) => ({
            id: a.from,
            label: a.from,
            tags: [
              ...(a.types ? ['type-only'] : []),
              ...(cycleSet.has(fn.id) && cycleSet.has(a.from) ? ['cycle'] : []),
            ],
          })),
        flagged: cycleSet.has(fn.id) ? ['cycle'] : [],
      }));

    content.append(
      buildAdjacencyDetails(
        rt,
        `Accessible textual adjacency view for ${pkg.name} (${counted(pkg.nodes.length, 'file')}, ${counted(pkg.arrows.length, 'import')})`,
        adjEntries,
        (id) => {
          selectedFile = id;
          noticeMsg = '';
          setGraphUrlParams('explorer', activeName, id, false);
          draw();
        },
      ),
    );
  };

  for (const button of [transitiveBtn, isolateBtn]) {
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      draw();
    });
  }

  mobileSel.addEventListener('change', () => {
    activeName = mobileSel.value;
    toPlace = true;
    selectedFile = '';
    noticeMsg = '';
    setGraphUrlParams('explorer', activeName, '', false);
    draw();
  });
  window.addEventListener('dash:tab', placeSidebar);
  // The list replaces the select on a wider window, or a tablet turned.
  window.addEventListener('resize', () => {
    toPlace ||= isRowShown;
    placeSidebar();
  });
  sidebar.addEventListener('scroll', noteRow);
  window.addEventListener('graphs:pkg', (ev) => {
    if (ev instanceof CustomEvent && typeof ev.detail === 'string') {
      activeName = ev.detail;
      toPlace = true;
      selectedFile = '';
      noticeMsg = '';
      setGraphUrlParams('explorer', activeName, '', false);
      draw();
    }
  });
  window.addEventListener('graphs:open', (ev) => {
    if (ev instanceof CustomEvent) {
      const detail: unknown = ev.detail;
      const pkg = rt.s(rt.f(detail, 'pkg'));
      const node = rt.s(rt.f(detail, 'node'));

      if (pkgByName.has(pkg)) {
        activeName = pkg;
        toPlace = true;
        selectedFile = node;
        noticeMsg = '';
        draw();
      }
    }
  });
  window.addEventListener('popstate', () => {
    const p = graphUrlParams();

    if (p.tab !== 'explorer') return;

    // The explorer's first address names no package: it showed the first one.
    const graph = p.graph.length > 0 ? p.graph : (packages[0]?.name ?? '');

    if (graph !== 'workspace') {
      const matched = pkgByName.get(graph);

      if (matched !== undefined) {
        // From one file to another of the same package, the list stays where the reader put it, unless its tab is still
        // hidden: the rows drawn now lose their scroll.
        toPlace ||= activeName !== matched.name || sidebar.clientHeight === 0;
        activeName = matched.name;

        if (p.node.length === 0 || matched.nodes.some((n) => n.id === p.node)) {
          selectedFile = p.node;
          noticeMsg = '';
        } else {
          selectedFile = '';
          noticeMsg = `Node "${p.node}" was not found in ${matched.name}; showing the package graph.`;
        }
      } else {
        noticeMsg = `Package "${graph}" was not found; showing ${activeName}.`;
      }

      draw();
    }
  });
  fileSearch.addEventListener('input', () => {
    renderGlobalHits(fileSearch.value.trim().toLowerCase());
    draw();
  });
  bindSearchListKeys(fileSearch, searchHitsBox);
  draw();
  split.append(rt.labeled(mobileSel, 'Choose workspace package'), sidebar, content);
  card.append(head, searchHitsBox, noticeBox, split);
  panel.append(card);
  // A link straight to a package: its tab may already be shown.
  placeSidebar();
}

function mountCouplingAndHealth(rt: DashRuntime, raw: unknown): void {
  const ws = rt.f(rt.f(raw, 'graph'), 'workspace');
  const nodes = rt.arr(rt.f(ws, 'nodes')).map((n) => ({ id: rt.s(rt.f(n, 'id')), label: rt.s(rt.f(n, 'label')) }));

  const arrows = rt
    .arr(rt.f(ws, 'arrows'))
    .map((a) => ({ from: rt.s(rt.f(a, 'from')), to: rt.s(rt.f(a, 'to')), types: rt.b(rt.f(a, 'types')) }));

  const cycles = rt.arr(rt.f(ws, 'cycles'));
  const violations = rt.arr(rt.f(rt.f(raw, 'graph'), 'violations'));
  const matrixPanel = document.getElementById('panel-matrix');

  if (matrixPanel !== null) {
    const card = rt.el('section', 'card');

    card.id = 'graphs-matrix';
    card.append(
      rt.el('h2', undefined, 'Imports between packages'),
      rt.el('p', 'card-note', 'The package of the row imports the package of the column.'),
    );
    const wrap = rt.el('div', 'table-wrap');

    wrap.style.marginTop = '16px';
    const sorted = [...nodes].sort((a, b) => a.label.localeCompare(b.label));
    const edgeSet = new Set(arrows.filter((a) => a.from !== a.to).map((a) => `${a.from}→${a.to}`));
    const table = rt.el('table', 'matrix-table');

    // The labels and the corner header share the same monospace font.
    table.style.setProperty(
      '--label-width',
      String(Math.max('From / To'.length, ...sorted.map((n) => n.label.length))) + 'ch',
    );
    const thead = rt.el('thead');
    const hrow = rt.el('tr');
    const colH: HTMLTableCellElement[] = [];
    const rowH: HTMLTableCellElement[] = [];

    hrow.append(rt.el('th', undefined, 'From / To'));

    for (const c of sorted) {
      const th = rt.el('th', undefined, c.label);

      colH.push(th);
      hrow.append(th);
    }

    thead.append(hrow);
    const tbody = rt.el('tbody');

    const clearHl = (): void => {
      for (const el of table.querySelectorAll('.hl')) el.classList.remove('hl');
    };

    sorted.forEach((r, rIdx) => {
      const tr = rt.el('tr');
      const rth = rt.el('th', undefined, r.label);

      rowH.push(rth);
      tr.append(rth);

      sorted.forEach((c, cIdx) => {
        const has = edgeSet.has(`${r.id}→${c.id}`);
        const td = rt.el('td', r.id === c.id ? 'diag' : has ? 'has-edge' : undefined, has ? '●' : '');

        td.addEventListener('mouseenter', () => {
          clearHl();
          rowH[rIdx]?.classList.add('hl');
          colH[cIdx]?.classList.add('hl');
          td.classList.add('hl');
        });
        td.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent) rt.tip(ev, has ? `${r.label} → ${c.label}` : `${r.label} × ${c.label}`);
        });
        td.addEventListener('mouseleave', () => {
          clearHl();
          rt.hideTip();
        });
        tr.append(td);
      });
      tbody.append(tr);
    });
    table.append(thead, tbody);
    wrap.append(table);
    card.append(wrap);

    const instCard = rt.el('section', 'card');

    instCard.append(
      rt.el('h2', undefined, 'Instability'),
      rt.el(
        'p',
        'card-note',
        'How freely a package can change: Ce / (Ca + Ce), where Ce counts the packages it depends on and Ca those that depend on it.',
      ),
      rt.el(
        'p',
        'card-note',
        'At 0.00 it depends on none and others rely on it: a change there reaches them. At 1.00 nothing relies on it: it changes freely. Each row ends with its index, then (Ce/Ca).',
      ),
    );
    const barList = rt.el('div', 'bar-list');

    barList.style.marginTop = '16px';

    for (const r of sorted
      .map((n) => {
        const ce = arrows.filter((a) => a.from === n.id && a.to !== n.id).length;
        const ca = arrows.filter((a) => a.to === n.id && a.from !== n.id).length;

        return { label: n.label, ce, ca, i: ce + ca === 0 ? 0 : ce / (ce + ca) };
      })
      .sort((a, b) => b.i - a.i)) {
      barList.append(
        rt.barRow(
          r.label,
          r.i * 100,
          `${r.i.toFixed(2)} (${String(r.ce)}/${String(r.ca)})`,
          r.i <= 0.3 ? 'ok' : r.i >= 0.8 ? 'accent' : '',
        ),
      );
    }

    instCard.append(barList);
    matrixPanel.append(card, instCard);
  }

  const healthPanel = document.getElementById('panel-health');

  if (healthPanel !== null) {
    const card = rt.el('section', 'card');

    card.id = 'graphs-health';
    card.append(
      rt.el('h2', undefined, 'Cycles and boundary violations'),
      rt.el('pre', 'doc-pre', JSON.stringify({ cycles, violations }, null, 2)),
    );
    healthPanel.append(card);
  }
}

function mountMermaidTab(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-mermaid');

  if (panel === null) return;

  const archMd = rt.s(rt.f(raw, 'architectureMd'));
  const blocks: string[] = [];
  const lines = archMd.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    if ((lines[i] ?? '').trim() !== '```mermaid') continue;

    const buf: string[] = [];

    for (i += 1; i < lines.length && !(lines[i] ?? '').trim().startsWith('```'); i += 1) buf.push(lines[i] ?? '');

    if (buf.length > 0) blocks.push(buf.join('\n'));
  }

  if (blocks.length === 0) {
    const ws = rt.f(rt.f(raw, 'graph'), 'workspace');
    const nodes = rt.arr(rt.f(ws, 'nodes'));
    const arrows = rt.arr(rt.f(ws, 'arrows'));
    const mid = (id: string): string => id.replaceAll(/[^a-zA-Z0-9_]/g, '_');

    blocks.push(
      [
        'flowchart LR',
        ...nodes.map((n) => `  ${mid(rt.s(rt.f(n, 'id')))}["${rt.s(rt.f(n, 'label'))}"]`),
        ...arrows.map(
          (a) =>
            `  ${mid(rt.s(rt.f(a, 'from')))} ${rt.b(rt.f(a, 'types')) ? '-.->' : '-->'} ${mid(rt.s(rt.f(a, 'to')))}`,
        ),
      ].join('\n'),
    );
  }

  blocks.forEach((code, bIdx) => {
    const card = rt.el('section', 'card');
    const head = rt.el('div', 'card-head');
    const left = rt.el('div');
    const ctls = rt.el('div', 'controls');
    let dir: 'LR' | 'TD' = 'LR';

    let selectedId = '';
    let latestSvg: SVGElement | undefined;

    left.append(
      rt.el('h2', undefined, blocks.length === 1 ? 'Dependency diagram' : `Mermaid Diagram #${String(bIdx + 1)}`),
      rt.el('p', 'card-note', 'Drawn from architecture.md. Select a box to see what it leads to.'),
      rt.legend([
        { color: 'var(--fg-soft)', label: 'Runtime import', shape: 'line' },
        { color: 'var(--fg-soft)', label: 'Type-only import', shape: 'dash' },
      ]),
    );

    const lrBtn = rt.el('button', 'ctl-btn', 'Left → Right');
    const tdBtn = rt.el('button', 'ctl-btn', 'Top → Down');

    const canvas = rt.el('div', 'svg-canvas');
    const zoom = graphZoom(rt, canvas);
    const expBtn = rt.el('button', 'ctl-btn', 'Export SVG');

    for (const b of [lrBtn, tdBtn, ...zoom.buttons, expBtn]) b.type = 'button';

    ctls.append(
      lrBtn,
      tdBtn,
      ...zoom.buttons,
      expBtn,
      rt.copyBtn('Copy Mermaid', () => code),
    );
    head.append(left, ctls);

    const hint = rt.el('p', 'pan-hint', 'Swipe sideways to see the whole diagram.');

    const draw = (): void => {
      lrBtn.setAttribute('aria-pressed', String(dir === 'LR'));
      tdBtn.setAttribute('aria-pressed', String(dir === 'TD'));

      const fallbackSvg = drawMermaidFlowchartSvg(rt, code, {
        dirOverride: dir,

        selectedId,
        onPick: (id) => {
          selectedId = selectedId === id ? '' : id;
          draw();
        },
      });

      latestSvg = fallbackSvg;
      canvas.textContent = '';
      canvas.append(fallbackSvg);
      zoom.apply();

      renderMermaidLib(canvas, code, {
        dir,

        onSvg: (node) => {
          latestSvg = node;
          zoom.apply();
          traceMermaid(node, selectedId, (id) => {
            selectedId = id;
          });
        },
      });
    };

    window.addEventListener('dash:theme', draw);

    lrBtn.addEventListener('click', () => {
      dir = 'LR';
      draw();
    });
    tdBtn.addEventListener('click', () => {
      dir = 'TD';
      draw();
    });
    expBtn.addEventListener('click', () => {
      if (latestSvg !== undefined) rt.exportSvg(latestSvg, `mermaid-flow-${String(bIdx + 1)}.svg`);
    });

    const details = rt.el('details', 'mermaid-details');

    details.append(rt.el('summary', undefined, 'View Mermaid source'), rt.el('pre', 'doc-pre', code));
    bindLetGo(canvas, () => {
      if (selectedId === '') return;

      selectedId = '';
      draw();
    });
    draw();
    card.append(head, canvas, hint, details);
    panel.append(card);
  });
}

function mountArchDoc(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-arch');

  if (panel === null) return;

  const archMd = rt.s(rt.f(raw, 'architectureMd'));
  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const actions = rt.el('div', 'controls');
  let rawMode = false;
  const renderBtn = rt.el('button', 'ctl-btn', 'Rendered');
  const rawBtn = rt.el('button', 'ctl-btn', 'Raw');
  const dlLink = rt.el('a', 'pill-link', 'Download .md ↗');

  renderBtn.type = 'button';
  rawBtn.type = 'button';
  dlLink.href = 'files/architecture.md';
  dlLink.download = 'architecture.md';
  actions.append(
    renderBtn,
    rawBtn,
    rt.copyBtn('Copy Markdown', () => archMd),
    dlLink,
  );
  head.append(rt.el('h2', undefined, 'Architecture'), actions);
  const body = rt.el('div');

  const draw = (): void => {
    renderBtn.setAttribute('aria-pressed', String(!rawMode));
    rawBtn.setAttribute('aria-pressed', String(rawMode));
    body.textContent = '';

    if (archMd.length === 0) {
      body.append(rt.el('div', 'empty', 'architecture.md was not found alongside graphs.json.'));

      return;
    }

    if (rawMode) {
      body.append(rt.el('pre', 'doc-pre', archMd));

      return;
    }

    const view = rt.el('div', 'doc-render');
    const lines = archMd.split(/\r?\n/);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i] ?? '';

      if (line.startsWith('```')) {
        const lang = line.slice(3).trim();
        const buf: string[] = [];

        for (i += 1; i < lines.length && !(lines[i] ?? '').startsWith('```'); i += 1) buf.push(lines[i] ?? '');

        const code = buf.join('\n');
        const box = rt.el('div');

        if (lang === 'mermaid') {
          const mh = rt.el('div', 'card-head');
          const mCtls = rt.el('div', 'controls');
          let activeSvg: SVGElement = drawMermaidFlowchartSvg(rt, code);
          const expSvg = rt.el('button', 'ctl-btn', 'Export SVG');

          mh.style.marginBottom = '10px';
          expSvg.type = 'button';
          expSvg.addEventListener('click', () => {
            rt.exportSvg(activeSvg, 'architecture-mermaid.svg');
          });
          mCtls.append(
            expSvg,
            rt.copyBtn('Copy Mermaid', () => code),
          );
          mh.append(rt.el('span', 'chip chip-neutral', 'Mermaid diagram (rendered)'), mCtls);
          const canvas = rt.el('div', 'svg-canvas');

          activeSvg.setAttribute('role', 'img');
          activeSvg.setAttribute('aria-label', 'Workspace dependency flow');
          canvas.append(activeSvg);

          const renderInline = (): void => {
            renderMermaidLib(canvas, code, {
              onSvg: (node) => {
                node.setAttribute('aria-label', 'Workspace dependency flow');
                activeSvg = node;
              },
            });
          };

          renderInline();

          const det = rt.el('details', 'mermaid-details');

          det.append(rt.el('summary', undefined, 'View Mermaid source'), rt.el('pre', 'doc-pre', code));
          box.append(mh, canvas, det);
        } else {
          box.append(rt.el('pre', 'doc-pre', code));
        }

        view.append(box);
      } else if (line.startsWith('|')) {
        const block: string[] = [];

        for (; i < lines.length && (lines[i] ?? '').startsWith('|'); i += 1) block.push(lines[i] ?? '');

        i -= 1;
        const wrap = rt.el('div', 'table-wrap');
        const table = rt.el('table');
        const thead = rt.el('thead');
        const tbody = rt.el('tbody');

        block.forEach((rowLine, idx) => {
          if (idx === 1) return;

          const tr = rt.el('tr');

          for (const c of rowLine.split('|').slice(1, -1))
            tr.append(rt.el(idx === 0 ? 'th' : 'td', undefined, c.trim().replaceAll('`', '')));

          (idx === 0 ? thead : tbody).append(tr);
        });
        table.append(thead, tbody);
        wrap.append(table);
        view.append(wrap);
      } else if (line.startsWith('# ')) view.append(rt.el('h1', undefined, line.slice(2)));
      else if (line.startsWith('## ')) view.append(rt.el('h2', undefined, line.slice(3)));
      else if (line.startsWith('### ')) view.append(rt.el('h3', undefined, line.slice(4)));
      else if (line.trim().length > 0) {
        // Only the three relative links emitted by architectureMarkdown are navigable; the one back to the dashboard
        // is left out here, where it would only switch tab.
        const match = /^- \[([^\]]+)\]\((\.\.\/|workspace\.svg|graphs\.json)\)$/.exec(line);

        if (match === null) {
          view.append(rt.el('p', undefined, line.replaceAll('`', '')));
          continue;
        }

        if (match[2] === '../') continue;

        const link = rt.el('a', 'pill-link', match[1]);

        link.href = `files/${match[2] ?? ''}`;
        const prev = view.lastElementChild;

        const group =
          prev instanceof HTMLElement && prev.classList.contains('controls') ? prev : rt.el('div', 'controls');

        group.append(link);
        view.append(group);
      }
    }

    body.append(view);
  };

  window.addEventListener('dash:theme', () => {
    if (!rawMode) draw();
  });
  renderBtn.addEventListener('click', () => {
    rawMode = false;
    draw();
  });
  rawBtn.addEventListener('click', () => {
    rawMode = true;
    draw();
  });
  draw();
  card.append(head, body);
  panel.append(card);
}

/** Renders the interactive Architecture and dependencies HTML from `files/graphs.json`. */
export function renderGraphsDashboard(
  rawJson: unknown,
  options: DashboardRun & {
    readonly history?: unknown;
    readonly architectureMd?: string | undefined;
  } = {},
): string | undefined {
  const workspace = f(rawJson, 'workspace');
  const nodesCount = arr(f(workspace, 'nodes')).length;

  if (nodesCount === 0) return undefined;

  const edgesCount = arr(f(workspace, 'arrows')).length;
  const pkgs = arr(f(rawJson, 'packages'));
  const pkgsCount = pkgs.length;
  const totalFiles = pkgs.reduce<number>((sum, p) => sum + arr(f(p, 'nodes')).length, 0);
  const layersCount = new Set(arr(f(workspace, 'nodes')).map((n) => str(f(n, 'group')))).size;

  const cyclesCount =
    arr(f(workspace, 'cycles')).length + pkgs.reduce<number>((sum, p) => sum + arr(f(p, 'cycles')).length, 0);

  const violationsCount = arr(f(rawJson, 'violations')).length;
  const hasProblems = cyclesCount > 0 || violationsCount > 0;

  const complete =
    Array.isArray(f(rawJson, 'violations')) &&
    Array.isArray(f(rawJson, 'packages')) &&
    [workspace, ...pkgs].every((graph) => Array.isArray(f(graph, 'cycles')));

  const kpis: DashboardKpi[] = [
    {
      label: 'Workspace packages',
      tab: 'map',
      target: 'graphs-map',
      targetLabel: 'Dependencies between packages',
      value: String(nodesCount),
      sub: counted(layersCount, 'architecture layer'),
    },
    {
      label: 'Direct dependencies',
      tab: 'matrix',
      target: 'graphs-matrix',
      targetLabel: 'Imports between packages',
      value: String(edgesCount),
      sub: 'Across workspace packages',
    },
    {
      label: 'Internal modules',
      tab: 'explorer',
      target: 'graphs-explorer',
      targetLabel: 'Files of a package',
      value: String(totalFiles),
      sub: counted(pkgsCount, 'package graph'),
    },
    {
      label: 'Architecture check',
      tab: 'health',
      target: 'graphs-health',
      targetLabel: 'Cycles and boundary violations',
      value: hasProblems ? 'Failed' : complete ? 'Passed' : 'Unknown',
      sub: complete
        ? `${counted(violationsCount, 'violation')}, ${counted(cyclesCount, 'cycle')}`
        : 'Incomplete check data',
      tone: hasProblems ? 'bad' : complete ? 'ok' : 'warn',
    },
  ];

  return renderDashboardPage({
    family: 'arch-graphs',
    title: 'Architecture and dependencies',
    subtitle: hasProblems
      ? 'Open the failed check to locate the packages and files involved.'
      : complete
        ? 'No dependency cycles or boundary violations found. Select a package to inspect its imports.'
        : 'Some check results are missing. Inspect the raw graph before drawing conclusions.',
    ...runOf(options),
    tabs: [
      { id: 'map', label: 'Map', badge: String(nodesCount) },
      { id: 'mermaid', label: 'Diagram' },
      { id: 'explorer', label: 'Files', badge: String(pkgsCount) },
      { id: 'matrix', label: 'Matrix' },
      ...(hasProblems
        ? [{ id: 'health', label: 'Cycles and violations', badge: String(cyclesCount + violationsCount) }]
        : []),
      { id: 'arch', label: 'Architecture' },
      { id: 'compare', label: 'Compare' },
    ],
    kpis,
    data: { graph: rawJson, history: options.history, architectureMd: options.architectureMd ?? '' },
    extraStyle: GRAPHS_STYLE,
    externalScripts: [MERMAID_SCRIPT],
    clientHelpers: [
      counted,
      bfsReach,
      isolateGraph,
      dependencyLists,
      shortestPath,
      splitRowChunks,
      groupEdgePorts,
      routeEdgePaths,
      routeLrEdges,
      parseMermaidFlowchart,
      layoutMermaidNodes,
      graphZoom,
      bindFlowNode,
      bindLetGo,
      graphUrlParams,
      setGraphUrlParams,
      bindSearchListKeys,
      listScrollBy,
      buildAdjacencyDetails,
      traceMermaid,
      drawMermaidFlowchartSvg,
      renderMermaidLib,
      renderWorkspaceInspector,
      drawWorkspaceSvg,
      drawPackageFileSvg,
      compareGraphs,
      revisionGraphs,
      revisionDiagram,
      mountComparison,
    ],
    clientFns: [
      mountWorkspaceMap,
      mountMermaidTab,
      mountPackageExplorer,
      mountCouplingAndHealth,
      mountArchDoc,
      (rt, raw) => {
        mountComparison(rt, raw, routeEdgePaths);
      },
    ],
  });
}
