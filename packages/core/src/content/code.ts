/**
 * A Markdown text without its code: what is written between fences or backquotes is shown as an example, so its words
 * are not read, its links lead nowhere and its images are not the page's.
 *
 * Key design decisions:
 *     - One reading of the fences for everyone who needs the prose alone (the reading time, the dead links, the local
 *       images, the repository's own Markdown checks): written several times, each forgot a different case.
 *     - Line by line, as CommonMark does: a block is closed by the same character, at least as many times, with
 *       nothing after it; one left open runs to the end. It may stand in a list or a quotation.
 *     - Every line break stays: a line keeps its number.
 *
 * Invariants, checked by `code.test.ts`:
 *     - Nothing written in a block or a span is left, whatever the fence, its length and where it stands.
 *     - As many lines after as before.
 *
 * Limitation: a block indented by four spaces is text, as in MDX.
 */

/** A fence's line: quotation and list marks, then the fence and what follows it (a backquote there makes it a span). */
const FENCE = /^(?:[ \t]*(?:>|[-*+][ \t]|\d+[.)][ \t]))*[ \t]*(`{3,}(?=[^`]*$)|~{3,})(.*)$/;

/** Code in a line: as many backquotes on each side, across lines but never across paragraphs. */
const SPAN = /(`+)(?!`)(?:(?!\n\s*\n)[\s\S])*?(?<!`)\1(?!`)/g;

/**
 * A Markdown text without its code.
 *
 * @param markdown - The text, in Markdown or MDX.
 * @returns The rest of it, line for line.
 *
 * @example
 * withoutCode('Run `pnpm dev`, then open it.'); // 'Run , then open it.'
 */
export function withoutCode(markdown: string): string {
  return withoutCodeBlocks(markdown).replace(SPAN, (span) => span.replace(/[^\n]/g, ''));
}

/**
 * A Markdown text without its code blocks, the code in its lines left: for a reader that quotes the lines.
 *
 * @param markdown - The text, in Markdown or MDX.
 * @returns The rest of it, line for line.
 */
export function withoutCodeBlocks(markdown: string): string {
  let open: string | undefined;

  const prose = markdown.split('\n').map((line) => {
    const [, fence = '', after = ''] = FENCE.exec(line.trimEnd()) ?? [];

    if (open === undefined) {
      if (fence === '') return line;

      open = fence;
    } else if (fence.startsWith(open) && after === '') open = undefined;

    return '';
  });

  return prose.join('\n');
}
