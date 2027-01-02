/**
 * Pure `Done when` box and evidence checker: classifies the six box states (including multi-line boxes), extracts
 * testable bullets from an issue body, and verifies that each criterion is settled or paired with concrete evidence
 * before the issue closes.
 *
 *     issueBody ──> extractDoneWhenBoxes ──> frozen DoneWhenBox[] (met | moved | declined | open | struck | refused)
 *     issueBody + evidence[] ──> checkDoneWhenEvidence ──> frozen EvidenceCheckReport
 *
 * Invariants, checked by `tooling/__tests__/evidence-check.test.ts`:
 *     - All six box states are distinguished, including multi-line boxes and `~~` inside inline code spans.
 *     - `- [x] ~~text~~` is always `refused` and can never pass `checkDoneWhenEvidence`.
 *     - Returned reports, boxes, and arrays are frozen and inputs are never mutated.
 */

import { codeSpans } from '../packages/core/src/content/code.ts';
import { issueProse } from './issue-text.ts';

/** The six states a `Done when` checkbox can hold. */
type DoneWhenBoxState = 'met' | 'moved' | 'declined' | 'open' | 'struck' | 'refused';

/** Classification result for a single checkbox item. */
interface BoxClassification {
  readonly text: string;
  readonly state: DoneWhenBoxState;
  readonly settled: boolean;
  readonly movedTo?: number | undefined;
  readonly reason?: string | undefined;
}

/** One parsed `Done when` checkbox with its source line span, cleaned text, and classified state. */
export interface DoneWhenBox extends BoxClassification {
  /** 1-based box number within the extracted checkboxes. */
  readonly number: number;
  /** 0-based first line index in the original issue body. */
  readonly startLine: number;
  /** 0-based last line index (inclusive) in the original issue body. */
  readonly endLine: number;
  /** Bullet prefix before the checkbox (for example `"- "`, `"  * "`, `"1. "`). */
  readonly prefix: string;
  /** Full joined text after `[ ] ` or `[x] `. */
  readonly rawText: string;
  readonly checked: boolean;
}

/** Options controlling which sections `extractDoneWhenBoxes` inspects. */
export interface ExtractBoxesOptions {
  /** Also inspect legacy `## Acceptance criteria` headings (used by `issue-audit.ts`). */
  readonly includeLegacyHeadings?: boolean | undefined;
  /** Inspect all matching headings rather than stopping after the first `Done when` section. */
  readonly allSections?: boolean | undefined;
}

/** One evidence item linked to a `Done when` criterion (0-indexed). */
export interface CriterionEvidence {
  readonly index: number;
  readonly evidence: string;
}

/** Frozen verification result returned by `checkDoneWhenEvidence`. */
export interface EvidenceCheckReport {
  readonly criteria: readonly string[];
  readonly missing: readonly string[];
  readonly refused: readonly string[];
  readonly ok: boolean;
}

interface ParsedItem {
  readonly startLine: number;
  endLine: number;
  readonly prefix: string;
  readonly checkbox: string | undefined;
  rawText: string;
}

function splitStrikethrough(rawText: string): { readonly inner: string; readonly tail: string } | undefined {
  const trimmed = rawText.trim();

  if (!trimmed.startsWith('~~')) return undefined;

  const spans = codeSpans(trimmed);
  let searchFrom = 2;

  for (;;) {
    const close = trimmed.indexOf('~~', searchFrom);

    if (close === -1) return undefined;

    const insideCode = spans.some(({ start, end }) => start <= close && close < end);

    if (!insideCode) {
      const inner = trimmed.slice(2, close).trim();

      if (inner === '') return undefined;

      return { inner, tail: trimmed.slice(close + 2).trim() };
    }

    searchFrom = close + 2;
  }
}

/**
 * Classifies one checkbox item into the six `Done when` box states.
 *
 * @param checked - Whether the box is ticked (`[x]` or `[X]`).
 * @param rawText - Joined text following the checkbox marker.
 * @returns Frozen classification with state, settled flag, cleaned text, and optional `movedTo`/`reason`.
 *
 * @example
 * classifyDoneWhenBox(false, '~~A table~~ declined: only one machine checked');
 */
export function classifyDoneWhenBox(checked: boolean, rawText: string): BoxClassification {
  const trimmed = rawText.trim();
  const struck = splitStrikethrough(trimmed);

  if (checked) {
    if (struck !== undefined) {
      return Object.freeze({ text: struck.inner, state: 'refused', settled: false });
    }

    return Object.freeze({ text: trimmed, state: 'met', settled: true });
  }

  if (struck === undefined) {
    return Object.freeze({ text: trimmed, state: 'open', settled: false });
  }

  const moved = /^moved\s+to\s+#([1-9]\d*)\s*:\s*(\S[\s\S]*)$/i.exec(struck.tail);

  if (moved?.[1] !== undefined && moved[2] !== undefined) {
    return Object.freeze({
      text: struck.inner,
      state: 'moved',
      settled: true,
      movedTo: Number.parseInt(moved[1], 10),
      reason: moved[2].trim(),
    });
  }

  const declined = /^declined\s*:\s*(\S[\s\S]*)$/i.exec(struck.tail);

  if (declined?.[1] !== undefined) {
    return Object.freeze({
      text: struck.inner,
      state: 'declined',
      settled: true,
      reason: declined[1].trim(),
    });
  }

  return Object.freeze({ text: struck.inner, state: 'struck', settled: false });
}

function extractDoneWhenItems(issueBody: string, options: ExtractBoxesOptions): readonly ParsedItem[] {
  const clean = issueProse(issueBody);
  const lines = clean.split(/\r?\n/);
  const items: ParsedItem[] = [];
  let inSection = false;
  let seenDoneWhen = false;
  let current: ParsedItem | undefined;

  for (const [lineIndex, line] of lines.entries()) {
    const headingMatch = /^#{1,6}[ \t]+(.+)$/.exec(line);

    if (headingMatch?.[1] !== undefined) {
      current = undefined;

      if (options.allSections !== true && seenDoneWhen) {
        break;
      }

      const heading = headingMatch[1].trim().toLowerCase();
      const isDoneWhen = heading === 'done when';
      const isLegacy = options.includeLegacyHeadings === true && heading === 'acceptance criteria';

      inSection = isDoneWhen || isLegacy;

      if (isDoneWhen) seenDoneWhen = true;

      continue;
    }

    if (!inSection) continue;

    const match = /^(\s*(?:[-*+]|\d+[.)])\s+)(?:(\[[ xX]\])\s+)?(.+)$/.exec(line);

    if (match?.[1] !== undefined && match[3] !== undefined) {
      const item: ParsedItem = {
        startLine: lineIndex,
        endLine: lineIndex,
        prefix: match[1],
        checkbox: match[2],
        rawText: match[3].trim(),
      };

      items.push(item);
      current = item;
    } else if (current !== undefined && /^\s+\S/.test(line)) {
      current.rawText = `${current.rawText} ${line.trim()}`;
      current.endLine = lineIndex;
    } else if (line.trim() !== '') {
      current = undefined;
    }
  }

  return items;
}

/**
 * Extracts and classifies every checkbox under `## Done when` (and optionally legacy `## Acceptance criteria`).
 *
 * @param issueBody - Raw Markdown issue body.
 * @param options - Section scope options.
 * @returns Frozen ordered list of classified `DoneWhenBox` entries.
 *
 * @example
 * extractDoneWhenBoxes('## Done when\n- [x] Done\n- [ ] Pending');
 */
export function extractDoneWhenBoxes(issueBody: string, options: ExtractBoxesOptions = {}): readonly DoneWhenBox[] {
  const items = extractDoneWhenItems(issueBody, options);
  const boxes: DoneWhenBox[] = [];

  for (const item of items) {
    if (item.checkbox === undefined) continue;

    const checked = item.checkbox === '[x]' || item.checkbox === '[X]';
    const classified = classifyDoneWhenBox(checked, item.rawText);

    boxes.push(
      Object.freeze({
        number: boxes.length + 1,
        startLine: item.startLine,
        endLine: item.endLine,
        prefix: item.prefix,
        rawText: item.rawText,
        checked,
        ...classified,
      }),
    );
  }

  return Object.freeze(boxes);
}

/** Extracts bullet items listed under the `## Done when` section of an issue body. */
export function extractDoneWhenCriteria(issueBody: string, selection: 'all' | 'unchecked' = 'all'): readonly string[] {
  if (selection === 'unchecked') {
    const boxes = extractDoneWhenBoxes(issueBody, { includeLegacyHeadings: true, allSections: true });

    return Object.freeze(boxes.filter((box) => !box.settled).map((box) => box.rawText));
  }

  const items = extractDoneWhenItems(issueBody, { includeLegacyHeadings: false, allSections: false });

  return Object.freeze(items.map((item) => item.rawText));
}

/**
 * Returns one optional box classification per bullet in the first `## Done when` section, aligned 1-to-1 with
 * `extractDoneWhenCriteria(issueBody, 'all')`.
 *
 * @param issueBody - Raw Markdown issue body.
 * @returns Frozen array whose elements are `BoxClassification` for checkboxes and `undefined` for plain bullets.
 */
export function classifyDoneWhenCriteria(issueBody: string): readonly (BoxClassification | undefined)[] {
  const items = extractDoneWhenItems(issueBody, { includeLegacyHeadings: false, allSections: false });

  return Object.freeze(
    items.map((item) =>
      item.checkbox === undefined
        ? undefined
        : classifyDoneWhenBox(item.checkbox === '[x]' || item.checkbox === '[X]', item.rawText),
    ),
  );
}

/** Verifies that every extracted `Done when` criterion is settled or has non-empty evidence, with no refused boxes. */
export function checkDoneWhenEvidence(issueBody: string, evidences: readonly CriterionEvidence[]): EvidenceCheckReport {
  const items = extractDoneWhenItems(issueBody, { includeLegacyHeadings: false, allSections: false });
  const criteria = items.map((item) => item.rawText);
  const byIndex = new Map<number, string>(evidences.map((item) => [item.index, item.evidence.trim()]));
  const missing: string[] = [];
  const refused: string[] = [];

  for (const [index, item] of items.entries()) {
    const classified =
      item.checkbox === undefined
        ? undefined
        : classifyDoneWhenBox(item.checkbox === '[x]' || item.checkbox === '[X]', item.rawText);

    if (classified?.state === 'refused') {
      refused.push(item.rawText);
      missing.push(item.rawText);
      continue;
    }

    if (classified?.state === 'moved' || classified?.state === 'declined') {
      continue;
    }

    const proof = byIndex.get(index) ?? '';

    if (proof === '') {
      missing.push(item.rawText);
    }
  }

  return Object.freeze({
    criteria: Object.freeze(criteria),
    missing: Object.freeze(missing),
    refused: Object.freeze(refused),
    ok: criteria.length > 0 && missing.length === 0 && refused.length === 0,
  });
}
