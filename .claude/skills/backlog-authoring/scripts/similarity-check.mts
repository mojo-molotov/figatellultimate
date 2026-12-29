/**
 * Pure n-gram shingle overlap detector: compares a drafted article against reference source excerpts to flag
 * verbatim or overly close phrasing before publication.
 *
 *     draft + sourceText ──> checkSourceOverlap ──> frozen OverlapReport (ratio, matchedShingles, flagged)
 *
 * Invariants, checked by `tooling/__tests__/similarity-check.test.ts`:
 *     - Identical multi-word passages produce ratio `1` and trigger `flagged` above threshold.
 *     - Disjoint prose produces ratio `0` and never triggers `flagged`.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Frozen overlap report returned by `checkSourceOverlap`. */
export interface OverlapReport {
  readonly ratio: number;
  readonly matchedShingles: readonly string[];
  readonly flagged: boolean;
}

/** Options controlling shingle size and flagging threshold. */
export interface OverlapOptions {
  readonly shingleSize?: number;
  readonly threshold?: number;
}

const normalizeWords = (text: string): readonly string[] =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .filter((word) => word !== '');

function shinglesOf(text: string, size: number): Set<string> {
  const words = normalizeWords(text);
  const shingles = new Set<string>();

  for (let i = 0; i <= words.length - size; i += 1) {
    shingles.add(words.slice(i, i + size).join(' '));
  }

  return shingles;
}

/** Computes word n-gram overlap ratio of `draft` against `source` and flags excessive similarity. */
export function checkSourceOverlap(draft: string, source: string, options: OverlapOptions = {}): OverlapReport {
  const size = options.shingleSize ?? 5;
  const threshold = options.threshold ?? 0.25;

  if (size < 2) {
    throw new RangeError('Expected shingleSize to be at least 2.');
  }

  const draftShingles = shinglesOf(draft, size);
  const sourceShingles = shinglesOf(source, size);

  if (draftShingles.size === 0 || sourceShingles.size === 0) {
    return Object.freeze({ ratio: 0, matchedShingles: Object.freeze([]), flagged: false });
  }

  const matched: string[] = [];

  for (const shingle of draftShingles) {
    if (sourceShingles.has(shingle)) matched.push(shingle);
  }

  matched.sort();
  const ratio = matched.length / draftShingles.size;

  return Object.freeze({
    ratio,
    matchedShingles: Object.freeze(matched),
    flagged: ratio >= threshold,
  });
}

/** Formats an `OverlapReport` as readable plain text with matched shingles. */
export function formatOverlapReport(report: OverlapReport): string {
  const pct = (report.ratio * 100).toFixed(1);
  const status = report.flagged ? 'FLAGGED' : 'OK';
  const lines: string[] = [`${status}: ${pct}% n-gram overlap (${String(report.matchedShingles.length)} match(es)).`];

  for (const shingle of report.matchedShingles) {
    lines.push(`- "${shingle}"`);
  }

  return `${lines.join('\n')}\n`;
}

function main(): void {
  const { values } = parseArgs({
    options: {
      draft: { type: 'string' },
      source: { type: 'string' },
      'shingle-size': { type: 'string', default: '5' },
      threshold: { type: 'string', default: '0.25' },
    },
  });

  if (values.draft === undefined || values.source === undefined) {
    process.stderr.write(
      'Usage: node .claude/skills/backlog-authoring/scripts/similarity-check.mts --draft <file> --source <file> [--shingle-size 5] [--threshold 0.25]\n',
    );
    process.exitCode = 1;

    return;
  }

  const size = Number(values['shingle-size']);
  const threshold = Number(values.threshold);

  if (!Number.isInteger(size) || size < 2 || !(threshold > 0 && threshold <= 1)) {
    process.stderr.write('--shingle-size is a number of words, 2 at least, --threshold a share between 0 and 1.\n');
    process.exitCode = 1;

    return;
  }

  const report = checkSourceOverlap(readFileSync(values.draft, 'utf8'), readFileSync(values.source, 'utf8'), {
    shingleSize: size,
    threshold,
  });

  process.stdout.write(formatOverlapReport(report));

  if (report.flagged) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
