/**
 * Generates a public Markdown roadmap directly from GitHub milestones (`pnpm roadmap`) so the roadmap is never
 * maintained by hand.
 *
 * Key design decisions:
 *     - Pure parsing and formatting helpers (`parseMilestones`, `formatRoadmap`) run without network access so unit
 *       tests verify progress calculation and ordering deterministically.
 *     - Uses `gh api` (no extra dependencies or tokens) to fetch live milestones for `mojo-molotov/figatellultimate`.
 *
 * Invariants, checked by `__tests__/roadmap.test.ts`:
 *     - Progress percentage is bounded to [0, 100] and handles zero-issue milestones cleanly.
 *     - Milestones are sorted by ascending number with open, closed, and total counts matching the source data.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** One GitHub milestone summarized for the roadmap table. */
export interface MilestoneInfo {
  readonly number: number;
  readonly title: string;
  readonly description: string;
  readonly openIssues: number;
  readonly closedIssues: number;
  readonly url: string;
}

/** Parses the JSON array returned by GitHub's milestones REST endpoint. */
export function parseMilestones(raw: unknown): readonly MilestoneInfo[] {
  if (!Array.isArray(raw)) return [];

  const list: MilestoneInfo[] = [];

  for (const item of raw) {
    if (typeof item !== 'object' || item === null) continue;

    const num: unknown = Reflect.get(item, 'number');
    const title: unknown = Reflect.get(item, 'title');
    const description: unknown = Reflect.get(item, 'description');
    const openIssues: unknown = Reflect.get(item, 'open_issues');
    const closedIssues: unknown = Reflect.get(item, 'closed_issues');
    const url: unknown = Reflect.get(item, 'html_url');

    if (typeof num !== 'number' || typeof title !== 'string') continue;

    list.push({
      number: num,
      title,
      description: typeof description === 'string' ? description.replaceAll(/\s+/g, ' ').trim() : '',
      openIssues: typeof openIssues === 'number' ? openIssues : 0,
      closedIssues: typeof closedIssues === 'number' ? closedIssues : 0,
      url: typeof url === 'string' ? url : '',
    });
  }

  return list.sort((a, b) => a.number - b.number);
}

/** Rounds the closed share to steps: the last one only when nothing is open, the first as soon as one is closed. */
function closedSteps(closed: number, total: number, steps: number): number {
  if (total <= 0 || closed <= 0) return 0;

  return closed >= total ? steps : Math.min(steps - 1, Math.max(1, Math.round((closed / total) * steps)));
}

/**
 * The share of closed issues as a whole percentage, which never rounds up to done nor down to not started.
 *
 * @param closed - How many are closed.
 * @param total - How many there are; none gives 0.
 * @returns 0 to 100: 100 only when every issue is closed, 0 only when none is.
 * @example
 * percentClosed(399, 400); // 99
 */
export function percentClosed(closed: number, total: number): number {
  return closedSteps(closed, total, 100);
}

/** Renders a fixed-width Unicode progress bar for Markdown tables. */
export function progressBar(closed: number, total: number, width = 10): string {
  const filled = closedSteps(closed, total, width);

  return `${'█'.repeat(filled)}${'░'.repeat(width - filled)}`;
}

/** Formats milestones as a Markdown roadmap with completion counts, progress bars, and a global total row. */
export function formatRoadmap(milestones: readonly MilestoneInfo[]): string {
  let totalOpen = 0;
  let totalClosed = 0;

  const rows = milestones.map((m) => {
    const total = m.openIssues + m.closedIssues;
    const pct = percentClosed(m.closedIssues, total);
    const label = m.url.length > 0 ? `[${m.title}](${m.url})` : m.title;

    totalOpen += m.openIssues;
    totalClosed += m.closedIssues;

    return `| ${label} | ${m.description} | \`${progressBar(m.closedIssues, total)}\` ${String(m.closedIssues)} / ${String(total)} (${String(pct)}%) | ${String(m.openIssues)} open |`;
  });

  const grandTotal = totalOpen + totalClosed;
  const grandPct = percentClosed(totalClosed, grandTotal);

  const totalRow = `| **Total** | Overall roadmap progress. | \`${progressBar(totalClosed, grandTotal)}\` **${String(totalClosed)} / ${String(grandTotal)} (${String(grandPct)}%)** | **${String(totalOpen)} open** |`;

  return [
    '# Roadmap',
    '',
    '| Milestone | Summary | Progress | Remaining |',
    '| --- | --- | --- | ---: |',
    ...rows,
    totalRow,
    '',
  ].join('\n');
}

/** Styles for the interactive roadmap sorting bar and collapsible summary toggles. */
export const ROADMAP_STYLE = `
.roadmap-controls { display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center; margin: 0.9rem 0 0.65rem; font-size: 0.85rem; }
.roadmap-controls button, .roadmap-summary-toggle {
  font: inherit;
  color: inherit;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: 0.3rem;
  cursor: pointer;
}
.roadmap-controls button { padding: 0.25rem 0.6rem; opacity: 0.78; }
.roadmap-controls button[aria-pressed='true'], .roadmap-controls button:hover { opacity: 1; }
.roadmap-controls button[aria-pressed='true'] { font-weight: 600; }
.roadmap-summary-toggle { border: 0; padding: 0; margin-left: 0.25rem; text-decoration: underline; opacity: 0.8; font-size: 0.9em; }
.roadmap-summary-toggle:hover { opacity: 1; }
`;

function enhanceRoadmapTable(doc: Document): void {
  const table = doc.querySelector('table');
  const tbody = table?.querySelector('tbody');

  if (table === null || tbody === null || tbody === undefined) return;

  const allRows = [...tbody.querySelectorAll('tr')];
  const totalRow = allRows.find((row) => (row.cells[0]?.textContent ?? '').trim() === 'Total');
  const rows = allRows.filter((row) => row !== totalRow);

  const progressKey = (row: HTMLTableRowElement): readonly [number, number] => {
    const text = row.cells[2]?.textContent ?? '';
    const pct = /\((\d+)%\)/.exec(text);
    const closed = /(\d+)\s*\//.exec(text);

    return [pct === null ? 0 : Number(pct[1]), closed === null ? 0 : Number(closed[1])];
  };

  const titleKey = (row: HTMLTableRowElement): string => (row.cells[0]?.textContent ?? '').trim().toLowerCase();

  const bar = doc.createElement('div');

  bar.className = 'roadmap-controls';
  const label = doc.createElement('span');

  label.textContent = 'Sort:';
  bar.appendChild(label);

  const modes: readonly (readonly [string, string, (a: HTMLTableRowElement, b: HTMLTableRowElement) => number])[] = [
    ['alpha-asc', 'A → Z', (a, b) => titleKey(a).localeCompare(titleKey(b))],
    ['alpha-desc', 'Z → A', (a, b) => titleKey(b).localeCompare(titleKey(a))],
    [
      'progress-desc',
      'Most progress',
      (a, b) => {
        const ka = progressKey(a);
        const kb = progressKey(b);

        return kb[0] - ka[0] || kb[1] - ka[1] || titleKey(a).localeCompare(titleKey(b));
      },
    ],
    [
      'progress-asc',
      'Least progress',
      (a, b) => {
        const ka = progressKey(a);
        const kb = progressKey(b);

        return ka[0] - kb[0] || ka[1] - kb[1] || titleKey(a).localeCompare(titleKey(b));
      },
    ],
  ];

  const buttons: HTMLButtonElement[] = [];

  const applySort = (id: string, compare: (a: HTMLTableRowElement, b: HTMLTableRowElement) => number): void => {
    rows.sort(compare);

    for (const row of rows) tbody.appendChild(row);

    if (totalRow !== undefined) tbody.appendChild(totalRow);

    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset['sort'] === id));
  };

  for (const [id, text, compare] of modes) {
    const button = doc.createElement('button');

    button.type = 'button';
    button.dataset['sort'] = id;
    button.textContent = text;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      applySort(id, compare);
    });
    buttons.push(button);
    bar.appendChild(button);
  }

  table.parentNode?.insertBefore(bar, table);

  const previewWords = 6;

  for (const row of rows) {
    const cell = row.cells[1];

    if (cell === undefined) continue;

    const full = cell.textContent.trim().replaceAll(/\s+/g, ' ');
    const words = full.split(' ');

    if (words.length <= previewWords) continue;

    const preview = words.slice(0, previewWords).join(' ');
    let expanded = false;
    const textNode = doc.createTextNode(`${preview}… `);
    const toggle = doc.createElement('button');

    toggle.type = 'button';
    toggle.className = 'roadmap-summary-toggle';
    toggle.textContent = '(view more)';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      expanded = !expanded;
      textNode.textContent = expanded ? `${full} ` : `${preview}… `;
      toggle.textContent = expanded ? '(show less)' : '(view more)';
      toggle.setAttribute('aria-expanded', String(expanded));
    });
    cell.textContent = '';
    cell.appendChild(textNode);
    cell.appendChild(toggle);
  }
}

/** Inline script tag enhancing the published roadmap table with sorting and collapsible summaries. */
export const ROADMAP_HTML = `<script>(${enhanceRoadmapTable.toString()})(document);</script>`;

if (import.meta.main) {
  const out = process.argv[2];

  const stdout = execFileSync('gh', ['api', 'repos/mojo-molotov/figatellultimate/milestones?state=all&per_page=100'], {
    encoding: 'utf8',
  });

  const parsed: unknown = JSON.parse(stdout);
  const markdown = formatRoadmap(parseMilestones(parsed));

  if (out !== undefined) {
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'report.md'), markdown);
    process.stdout.write(`Roadmap written to ${join(out, 'report.md')}\n`);
  } else {
    process.stdout.write(markdown);
  }
}
