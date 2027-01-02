/**
 * Isolates colliding GFM footnote identifiers across pages joined into `llms-full.txt` without touching code blocks,
 * code spans, HTML comments, link destinations, reference definitions or each page's standalone `.md` output.
 *
 *     pages' Markdown ──> mask code (`withoutCode`), indented code, comments, URLs, ref defs
 *                     ──> collect definitions & references per page
 *                     ──> rename colliding defined identifiers to fresh page-scoped labels
 *
 * Key design decisions:
 *     - Reuses `withoutCode` from `@figatellultimate/core` with an inert non-whitespace mask (`\0`) so inline code
 *       spans preserve 1:1 character offsets without looking like blank lines or leading indentation.
 *     - Strips blockquote markers in a linear loop rather than a nested regex so deep `> > ...` prefixes never
 *       backtrack.
 *     - Only identifiers defined on a page whose lowercase key also appears on another page are renamed, leaving
 *       single-page bundles, non-colliding notes, and undefined literal `[^...]` markers untouched.
 *     - Identical `citation-*` definitions (produced from a shared bibliography by `remarkCitations`) keep their
 *       shared identifier across pages; differing `citation-*` definitions still disambiguate.
 *     - Candidate names (`p<n>-<id>`, then `p<n>-<k>-<id>`) are checked case-insensitively against every identifier
 *       seen across all pages so renaming never introduces a new collision.
 *
 * Invariants, checked by `llms.test.ts` and `packages/content-collections/src/__tests__/footnotes.test.ts`:
 *     - Colliding footnote definitions (with or without space after `:`) and references resolve to their own page's
 *       note under a real GFM parser.
 *     - `[^label]` inside fenced code blocks, indented code blocks (including 8-space blocks inside footnotes), code
 *       spans, HTML comments, autolinks, reference link definitions, inline/reference image alt text, link
 *       destinations, or escaped as `\[^label]` stays verbatim.
 *     - Deeply nested blockquote lines are scanned in linear time.
 *
 * Limitations: operates on GFM Markdown text without a full AST; deeply nested exotic HTML blocks outside comments
 * are not parsed as raw HTML.
 */
import { withoutCode } from '@figatellultimate/core';

interface FootnoteToken {
  readonly start: number;
  readonly end: number;
  readonly id: string;
}

interface PageFootnotes {
  readonly tokens: readonly FootnoteToken[];
  readonly defined: ReadonlyMap<string, string>;
  readonly mentioned: ReadonlySet<string>;
}

const QUOTE_STEP = /^ {0,3}> ?/;
const TOP_DEF_LINE = /^(?<indent> {0,3})\[\^(?<label>(?:\\\]|[^\s[\]\0])+)\]:/;
const NESTED_DEF_LINE = /^(?<indent> {4,7})\[\^(?<label>(?:\\\]|[^\s[\]\0])+)\]:/;
const LIST_LINE = /^ {0,3}(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)/;
const HEADING_LINE = /^ {0,3}#{1,6}(?:[ \t]|$)/;

const REF_LINK_DEF =
  /^ {0,3}\[(?!\^)(?:\\[^\r\n]|[^[\]\\])+\]:[ \t]*(?:<[^<>\r\n]*>|[^\s<>]+)(?:[ \t]+(?:"(?:\\[^\r\n]|[^"\r\n\\])*"|'(?:\\[^\r\n]|[^'\r\n\\])*'|\((?:\\[^\r\n]|[^()\r\n\\])*\)))?[ \t]*\r?$/;

const FOOTNOTE_REF = /\[\^((?:\\\]|[^\s[\]\0])+)\]/g;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const AUTOLINK = /<[a-zA-Z][a-zA-Z\d+.-]*:[^\s<>]+>/g;
const LINK_DESTINATION = /\]\((?:[^()\n]|\([^()\n]*\))*\)/g;
const IMAGE_ALT = /!\[(?:\\[\s\S]|!(?!\[)|\[(?:\\[\s\S]|[^[\]\\])*\]|[^[\]\\!])*\](?=[([])/g;

const blankSpaces = (segment: string): string => segment.replaceAll(/[^\n\r]/g, ' ');
const maskInert = (segment: string): string => segment.replaceAll(/[^\n\r]/g, '\0');

function stripQuotes(line: string): { readonly prefixLength: number; readonly rest: string } {
  let prefixLength = 0;

  for (;;) {
    const match = QUOTE_STEP.exec(line.slice(prefixLength));

    if (match === null) return { prefixLength, rest: line.slice(prefixLength) };

    prefixLength += match[0].length;
  }
}

function leadingColumns(text: string): number {
  let columns = 0;

  for (const character of text) {
    if (character === ' ') columns += 1;
    else if (character === '\t') columns += 4 - (columns % 4);
    else break;
  }

  return columns;
}

function isEscaped(text: string, index: number): boolean {
  let cursor = index;

  while (text[cursor - 1] === '\\') cursor -= 1;

  return (index - cursor) % 2 === 1;
}

interface MaskedPage {
  readonly masked: string;
  readonly continuationLines: ReadonlySet<number>;
}

/**
 * Masks code blocks, code spans, indented code blocks, reference link definitions, HTML comments, autolinks, image alt
 * text and link destinations so every remaining character stays at its original index in `markdown`.
 */
function maskNonProse(markdown: string): MaskedPage {
  const rawLines = markdown.split('\n');
  const strippedLines = withoutCode(markdown, '\0').split('\n');

  const lines = rawLines.map((raw, index) => {
    const stripped = strippedLines[index] ?? '';

    return raw !== '' && stripped === '' ? blankSpaces(raw) : stripped;
  });

  const continuationLines = new Set<number>();
  let afterBlank = true;
  let canStartRefDef = true;
  let inContinuation = false;
  let inIndentedCode = false;
  let inNestedIndentedCode = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const { rest } = stripQuotes(line);

    if (rest.trim() === '') {
      afterBlank = true;
      canStartRefDef = true;
      continue;
    }

    const indent = leadingColumns(rest);

    if (inContinuation && indent >= 4) {
      if (indent >= 8 && (inNestedIndentedCode || afterBlank)) {
        lines[index] = blankSpaces(line);
        inNestedIndentedCode = true;
      } else {
        inNestedIndentedCode = false;
        continuationLines.add(index);
      }

      afterBlank = false;
      canStartRefDef = false;
      continue;
    }

    inContinuation = false;
    inNestedIndentedCode = false;

    if (indent >= 4) {
      if (inIndentedCode || afterBlank) {
        lines[index] = blankSpaces(line);
        inIndentedCode = true;
      }

      afterBlank = false;
      canStartRefDef = false;
      continue;
    }

    inIndentedCode = false;

    if (TOP_DEF_LINE.test(rest) || LIST_LINE.test(rest)) {
      inContinuation = true;
      canStartRefDef = false;
    } else if (canStartRefDef && REF_LINK_DEF.test(rest)) {
      lines[index] = maskInert(line);
      canStartRefDef = true;
    } else {
      canStartRefDef = HEADING_LINE.test(rest);
    }

    afterBlank = false;
  }

  const masked = lines
    .join('\n')
    .replaceAll(HTML_COMMENT, maskInert)
    .replaceAll(AUTOLINK, maskInert)
    .replaceAll(IMAGE_ALT, (match) => `${maskInert(match.slice(0, -1))}]`)
    .replaceAll(LINK_DESTINATION, (match) => `]${maskInert(match.slice(1))}`);

  return { masked, continuationLines };
}

/** Extracts normalized definition bodies (first line plus 4-space continuation lines) for shared-citation checks. */
function definitionBodyAt(lines: readonly string[], startLine: number, contentStart: number): string {
  const body = [(lines[startLine] ?? '').slice(contentStart).trim()];

  for (let index = startLine + 1; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const { rest } = stripQuotes(line);

    if (rest.trim() === '') {
      body.push('');
      continue;
    }

    if (leadingColumns(rest) >= 4 && !NESTED_DEF_LINE.test(rest)) {
      body.push(rest.trim());
      continue;
    }

    break;
  }

  return body.join('\n').trim();
}

function scanPage(markdown: string): PageFootnotes {
  const { masked, continuationLines } = maskNonProse(markdown);
  const rawLines = markdown.split('\n');
  const maskedLines = masked.split('\n');
  const tokens: FootnoteToken[] = [];
  const defined = new Map<string, string>();
  const mentioned = new Set<string>();
  const defStarts = new Set<number>();

  let offset = 0;

  for (let index = 0; index < maskedLines.length; index += 1) {
    const line = maskedLines[index] ?? '';
    const { prefixLength, rest } = stripQuotes(line);
    const match = TOP_DEF_LINE.exec(rest) ?? (continuationLines.has(index) ? NESTED_DEF_LINE.exec(rest) : null);

    if (match?.groups?.['label'] !== undefined) {
      const indent = match.groups['indent'] ?? '';
      const label = match.groups['label'];
      const id = label.toLowerCase();
      const start = offset + prefixLength + indent.length;
      const end = start + label.length + 3;

      defStarts.add(start);
      tokens.push({ start, end, id });
      mentioned.add(id);

      if (!defined.has(id)) defined.set(id, definitionBodyAt(rawLines, index, prefixLength + match[0].length));
    }

    offset += line.length + 1;
  }

  for (const match of masked.matchAll(FOOTNOTE_REF)) {
    const start = match.index;
    const label = match[1];

    if (label === undefined || defStarts.has(start) || isEscaped(masked, start)) continue;

    const id = label.toLowerCase();

    tokens.push({ start, end: start + match[0].length, id });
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
