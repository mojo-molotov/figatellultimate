/**
 * Dedicated interactive Architecture & Dependency Explorer (`graphs/dashboard/index.html`).
 *
 * Reads `files/graphs.json` and renders tabbed views: Workspace Map (interactive node selection highlighting fan-in
 * and fan-out dependencies), Coupling Matrix (adjacency heatmap), Packages Directory (searchable/sortable cards),
 * and Cycles & Boundary Violations.
 */
import { renderDashboardPage, type DashboardKpi } from './kit.ts';

const f = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
const arr = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

const GRAPHS_STYLE = `
.explorer-grid{display:grid;grid-template-columns:minmax(0,1fr) 21rem;gap:1rem;align-items:start}
@media(max-width:960px){.explorer-grid{grid-template-columns:minmax(0,1fr)}}
.pkg-chips{display:flex;flex-wrap:wrap;gap:.45rem}
.pkg-node{padding:.42rem .75rem;border:1.5px solid var(--border-soft);border-radius:10px;background:var(--bg);color:var(--fg);font:600 .78rem var(--mono);cursor:pointer;transition:all .15s}
.pkg-node:hover{border-color:var(--accent)}
.pkg-node.is-selected{background:var(--accent);border-color:var(--accent);color:#fff}
.pkg-node.is-dep{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}
.pkg-node.is-consumer{border-color:var(--warn);background:color-mix(in srgb,var(--warn) 16%,transparent);color:var(--warn)}
.pkg-node.is-dim{opacity:.35}
.inspector{padding:1rem 1.1rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg)}
.inspector h3{margin:0 0 .5rem;font:700 1rem var(--mono)}
.dep-list{display:flex;flex-wrap:wrap;gap:.35rem;margin:.35rem 0 .85rem}
.matrix-table th,.matrix-table td{padding:.28rem .35rem;text-align:center;font:600 .7rem var(--mono)}
.matrix-table td.has-edge{background:color-mix(in srgb,var(--accent) 42%,transparent);color:var(--fg)}
.pkg-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:.8rem}
.pkg-card{padding:.95rem 1.05rem;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg);display:flex;flex-direction:column;gap:.4rem}
.pkg-card-title{font:700 .92rem var(--mono)}
`;

function renderGraphsApp(): void {
  const dataEl = document.getElementById('dash-data');

  if (dataEl === null) return;

  const raw: unknown = JSON.parse(dataEl.textContent);
  const gf = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null ? Reflect.get(o, k) : undefined);
  const gs = (v: unknown): string => (typeof v === 'string' ? v : '');
  const gl = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

  const workspace = gf(raw, 'workspace');

  const nodes = gl(gf(workspace, 'nodes')).map((n) => ({
    id: gs(gf(n, 'id')),
    label: gs(gf(n, 'label')),
    group: gs(gf(n, 'group')),
    href: gs(gf(n, 'href')),
  }));

  const arrows = gl(gf(workspace, 'arrows')).map((a) => ({
    from: gs(gf(a, 'from')),
    to: gs(gf(a, 'to')),
  }));

  const cycles = gl(gf(workspace, 'cycles'));
  const violations = gl(gf(raw, 'violations'));

  const pkgDetails = new Map<string, { modules: number; internalArrows: number; cycles: number }>();

  for (const pkg of gl(gf(raw, 'packages'))) {
    pkgDetails.set(gs(gf(pkg, 'name')), {
      modules: gl(gf(pkg, 'nodes')).length,
      internalArrows: gl(gf(pkg, 'arrows')).length,
      cycles: gl(gf(pkg, 'cycles')).length,
    });
  }

  const labelById = new Map(nodes.map((n) => [n.id, n.label]));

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

  const mapPanel = document.getElementById('panel-map');

  if (mapPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');

    head.append(el('h2', undefined, 'Interactive Workspace Dependency Map'));
    const legend = el('div', 'controls');

    legend.append(
      el('span', 'chip chip-accent', 'Selected'),
      el('span', 'chip chip-ok', 'Depends on (fan-out)'),
      el('span', 'chip chip-warn', 'Used by (fan-in)'),
    );
    head.append(legend);

    const grid = el('div', 'explorer-grid');
    const chipsBox = el('div', 'pkg-chips');
    const inspector = el('aside', 'inspector');
    let selectedId = nodes[0]?.id ?? '';

    const drawInspector = (): void => {
      const node = nodes.find((n) => n.id === selectedId);

      if (node === undefined) return;

      const deps = [...new Set(fanOut.get(node.id) ?? [])].sort();
      const consumers = [...new Set(fanIn.get(node.id) ?? [])].sort();
      const detail = pkgDetails.get(node.label);

      inspector.textContent = '';
      inspector.append(
        el('h3', undefined, node.label),
        el(
          'p',
          'muted',
          `${node.id} · ${String(detail?.modules ?? 0)} files · ${String(detail?.internalArrows ?? 0)} internal edges`,
        ),
        el('div', 'kpi-label', `Depends on (${String(deps.length)})`),
      );

      const dList = el('div', 'dep-list');

      if (deps.length === 0) dList.append(el('span', 'muted', 'None (leaf package)'));
      else {
        for (const id of deps) {
          const b = el('button', 'pkg-node is-dep', labelById.get(id) ?? id);

          b.type = 'button';
          b.addEventListener('click', () => {
            selectedId = id;
            draw();
          });
          dList.append(b);
        }
      }

      inspector.append(dList, el('div', 'kpi-label', `Used by (${String(consumers.length)})`));
      const cList = el('div', 'dep-list');

      if (consumers.length === 0) cList.append(el('span', 'muted', 'None (top-level package)'));
      else {
        for (const id of consumers) {
          const b = el('button', 'pkg-node is-consumer', labelById.get(id) ?? id);

          b.type = 'button';
          b.addEventListener('click', () => {
            selectedId = id;
            draw();
          });
          cList.append(b);
        }
      }

      inspector.append(cList);
      const links = el('div', 'controls');
      const svgLink = el('a', 'pill-link', 'Open SVG graph ↗');

      svgLink.href = `../files/${encodeURIComponent(node.label)}.svg`;
      links.append(svgLink);

      if (node.href.length > 0) {
        const ghLink = el('a', 'pill-link', 'Source ↗');

        ghLink.href = node.href;
        links.append(ghLink);
      }

      inspector.append(links);
    };

    const draw = (): void => {
      const deps = new Set(fanOut.get(selectedId) ?? []);
      const consumers = new Set(fanIn.get(selectedId) ?? []);

      chipsBox.textContent = '';

      for (const node of [...nodes].sort((a, b) => a.label.localeCompare(b.label))) {
        const btn = el('button', 'pkg-node', node.label);

        btn.type = 'button';

        if (node.id === selectedId) btn.classList.add('is-selected');
        else if (deps.has(node.id)) btn.classList.add('is-dep');
        else if (consumers.has(node.id)) btn.classList.add('is-consumer');
        else btn.classList.add('is-dim');

        btn.addEventListener('click', () => {
          selectedId = node.id;
          draw();
        });
        chipsBox.append(btn);
      }

      drawInspector();
    };

    draw();
    grid.append(chipsBox, inspector);
    card.append(head, grid);
    mapPanel.append(card);
  }

  const matrixPanel = document.getElementById('panel-matrix');

  if (matrixPanel !== null) {
    const card = el('section', 'card');

    card.append(
      el('h2', undefined, 'Package Coupling Adjacency Matrix'),
      el('p', 'card-note', 'Row imports column. Highlighted cells mark direct workspace dependencies.'),
    );
    const wrap = el('div', 'table-wrap');

    wrap.style.marginTop = '.85rem';
    const sortedNodes = [...nodes].sort((a, b) => a.label.localeCompare(b.label));
    const edgeSet = new Set(arrows.filter((a) => a.from !== a.to).map((a) => `${a.from}→${a.to}`));
    const table = el('table', 'matrix-table');
    const thead = el('thead');
    const hrow = el('tr');

    hrow.append(el('th', undefined, 'From ↓ / To →'));

    for (const col of sortedNodes) hrow.append(el('th', undefined, col.label.slice(0, 6)));

    thead.append(hrow);
    const tbody = el('tbody');

    for (const rowNode of sortedNodes) {
      const tr = el('tr');

      tr.append(el('th', undefined, rowNode.label));

      for (const colNode of sortedNodes) {
        const has = edgeSet.has(`${rowNode.id}→${colNode.id}`);
        const td = el('td', has ? 'has-edge' : undefined, has ? '●' : '');

        td.title = `${rowNode.label} → ${colNode.label}`;
        tr.append(td);
      }

      tbody.append(tr);
    }

    table.append(thead, tbody);
    wrap.append(table);
    card.append(wrap);
    matrixPanel.append(card);
  }

  const pkgsPanel = document.getElementById('panel-packages');

  if (pkgsPanel !== null) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const search = el('input', 'search-input');

    search.type = 'search';
    search.placeholder = 'Filter packages...';
    head.append(el('h2', undefined, 'Package Directory'), search);
    const grid = el('div', 'pkg-cards');

    const drawPkgs = (): void => {
      const q = search.value.trim().toLowerCase();

      grid.textContent = '';

      for (const node of [...nodes]
        .filter((n) => n.label.toLowerCase().includes(q))
        .sort((a, b) => a.label.localeCompare(b.label))) {
        const detail = pkgDetails.get(node.label);
        const c = el('div', 'pkg-card');
        const link = el('a', undefined, 'View SVG graph →');

        link.href = `../files/${encodeURIComponent(node.label)}.svg`;
        c.append(
          el('div', 'pkg-card-title', node.label),
          el(
            'div',
            'muted',
            `${String(detail?.modules ?? 0)} files · ${String((fanOut.get(node.id) ?? []).length)} out · ${String((fanIn.get(node.id) ?? []).length)} in`,
          ),
          link,
        );
        grid.append(c);
      }
    };

    search.addEventListener('input', drawPkgs);
    drawPkgs();
    card.append(head, grid);
    pkgsPanel.append(card);
  }

  const healthPanel = document.getElementById('panel-health');

  if (healthPanel !== null) {
    const card = el('section', 'card');

    card.append(el('h2', undefined, 'Cycles & Boundary Violations'));

    if (cycles.length === 0 && violations.length === 0) {
      card.append(el('div', 'empty', 'No workspace dependency cycles and no boundary violations detected.'));
    } else {
      const pre = el('pre', 'mono', JSON.stringify({ cycles, violations }, null, 2));

      pre.style.overflowX = 'auto';
      card.append(pre);
    }

    healthPanel.append(card);
  }
}

/** Renders the interactive Architecture & Dependency Explorer HTML from `files/graphs.json`. */
export function renderGraphsDashboard(rawJson: unknown): string {
  const workspace = f(rawJson, 'workspace');
  const nodesCount = arr(f(workspace, 'nodes')).length;
  const edgesCount = arr(f(workspace, 'arrows')).length;
  const cyclesCount = arr(f(workspace, 'cycles')).length;
  const violationsCount = arr(f(rawJson, 'violations')).length;

  const kpis: DashboardKpi[] = [
    { label: 'Workspace packages', value: String(nodesCount), tone: 'accent' },
    { label: 'Package dependencies', value: String(edgesCount), sub: 'Direct workspace edges' },
    { label: 'Workspace cycles', value: String(cyclesCount), tone: cyclesCount === 0 ? 'ok' : 'bad' },
    { label: 'Boundary violations', value: String(violationsCount), tone: violationsCount === 0 ? 'ok' : 'bad' },
  ];

  return renderDashboardPage({
    family: 'graphs',
    title: 'Architecture & Dependency Explorer',
    subtitle:
      'Click any package to highlight fan-in and fan-out dependencies, inspect coupling, and verify boundary rules.',
    badge: 'Architecture studio',
    tabs: [
      { id: 'map', label: 'Workspace Map', badge: String(nodesCount) },
      { id: 'matrix', label: 'Coupling Matrix' },
      { id: 'packages', label: 'Packages', badge: String(nodesCount) },
      { id: 'health', label: 'Cycles & Violations', badge: String(cyclesCount + violationsCount) },
    ],
    kpis,
    data: rawJson,
    extraStyle: GRAPHS_STYLE,
    links: [
      { label: 'architecture.md', href: '../files/architecture.md' },
      { label: 'Raw JSON', href: '../files/graphs.json' },
    ],
    initScript: `(${renderGraphsApp.toString()})();`,
  });
}
