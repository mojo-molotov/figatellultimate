/**
 * A Markdown text without its code: what is written between fences or backquotes is shown as an example, so its words
 * are not read, its links lead nowhere and its images are not the page's.
 *
 * Key design decisions:
 *     - One reading of the fences for everyone who needs the prose alone (the reading time, the dead links, the local
 *       images, the repository's own Markdown checks): written several times, each forgot a different case.
 *     - Line by line, as CommonMark does: a block is closed by the same character, at least as many times, with
 *       nothing after it; one left open runs to the end. It may stand in a list or a quotation: one in a quotation is
 *       closed in it, or ends with it, and a quoted fence in a block is the block's text.
 *     - Every line break stays: a line keeps its number.
 *
 * Invariants, checked by `code.test.ts`:
 *     - Nothing written in a block or a span is left, whatever the fence, its length and where it stands.
 *     - As many lines after as before.
 *
 * Limitation: a block indented by four spaces is text, as in MDX.
 */

/** A block's first line: quotation and list marks, then the fence (a backquote after it makes it a span). */
const OPENING = /^((?:[ \t]*(?:>|[-*+][ \t]|\d+[.)][ \t]))*)[ \t]*(`{3,}(?=[^`]*$)|~{3,})/;

/** What closes a block, the quotation marks it stands behind out. */
const CLOSING = /^[ \t]*(`{3,}|~{3,})[ \t]*$/;

/** Code in a line: as many backquotes on each side, across lines but never across paragraphs. */
const SPAN = /(`+)(?!`)(?:(?!\n\s*\n)[\s\S])*?(?<!`)\1(?!`)/g;

/**
 * A Markdown text without its code.
 *
 * @param markdown - The text, in Markdown or MDX.
 * @param mark - What stands for each character of a code span, for a reader that asks whether a place is empty.
 * @returns The rest of it, line for line.
 *
 * @example
 * withoutCode('Run `pnpm dev`, then open it.'); // 'Run , then open it.'
 */
export function withoutCode(markdown: string, mark = ''): string {
  return withoutCodeBlocks(markdown).replace(SPAN, (span) => span.replace(/[^\n]/g, mark));
}

/**
 * A Markdown text without its code blocks, the code in its lines left: for a reader that quotes the lines.
 *
 * @param markdown - The text, in Markdown or MDX.
 * @returns The rest of it, line for line.
 */
export function withoutCodeBlocks(markdown: string): string {
  let open: { readonly fence: string; readonly depth: number } | undefined;

  const prose = markdown.split('\n').map((line) => {
    if (open !== undefined) {
      const { fence, depth } = open;
      const quoted = new RegExp(`^(?:[ \\t]*>){${String(depth)}}`).exec(line)?.[0];

      if (quoted !== undefined) {
        if (CLOSING.exec(line.slice(quoted.length).trimEnd())?.[1]?.startsWith(fence) === true) open = undefined;

        return '';
      }

      // Out of its quotation: the block ended with it.
      open = undefined;
    }

    const [, marks = '', fence] = OPENING.exec(line.trimEnd()) ?? [];

    if (fence === undefined) return line;

    open = { fence, depth: marks.split('>').length - 1 };

    return '';
  });

  return prose.join('\n');
}
