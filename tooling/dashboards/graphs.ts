/**
 * Dedicated interactive Architecture & Dependency Explorer (`graphs/index.html`).
 *
 * Replaces the flat anchor-scrolled Markdown page with a real layered SVG dependency map, an interactive internal
 * file-graph explorer for every package, a coupling matrix with instability metrics, a cycles & boundary rules view,
 * and an embedded `architecture.md` viewer with copy & download actions.
 */
import { renderDashboardPage, type DashboardKpi, type PreviousRunLink } from './kit.ts';

const f = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
const arr = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

const GRAPHS_STYLE = `
.arch-grid{display:grid;grid-template-columns:minmax(0,1fr) 21.5rem;gap:1rem;align-items:start}
@media(max-width:1024px){.arch-grid{grid-template-columns:minmax(0,1fr)}}
.svg-canvas{border:1px solid var(--border-soft);border-radius:12px;background:radial-gradient(circle at 1px 1px,var(--border-soft) 1px,transparent 0) 0 0/22px 22px,var(--bg);overflow:auto;max-height:660px}
.svg-node{cursor:pointer}
.svg-node rect{transition:opacity .14s,stroke-width .14s}
.svg-node text{pointer-events:none;font-family:var(--mono)}
.svg-edge{fill:none;pointer-events:none;transition:opacity .14s,stroke-width .14s}
.inspector{padding:1.05rem 1.15rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);position:sticky;top:4.8rem}
.inspector h3{margin:0;font:700 1.05rem var(--mono)}
.stat-mini{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin:.8rem 0}
.stat-box{padding:.55rem .6rem;border-radius:10px;background:var(--surface);border:1px solid var(--border-soft);text-align:center}
.stat-num{font:700 1.05rem var(--mono)}
.stat-lbl{font:700 .64rem var(--mono);color:var(--muted);text-transform:uppercase}
.dep-list{display:flex;flex-wrap:wrap;gap:.35rem;margin:.35rem 0 .85rem}
.mini-node{padding:.26rem .58rem;border:1px solid var(--border-soft);border-radius:8px;background:var(--surface);color:var(--fg);font:600 .73rem var(--mono);cursor:pointer}
.mini-node:hover{border-color:var(--accent)}
.mini-node.out{border-color:var(--ok);background:var(--ok-soft);color:var(--ok)}
.mini-node.in{border-color:var(--warn);background:var(--warn-soft);color:var(--warn)}
.layer-pills{display:flex;flex-wrap:wrap;gap:.38rem}
.layer-pill{display:inline-flex;align-items:center;gap:.35rem;padding:.26rem .62rem;border-radius:999px;border:1px solid var(--border-soft);background:var(--bg);font:700 .71rem var(--mono);color:var(--fg-soft);cursor:pointer}
.layer-pill .dot{width:.58rem;height:.58rem;border-radius:999px}
.layer-pill[aria-pressed='false']{opacity:.38}
.matrix-table{border-collapse:separate;border-spacing:2px}
.matrix-table th,.matrix-table td{padding:.28rem .32rem;text-align:center;font:600 .69rem var(--mono);border:0;border-radius:4px}
.matrix-table td.has-edge{background:var(--accent);color:#fff}
.matrix-table td.diag{background:var(--surface-alt)}
.matrix-table th.hl,.matrix-table td.hl{outline:2px solid var(--accent);outline-offset:-1px}
.doc-pre{margin:0;padding:1.1rem 1.25rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);font:500 .8rem/1.55 var(--mono);overflow-x:auto;white-space:pre-wrap}
.pkg-split{display:grid;grid-template-columns:15.5rem minmax(0,1fr);gap:1rem;align-items:start}
@media(max-width:900px){.pkg-split{grid-template-columns:minmax(0,1fr)}}
.pkg-sidebar{display:grid;gap:.32rem;max-height:580px;overflow-y:auto;padding-right:.2rem}
.pkg-item{display:flex;justify-content:space-between;align-items:center;padding:.45rem .7rem;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg);color:var(--fg);font:600 .78rem var(--mono);cursor:pointer;text-align:left}
.pkg-item:hover{border-color:var(--accent)}
.pkg-item[aria-selected='true']{background:var(--accent);border-color:var(--accent);color:#fff}
`;

function renderGraphsApp(): void {
  const dataEl = document.getElementById('dash-data');
  const tip = document.getElementById('dash-tip');

  if (dataEl === null || tip === null) return;

  const raw: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gb = (v: unknown): boolean => v === true;
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const graphData = gf(raw, 'graph');
  const archMd = gs(gf(raw, 'architectureMd'));
  const workspace = gf(graphData, 'workspace');

  const nodes = gl(gf(workspace, 'nodes')).map((n) => ({
    id: gs(gf(n, 'id')),
    label: gs(gf(n, 'label')),
    group: gs(gf(n, 'group')) || 'tooling',
    href: gs(gf(n, 'href')),
  }));

  const arrows = gl(gf(workspace, 'arrows')).map((a) => ({
    from: gs(gf(a, 'from')),
    to: gs(gf(a, 'to')),
    types: gb(gf(a, 'types')),
    exports: gb(gf(a, 'exports')),
  }));

  const cycles = gl(gf(workspace, 'cycles'));
  const violations = gl(gf(graphData, 'violations'));

  const packages = gl(gf(graphData, 'packages')).map((pkg) => ({
    name: gs(gf(pkg, 'name')),
    nodes: gl(gf(pkg, 'nodes')).map((n) => ({
      id: gs(gf(n, 'id')),
      label: gs(gf(n, 'label')),
      href: gs(gf(n, 'href')),
    })),
    arrows: gl(gf(pkg, 'arrows')).map((a) => ({
      from: gs(gf(a, 'from')),
      to: gs(gf(a, 'to')),
    })),
    cycles: gl(gf(pkg, 'cycles')),
  }));

  const pkgByName = new Map(packages.map((p) => [p.name, p]));
  const labelById = new Map(nodes.map((n) => [n.id, n.label]));

  const layerOrder = ['core', 'runtime', 'kit', 'adapter', 'tooling'];

  const layerColor = (g: string): string =>
    g === 'core'
      ? 'var(--g-core)'
      : g === 'runtime'
        ? 'var(--g-runtime)'
        : g === 'kit'
          ? 'var(--g-kit)'
          : g === 'adapter'
            ? 'var(--g-adapter)'
            : 'var(--g-tooling)';

  const fanOut = new Map<string, string[]>();
  const fanIn = new Map<string, string[]>();

  for (const n of nodes) {
    fanOut.set(n.id, []);
    fanIn.set(n.id, []);
  }

  for (const a of arrows) {
    if (a.from === a.to) continue;

    fanOut.get(a.from)?.push(a.to);
    fanIn.get(a.to)?.push(a.from);
  }

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);

    if (cls !== undefined) node.className = cls;

    if (text !== undefined) node.textContent = text;

    return node;
  };

  const svgEl = (tag: string, attrs: Readonly<Record<string, string>>): SVGElement => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);

    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);

    return node;
  };

  const showTip = (ev: MouseEvent, text: string): void => {
    tip.textContent = text;
    tip.hidden = false;
    const x = Math.min(window.innerWidth - 180, Math.max(12, ev.clientX + 12));
    const y = Math.min(window.innerHeight - 60, Math.max(12, ev.clientY - 12));

    tip.style.left = `${String(x)}px`;
    tip.style.top = `${String(y)}px`;
  };

  const hideTip = (): void => {
    tip.hidden = true;
  };

  let activePkgName = packages[0]?.name ?? '';
  let selectPkgTab: ((name: string) => void) | undefined;

  // --- TAB 1: REAL LAYERED SVG WORKSPACE DEPENDENCY MAP ---
  const mapPanel = document.getElementById('panel-map');

  if (mapPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const leftHead = el('div');

    leftHead.append(
      el('h2', undefined, 'Workspace Dependency Architecture'),
      el('p', 'card-note', 'Click any package node to highlight its upstream consumers and downstream dependencies.'),
    );

    const toolbar = el('div', 'controls');
    const search = el('input', 'search-input');
    const resetBtn = el('button', 'ctl-btn', 'Reset');
    const edgeToggle = el('button', 'ctl-btn', 'Type/export edges');

    search.type = 'search';
    search.placeholder = 'Find package...';
    resetBtn.type = 'button';
    edgeToggle.type = 'button';
    edgeToggle.setAttribute('aria-pressed', 'true');
    toolbar.append(search, edgeToggle, resetBtn);
    head.append(leftHead, toolbar);

    const layerBar = el('div', 'layer-pills');

    layerBar.style.marginBottom = '.85rem';
    const activeLayers = new Set(layerOrder);
    let showSpecialEdges = true;
    let selectedId = nodes.find((n) => n.label === 'cli')?.id ?? nodes[0]?.id ?? '';

    const grid = el('div', 'arch-grid');
    const canvas = el('div', 'svg-canvas');
    const inspector = el('aside', 'inspector');

    const drawWorkspace = (): void => {
      const q = search.value.trim().toLowerCase();
      const visibleNodes = nodes.filter((n) => activeLayers.has(n.group));
      const visibleSet = new Set(visibleNodes.map((n) => n.id));

      const visibleArrows = arrows.filter(
        (a) =>
          a.from !== a.to &&
          visibleSet.has(a.from) &&
          visibleSet.has(a.to) &&
          (showSpecialEdges || (!a.types && !a.exports)),
      );

      // Arrange layers vertically (top: tooling, bottom: core) so arrows flow cleanly downward.
      const rows = [...layerOrder].reverse();
      const rowMap = new Map<string, typeof visibleNodes>();

      for (const layer of rows) {
        const items = visibleNodes.filter((n) => n.group === layer).sort((a, b) => a.label.localeCompare(b.label));

        if (items.length > 0) rowMap.set(layer, items);
      }

      const maxCols = Math.max(1, ...[...rowMap.values()].map((items) => items.length));
      const nodeW = 148;
      const nodeH = 38;
      const gapX = 26;
      const gapY = 66;
      const padX = 110;
      const padY = 44;
      const svgW = Math.max(820, padX + maxCols * (nodeW + gapX) + 40);
      const svgH = Math.max(360, padY * 2 + rowMap.size * nodeH + Math.max(0, rowMap.size - 1) * gapY);

      const pos = new Map<string, { x: number; y: number }>();
      let rowIndex = 0;

      const svg = svgEl('svg', {
        viewBox: `0 0 ${String(svgW)} ${String(svgH)}`,
        class: 'svg-chart',
        style: `min-width:${String(Math.min(svgW, 760))}px`,
      });

      const defs = svgEl('defs', {});

      for (const [id, color] of [
        ['arr-muted', 'var(--border)'],
        ['arr-out', 'var(--ok)'],
        ['arr-in', 'var(--warn)'],
      ] as const) {
        const m = svgEl('marker', {
          id,
          viewBox: '0 0 10 10',
          refX: '9',
          refY: '5',
          markerWidth: '6',
          markerHeight: '6',
          orient: 'auto-start-reverse',
        });

        m.append(svgEl('path', { d: 'M0,1 L10,5 L0,9 z', fill: color }));
        defs.append(m);
      }

      svg.append(defs);

      for (const [layer, items] of rowMap.entries()) {
        const y = padY + rowIndex * (nodeH + gapY);
        const rowWidth = items.length * nodeW + (items.length - 1) * gapX;
        const startX = padX + (svgW - padX - 40 - rowWidth) / 2;

        const lbl = svgEl('text', {
          x: '18',
          y: String(y + nodeH / 2 + 4),
          fill: layerColor(layer),
          'font-size': '11',
          'font-weight': '700',
          'font-family': 'var(--mono)',
        });

        lbl.textContent = layer.toUpperCase();
        svg.append(lbl);

        items.forEach((item, col) => {
          pos.set(item.id, { x: startX + col * (nodeW + gapX), y });
        });
        rowIndex += 1;
      }

      const outSet = new Set(visibleArrows.filter((a) => a.from === selectedId).map((a) => a.to));
      const inSet = new Set(visibleArrows.filter((a) => a.to === selectedId).map((a) => a.from));
      const hasSelection = selectedId.length > 0 && visibleSet.has(selectedId);

      // Draw edges underneath nodes.
      for (const a of visibleArrows) {
        const p1 = pos.get(a.from);
        const p2 = pos.get(a.to);

        if (p1 === undefined || p2 === undefined) continue;

        const isOut = hasSelection && a.from === selectedId;
        const isIn = hasSelection && a.to === selectedId;
        const x1 = p1.x + nodeW / 2;
        const x2 = p2.x + nodeW / 2;
        const sameRow = Math.abs(p1.y - p2.y) < 10;
        const y1 = sameRow ? p1.y : p1.y < p2.y ? p1.y + nodeH : p1.y;
        const y2 = sameRow ? p2.y : p1.y < p2.y ? p2.y : p2.y + nodeH;

        const d = sameRow
          ? `M${x1.toFixed(1)},${y1.toFixed(1)} Q${((x1 + x2) / 2).toFixed(1)},${(y1 - 28).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`
          : `M${x1.toFixed(1)},${y1.toFixed(1)} C${x1.toFixed(1)},${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;

        const stroke = isOut ? 'var(--ok)' : isIn ? 'var(--warn)' : 'var(--border)';
        const marker = isOut ? 'url(#arr-out)' : isIn ? 'url(#arr-in)' : 'url(#arr-muted)';
        const opacity = !hasSelection ? '0.45' : isOut || isIn ? '0.95' : '0.09';

        svg.append(
          svgEl('path', {
            d,
            class: 'svg-edge',
            stroke,
            'stroke-width': isOut || isIn ? '2.2' : '1.2',
            'stroke-dasharray': a.types ? '4 3' : '',
            opacity,
            'marker-end': marker,
          }),
        );
      }

      // Draw nodes on top.
      for (const item of visibleNodes) {
        const p = pos.get(item.id);

        if (p === undefined) continue;

        const isSel = hasSelection && item.id === selectedId;
        const isOut = hasSelection && outSet.has(item.id);
        const isIn = hasSelection && inSet.has(item.id);
        const matchesSearch = q.length === 0 || item.label.toLowerCase().includes(q);
        const dim = (hasSelection && !isSel && !isOut && !isIn) || !matchesSearch;

        const g = svgEl('g', {
          class: 'svg-node',
          transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`,
          opacity: dim ? '0.42' : '1',
        });

        const fill = isSel
          ? layerColor(item.group)
          : isOut
            ? 'var(--ok-soft)'
            : isIn
              ? 'var(--warn-soft)'
              : 'var(--surface)';

        const stroke = isSel
          ? layerColor(item.group)
          : isOut
            ? 'var(--ok)'
            : isIn
              ? 'var(--warn)'
              : layerColor(item.group);

        g.append(
          svgEl('rect', {
            width: String(nodeW),
            height: String(nodeH),
            rx: '10',
            fill,
            stroke,
            'stroke-width': isSel || isOut || isIn ? '2.2' : '1.4',
          }),
        );

        const text = svgEl('text', {
          x: String(nodeW / 2),
          y: String(nodeH / 2 + 4),
          'text-anchor': 'middle',
          fill: isSel ? 'var(--bg)' : 'var(--fg)',
          'font-size': '11',
          'font-weight': '700',
        });

        text.textContent = item.label.length > 17 ? `${item.label.slice(0, 16)}…` : item.label;
        g.append(text);

        g.addEventListener('click', () => {
          selectedId = selectedId === item.id ? '' : item.id;
          drawWorkspace();
        });
        g.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent) {
            const fo = (fanOut.get(item.id) ?? []).length;
            const fi = (fanIn.get(item.id) ?? []).length;

            showTip(ev, `${item.label} (${item.group})\nFan-out: ${String(fo)} · Fan-in: ${String(fi)}`);
          }
        });
        g.addEventListener('mouseleave', hideTip);
        svg.append(g);
      }

      canvas.textContent = '';
      canvas.append(svg);

      // Update side inspector.
      const selNode = nodes.find((n) => n.id === selectedId);

      inspector.textContent = '';

      if (selNode === undefined) {
        inspector.append(
          el('h3', undefined, 'All packages'),
          el(
            'p',
            'card-note',
            'Click any package node in the graph to inspect its dependencies, consumers, instability score, and internal files.',
          ),
        );

        return;
      }

      const deps = [...new Set(fanOut.get(selNode.id) ?? [])].sort();
      const consumers = [...new Set(fanIn.get(selNode.id) ?? [])].sort();
      const pkg = pkgByName.get(selNode.label);
      const instability = deps.length + consumers.length === 0 ? 0 : deps.length / (deps.length + consumers.length);

      const chip = el('span', 'chip chip-accent', selNode.group);

      chip.style.marginTop = '.35rem';
      inspector.append(el('h3', undefined, selNode.label), chip);

      const stats = el('div', 'stat-mini');

      for (const [v, l] of [
        [String(deps.length), 'Fan-out'],
        [String(consumers.length), 'Fan-in'],
        [instability.toFixed(2), 'Instab.'],
      ] as const) {
        const b = el('div', 'stat-box');

        b.append(el('div', 'stat-num', v), el('div', 'stat-lbl', l));
        stats.append(b);
      }

      inspector.append(stats, el('div', 'kpi-label', `Depends on (${String(deps.length)})`));

      const dList = el('div', 'dep-list');

      if (deps.length === 0) dList.append(el('span', 'muted', 'Leaf package — no workspace deps'));
      else {
        for (const id of deps) {
          const btn = el('button', 'mini-node out', labelById.get(id) ?? id);

          btn.type = 'button';
          btn.addEventListener('click', () => {
            selectedId = id;
            drawWorkspace();
          });
          dList.append(btn);
        }
      }

      inspector.append(dList, el('div', 'kpi-label', `Used by (${String(consumers.length)})`));
      const cList = el('div', 'dep-list');

      if (consumers.length === 0) cList.append(el('span', 'muted', 'Top-level package'));
      else {
        for (const id of consumers) {
          const btn = el('button', 'mini-node in', labelById.get(id) ?? id);

          btn.type = 'button';
          btn.addEventListener('click', () => {
            selectedId = id;
            drawWorkspace();
          });
          cList.append(btn);
        }
      }

      inspector.append(cList);
      const actions = el('div', 'controls');

      if (pkg !== undefined) {
        const exploreBtn = el('button', 'ctl-btn', 'Explore files →');

        exploreBtn.type = 'button';
        exploreBtn.setAttribute('aria-pressed', 'true');
        exploreBtn.addEventListener('click', () => {
          selectPkgTab?.(pkg.name);
          window.dispatchEvent(new CustomEvent('dash:goto', { detail: 'explorer' }));
        });
        actions.append(exploreBtn);
      }

      const svgBtn = el('a', 'pill-link', 'SVG ↗');

      svgBtn.href = `files/${encodeURIComponent(selNode.label)}.svg`;
      actions.append(svgBtn);

      if (selNode.href.length > 0) {
        const srcBtn = el('a', 'pill-link', 'Source ↗');

        srcBtn.href = selNode.href;
        actions.append(srcBtn);
      }

      inspector.append(actions);
    };

    for (const layer of layerOrder) {
      if (!nodes.some((n) => n.group === layer)) continue;

      const btn = el('button', 'layer-pill');
      const dot = el('span', 'dot');

      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'true');
      dot.style.background = layerColor(layer);
      btn.append(dot, layer);
      btn.addEventListener('click', () => {
        if (activeLayers.has(layer) && activeLayers.size > 1) activeLayers.delete(layer);
        else activeLayers.add(layer);

        btn.setAttribute('aria-pressed', String(activeLayers.has(layer)));
        drawWorkspace();
      });
      layerBar.append(btn);
    }

    search.addEventListener('input', drawWorkspace);
    resetBtn.addEventListener('click', () => {
      selectedId = '';
      search.value = '';
      drawWorkspace();
    });
    edgeToggle.addEventListener('click', () => {
      showSpecialEdges = !showSpecialEdges;
      edgeToggle.setAttribute('aria-pressed', String(showSpecialEdges));
      drawWorkspace();
    });

    drawWorkspace();
    grid.append(canvas, inspector);
    card.append(head, layerBar, grid);
    mapPanel.append(card);
  }

  // --- TAB 2: INTERACTIVE PACKAGE INTERNAL FILE EXPLORER ---
  const expPanel = document.getElementById('panel-explorer');

  if (expPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const fileSearch = el('input', 'search-input');

    fileSearch.type = 'search';
    fileSearch.placeholder = 'Filter files...';
    head.append(el('h2', undefined, 'Internal Package File Explorer'), fileSearch);

    const split = el('div', 'pkg-split');
    const sidebar = el('div', 'pkg-sidebar');
    const content = el('div');

    const drawPackage = (): void => {
      sidebar.textContent = '';

      for (const p of [...packages].sort((a, b) => a.name.localeCompare(b.name))) {
        const b = el('button', 'pkg-item');

        b.type = 'button';
        b.setAttribute('aria-selected', String(p.name === activePkgName));
        b.append(el('span', undefined, p.name), el('span', undefined, String(p.nodes.length)));
        b.addEventListener('click', () => {
          activePkgName = p.name;
          drawPackage();
        });
        sidebar.append(b);
      }

      content.textContent = '';
      const pkg = pkgByName.get(activePkgName);

      if (pkg === undefined) {
        content.append(el('div', 'empty', 'Select a package on the left.'));

        return;
      }

      const subHead = el('div', 'card-head');
      const openSvg = el('a', 'pill-link', `Open ${pkg.name}.svg ↗`);

      openSvg.href = `files/${encodeURIComponent(pkg.name)}.svg`;
      subHead.append(
        el(
          'div',
          undefined,
          `${pkg.name} — ${String(pkg.nodes.length)} files · ${String(pkg.arrows.length)} internal imports · ${String(pkg.cycles.length)} cycles`,
        ),
        openSvg,
      );
      content.append(subHead);

      // Compute file-level fan-in/fan-out.
      const fOut = new Map<string, string[]>();
      const fIn = new Map<string, string[]>();

      for (const fn of pkg.nodes) {
        fOut.set(fn.id, []);
        fIn.set(fn.id, []);
      }

      for (const a of pkg.arrows) {
        fOut.get(a.from)?.push(a.to);
        fIn.get(a.to)?.push(a.from);
      }

      const q = fileSearch.value.trim().toLowerCase();

      const filtered = pkg.nodes
        .filter((fn) => fn.label.toLowerCase().includes(q) || fn.id.toLowerCase().includes(q))
        .sort((a, b) => (fIn.get(b.id)?.length ?? 0) - (fIn.get(a.id)?.length ?? 0));

      const wrap = el('div', 'table-wrap');
      const table = el('table');
      const thead = el('thead');
      const hrow = el('tr');

      for (const h of ['File', 'Imports', 'Imported by', 'Source'])
        hrow.append(el('th', h === 'Imports' || h === 'Imported by' ? 'num' : undefined, h));

      thead.append(hrow);
      const tbody = el('tbody');

      for (const fn of filtered) {
        const tr = el('tr');
        const tdSrc = el('td');

        if (fn.href.length > 0) {
          const a = el('a', undefined, 'GitHub ↗');

          a.href = fn.href;
          tdSrc.append(a);
        }

        tr.append(
          el('td', 'mono', fn.label),
          el('td', 'num', String((fOut.get(fn.id) ?? []).length)),
          el('td', 'num', String((fIn.get(fn.id) ?? []).length)),
          tdSrc,
        );
        tbody.append(tr);
      }

      table.append(thead, tbody);
      wrap.append(table);
      content.append(wrap);
    };

    selectPkgTab = (name: string) => {
      activePkgName = name;
      drawPackage();
    };
    fileSearch.addEventListener('input', drawPackage);
    drawPackage();
    split.append(sidebar, content);
    card.append(head, split);
    expPanel.append(card);
  }

  // --- TAB 3: COUPLING MATRIX + INSTABILITY BARS ---
  const matrixPanel = document.getElementById('panel-matrix');

  if (matrixPanel !== null) {
    const grid = el('div', 'grid-2');
    const card = el('section', 'card');

    card.append(
      el('h2', undefined, 'Workspace Coupling Matrix'),
      el('p', 'card-note', 'Row imports column. Hover any cell to inspect the dependency edge.'),
    );
    const wrap = el('div', 'table-wrap');

    wrap.style.marginTop = '.85rem';
    const sorted = [...nodes].sort((a, b) => a.label.localeCompare(b.label));
    const edgeSet = new Set(arrows.filter((a) => a.from !== a.to).map((a) => `${a.from}→${a.to}`));
    const table = el('table', 'matrix-table');
    const thead = el('thead');
    const hrow = el('tr');

    hrow.append(el('th', undefined, 'From / To'));

    for (const col of sorted) hrow.append(el('th', undefined, col.label.slice(0, 5)));

    thead.append(hrow);
    const tbody = el('tbody');

    for (const r of sorted) {
      const tr = el('tr');

      tr.append(el('th', undefined, r.label));

      for (const c of sorted) {
        const has = edgeSet.has(`${r.id}→${c.id}`);
        const td = el('td', r.id === c.id ? 'diag' : has ? 'has-edge' : undefined, has ? '●' : '');

        td.addEventListener('mousemove', (ev) => {
          if (ev instanceof MouseEvent && has) showTip(ev, `${r.label} → ${c.label}`);
        });
        td.addEventListener('mouseleave', hideTip);
        tr.append(td);
      }

      tbody.append(tr);
    }

    table.append(thead, tbody);
    wrap.append(table);
    card.append(wrap);

    const instCard = el('section', 'card');

    instCard.append(
      el('h2', undefined, 'Instability Index (Ce / (Ca + Ce))'),
      el('p', 'card-note', '0.00 = maximally stable core · 1.00 = pure consumer leaf.'),
    );
    const barList = el('div', 'bar-list');

    barList.style.marginTop = '.85rem';

    const ranked = [...nodes]
      .map((n) => {
        const ce = (fanOut.get(n.id) ?? []).length;
        const ca = (fanIn.get(n.id) ?? []).length;

        return { label: n.label, ce, ca, i: ce + ca === 0 ? 0 : ce / (ce + ca) };
      })
      .sort((a, b) => b.i - a.i);

    for (const r of ranked) {
      const row = el('div', 'bar-row');
      const track = el('span', 'bar-track');
      const fill = el('span', `bar-fill ${r.i <= 0.3 ? 'ok' : r.i >= 0.8 ? 'warn' : ''}`);

      fill.style.width = `${String(Math.max(r.i > 0 ? 3 : 0, Math.round(r.i * 100)))}%`;
      track.append(fill);
      row.append(
        el('span', 'bar-label', r.label),
        track,
        el('span', 'bar-val', `${r.i.toFixed(2)} (${String(r.ce)}/${String(r.ca)})`),
      );
      barList.append(row);
    }

    instCard.append(barList);
    grid.append(card, instCard);
    matrixPanel.append(grid);
  }

  // --- TAB 4: CYCLES & BOUNDARY VIOLATIONS ---
  const healthPanel = document.getElementById('panel-health');

  if (healthPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Cycles & Boundary Violations'));

    if (cycles.length === 0 && violations.length === 0) {
      card.append(
        el('div', 'empty', 'All clean: 0 workspace dependency cycles and 0 architectural boundary violations.'),
      );
    } else {
      const pre = el('pre', 'doc-pre', JSON.stringify({ cycles, violations }, null, 2));

      pre.style.marginTop = '.85rem';
      card.append(pre);
    }

    healthPanel.append(card);
  }

  // --- TAB 5: EMBEDDED architecture.md VIEWER ---
  const docPanel = document.getElementById('panel-arch');

  if (docPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const actions = el('div', 'controls');
    const copyBtn = el('button', 'ctl-btn', 'Copy Markdown');
    const dlLink = el('a', 'pill-link', 'Download .md ↗');

    copyBtn.type = 'button';
    dlLink.href = 'files/architecture.md';
    dlLink.download = 'architecture.md';
    copyBtn.addEventListener('click', () => {
      void navigator.clipboard.writeText(archMd).then(() => {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Markdown';
        }, 1600);
      });
    });
    actions.append(copyBtn, dlLink);
    head.append(el('h2', undefined, 'Generated architecture.md'), actions);

    if (archMd.length === 0) card.append(el('div', 'empty', 'architecture.md was not found alongside graphs.json.'));
    else card.append(el('pre', 'doc-pre', archMd));

    docPanel.append(card);
  }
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
  const cyclesCount = arr(f(workspace, 'cycles')).length;
  const violationsCount = arr(f(rawJson, 'violations')).length;
  const pkgsCount = arr(f(rawJson, 'packages')).length;

  const kpis: DashboardKpi[] = [
    { label: 'Workspace packages', value: String(nodesCount), sub: 'Grouped by architecture layer', tone: 'accent' },
    { label: 'Direct dependencies', value: String(edgesCount), sub: `${String(pkgsCount)} internal graphs` },
    { label: 'Dependency cycles', value: String(cyclesCount), tone: cyclesCount === 0 ? 'ok' : 'bad' },
    { label: 'Boundary violations', value: String(violationsCount), tone: violationsCount === 0 ? 'ok' : 'bad' },
  ];

  // Strip bulky internal file edges from embedded workspace JSON? Keep them so the Package Explorer works offline!
  return renderDashboardPage({
    family: 'graphs',
    title: 'Architecture & Dependency Explorer',
    subtitle:
      'Interactive layered dependency graph, internal file explorer for every package, coupling matrix, and live architecture.md.',
    badge: 'Architecture studio',
    run: options.run,
    tabs: [
      { id: 'map', label: 'Workspace Map', badge: String(nodesCount) },
      { id: 'explorer', label: 'Package Explorer', badge: String(pkgsCount) },
      { id: 'matrix', label: 'Coupling Matrix' },
      { id: 'health', label: 'Cycles & Rules', badge: String(cyclesCount + violationsCount) },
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
    initScript: `(${renderGraphsApp.toString()})();`,
  });
}
