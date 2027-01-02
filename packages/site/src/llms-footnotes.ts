/**
 * Isolates colliding GFM footnote identifiers across pages joined into `llms-full.txt` without touching code blocks,
 * code spans, HTML comments, link destinations or each page's standalone `.md` output.
 *
 *     pages' Markdown ──> mask code (`withoutCode`), indented code, comments, URLs
 *                     ──> collect definitions & references per page
 *                     ──> rename colliding defined identifiers to fresh page-scoped labels
 *
 * Key design decisions:
 *     - Reuses `withoutCode` from `@figatellultimate/core` with a single-space mask so prose character indices stay
 *       1:1 with the raw Markdown while fenced code blocks and inline code spans cannot match footnote syntax.
 *     - Only identifiers defined on a page whose lowercase key also appears on another page are renamed, leaving
 *       single-page bundles, non-colliding notes, and undefined literal `[^...]` markers untouched.
 *     - Identical `citation-*` definitions (produced from a shared bibliography by `remarkCitations`) keep their
 *       shared identifier across pages; differing `citation-*` definitions still disambiguate.
 *     - Candidate names (`p<n>-<id>`, then `p<n>-<k>-<id>`) are checked case-insensitively against every identifier
 *       seen across all pages so renaming never introduces a new collision.
 *
 * Invariants, checked by `llms.test.ts`:
 *     - Colliding footnote definitions and references resolve to their own page's note under a real GFM parser.
 *     - `[^label]` inside fenced code blocks, indented code blocks, code spans, HTML comments, link destinations,
 *       image alt text, or escaped as `\[^label]` stays verbatim.
 *     - Multi-paragraph continuation lines inside a footnote definition keep rewriting their references.
 *
 * Limitations: operates on GFM Markdown text without a full AST; deeply nested exotic HTML blocks outside comments
 * are not parsed as raw HTML.
 */
import { withoutCode } from '@figatellultimate/core';

interface FootnoteToken {
  readonly start: number;
  readonly end: number;
  readonly id: string;
  readonly isDef: boolean;
}

interface PageFootnotes {
  readonly tokens: readonly FootnoteToken[];
  readonly defined: ReadonlyMap<string, string>;
  readonly mentioned: ReadonlySet<string>;
}

const TOP_DEF_LINE = /^(?<prefix>(?: {0,3}> ?)* {0,3})\[\^(?<label>(?:\\\]|[^\s[\]])+)\]:(?=[ \t\r]|$)/;
const DEF_LINE = /^(?<prefix>(?: {0,3}> ?)* {0,7})\[\^(?<label>(?:\\\]|[^\s[\]])+)\]:(?=[ \t\r]|$)/;
const LIST_LINE = /^(?: {0,3}> ?)* {0,3}(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)/;
const INDENTED_CODE = /^(?: {0,3}> ?)*(?: {4}|\t)/;
const FOOTNOTE_REF = /\[\^((?:\\\]|[^\s[\]])+)\]/g;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const AUTOLINK = /<[a-zA-Z][a-zA-Z\d+.-]*:[^\s<>]+>/g;
const LINK_DESTINATION = /\]\((?:[^()\n]|\([^()\n]*\))*\)/g;
const IMAGE_ALT = /!\[(?:\\[\s\S]|!(?!\[)|\[(?:\\[\s\S]|[^[\]\\])*\]|[^[\]\\!])*\](?=\()/g;

const blank = (segment: string): string => segment.replaceAll(/[^\n\r]/g, ' ');

function isEscaped(text: string, index: number): boolean {
  let cursor = index;

  while (text[cursor - 1] === '\\') cursor -= 1;

  return (index - cursor) % 2 === 1;
}

/**
 * Masks code blocks, code spans, indented code blocks, HTML comments, autolinks, image alt text and link destinations
 * with spaces so every remaining character stays at its original index in `markdown`.
 */
function maskNonProse(markdown: string): string {
  const rawLines = markdown.split('\n');
  const strippedLines = withoutCode(markdown, ' ').split('\n');

  const lines = rawLines.map((raw, index) => {
    const stripped = strippedLines[index] ?? '';

    return raw !== '' && stripped === '' ? blank(raw) : stripped;
  });

  // Mask 4-space indented code blocks that are not continuations of a footnote definition or list item.
  let afterBlank = true;
  let inContinuation = false;
  let inIndentedCode = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const trimmed = line.replace(/^(?: {0,3}> ?)*/, '').trim();

    if (trimmed === '') {
      afterBlank = true;
      continue;
    }

    if (INDENTED_CODE.test(line)) {
      if (inIndentedCode || (afterBlank && !inContinuation)) {
        lines[index] = blank(line);
        inIndentedCode = true;
      }

      afterBlank = false;
      continue;
    }

    inIndentedCode = false;
    inContinuation = TOP_DEF_LINE.test(line) || LIST_LINE.test(line);
    afterBlank = false;
  }

  return lines
    .join('\n')
    .replaceAll(HTML_COMMENT, blank)
    .replaceAll(AUTOLINK, blank)
    .replaceAll(IMAGE_ALT, blank)
    .replaceAll(LINK_DESTINATION, (match) => `]${blank(match.slice(1))}`);
}

/** Extracts normalized definition bodies (first line plus 4-space continuation lines) for shared-citation checks. */
function definitionBodyAt(lines: readonly string[], startLine: number, matchLength: number): string {
  const body = [(lines[startLine] ?? '').slice(matchLength).trim()];

  for (let index = startLine + 1; index < lines.length; index += 1) {
    const line = lines[index] ?? '';

    if (line.trim() === '') {
      body.push('');
      continue;
    }

    if (INDENTED_CODE.test(line) && !DEF_LINE.test(line)) {
      body.push(line.trim());
      continue;
    }

    break;
  }

  return body.join('\n').trim();
}

function scanPage(markdown: string): PageFootnotes {
  const masked = maskNonProse(markdown);
  const rawLines = markdown.split('\n');
  const maskedLines = masked.split('\n');
  const tokens: FootnoteToken[] = [];
  const defined = new Map<string, string>();
  const mentioned = new Set<string>();
  const defStarts = new Set<number>();

  let offset = 0;

  for (let index = 0; index < maskedLines.length; index += 1) {
    const line = maskedLines[index] ?? '';
    const match = DEF_LINE.exec(line);

    if (match?.groups?.['label'] !== undefined) {
      const prefix = match.groups['prefix'] ?? '';
      const label = match.groups['label'];
      const id = label.toLowerCase();
      const start = offset + prefix.length;
      const end = start + label.length + 3;

      defStarts.add(start);
      tokens.push({ start, end, id, isDef: true });
      mentioned.add(id);

      if (!defined.has(id)) defined.set(id, definitionBodyAt(rawLines, index, match[0].length));
    }

    offset += line.length + 1;
  }

  for (const match of masked.matchAll(FOOTNOTE_REF)) {
    const start = match.index;
    const label = match[1];

    if (label === undefined || defStarts.has(start) || isEscaped(masked, start)) continue;

    const id = label.toLowerCase();

    tokens.push({ start, end: start + match[0].length, id, isDef: false });
    mentioned.add(id);
  }

  tokens.sort((a, b) => a.start - b.start);

  return { tokens, defined, mentioned };
}

function isSharedCitation(id: string, pages: readonly PageFootnotes[]): boolean {
  if (!id.startsWith('citation-')) return false;

  let sharedBody: string | undefined;

  for (const page of pages) {
    if (!page.mentioned.has(id)) continue;

    const body = page.defined.get(id);

    if (body === undefined) return false;

    if (sharedBody === undefined) sharedBody = body;
    else if (body !== sharedBody) return false;
  }

  return sharedBody !== undefined;
}

function allocateIdentifier(pageNumber: number, id: string, used: Set<string>): string {
  const first = `p${String(pageNumber)}-${id}`;

  if (!used.has(first)) {
    used.add(first);

    return first;
  }

  for (let suffix = 2; ; suffix += 1) {
    const candidate = `p${String(pageNumber)}-${String(suffix)}-${id}`;

    if (!used.has(candidate)) {
      used.add(candidate);

      return candidate;
    }
  }
}

/**
 * Rewrites colliding footnote identifiers across pages joined into `llms-full.txt` so each page's references stay
 * bound to its own definitions.
 *
 * @param pages - Markdown bodies of the pages in document order.
 * @returns Markdown bodies with colliding page-defined footnotes scoped uniquely.
 */
export function scopePageFootnotes(pages: readonly string[]): readonly string[] {
  if (pages.length < 2) return pages;

  const scanned = pages.map(scanPage);
  const pageCount = new Map<string, number>();
  const used = new Set<string>();

  for (const page of scanned) {
    for (const id of page.mentioned) {
      pageCount.set(id, (pageCount.get(id) ?? 0) + 1);
      used.add(id);
    }
  }

  return pages.map((markdown, pageIndex) => {
    const page = scanned[pageIndex];

    if (page === undefined || page.defined.size === 0) return markdown;

    const renames = new Map<string, string>();

    for (const id of page.defined.keys()) {
      if ((pageCount.get(id) ?? 0) <= 1 || isSharedCitation(id, scanned)) continue;

      renames.set(id, allocateIdentifier(pageIndex + 1, id, used));
    }

    if (renames.size === 0) return markdown;

    let out = '';
    let cursor = 0;

    for (const token of page.tokens) {
      const replacement = renames.get(token.id);

      if (replacement === undefined) continue;

      out += `${markdown.slice(cursor, token.start)}[^${replacement}]`;
      cursor = token.end;
    }

    return out + markdown.slice(cursor);
  });
}
