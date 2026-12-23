/** Compare retained raw graphs by stable paths. These helpers also run in the serialized dashboard. */
import type { DashRuntime } from './kit.ts';

interface Edge {
  readonly from: string;
  readonly to: string;
  readonly types: boolean;
}
interface Revision {
  readonly nodes: Set<string>;
  readonly arrows: Map<string, Edge>;
}
type State = 'Added' | 'Removed' | 'Changed' | 'Unchanged';

/** Reject incomplete revisions instead of reporting their missing data as deletions. */
export function revisionGraphs(raw: unknown): Map<string, Revision> | undefined {
  if (
    typeof raw !== 'object' ||
    raw === null ||
    !('workspace' in raw) ||
    !('packages' in raw) ||
    !Array.isArray(raw.packages)
  )
    return undefined;

  const graphs = new Map<string, Revision>();
  const packages: readonly unknown[] = raw.packages;
  const items = [raw.workspace, ...packages];

  for (const item of items) {
    if (
      typeof item !== 'object' ||
      item === null ||
      !('name' in item) ||
      typeof item.name !== 'string' ||
      !item.name ||
      graphs.has(item.name) ||
      !('nodes' in item) ||
      !Array.isArray(item.nodes) ||
      !('arrows' in item) ||
      !Array.isArray(item.arrows)
    )
      return undefined;

    if (graphs.size === 0 && item.name !== 'workspace') return undefined;

    const nodes = new Set<string>();
    const arrows = new Map<string, Edge>();
    const vertices: readonly unknown[] = item.nodes;

    for (const node of vertices) {
      if (
        typeof node !== 'object' ||
        node === null ||
        !('id' in node) ||
        typeof node.id !== 'string' ||
        !node.id ||
        nodes.has(node.id)
      )
        return undefined;

      nodes.add(node.id);
    }

    const edges: readonly unknown[] = item.arrows;

    for (const edge of edges) {
      if (
        typeof edge !== 'object' ||
        edge === null ||
        !('from' in edge) ||
        typeof edge.from !== 'string' ||
        !nodes.has(edge.from) ||
        !('to' in edge) ||
        typeof edge.to !== 'string' ||
        !nodes.has(edge.to) ||
        !('types' in edge) ||
        typeof edge.types !== 'boolean'
      )
        return undefined;

      const key = JSON.stringify([edge.from, edge.to]);

      if (arrows.has(key)) return undefined;

      arrows.set(key, { from: edge.from, to: edge.to, types: edge.types });
    }

    graphs.set(item.name, { nodes, arrows });
  }

  return graphs;
}

/** Preserve unchanged endpoints of changed arrows even when hiding the rest of the graph. */
export function compareGraphs(base: Revision, target: Revision, onlyChanges: boolean) {
  const state = (before: boolean, after: boolean): State => (!before ? 'Added' : !after ? 'Removed' : 'Unchanged');
  const changes: string[] = [];
  const endpoints = new Set<string>();
  const arrows = [];

  for (const key of new Set([...base.arrows.keys(), ...target.arrows.keys()])) {
    const before = base.arrows.get(key);
    const after = target.arrows.get(key);
    const edge = after ?? before;

    if (edge === undefined) continue;

    const kind = (e: Edge): string => (e.types ? 'type-only' : 'runtime');
    const changed = before !== undefined && after !== undefined && before.types !== after.types;
    const status: State = changed ? 'Changed' : state(before !== undefined, after !== undefined);
    const detail = changed ? `${kind(before)} → ${kind(after)}` : kind(edge);

    if (status !== 'Unchanged') changes.push(`${status} import: ${edge.from} → ${edge.to} (${detail})`);
    else if (onlyChanges) continue;

    arrows.push({ ...edge, status, detail });
    endpoints.add(edge.from);
    endpoints.add(edge.to);
  }

  const nodes = [];

  for (const id of new Set([...base.nodes, ...target.nodes])) {
    const status = state(base.nodes.has(id), target.nodes.has(id));

    if (status !== 'Unchanged') changes.push(`${status} node: ${id}`);
    else if (onlyChanges && !endpoints.has(id)) continue;

    nodes.push({ id, status });
  }

  return { nodes, arrows, changes };
}

type Router = (
  arrows: readonly Edge[],
  positions: ReadonlyMap<string, { x: number; y: number }>,
  width: number,
  height: number,
) => Map<string, string>;

/** Draw both versions in one graph. Signs and dashes complement the color key. */
export function revisionDiagram(rt: DashRuntime, diff: ReturnType<typeof compareGraphs>, route: Router): HTMLElement {
  const canvas = rt.el('div', 'svg-canvas compact');

  canvas.tabIndex = 0;
  const columns = Math.min(4, Math.max(1, diff.nodes.length));
  const width = columns * 238;
  const height = 80 + Math.ceil(diff.nodes.length / columns) * 136;

  const svg = rt.svg('svg', {
    width: String(width),
    height: String(height),
    role: 'img',
    'aria-label': 'Revision comparison. Full paths and changes are listed below.',
  });

  const pos = new Map(
    diff.nodes.map(({ id }, i) => [id, { x: 16 + (i % columns) * 238, y: 70 + Math.floor(i / columns) * 136 }]),
  );

  const paths = route(diff.arrows, pos, 206, 44);
  const colors = { Added: 'var(--ok)', Removed: 'var(--bad)', Changed: 'var(--warn)', Unchanged: 'var(--muted)' };
  const signs = { Added: '+', Removed: '−', Changed: 'Δ', Unchanged: '' };
  const defs = rt.svg('defs', {});

  for (const [status, color] of Object.entries(colors)) {
    const marker = rt.svg('marker', {
      id: 'diff-' + status,
      markerWidth: '8',
      markerHeight: '8',
      refX: '7',
      refY: '4',
      orient: 'auto',
      markerUnits: 'userSpaceOnUse',
    });

    marker.append(rt.svg('path', { d: 'M0 0 L8 4 L0 8 Z', fill: color }));
    defs.append(marker);
  }

  svg.append(defs);

  for (const edge of diff.arrows) {
    const d = paths.get(`${edge.from}→${edge.to}`);

    if (!d) continue;

    const path = rt.svg('path', {
      d,
      fill: 'none',
      stroke: colors[edge.status],
      'stroke-width': edge.status === 'Unchanged' ? '1' : '2.5',
      'stroke-dasharray': edge.types ? '5 4' : 'none',
      'marker-end': `url(#diff-${edge.status})`,
    });

    const title = rt.svg('title', {});

    title.textContent = `${edge.status}, ${edge.from} → ${edge.to}, ${edge.detail}`;
    path.append(title);
    svg.append(path);

    if (edge.status !== 'Unchanged' && path instanceof SVGPathElement) {
      const point = path.getPointAtLength(path.getTotalLength() / 2);

      const sign = rt.svg('text', {
        x: String(point.x + 4),
        y: String(point.y - 4),
        fill: colors[edge.status],
        'font-size': '18',
        'font-weight': 'bold',
      });

      sign.textContent = signs[edge.status];
      svg.append(sign);
    }
  }

  for (const { id, status } of diff.nodes) {
    const p = pos.get(id);

    if (!p) continue;

    const group = rt.svg('g', { transform: `translate(${String(p.x)},${String(p.y)})` });
    const title = rt.svg('title', {});

    title.textContent = id;
    const text = rt.svg('text', { x: '103', y: '27', fill: 'var(--fg)', 'text-anchor': 'middle', 'font-size': '13' });

    text.textContent = `${signs[status]} ${id.length > 24 ? '…' + id.slice(-23) : id}`;
    group.append(
      title,
      rt.svg('rect', {
        width: '206',
        height: '44',
        rx: '8',
        fill: 'var(--surface)',
        stroke: colors[status],
        'stroke-width': '2',
      }),
      text,
    );
    svg.append(group);
  }

  canvas.append(svg);

  return canvas;
}

/** Fetch only the selected pair, and ignore results from superseded requests. */
export function mountComparison(rt: DashRuntime, raw: unknown, route: Router): void {
  const panel = document.getElementById('panel-compare');

  if (panel === null) return;

  const card = rt.el('section', 'card');
  const controls = rt.el('div', 'revision-controls');
  const output = rt.el('div');
  const status = rt.el('p', 'card-note');

  status.setAttribute('role', 'status');
  card.append(rt.el('h2', undefined, 'Compare revisions'), controls, status, output);
  panel.append(card);

  const history = rt
    .arr(rt.f(raw, 'history'))
    .map((item) => ({
      number: rt.s(rt.f(item, 'number')),
      sha: rt.s(rt.f(item, 'sha')),
      published: rt.s(rt.f(item, 'published')),
    }))
    .filter((item) => /^\d+$/.test(item.number) && item.sha.length > 0);

  if (history.length < 2) {
    status.textContent = 'Two retained graph snapshots are needed for comparison.';

    return;
  }

  const select = (name: string): HTMLSelectElement => {
    const label = rt.el('label', undefined, name);
    const input = rt.el('select', 'select-input');

    label.append(input);
    controls.append(label);

    return input;
  };

  const base = select('Base');
  const target = select('Target');
  const scope = select('Graph');

  for (const input of [base, target]) {
    for (const entry of history) {
      const opt = rt.el(
        'option',
        undefined,
        `#${entry.number}, ${entry.sha.slice(0, 10)}, ${entry.published.slice(0, 10)}`,
      );

      opt.value = entry.number;
      input.append(opt);
    }
  }

  base.selectedIndex = 1;
  const filter = rt.el('button', 'ctl-btn', 'Changes only');

  filter.type = 'button';
  filter.setAttribute('aria-pressed', 'true');
  controls.append(filter);
  let generation = 0;
  let pair: readonly [Map<string, Revision>, Map<string, Revision>] | undefined;

  const render = (): void => {
    if (!pair) return;

    output.replaceChildren();
    const before = pair[0].get(scope.value);
    const after = pair[1].get(scope.value);

    if (!before || !after) {
      status.textContent = 'This graph is missing from one revision. Choose a graph present in both snapshots.';

      return;
    }

    const diff = compareGraphs(before, after, filter.getAttribute('aria-pressed') === 'true');

    status.textContent =
      diff.changes.length === 0
        ? 'No structural changes.'
        : `${String(diff.changes.length)} ${diff.changes.length === 1 ? 'change' : 'changes'}. + added, − removed, Δ import kind changed. Dashed arrows show type-only imports.`;

    if (diff.nodes.length > 0) output.append(revisionDiagram(rt, diff, route));

    const list = rt.el('ul', 'revision-list');

    for (const change of diff.changes) list.append(rt.el('li', 'mono', change));

    output.append(list);
  };

  const load = async (run: string) => {
    const response = await fetch(`files/graph-${run}.json`);

    if (!response.ok) throw new Error('Unavailable snapshot');

    return revisionGraphs(await response.json());
  };

  const update = async (): Promise<void> => {
    const request = ++generation;

    pair = undefined;
    output.replaceChildren();
    scope.disabled = true;

    if (base.value === target.value) {
      status.textContent = 'Choose two different runs.';

      return;
    }

    status.textContent = 'Loading snapshots…';

    try {
      const [a, b] = await Promise.all([load(base.value), load(target.value)]);

      if (request !== generation) return;

      if (!a || !b) {
        status.textContent = 'Incompatible or incomplete graph data. Choose another pair of runs.';

        return;
      }

      pair = [a, b];
      const prior = scope.value;

      scope.replaceChildren();
      const names = new Set([...a.keys(), ...b.keys()]);

      for (const name of names) scope.append(rt.el('option', undefined, name));

      if (names.has(prior)) scope.value = prior;

      scope.disabled = false;
    } catch {
      if (request === generation)
        status.textContent = 'A snapshot is missing or could not be loaded. Refresh the report or choose another run.';

      return;
    }

    render();
  };

  filter.addEventListener('click', () => {
    filter.setAttribute('aria-pressed', String(filter.getAttribute('aria-pressed') !== 'true'));
    render();
  });
  scope.addEventListener('change', render);

  for (const input of [base, target])
    input.addEventListener('change', () => {
      void update();
    });

  const start = (): void => {
    if (panel.hidden) return;

    window.removeEventListener('dash:tab', start);
    void update();
  };

  window.addEventListener('dash:tab', start);
  start();
}
