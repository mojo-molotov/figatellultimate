import { describe, expect, it } from 'vitest';

import { collectMarkdownFiles, formatContentLintReport, lintMarkdownContent } from '../content-lint.ts';
import type { ContentLintIssue } from '../content-lint.ts';

describe('lintMarkdownContent', () => {
  it('accepts valid heading hierarchy, alt text, and ignores fenced code comments', () => {
    const markdown = [
      '# Title',
      '',
      '## Section',
      '',
      '![Architecture overview](./arch.png)',
      '',
      '```sh',
      '# shell comment is not an h1',
      'echo ok',
      '```',
      '',
      '````md',
      '```sh',
      '````',
      '',
      'An image is written `![](a.png)`.',
      '',
      '### `subsection`',
      '',
      '#### Under a heading of code',
      '',
      '![`figatellultimate build`](./build.png)',
    ].join('\n');

    const issues: readonly ContentLintIssue[] = lintMarkdownContent(markdown);

    expect(issues).toEqual([]);
    expect(Object.isFrozen(issues)).toBe(true);
  });

  it('flags skipped headings, duplicate h1 headings and images missing alt text', () => {
    const markdown = ['# First', '', '### Skipped', '', '# Second', '', '![](./empty.png)'].join('\n');

    expect(lintMarkdownContent(markdown)).toEqual([
      { line: 3, rule: 'heading-skip', message: 'Heading jumps from h1 to h3.' },
      { line: 5, rule: 'multiple-h1', message: 'Document contains more than one top-level (#) heading.' },
      { line: 7, rule: 'missing-image-alt', message: 'Markdown image is missing descriptive alt text.' },
    ]);
  });

  it('ignores YAML frontmatter comments while linting body headings', () => {
    const markdown = [
      '---',
      '# Frontmatter comment is not a heading',
      'title: Demo',
      '---',
      '',
      '# Body title',
      '',
      '### Skipped after body title',
    ].join('\n');

    expect(lintMarkdownContent(markdown)).toEqual([
      { line: 8, rule: 'heading-skip', message: 'Heading jumps from h1 to h3.' },
    ]);
  });

  it('collects markdown files and formats lint diagnostics', () => {
    expect(collectMarkdownFiles('tooling/content-lint.ts')).toEqual([]);
    expect(formatContentLintReport([{ file: 'a.md', issues: [] }])).toBe('No content lint issues found.\n');
    expect(
      formatContentLintReport([{ file: 'a.md', issues: [{ line: 2, rule: 'heading-skip', message: 'Skipped.' }] }]),
    ).toBe('a.md:2 [heading-skip] Skipped.\n');
  });
});
