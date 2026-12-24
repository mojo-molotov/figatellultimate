/**
 * A Markdown text without its code: what is written between fences or backquotes is shown as an example, so its words
 * are not read, its links lead nowhere and its images are not the page's.
 *
 * Key design decisions:
 *     - One reading of the fences for everyone who needs the prose alone (the reading time, the dead links, the local
 *       images, the repository's own Markdown checks): written several times, each forgot a different case.
 *     - Line by line, as CommonMark does: a block is closed by the same character, at least as many times, with
 *       nothing after it; one left open runs to the end. One in a list item or a quotation is closed in it, or ends
 *       with it, and a quoted fence in a block is the block's text.
 *     - Every line break stays: a line keeps its number.
 *     - The spans are paired in one pass over the runs of backquotes. Rejected: one expression, which tried every end
 *       from every start, seconds on a long text of runs left open.
 *
 * Invariants, checked by `code.test.ts`:
 *     - Nothing written in a block or a span is left, whatever the fence, its length and where it stands.
 *     - As many lines after as before.
 *     - A run of backquotes is whole: left open, it is text, and no part of it opens a span.
 *     - A backquote escaped outside a span is text; in a span, a backslash escapes nothing.
 *     - A long text of one mark, a quotation's or a run of backquotes left open, is read at once.
 *
 * Limitations: a block indented by four spaces is text, as in MDX; the block of an item whose first line is empty is
 * read as standing out of it.
 */

/** A quotation's mark, and a list item's: what stands before a block, on its first line. */
const QUOTATION = /^ *> ?/;
const ITEM = /^ *(?:[-*+]|\d{1,9}[.)])(?: +|$)/;

/** A block's first line, its marks out (a backquote after the fence makes it a span). */
const OPENING = /^ *(`{3,}(?=[^`]*$)|~{3,})/;

/** What closes a block, its marks out. */
const CLOSING = /^ *(`{3,}|~{3,})$/;

/** Where a paragraph ends, or a line starts something else: a heading, a list item, a comment. */
const BREAK = /\n\s*\n|\n[ \t>]*(?:<!--|#{1,6}[ \t]|[-*+][ \t]|\d+[.)][ \t])/g;

/** A piece of a text, from its first character to the one after its last. */
export interface TextRange {
  readonly start: number;
  readonly end: number;
}

/** Whether the character there is escaped: an odd number of backslashes stands before it. */
function isEscaped(text: string, index: number): boolean {
  let first = index;

  while (text[first - 1] === '\\') first -= 1;

  return (index - first) % 2 === 1;
}

/**
 * The code in the lines of a text whose blocks are out: as many backquotes on each side, across lines but never across
 * paragraphs, nor into a line that starts something else.
 *
 * @param prose - The text, as {@link withoutCodeBlocks} gives it.
 * @returns Each span, its backquotes included, in the text's order.
 */
export function codeSpans(prose: string): readonly TextRange[] {
  const breaks = [...prose.matchAll(BREAK)].map(({ index }) => index);
  let paragraph = 0;

  const runs = [...prose.matchAll(/`+/g)].map(({ 0: { length }, index }) => {
    while ((breaks[paragraph] ?? Infinity) < index) paragraph += 1;

    // An escaped backquote is out of the run that opens a span, and in the one that closes it.
    const escaped = isEscaped(prose, index) ? 1 : 0;

    return {
      start: index + escaped,
      end: index + length,
      opens: `${String(paragraph)}:${String(length - escaped)}`,
      closes: `${String(paragraph)}:${String(length)}`,
    };
  });

  // From the last to the first: each run's closing one is known in a single pass, whatever is left open.
  const nearest = new Map<string, number>();
  const closing = new Map<number, number>();

  for (const [at, { opens, closes }] of [...runs.entries()].reverse()) {
    const next = nearest.get(opens);

    if (next !== undefined) closing.set(at, next);

    nearest.set(closes, at);
  }

  const spans: TextRange[] = [];

  for (let at = 0; at < runs.length; at += 1) {
    const close = closing.get(at);
    const start = runs[at]?.start;
    const end = close === undefined ? undefined : runs[close]?.end;

    if (close === undefined || start === undefined || end === undefined) continue;

    spans.push({ start, end });
    at = close;
  }

  return spans;
}

/** The line with its tabs as the spaces they stand for: an item's text is told by its column. */
function untabbed(line: string): string {
  let text = '';

  for (const character of line) text += character === '\t' ? ' '.repeat(4 - (text.length % 4)) : character;

  return text;
}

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
  const prose = withoutCodeBlocks(markdown);
  let text = '';
  let from = 0;

  for (const { start, end } of codeSpans(prose)) {
    text += prose.slice(from, start) + prose.slice(start, end).replace(/[^\n]/g, mark);
    from = end;
  }

  return text + prose.slice(from);
}

/**
 * A Markdown text without its code blocks, the code in its lines left: for a reader that quotes the lines.
 *
 * @param markdown - The text, in Markdown or MDX.
 * @returns The rest of it, line for line.
 */
export function withoutCodeBlocks(markdown: string): string {
  // What the line stands in, outermost first: a quotation, or a list item by the width its text is indented of.
  const holders: ('quotation' | number)[] = [];
  let fence: string | undefined;

  const prose = markdown.split('\n').map((line) => {
    let rest = untabbed(line).trimEnd();
    let held = 0;

    for (const holder of holders) {
      if (holder === 'quotation') {
        const mark = QUOTATION.exec(rest)?.[0];

        if (mark === undefined) break;

        rest = rest.slice(mark.length);
      } else {
        if (rest !== '' && rest.search(/[^ ]/) < holder) break;

        rest = rest.slice(holder);
      }

      held += 1;
    }

    // Out of its quotation or of its item: the block ended with it.
    if (held < holders.length) {
      holders.length = held;
      fence = undefined;
    }

    if (fence !== undefined) {
      if (CLOSING.exec(rest)?.[1]?.startsWith(fence) === true) fence = undefined;

      return '';
    }

    for (;;) {
      const quotation = QUOTATION.exec(rest)?.[0];
      const mark = quotation ?? ITEM.exec(rest)?.[0];

      if (mark === undefined) break;

      const least = mark.trimEnd().length + 1;

      // Past four spaces, they are the text's own.
      holders.push(quotation === undefined ? (mark.length > least + 3 ? least : mark.length) : 'quotation');
      rest = rest.slice(mark.length);
    }

    fence = OPENING.exec(rest)?.[1];

    return fence === undefined ? line : '';
  });

  return prose.join('\n');
}
