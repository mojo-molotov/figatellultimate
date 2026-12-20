/**
 * Pure Markdown content linter for structure and accessibility: flags skipped heading levels, multiple top-level
 * headings and Markdown images missing meaningful `alt` text while ignoring fenced code blocks.
 *
 *     markdown text ──> lintMarkdownContent ──> frozen ContentLintIssue[]
 *
 * Key design decisions:
 *     - Line-oriented and dependency-free: fast enough to run inside unit tests, CLI checks or pre-publish hooks.
 *     - Tracks fenced code blocks (` ``` ` / `~~~`) so shell comments like `# comment` are never mistaken for `h1`
 *       headings.
 *
 * Invariants, checked by `content-lint.test.ts`:
 *     - Well-structured Markdown produces zero issues, and fenced `#` comments are ignored.
 *     - Returned issue arrays are frozen and include 1-based line numbers.
 */

/** One structure or accessibility issue detected in a Markdown document. */
export interface ContentLintIssue {
  readonly line: number;
  readonly rule: 'heading-skip' | 'multiple-h1' | 'missing-image-alt';
  readonly message: string;
}

const FENCE = /^(?:`{3,}|~{3,})/;
const HEADING = /^(#{1,6})\s+\S/;
const IMAGE = /!\[([^\]]*)\]\([^)]+\)/g;

/**
 * Lints a Markdown string for common heading hierarchy and image `alt` accessibility issues.
 *
 * @param markdown - Raw Markdown source text.
 * @returns Frozen list of detected issues with 1-based line numbers.
 *
 * @example
 * const issues = lintMarkdownContent('# Title\n\n### Skipped');
 */
export function lintMarkdownContent(markdown: string): readonly ContentLintIssue[] {
  const lines = markdown.split(/\r?\n/);
  const issues: ContentLintIssue[] = [];
  let inFence = false;
  let previousLevel = 0;
  let h1Count = 0;

  for (const [index, line] of lines.entries()) {
    const lineNumber = index + 1;

    if (FENCE.test(line)) {
      inFence = !inFence;
      continue;
    }

    if (inFence) continue;

    const headingMatch = HEADING.exec(line);

    if (headingMatch?.[1] !== undefined) {
      const level = headingMatch[1].length;

      if (level === 1) {
        h1Count += 1;

        if (h1Count > 1) {
          issues.push(
            Object.freeze({
              line: lineNumber,
              rule: 'multiple-h1',
              message: 'Document contains more than one top-level (#) heading.',
            }),
          );
        }
      }

      if (previousLevel > 0 && level > previousLevel + 1) {
        issues.push(
          Object.freeze({
            line: lineNumber,
            rule: 'heading-skip',
            message: `Heading jumps from h${String(previousLevel)} to h${String(level)}.`,
          }),
        );
      }

      previousLevel = level;
    }

    IMAGE.lastIndex = 0;

    for (const match of line.matchAll(IMAGE)) {
      const alt = match[1]?.trim() ?? '';

      if (alt === '') {
        issues.push(
          Object.freeze({
            line: lineNumber,
            rule: 'missing-image-alt',
            message: 'Markdown image is missing descriptive alt text.',
          }),
        );
      }
    }
  }

  return Object.freeze(issues);
}
