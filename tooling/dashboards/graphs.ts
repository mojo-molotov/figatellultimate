/**
 * Dedicated interactive Architecture & Dependency Explorer (`graphs/index.html`).
 *
 * Modular tabs: Workspace Map (layered SVG + Direct/Transitive blast radius + Shortest Path A -> B tracer + zoom +
 * SVG export), Package Explorer (layered internal file-dependency SVG + table for all packages), Coupling Matrix
 * (cross-highlighted heatmap + Instability Index), Violations & Cycles (shown only when non-empty), and Rendered/Raw
 * `architecture.md`.
 */
import { arr, f, renderDashboardPage, str, type DashboardKpi, type DashRuntime, type PreviousRunLink } from './kit.ts';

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
  readonly from: string;
  readonly to: string;
}

const GRAPHS_STYLE = `
.arch-grid{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:16px;align-items:start}
@media(max-width:1024px){.arch-grid{grid-template-columns:minmax(0,1fr)}}
.svg-canvas{border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);overflow:auto;max-height:660px}
.svg-canvas.compact{max-height:400px;margin-bottom:16px}
.svg-node{cursor:pointer}.svg-node text{pointer-events:none;font-family:var(--mono)}.svg-edge{fill:none;pointer-events:none}
.inspector{padding:16px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);position:sticky;top:56px}
.inspector h3{margin:0;font:600 16px var(--mono)}
.stat-mini{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.stat-box{padding:8px 6px;border-radius:var(--r-md);background:var(--surface);border:1px solid var(--border-soft);text-align:center}
.stat-num{font:600 16px var(--mono);font-variant-numeric:tabular-nums}.stat-lbl{font:500 11px var(--sans);color:var(--muted);margin-top:2px}
.dep-list{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
.mini-node{padding:3px 8px;border:1px solid var(--border-soft);border-radius:var(--r-sm);background:var(--surface);color:var(--fg);font:500 12px var(--mono);cursor:pointer}
.mini-node.out{border-color:var(--ok);background:var(--ok-soft);color:var(--ok)}
.mini-node.in{border-color:var(--warn);background:var(--warn-soft);color:var(--warn)}
.mini-node.path{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}
.path-box{padding:10px 12px;margin:0 0 12px;border:1px solid var(--border-soft);border-left:2px solid var(--accent);border-radius:var(--r-sm);background:var(--surface)}
.path-trail{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:6px;font:500 12px var(--mono)}
.layer-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.layer-btn{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:var(--r-md);border:1px solid var(--border-soft);background:var(--bg);font:500 12px var(--mono);color:var(--fg-soft);cursor:pointer}
.layer-btn .swatch{width:8px;height:8px;border-radius:2px}.layer-btn[aria-pressed='false']{opacity:.38}
.matrix-table{border-collapse:separate;border-spacing:2px}
.matrix-table th,.matrix-table td{padding:4px 5px;text-align:center;font:500 11px var(--mono);border:0;border-radius:var(--r-sm)}
.matrix-table td.has-edge{background:var(--accent);color:var(--accent-fg)}.matrix-table td.diag{background:var(--surface-alt)}
.matrix-table th.hl,.matrix-table td.hl{background:var(--accent-soft);color:var(--fg)}.matrix-table td.has-edge.hl{background:var(--fg);color:var(--bg)}
.doc-pre{margin:0;padding:16px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);font:400 12.5px/1.55 var(--mono);overflow-x:auto;white-space:pre-wrap}
.doc-render{display:grid;gap:12px;font-size:13.5px;line-height:1.6}
.doc-render h1,.doc-render h2,.doc-render h3{margin:8px 0 2px;letter-spacing:-.018em}
.doc-render h1{font-size:19px}.doc-render h2{font-size:15px;padding-top:8px;border-top:1px solid var(--border-soft)}
.doc-render p{margin:0;color:var(--fg-soft)}
.pkg-split{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:900px){.pkg-split{grid-template-columns:minmax(0,1fr)}}
.pkg-sidebar{display:grid;gap:4px;max-height:600px;overflow-y:auto}
.pkg-item{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);color:var(--fg);font:500 12px var(--mono);cursor:pointer;text-align:left}
.pkg-item:hover{border-color:var(--border);background:var(--surface-alt)}
.pkg-item[aria-selected='true']{background:var(--fg);border-color:var(--fg);color:var(--bg)}
.file-strip{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 12px;margin-bottom:12px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);font-size:12px}
`;

function bfsReach(start: string, adj: ReadonlyMap<string, readonly string[]>, deep: boolean): Map<string, number> {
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

function renderWorkspaceInspector(
  rt: DashRuntime,
  inspector: HTMLElement,
  sel: WsNode | undefined,
  opts: {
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
      rt.el('p', 'card-note', 'Select a package node to inspect its dependencies, blast radius, or trace a path.'),
    );

    return;
  }

  const deps = [...opts.outD.entries()].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  const cons = [...opts.inD.entries()].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  const inst = opts.dOut + opts.dIn === 0 ? 0 : opts.dOut / (opts.dOut + opts.dIn);
  const chip = rt.el('span', 'chip chip-neutral', sel.group);

  chip.style.marginTop = '6px';
  inspector.append(rt.el('h3', undefined, sel.label), chip);
  const stats = rt.el('div', 'stat-mini');

  for (const [v, l] of [
    [String(deps.length), opts.transitive ? 'Reach' : 'Fan-out'],
    [String(cons.length), opts.transitive ? 'Blast' : 'Fan-in'],
    [inst.toFixed(2), 'Instability'],
  ] as const) {
    const b = rt.el('div', 'stat-box');

    b.append(rt.el('div', 'stat-num', v), rt.el('div', 'stat-lbl', l));
    stats.append(b);
  }

  inspector.append(stats);

  if (opts.targetId.length > 0 && opts.targetId !== sel.id) {
    const pBox = rt.el('div', 'path-box');
    const pHead = rt.el('div', 'card-head');
    const clrBtn = rt.el('button', 'ctl-btn', 'Clear');
    const tLbl = opts.labelById.get(opts.targetId) ?? opts.targetId;

    pHead.style.marginBottom = '0';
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

  const makeList = (items: readonly [string, number][], cls: string, emptyMsg: string): HTMLElement => {
    const wrap = rt.el('div', 'dep-list');

    if (items.length === 0) wrap.append(rt.el('span', 'muted', emptyMsg));
    else {
      for (const [id, hop] of items) {
        const btn = rt.el(
          'button',
          `mini-node ${cls}`,
          `${opts.labelById.get(id) ?? id}${hop > 1 ? ` (${String(hop)}h)` : ''}`,
        );

        btn.type = 'button';
        btn.addEventListener('click', () => {
          opts.onPick(id);
        });
        wrap.append(btn);
      }
    }

    return wrap;
  };

  inspector.append(
    rt.el('div', 'kpi-label', `Depends on (${String(deps.length)})`),
    makeList(deps, 'out', 'Leaf package'),
    rt.el('div', 'kpi-label', `Used by (${String(cons.length)})`),
    makeList(cons, 'in', 'Top-level package'),
  );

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

  const svgLink = rt.el('a', 'pill-link', 'SVG ↗');

  svgLink.href = `files/${encodeURIComponent(sel.label)}.svg`;
  actions.append(svgLink);

  if (sel.href.length > 0) {
    const src = rt.el('a', 'pill-link', 'Source ↗');

    src.href = sel.href;
    actions.append(src);
  }

  inspector.append(actions);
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
    readonly zoom: number;
    readonly outAdj: ReadonlyMap<string, readonly string[]>;
    readonly inAdj: ReadonlyMap<string, readonly string[]>;
    readonly outD: ReadonlyMap<string, number>;
    readonly inD: ReadonlyMap<string, number>;
    readonly onToggleNode: (id: string) => void;
  },
): SVGElement {
  const layerOrder = ['core', 'runtime', 'kit', 'adapter', 'tooling'];
  const layerColor = (g: string): string => `var(--g-${layerOrder.includes(g) ? g : 'tooling'})`;
  const rowMap = new Map<string, WsNode[]>();

  for (const layer of [...layerOrder].reverse()) {
    const items = visNodes.filter((n) => n.group === layer).sort((a, b) => a.label.localeCompare(b.label));

    if (items.length > 0) rowMap.set(layer, items);
  }

  const maxCols = Math.max(1, ...[...rowMap.values()].map((items) => items.length));
  const nw = 132;
  const nh = 34;
  const gx = 14;
  const gy = 54;
  const padX = 86;
  const sw = Math.max(760, padX + maxCols * (nw + gx) + 24);
  const sh = Math.max(320, 64 + rowMap.size * nh + Math.max(0, rowMap.size - 1) * gy);
  const pos = new Map<string, { x: number; y: number }>();

  const svg = rt.svg('svg', {
    viewBox: `0 0 ${String(sw)} ${String(sh)}`,
    class: 'svg-chart',
    style: opts.zoom === 1 ? 'width:100%' : `width:${String(Math.round(sw * opts.zoom))}px;max-width:none`,
  });

  rt.arrowDefs(svg, 'ws');
  let rIdx = 0;

  for (const [layer, items] of rowMap.entries()) {
    const y = 30 + rIdx * (nh + gy);
    const sx = padX + (sw - padX - 24 - (items.length * nw + (items.length - 1) * gx)) / 2;

    if (rIdx > 0) {
      svg.append(
        rt.svg('line', {
          x1: '16',
          x2: String(sw - 24),
          y1: String(y - gy / 2),
          y2: String(y - gy / 2),
          stroke: 'var(--border-soft)',
          'stroke-dasharray': '3 4',
        }),
      );
    }

    const lbl = rt.svg('text', {
      x: '16',
      y: String(y + 21),
      fill: layerColor(layer),
      'font-size': '11',
      'font-weight': '600',
    });

    lbl.textContent = layer;
    svg.append(lbl);
    items.forEach((it, col) => pos.set(it.id, { x: sx + col * (nw + gx), y }));
    rIdx += 1;
  }

  const hasSel = opts.selectedId.length > 0 && pos.has(opts.selectedId);
  const hasPath = opts.pathNodes.length >= 2;
  const pathNodeSet = new Set(opts.pathNodes);
  const pathEdgeSet = new Set<string>();

  for (let i = 0; i < opts.pathNodes.length - 1; i += 1)
    pathEdgeSet.add(`${opts.pathNodes[i] ?? ''}→${opts.pathNodes[i + 1] ?? ''}`);

  for (const a of visArrows) {
    const p1 = pos.get(a.from);
    const p2 = pos.get(a.to);

    if (p1 === undefined || p2 === undefined) continue;

    const isPath = hasPath && pathEdgeSet.has(`${a.from}→${a.to}`);

    const isOut =
      !hasPath &&
      hasSel &&
      (a.from === opts.selectedId || (opts.transitive && opts.outD.has(a.from) && opts.outD.has(a.to)));

    const isIn =
      !hasPath &&
      hasSel &&
      (a.to === opts.selectedId || (opts.transitive && opts.inD.has(a.from) && opts.inD.has(a.to)));

    const x1 = p1.x + nw / 2;
    const x2 = p2.x + nw / 2;
    const same = Math.abs(p1.y - p2.y) < 10;
    const y1 = same ? p1.y : p1.y < p2.y ? p1.y + nh : p1.y;
    const y2 = same ? p2.y : p1.y < p2.y ? p2.y : p2.y + nh;

    const d = same
      ? `M${x1.toFixed(1)},${y1.toFixed(1)} Q${((x1 + x2) / 2).toFixed(1)},${(y1 - 28).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`
      : `M${x1.toFixed(1)},${y1.toFixed(1)} C${x1.toFixed(1)},${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;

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
        'stroke-width': isPath ? '2.4' : active ? '2' : '1.1',
        'stroke-dasharray': a.types ? '4 3' : '',
        opacity: !hasSel && !hasPath ? '0.45' : active ? '0.94' : '0.09',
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
    let swNode = '1.2';

    if (isSel) {
      fill = 'var(--fg)';
      border = 'var(--fg)';
      swNode = '2';
    } else if (onPath) {
      fill = 'var(--accent-soft)';
      border = 'var(--accent)';
      swNode = '2';
    } else if (outH !== undefined) {
      fill = 'var(--ok-soft)';
      border = 'var(--ok)';
      swNode = '2';
    } else if (inH !== undefined) {
      fill = 'var(--warn-soft)';
      border = 'var(--warn)';
      swNode = '2';
    }

    const g = rt.svg('g', {
      class: 'svg-node',
      transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`,
      opacity: dim ? '0.38' : '1',
    });

    g.append(
      rt.svg('rect', {
        width: String(nw),
        height: String(nh),
        rx: '6',
        fill,
        stroke: border,
        'stroke-width': swNode,
      }),
    );
    const hop = outH ?? inH;

    const t = rt.svg('text', {
      x: String(nw / 2),
      y: '21',
      'text-anchor': 'middle',
      fill: isSel ? 'var(--bg)' : 'var(--fg)',
      'font-size': '11',
      'font-weight': '600',
    });

    t.textContent = `${item.label.length > 15 ? `${item.label.slice(0, 14)}…` : item.label}${opts.transitive && hop !== undefined && hop > 1 ? ` ·${String(hop)}h` : ''}`;
    g.append(t);
    g.addEventListener('click', () => {
      opts.onToggleNode(item.id);
    });
    g.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${item.label} (${item.group})\nOut: ${String((opts.outAdj.get(item.id) ?? []).length)} · In: ${String((opts.inAdj.get(item.id) ?? []).length)}`,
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
  const maxCols = Math.max(1, ...keys.map((k) => byLayer.get(k)?.length ?? 0));
  const nw = 136;
  const nh = 30;
  const sw = Math.max(660, 32 + maxCols * (nw + 16));
  const sh = Math.max(210, 48 + keys.length * nh + Math.max(0, keys.length - 1) * 46);
  const pos = new Map<string, { x: number; y: number }>();

  keys.forEach((k, rIdx) => {
    const items = (byLayer.get(k) ?? []).sort((a, b) => a.label.localeCompare(b.label));
    const sx = (sw - (items.length * nw + (items.length - 1) * 16)) / 2;

    items.forEach((fn, cIdx) => pos.set(fn.id, { x: sx + cIdx * (nw + 16), y: 24 + rIdx * (nh + 46) }));
  });

  const pkgSvg = rt.svg('svg', {
    viewBox: `0 0 ${String(sw)} ${String(sh)}`,
    class: 'svg-chart',
    style: `min-width:${String(Math.min(sw, 640))}px`,
  });

  rt.arrowDefs(pkgSvg, 'pk');
  const hasSel = opts.selectedFile.length > 0 && pos.has(opts.selectedFile);
  const selOut = new Set(opts.fOut.get(opts.selectedFile) ?? []);
  const selIn = new Set(opts.fIn.get(opts.selectedFile) ?? []);

  for (const a of pkgArrows) {
    const p1 = pos.get(a.from);
    const p2 = pos.get(a.to);

    if (p1 === undefined || p2 === undefined || a.from === a.to) continue;

    const isOut = hasSel && a.from === opts.selectedFile;
    const isIn = hasSel && a.to === opts.selectedFile;
    const x1 = p1.x + nw / 2;
    const x2 = p2.x + nw / 2;
    const y1 = p1.y < p2.y ? p1.y + nh : p1.y;
    const y2 = p1.y < p2.y ? p2.y : p2.y + nh;

    pkgSvg.append(
      rt.svg('path', {
        d: `M${x1.toFixed(1)},${y1.toFixed(1)} C${x1.toFixed(1)},${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
        class: 'svg-edge',
        stroke: isOut ? 'var(--ok)' : isIn ? 'var(--warn)' : 'var(--border)',
        'stroke-width': isOut || isIn ? '2' : '1.1',
        opacity: !hasSel ? '0.45' : isOut || isIn ? '0.95' : '0.09',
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
      opacity: dim ? '0.38' : '1',
    });

    g.append(
      rt.svg('rect', {
        width: String(nw),
        height: String(nh),
        rx: '6',
        fill: isSel ? 'var(--fg)' : isOut ? 'var(--ok-soft)' : isIn ? 'var(--warn-soft)' : 'var(--surface)',
        stroke: isSel ? 'var(--fg)' : isOut ? 'var(--ok)' : isIn ? 'var(--warn)' : 'var(--border)',
        'stroke-width': isSel || isOut || isIn ? '1.8' : '1.1',
      }),
    );

    const t = rt.svg('text', {
      x: String(nw / 2),
      y: '19',
      'text-anchor': 'middle',
      fill: isSel ? 'var(--bg)' : 'var(--fg)',
      'font-size': '10',
      'font-weight': '600',
    });

    t.textContent = fn.label.length > 17 ? `${fn.label.slice(0, 16)}…` : fn.label;
    g.append(t);
    g.addEventListener('click', () => {
      opts.onPickFile(fn.id);
    });
    g.addEventListener('mousemove', (ev) => {
      if (ev instanceof MouseEvent)
        rt.tip(
          ev,
          `${fn.id}\nImports: ${String((opts.fOut.get(fn.id) ?? []).length)} · Imported by: ${String((opts.fIn.get(fn.id) ?? []).length)}`,
        );
    });
    g.addEventListener('mouseleave', rt.hideTip);
    pkgSvg.append(g);
  }

  return pkgSvg;
}

function mountWorkspaceMap(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-map');

  if (panel === null) return;

  const ws = rt.f(rt.f(raw, 'graph'), 'workspace');
  const pkgNames = new Set(rt.arr(rt.f(rt.f(raw, 'graph'), 'packages')).map((p) => rt.s(rt.f(p, 'name'))));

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

  const layerOrder = ['core', 'runtime', 'kit', 'adapter', 'tooling'];
  const labelById = new Map(nodes.map((n) => [n.id, n.label]));

  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const left = rt.el('div');

  left.append(
    rt.el('h2', undefined, 'Workspace Dependency Architecture'),
    rt.el(
      'p',
      'card-note',
      'Click a package to highlight fan-out/fan-in, toggle Transitive for full blast radius, or pick a Path target.',
    ),
  );
  const toolbar = rt.el('div', 'controls');
  const search = rt.el('input', 'search-input');
  const pathSel = rt.el('select', 'select-input');
  const transBtn = rt.el('button', 'ctl-btn', 'Transitive');
  const edgeBtn = rt.el('button', 'ctl-btn', 'Type/export');
  const zOut = rt.el('button', 'ctl-btn', '−');
  const zReset = rt.el('button', 'ctl-btn', '100%');
  const zIn = rt.el('button', 'ctl-btn', '+');
  const expBtn = rt.el('button', 'ctl-btn', 'Export SVG');
  const resetBtn = rt.el('button', 'ctl-btn', 'Reset');

  search.type = 'search';
  search.placeholder = 'Find package (/)...';
  pathSel.setAttribute('aria-label', 'Trace shortest path to target package');
  const emptyOpt = rt.el('option', undefined, 'Path to: none');

  emptyOpt.value = '';
  pathSel.append(emptyOpt);

  for (const n of [...nodes].sort((a, b) => a.label.localeCompare(b.label))) {
    const opt = rt.el('option', undefined, `Path to: ${n.label}`);

    opt.value = n.id;
    pathSel.append(opt);
  }

  for (const b of [transBtn, edgeBtn, zOut, zReset, zIn, expBtn, resetBtn]) b.type = 'button';

  transBtn.setAttribute('aria-pressed', 'false');
  edgeBtn.setAttribute('aria-pressed', 'true');
  toolbar.append(search, pathSel, transBtn, edgeBtn, zOut, zReset, zIn, expBtn, resetBtn);
  head.append(left, toolbar);

  const layerBar = rt.el('div', 'layer-bar');
  const activeLayers = new Set(layerOrder);
  let showSpecial = true;
  let transitive = false;
  let zoom = 1;
  let selectedId = nodes.find((n) => n.label === 'cli')?.id ?? nodes[0]?.id ?? '';
  let targetId = '';
  let latestSvg: SVGElement | undefined;

  const grid = rt.el('div', 'arch-grid');
  const canvas = rt.el('div', 'svg-canvas');
  const inspector = rt.el('aside', 'inspector');

  const draw = (): void => {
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

    latestSvg = drawWorkspaceSvg(rt, visNodes, visArrows, {
      selectedId,
      pathNodes,
      query: search.value.trim().toLowerCase(),
      transitive,
      zoom,
      outAdj,
      inAdj,
      outD,
      inD,
      onToggleNode: (id) => {
        selectedId = selectedId === id ? '' : id;
        draw();
      },
    });
    zReset.textContent = `${String(Math.round(zoom * 100))}%`;
    canvas.textContent = '';
    canvas.append(latestSvg);

    const sel = nodes.find((n) => n.id === selectedId);

    renderWorkspaceInspector(rt, inspector, sel, {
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
        draw();
      },
      onClearTarget: () => {
        targetId = '';
        pathSel.value = '';
        draw();
      },
    });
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

  search.addEventListener('input', draw);
  pathSel.addEventListener('change', () => {
    targetId = pathSel.value;
    draw();
  });
  transBtn.addEventListener('click', () => {
    transitive = !transitive;
    transBtn.setAttribute('aria-pressed', String(transitive));
    draw();
  });
  edgeBtn.addEventListener('click', () => {
    showSpecial = !showSpecial;
    edgeBtn.setAttribute('aria-pressed', String(showSpecial));
    draw();
  });
  zOut.addEventListener('click', () => {
    zoom = Math.max(0.6, Number((zoom - 0.15).toFixed(2)));
    draw();
  });
  zIn.addEventListener('click', () => {
    zoom = Math.min(1.8, Number((zoom + 0.15).toFixed(2)));
    draw();
  });
  zReset.addEventListener('click', () => {
    zoom = 1;
    draw();
  });
  expBtn.addEventListener('click', () => {
    if (latestSvg !== undefined) rt.exportSvg(latestSvg, 'workspace-graph.svg');
  });
  resetBtn.addEventListener('click', () => {
    selectedId = '';
    targetId = '';
    pathSel.value = '';
    search.value = '';
    zoom = 1;
    draw();
  });

  draw();
  grid.append(canvas, inspector);
  card.append(head, layerBar, grid);
  panel.append(card);
}

function mountPackageExplorer(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-explorer');

  if (panel === null) return;

  const packages = rt.arr(rt.f(rt.f(raw, 'graph'), 'packages')).map((pkg) => ({
    name: rt.s(rt.f(pkg, 'name')),
    nodes: rt.arr(rt.f(pkg, 'nodes')).map((n) => ({
      id: rt.s(rt.f(n, 'id')),
      label: rt.s(rt.f(n, 'label')),
      href: rt.s(rt.f(n, 'href')),
    })),
    arrows: rt.arr(rt.f(pkg, 'arrows')).map((a) => ({ from: rt.s(rt.f(a, 'from')), to: rt.s(rt.f(a, 'to')) })),
    cycles: rt.arr(rt.f(pkg, 'cycles')).length,
  }));

  const pkgByName = new Map(packages.map((p) => [p.name, p]));
  let activeName = packages[0]?.name ?? '';
  let selectedFile = '';

  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const fileSearch = rt.el('input', 'search-input');

  fileSearch.type = 'search';
  fileSearch.placeholder = 'Filter files (/)...';
  head.append(rt.el('h2', undefined, 'Internal Package File Explorer'), fileSearch);
  const split = rt.el('div', 'pkg-split');
  const sidebar = rt.el('div', 'pkg-sidebar');
  const content = rt.el('div');

  const draw = (): void => {
    sidebar.textContent = '';

    for (const p of [...packages].sort((a, b) => a.name.localeCompare(b.name))) {
      const b = rt.el('button', 'pkg-item');

      b.type = 'button';
      b.setAttribute('aria-selected', String(p.name === activeName));
      b.append(rt.el('span', undefined, p.name), rt.el('span', undefined, String(p.nodes.length)));
      b.addEventListener('click', () => {
        activeName = p.name;
        selectedFile = '';
        draw();
      });
      sidebar.append(b);
    }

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

    const pkgSvg = drawPackageFileSvg(rt, pkg.nodes, pkg.arrows, {
      selectedFile,
      query: q,
      fOut,
      fIn,
      onPickFile: (id) => {
        selectedFile = selectedFile === id ? '' : id;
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
        `${pkg.name} · ${String(pkg.nodes.length)} files · ${String(pkg.arrows.length)} imports${pkg.cycles > 0 ? ` · ${String(pkg.cycles)} cycles` : ''}`,
      ),
      subCtls,
    );
    const pkgCanvas = rt.el('div', 'svg-canvas compact');

    pkgCanvas.append(pkgSvg);
    content.append(sub, pkgCanvas);

    const sel = pkg.nodes.find((fn) => fn.id === selectedFile);

    if (sel !== undefined) {
      const strip = rt.el('div', 'file-strip');

      strip.append(
        rt.el(
          'span',
          'mono',
          `${sel.id} · imports ${String((fOut.get(sel.id) ?? []).length)} · imported by ${String((fIn.get(sel.id) ?? []).length)}`,
        ),
      );

      if (sel.href.length > 0) {
        const gh = rt.el('a', 'pill-link', 'Open on GitHub ↗');

        gh.href = sel.href;
        strip.append(gh);
      }

      content.append(strip);
    }

    const wrap = rt.el('div', 'table-wrap');
    const table = rt.el('table');
    const thead = rt.el('thead');
    const hr = rt.el('tr');

    for (const h of ['File', 'Imports', 'Imported by', 'Source'])
      hr.append(rt.el('th', h === 'Imports' || h === 'Imported by' ? 'num' : undefined, h));

    thead.append(hr);
    const tbody = rt.el('tbody');

    for (const fn of pkg.nodes
      .filter((x) => `${x.label} ${x.id}`.toLowerCase().includes(q))
      .sort((a, b) => (fIn.get(b.id)?.length ?? 0) - (fIn.get(a.id)?.length ?? 0))) {
      const tr = rt.el('tr');

      tr.style.cursor = 'pointer';
      tr.addEventListener('click', () => {
        selectedFile = selectedFile === fn.id ? '' : fn.id;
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

      tr.append(
        rt.el('td', 'mono', fn.label),
        rt.el('td', 'num', String((fOut.get(fn.id) ?? []).length)),
        rt.el('td', 'num', String((fIn.get(fn.id) ?? []).length)),
        tdS,
      );
      tbody.append(tr);
    }

    table.append(thead, tbody);
    wrap.append(table);
    content.append(wrap);
  };

  window.addEventListener('graphs:pkg', (ev) => {
    if (ev instanceof CustomEvent && typeof ev.detail === 'string') {
      activeName = ev.detail;
      selectedFile = '';
      draw();
    }
  });
  fileSearch.addEventListener('input', draw);
  draw();
  split.append(sidebar, content);
  card.append(head, split);
  panel.append(card);
}

function mountCouplingAndHealth(rt: DashRuntime, raw: unknown): void {
  const ws = rt.f(rt.f(raw, 'graph'), 'workspace');
  const nodes = rt.arr(rt.f(ws, 'nodes')).map((n) => ({ id: rt.s(rt.f(n, 'id')), label: rt.s(rt.f(n, 'label')) }));
  const arrows = rt.arr(rt.f(ws, 'arrows')).map((a) => ({ from: rt.s(rt.f(a, 'from')), to: rt.s(rt.f(a, 'to')) }));
  const cycles = rt.arr(rt.f(ws, 'cycles'));
  const violations = rt.arr(rt.f(rt.f(raw, 'graph'), 'violations'));
  const matrixPanel = document.getElementById('panel-matrix');

  if (matrixPanel !== null) {
    const grid = rt.el('div', 'grid-2');
    const card = rt.el('section', 'card');

    card.append(
      rt.el('h2', undefined, 'Workspace Coupling Matrix'),
      rt.el('p', 'card-note', 'Row imports column. Hover any cell to cross-highlight row and column.'),
    );
    const wrap = rt.el('div', 'table-wrap');

    wrap.style.marginTop = '12px';
    const sorted = [...nodes].sort((a, b) => a.label.localeCompare(b.label));
    const edgeSet = new Set(arrows.filter((a) => a.from !== a.to).map((a) => `${a.from}→${a.to}`));
    const table = rt.el('table', 'matrix-table');
    const thead = rt.el('thead');
    const hrow = rt.el('tr');
    const colH: HTMLTableCellElement[] = [];
    const rowH: HTMLTableCellElement[] = [];

    hrow.append(rt.el('th', undefined, 'From / To'));

    for (const c of sorted) {
      const th = rt.el('th', undefined, c.label.slice(0, 5));

      th.title = c.label;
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
      rt.el('h2', undefined, 'Instability Index (Ce / (Ca + Ce))'),
      rt.el('p', 'card-note', '0.00 = maximally stable core · 1.00 = pure consumer leaf.'),
    );
    const barList = rt.el('div', 'bar-list');

    barList.style.marginTop = '12px';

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
    grid.append(card, instCard);
    matrixPanel.append(grid);
  }

  const healthPanel = document.getElementById('panel-health');

  if (healthPanel !== null) {
    const card = rt.el('section', 'card');

    card.append(
      rt.el('h2', undefined, 'Cycles & Boundary Violations'),
      rt.el('pre', 'doc-pre', JSON.stringify({ cycles, violations }, null, 2)),
    );
    healthPanel.append(card);
  }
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
  head.append(rt.el('h2', undefined, 'Generated architecture.md'), actions);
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

          mh.style.marginBottom = '6px';
          mh.append(
            rt.el('span', 'chip chip-neutral', 'Mermaid diagram'),
            rt.copyBtn('Copy Mermaid', () => code),
          );
          box.append(mh);
        }

        box.append(rt.el('pre', 'doc-pre', code));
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
      else if (line.trim().length > 0) view.append(rt.el('p', undefined, line.replaceAll('`', '')));
    }

    body.append(view);
  };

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

/** Renders the interactive Architecture & Dependency Explorer HTML from `files/graphs.json`. */
export function renderGraphsDashboard(
  rawJson: unknown,
  options: {
    readonly run?: string | undefined;
    readonly architectureMd?: string | undefined;
    readonly previousRuns?: readonly PreviousRunLink[] | undefined;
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

  const kpis: DashboardKpi[] = [
    {
      label: 'Workspace packages',
      value: String(nodesCount),
      sub: `${String(layersCount)} architecture layers`,
      tone: 'accent',
    },
    { label: 'Direct dependencies', value: String(edgesCount), sub: 'Across workspace packages' },
    { label: 'Internal modules', value: String(totalFiles), sub: `${String(pkgsCount)} package graphs`, tone: 'ok' },
    ...(hasProblems
      ? [
          {
            label: 'Violations & cycles',
            value: String(violationsCount + cyclesCount),
            sub: `${String(violationsCount)} violations · ${String(cyclesCount)} cycles`,
            tone: 'bad' as const,
          },
        ]
      : []),
  ];

  return renderDashboardPage({
    family: 'graphs',
    title: 'Architecture & Dependency Explorer',
    subtitle:
      'Layered dependency graph, shortest-path tracer, transitive blast radius, per-package file graphs, coupling matrix, and generated architecture.md.',
    run: options.run,
    tabs: [
      { id: 'map', label: 'Workspace Map', badge: String(nodesCount) },
      { id: 'explorer', label: 'Package Explorer', badge: String(pkgsCount) },
      { id: 'matrix', label: 'Coupling Matrix' },
      ...(hasProblems
        ? [{ id: 'health', label: 'Violations & Cycles', badge: String(cyclesCount + violationsCount) }]
        : []),
      { id: 'arch', label: 'architecture.md' },
    ],
    kpis,
    data: { graph: rawJson, architectureMd: options.architectureMd ?? '' },
    extraStyle: GRAPHS_STYLE,
    links: [
      { label: 'Raw JSON', href: 'files/graphs.json' },
      { label: 'Markdown report', href: 'markdown.html' },
    ],
    previousRuns: options.previousRuns,
    clientHelpers: [bfsReach, shortestPath, renderWorkspaceInspector, drawWorkspaceSvg, drawPackageFileSvg],
    clientFns: [mountWorkspaceMap, mountPackageExplorer, mountCouplingAndHealth, mountArchDoc],
  });
}
