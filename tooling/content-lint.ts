/**
 * Pure Markdown content linter for structure and accessibility: flags skipped heading levels, multiple top-level
 * headings and Markdown images missing meaningful `alt` text while ignoring fenced code blocks.
 *
 *     markdown text ──> lintMarkdownContent ──> frozen ContentLintIssue[]
 *
 * Key design decisions:
 *     - Line-oriented and dependency-free: fast enough to run inside unit tests, CLI checks or pre-publish hooks.
 *     - Its code left out as the core does (`withoutCode`): a shell's `# comment` is no heading, an example no image.
 *
 * Invariants, checked by `content-lint.test.ts`:
 *     - Well-structured Markdown produces zero issues, and fenced `#` comments are ignored.
 *     - Returned issue arrays are frozen and include 1-based line numbers.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { withoutCode } from '../packages/core/src/content/code.ts';

/** One structure or accessibility issue detected in a Markdown document. */
export interface ContentLintIssue {
  readonly line: number;
  readonly rule: 'heading-skip' | 'multiple-h1' | 'missing-image-alt';
  readonly message: string;
}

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
  // A heading or an alternative text written as code alone is not empty: something stands for it.
  const lines = withoutCode(markdown, 'x').split(/\r?\n/);
  const issues: ContentLintIssue[] = [];
  let inFrontmatter = lines[0]?.trim() === '---';
  let previousLevel = 0;
  let h1Count = 0;

  for (const [index, line] of lines.entries()) {
    const lineNumber = index + 1;

    if (inFrontmatter) {
      if (index > 0 && line.trim() === '---') {
        inFrontmatter = false;
      }

      continue;
    }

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

/** Collects `.md` and `.mdx` file paths recursively under a file or directory target. */
export function collectMarkdownFiles(target: string): readonly string[] {
  const root = resolve(target);
  const info = statSync(root);

  if (info.isFile()) {
    return root.endsWith('.md') || root.endsWith('.mdx') ? Object.freeze([root]) : Object.freeze([]);
  }

  const out: string[] = [];

  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const full = join(root, entry.name);

    if (entry.isDirectory()) {
      out.push(...collectMarkdownFiles(full));
    } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      out.push(full);
    }
  }

  out.sort();

  return Object.freeze(out);
}

/** Formats lint findings across files as concise line-oriented diagnostics. */
export function formatContentLintReport(
  results: readonly { readonly file: string; readonly issues: readonly ContentLintIssue[] }[],
): string {
  const lines: string[] = [];

  for (const result of results) {
    for (const issue of result.issues) {
      lines.push(`${result.file}:${String(issue.line)} [${issue.rule}] ${issue.message}`);
    }
  }

  return lines.length === 0 ? 'No content lint issues found.\n' : `${lines.join('\n')}\n`;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const targets = process.argv.slice(2);

  if (targets.length === 0) {
    process.stderr.write('Usage: node tooling/content-lint.ts <file-or-dir>...\n');
    process.exitCode = 1;
  } else {
    const files = targets.flatMap((target) => collectMarkdownFiles(target));

    if (files.length === 0) {
      process.stderr.write(`No Markdown file in ${targets.join(', ')}.\n`);
      process.exit(1);
    }

    const results = files.map((file) => ({ file, issues: lintMarkdownContent(readFileSync(file, 'utf8')) }));
    const hasIssues = results.some((result) => result.issues.length > 0);

    process.stdout.write(formatContentLintReport(results));

    if (hasIssues) process.exitCode = 1;
  }
}
