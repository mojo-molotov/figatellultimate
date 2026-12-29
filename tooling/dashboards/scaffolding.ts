/**
 * Dedicated mobile-first Scaffolding Dashboard (`scaffolding/index.html`).
 *
 * Parses the merged Markdown emitted by `.github/workflows/scaffold.yml` into structured scenario runs (package
 * manager, version, pass/fail/skip counts, step commands/results, and collapsible console logs).
 *
 * Modular tabs: Overview (step pass-rate bars + manager filter + quick failure focus), Scenarios (cards with step
 * commands and expandable logs), and Steps (searchable, sortable table across every scenario and step).
 *
 * A scenario's "Generated project tree" log, the ASCII the workflow printed, is read back into a tree when the page
 * is written (`tree-views.ts`): after the log, the card shows it rendered by Mermaid, its Mermaid source in a nested
 * item, the tree as SVG, then downloads of the SVG, the ASCII, the Mermaid source and the JSON (`projectTreeItems`).
 */
import { type DashboardKpi, type DashboardRun, type DashRuntime, renderDashboardPage, runOf } from './kit.ts';
import { MERMAID_SCRIPT, renderMermaidLib } from './mermaid.ts';
import {
  parseAsciiTree,
  projectTreeItems,
  treeToJson,
  treeToMermaid,
  treeToSvg,
  type TreeViews,
} from './tree-views.ts';

interface ScaffoldStep {
  readonly step: string;
  readonly command: string;
  readonly status: 'passed' | 'failed' | 'skipped';
}

interface ScaffoldLog {
  readonly title: string;
  readonly content: string;
}

/** The title of the log that holds a scenario's generated project tree, as `scaffold.yml` writes it. */
const TREE_LOG = 'Generated project tree';

interface ScaffoldScenario {
  readonly name: string;
  readonly manager: string;
  readonly managerVersion: string;
  readonly passed: number;
  readonly failed: number;
  readonly skipped: number;
  readonly steps: readonly ScaffoldStep[];
  readonly logs: readonly ScaffoldLog[];
  readonly tree?: TreeViews | undefined;
}

function treeViews(logs: readonly ScaffoldLog[]): TreeViews | undefined {
  const ascii = logs.find((log) => log.title === TREE_LOG)?.content;
  const tree = ascii === undefined ? undefined : parseAsciiTree(ascii);

  return ascii === undefined || tree === undefined
    ? undefined
    : { ascii, mermaid: treeToMermaid(tree), svg: treeToSvg(tree), json: treeToJson(tree) };
}

const SCAFFOLD_STYLE = `
.sc-filters{padding-block:8px 24px}
.sc-grid{display:grid;gap:var(--gutter)}
.sc-grid>*,.sc-steps>*,.sc-logs>*,.sc-step>*{min-width:0}
.sc-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-lg);padding:16px}
.sc-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;padding-inline:10px}
.sc-head>:first-child{flex:1;min-width:0}
.sc-title{font-size:15px;font-weight:600;margin:0;overflow-wrap:anywhere}
.sc-step>span:first-child{overflow-wrap:anywhere}
.sc-meta{font-size:12px;color:var(--muted)}
.sc-steps{display:grid;gap:8px;margin-top:10px}
.sc-step{display:grid;grid-template-columns:1fr auto;gap:6px 12px;padding:8px 10px;border-radius:var(--r-sm);background:var(--surface-alt);align-items:center}
.sc-cmd{grid-column:1/-1;font-family:var(--mono);font-size:12px;color:var(--muted);overflow-x:auto;white-space:nowrap}
.sc-logs{margin-top:12px;display:grid;gap:6px}
.sc-log{border:1px solid var(--border);border-radius:var(--r-sm);background:var(--surface-alt)}
.sc-log summary{cursor:pointer;padding:8px 10px;font-size:12px;font-weight:500}
.sc-log pre{margin:0;padding:10px;border-top:1px solid var(--border);font-family:var(--mono);font-size:11.5px;overflow-x:auto;max-height:360px}
.sc-tree{border-top:1px solid var(--border);padding:10px;overflow:auto;max-height:520px;background:var(--surface)}
.sc-tree svg{display:block;max-width:none}
.sc-log .sc-log{margin:0 10px 10px}
.sc-downloads{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:4px}
.sc-downloads>span{font-size:12px;color:var(--muted)}
.sc-downloads button{font:500 12px var(--sans);padding:6px 12px;min-height:32px;border-radius:var(--r-sm);border:1px solid var(--border);background:var(--surface);color:var(--fg);cursor:pointer}
.sc-downloads button:hover{border-color:var(--accent)}
.sc-downloads button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sc-badge{display:inline-flex;align-items:center;justify-content:center;min-width:64px;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:600;white-space:nowrap}
.sc-badge[data-tone="ok"]{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}
.sc-badge[data-tone="bad"]{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
.sc-badge[data-tone="warn"]{background:color-mix(in srgb,var(--warn) 14%,transparent);color:var(--warn)}
`;

const statusOfCell = (raw: string): 'passed' | 'failed' | 'skipped' => {
  const trimmed = raw.trim();

  if (trimmed === '✓' || /pass/i.test(trimmed)) return 'passed';

  if (trimmed === '✖' || /fail|cancel/i.test(trimmed)) return 'failed';

  return 'skipped';
};

function parseLogs(sectionBody: string): readonly ScaffoldLog[] {
  const logs: ScaffoldLog[] = [];
  const pattern = /<details><summary>([^<]+)<\/summary>\s*(`{3,})[^\n]*\n([\s\S]*?)\n\2\s*<\/details>/g;

  for (const match of sectionBody.matchAll(pattern)) {
    const title = match[1]?.trim() ?? 'Log';
    const content = match[3] ?? '';

    logs.push({ title, content });
  }

  return logs;
}

/** Parses merged `scaffolding-report/report.md` text into structured scenario records. */
function parseScaffoldingScenarios(markdown: string): readonly ScaffoldScenario[] {
  const blocks = markdown
    .split(/(?=^# Scaffolding:\s*)/m)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.startsWith('# Scaffolding:'));

  const scenarios: ScaffoldScenario[] = [];

  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    const name = (lines[0] ?? '').replace(/^# Scaffolding:\s*/i, '').trim() || 'Scenario';
    let manager = 'unknown';
    let managerVersion = '';
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    const steps: ScaffoldStep[] = [];

    for (const rawLine of lines.slice(1)) {
      const line = rawLine.trim();

      if (line.startsWith('- package manager:')) {
        const value = line.slice('- package manager:'.length).trim();
        const parts = value.split(/\s+/);

        manager = parts[0] ?? 'unknown';
        managerVersion = parts.slice(1).join(' ');
        continue;
      }

      if (line.startsWith('- results:')) {
        const passMatch = /(\d+)\s+passed/i.exec(line);
        const failMatch = /(\d+)\s+failed/i.exec(line);
        const skipMatch = /(\d+)\s+skipped/i.exec(line);

        passed = passMatch === null ? 0 : Number(passMatch[1]);
        failed = failMatch === null ? 0 : Number(failMatch[1]);
        skipped = skipMatch === null ? 0 : Number(skipMatch[1]);
        continue;
      }

      if (!line.startsWith('|')) continue;

      const cells = line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim());

      if (cells.length < 3 || cells[0] === 'Step' || cells.every((c) => /^:?-+:?$/.test(c))) continue;

      const command = (cells[1] ?? '').replace(/^`|`$/g, '');

      steps.push({
        step: cells[0] ?? '',
        command,
        status: statusOfCell(cells[2] ?? ''),
      });
    }

    if (passed === 0 && failed === 0 && skipped === 0 && steps.length > 0) {
      passed = steps.filter((s) => s.status === 'passed').length;
      failed = steps.filter((s) => s.status === 'failed').length;
      skipped = steps.filter((s) => s.status === 'skipped').length;
    }

    const logs = parseLogs(block);

    scenarios.push({ name, manager, managerVersion, passed, failed, skipped, steps, logs, tree: treeViews(logs) });
  }

  return scenarios;
}

function mountScaffoldingDashboard(rt: DashRuntime, data: unknown): void {
  const payload =
    typeof data === 'object' && data !== null && 'scenarios' in data && Array.isArray(data.scenarios)
      ? data.scenarios
      : [];

  const scenarios: readonly ScaffoldScenario[] = payload;

  const managers = ['all', ...new Set(scenarios.map((item) => item.manager))].sort((a, b) =>
    a === 'all' ? -1 : b === 'all' ? 1 : a.localeCompare(b),
  );

  let activeManager = 'all';
  let statusFilter: 'all' | 'Failed' | 'Partial' | 'Passed' = 'all';
  let query = '';
  let sortCol = 'failed';
  let sortDir: 1 | -1 = -1;

  const toneOf = (status: 'passed' | 'failed' | 'skipped'): 'ok' | 'bad' | 'warn' =>
    status === 'passed' ? 'ok' : status === 'failed' ? 'bad' : 'warn';

  const badge = (text: string, tone: 'ok' | 'bad' | 'warn'): HTMLElement => {
    const el = rt.el('span', 'sc-badge', text);

    el.setAttribute('data-tone', tone);

    return el;
  };

  // One reading of a scenario's state, for its badges and the filter alike.
  const stateOf = (item: ScaffoldScenario): [text: 'Failed' | 'Partial' | 'Passed', tone: 'ok' | 'bad' | 'warn'] =>
    item.failed > 0 ? ['Failed', 'bad'] : item.skipped > 0 ? ['Partial', 'warn'] : ['Passed', 'ok'];

  const managerOf = ({ manager, managerVersion }: ScaffoldScenario): string =>
    managerVersion === '' ? manager : `${manager} ${managerVersion}`;

  const filtered = (): readonly ScaffoldScenario[] => {
    const q = query.trim().toLowerCase();

    return scenarios.filter((item) => {
      if (activeManager !== 'all' && item.manager !== activeManager) return false;

      if (statusFilter !== 'all' && stateOf(item)[0] !== statusFilter) return false;

      if (q.length === 0) return true;

      return (
        item.name.toLowerCase().includes(q) ||
        item.manager.toLowerCase().includes(q) ||
        item.steps.some((step) => step.step.toLowerCase().includes(q) || step.command.toLowerCase().includes(q))
      );
    });
  };

  const filterBar = <T extends string>(
    label: string,
    options: readonly (readonly [T, string])[],
    select: (value: T) => void,
  ): HTMLElement => {
    const controls = rt.el('div', 'controls sc-filters');

    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', label);

    const buttons = options.map(([value, text]) => {
      const button = rt.el('button', 'ctl-btn', text);

      button.type = 'button';
      button.setAttribute('aria-pressed', String(value === 'all'));
      button.addEventListener('click', () => {
        for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));

        select(value);
      });

      return button;
    });

    controls.append(...buttons);

    return controls;
  };

  const grid = rt.el('div', 'grid-2');
  const list = rt.el('div', 'sc-grid');

  const renderOverview = (): void => {
    const items = filtered();
    const stepCard = rt.el('section', 'card');

    stepCard.id = 'scaffolding-passed';
    stepCard.append(rt.el('h2', undefined, 'Passed by step'));
    const barList = rt.el('div', 'bar-list');

    barList.style.marginTop = '14px';
    const stepStats = new Map<string, { passed: number; failed: number; total: number }>();

    for (const item of items) {
      for (const step of item.steps) {
        const prev = stepStats.get(step.step) ?? { passed: 0, failed: 0, total: 0 };

        stepStats.set(step.step, {
          passed: prev.passed + (step.status === 'passed' ? 1 : 0),
          failed: prev.failed + (step.status === 'failed' ? 1 : 0),
          total: prev.total + 1,
        });
      }
    }

    for (const [label, stat] of stepStats.entries()) {
      const pct = stat.total === 0 ? 0 : (stat.passed / stat.total) * 100;

      barList.append(
        rt.barRow(
          label,
          pct,
          `${String(stat.passed)}/${String(stat.total)}`,
          stat.failed > 0 ? 'bad' : stat.passed === stat.total ? 'ok' : 'warn',
        ),
      );
    }

    stepCard.append(barList);

    const summaryCard = rt.el('section', 'card');

    summaryCard.id = 'scaffolding-summary';
    summaryCard.append(rt.el('h2', undefined, 'Results by scenario'));
    const wrap = rt.el('div', 'table-wrap');

    wrap.tabIndex = 0;
    wrap.style.marginTop = '12px';
    const table = rt.el('table');
    const thead = rt.el('thead');
    const hrow = rt.el('tr');

    for (const heading of ['Scenario', 'Manager', 'Passed', 'Failed', 'Skipped', 'State']) {
      hrow.append(rt.el('th', undefined, heading));
    }

    thead.append(hrow);
    const tbody = rt.el('tbody');

    for (const item of items) {
      const row = rt.el('tr');

      row.append(
        rt.el('td', undefined, item.name),
        rt.el('td', undefined, managerOf(item)),
        rt.el('td', undefined, String(item.passed)),
        rt.el('td', undefined, String(item.failed)),
        rt.el('td', undefined, String(item.skipped)),
      );
      const stateCell = rt.el('td');

      stateCell.append(badge(...stateOf(item)));
      row.append(stateCell);
      tbody.append(row);
    }

    table.append(thead, tbody);
    wrap.append(table);
    summaryCard.append(wrap);
    grid.replaceChildren(stepCard, summaryCard);
  };

  // The cards of one rendering: rebuilding the list releases what the previous cards listened to.
  let cards = new AbortController();

  const renderScenarios = (): void => {
    cards.abort();
    cards = new AbortController();
    list.replaceChildren();

    for (const item of filtered()) {
      const card = rt.el('article', 'sc-card');
      const head = rt.el('div', 'sc-head');
      const left = rt.el('div');

      left.append(
        rt.el('h3', 'sc-title', item.name),
        rt.el(
          'div',
          'sc-meta',
          `${managerOf(item)}, ${String(item.passed)} passed, ${String(item.failed)} failed, ${String(item.skipped)} skipped`,
        ),
      );
      head.append(left, badge(...stateOf(item)));
      card.append(head);
      const stepList = rt.el('div', 'sc-steps');

      for (const step of item.steps) {
        const row = rt.el('div', 'sc-step');

        row.append(
          rt.el('span', undefined, step.step),
          badge(`${step.status.charAt(0).toUpperCase()}${step.status.slice(1)}`, toneOf(step.status)),
          rt.el('code', 'sc-cmd', step.command),
        );
        stepList.append(row);
      }

      card.append(stepList);

      if (item.logs.length > 0) {
        const logsWrap = rt.el('div', 'sc-logs');

        for (const log of item.logs) {
          const details = document.createElement('details');

          details.className = 'sc-log';
          const summary = document.createElement('summary');

          summary.textContent = log.title;
          const pre = document.createElement('pre');

          pre.textContent = log.content;
          details.append(summary, pre);
          logsWrap.append(details);
        }

        if (item.tree !== undefined) logsWrap.append(...projectTreeItems(item.name, item.tree, cards.signal));

        card.append(logsWrap);
      }

      list.append(card);
    }

    if (list.children.length === 0) {
      list.append(rt.el('p', 'sc-meta', 'No scenarios match the active filters.'));
    }
  };

  const renderMatrix = (): void => {
    const panel = document.getElementById('panel-matrix');

    if (panel === null) return;

    panel.textContent = '';

    const search = rt.search('Search scenarios or commands');

    search.value = query;
    const wrap = rt.el('div', 'table-wrap');

    wrap.tabIndex = 0;
    wrap.style.marginTop = '12px';

    const table = rt.el('table');
    const tbody = rt.el('tbody');

    const drawTable = (): void => {
      tbody.textContent = '';

      const rows = [...filtered()].sort((a, b) => {
        if (sortCol === 'name') return a.name.localeCompare(b.name) * sortDir;

        if (sortCol === 'manager') return a.manager.localeCompare(b.manager) * sortDir;

        if (sortCol === 'passed') return (a.passed - b.passed) * sortDir;

        if (sortCol === 'skipped') return (a.skipped - b.skipped) * sortDir;

        return (a.failed - b.failed) * sortDir || a.name.localeCompare(b.name);
      });

      for (const item of rows) {
        const tr = rt.el('tr');

        tr.append(
          rt.el('td', undefined, item.name),
          rt.el('td', undefined, managerOf(item)),
          rt.el('td', 'num', String(item.passed)),
          rt.el('td', 'num', String(item.failed)),
          rt.el('td', 'num', String(item.skipped)),
        );
        tbody.append(tr);
      }
    };

    const thead = rt.sortableHead(
      [
        { key: 'name', label: 'Scenario' },
        { key: 'manager', label: 'Manager' },
        { key: 'passed', label: 'Passed', num: true },
        { key: 'failed', label: 'Failed', num: true },
        { key: 'skipped', label: 'Skipped', num: true },
      ],
      { key: sortCol, asc: sortDir === 1 },
      (key, asc) => {
        sortCol = key;
        sortDir = asc ? 1 : -1;
        drawTable();
      },
    );

    table.append(thead, tbody);
    wrap.append(table);

    search.addEventListener('input', () => {
      query = search.value;
      drawTable();
    });

    const card = rt.el('section', 'card');

    card.id = 'scaffolding-matrix';
    const head = rt.el('div', 'card-head');

    head.append(rt.el('h2', undefined, 'Steps by scenario'), search);
    card.append(head, wrap);
    panel.append(card);
    drawTable();
  };

  const overview = document.getElementById('panel-overview');

  if (scenarios.length === 0) overview?.append(rt.el('p', 'sc-meta', 'No scaffolding scenario reports were found.'));
  else {
    overview?.append(
      filterBar(
        'Package manager',
        managers.map((manager) => [manager, manager === 'all' ? 'All managers' : manager] as const),
        (manager) => {
          activeManager = manager;
          renderOverview();
          renderScenarios();
          renderMatrix();
        },
      ),
      grid,
    );
    renderOverview();
  }

  const scenariosCard = rt.el('section', 'card');

  scenariosCard.id = 'scaffolding-scenarios';
  const scenariosHead = rt.el('div', 'card-head');

  scenariosHead.append(
    rt.el('h2', undefined, 'Scenarios'),
    filterBar(
      'Scenario status',
      [
        ['all', 'All'],
        ['Failed', 'Failed'],
        ['Partial', 'Partial'],
        ['Passed', 'Passed'],
      ] as const,
      (status) => {
        statusFilter = status;
        renderScenarios();
      },
    ),
  );
  scenariosCard.append(scenariosHead, list);
  document.getElementById('panel-scenarios')?.append(scenariosCard);
  renderScenarios();
  renderMatrix();
}

/** Renders the complete standalone HTML dashboard for the `scaffolding` report family. */
export function renderScaffoldingDashboard(markdown: string, options: DashboardRun = {}): string {
  const scenarios = parseScaffoldingScenarios(markdown);
  const totalPassed = scenarios.reduce((sum, item) => sum + item.passed, 0);
  const totalFailed = scenarios.reduce((sum, item) => sum + item.failed, 0);
  const totalSkipped = scenarios.reduce((sum, item) => sum + item.skipped, 0);
  const failingScenarios = scenarios.filter((item) => item.failed > 0).length;

  const kpis: readonly DashboardKpi[] = [
    {
      label: 'Scenarios',
      value: String(scenarios.length),
      sub: `${String(new Set(scenarios.map((s) => s.manager)).size)} package manager(s)`,
      tone: failingScenarios > 0 ? 'bad' : scenarios.length === 0 ? 'neutral' : 'ok',
      tab: 'scenarios',
      target: 'scaffolding-scenarios',
      targetLabel: 'Scenarios',
    },
    {
      label: 'Steps passed',
      value: String(totalPassed),
      tone: totalPassed > 0 && totalFailed === 0 ? 'ok' : 'neutral',
      ...(scenarios.length > 0 ? { tab: 'overview', target: 'scaffolding-passed', targetLabel: 'Passed by step' } : {}),
    },
    {
      label: 'Steps failed',
      value: String(totalFailed),
      sub: failingScenarios > 0 ? `${String(failingScenarios)} scenario(s)` : 'All clear',
      tone: totalFailed > 0 ? 'bad' : 'ok',
      tab: 'scenarios',
      target: 'scaffolding-scenarios',
      targetLabel: 'Scenarios',
    },
    {
      label: 'Steps skipped',
      value: String(totalSkipped),
      tone: totalSkipped > 0 ? 'warn' : 'neutral',
      tab: 'matrix',
      target: 'scaffolding-matrix',
      targetLabel: 'Steps by scenario',
    },
  ];

  return renderDashboardPage({
    family: 'scaffolding',
    title: 'Scaffolding',
    subtitle:
      totalFailed > 0
        ? `${String(failingScenarios)} scenario(s) failed. Inspect the failing steps and their console output.`
        : 'No failed scenarios.',
    ...runOf(options),
    extraStyle: SCAFFOLD_STYLE,
    kpis,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'scenarios', label: 'Scenarios', badge: String(scenarios.length) },
      { id: 'matrix', label: 'Steps' },
    ],
    data: { scenarios },
    externalScripts: [MERMAID_SCRIPT],
    clientHelpers: [renderMermaidLib, projectTreeItems],
    clientFns: [mountScaffoldingDashboard],
  });
}
