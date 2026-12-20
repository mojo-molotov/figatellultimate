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

/** Renders a fixed-width Unicode progress bar for Markdown tables. */
export function progressBar(closed: number, total: number, width = 10): string {
  const ratio = total <= 0 ? 0 : Math.min(1, Math.max(0, closed / total));
  const filled = Math.round(ratio * width);

  return `${'█'.repeat(filled)}${'░'.repeat(width - filled)}`;
}

/** Formats milestones as a Markdown roadmap with completion counts, progress bars, and a global total row. */
export function formatRoadmap(milestones: readonly MilestoneInfo[]): string {
  let totalOpen = 0;
  let totalClosed = 0;

  const rows = milestones.map((m) => {
    const total = m.openIssues + m.closedIssues;
    const pct = total === 0 ? 0 : Math.round((m.closedIssues / total) * 100);
    const label = m.url.length > 0 ? `[${m.title}](${m.url})` : m.title;

    totalOpen += m.openIssues;
    totalClosed += m.closedIssues;

    return `| ${label} | ${m.description} | \`${progressBar(m.closedIssues, total)}\` ${String(m.closedIssues)} / ${String(total)} (${String(pct)}%) | ${String(m.openIssues)} open |`;
  });

  const grandTotal = totalOpen + totalClosed;
  const grandPct = grandTotal === 0 ? 0 : Math.round((totalClosed / grandTotal) * 100);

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
