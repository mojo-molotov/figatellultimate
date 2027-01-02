/**
 * An issue's text as its reader sees it, before headings and acceptance criteria are looked for: one reading for every
 * tool that reads an issue.
 *
 * Key design decisions:
 *     - What comes first wins, as on GitHub. A comment opened in an example is the example's text, and a fence written
 *       in a comment is the comment's: hence one comment out at a time, the code read again after each.
 *     - Where a block of code starts and ends is `withoutCodeBlocks`'s to say. Rejected: one expression for the blocks,
 *       the spans and the comments, a second reading of Markdown that hid an issue's criteria each time it differed.
 *
 * Invariants, checked by `issue-readiness.test.ts` and `evidence-check.test.ts`:
 *     - Both tools find the same criteria in an issue, whatever its examples and its comments hold.
 */
import { codeSpans, withoutCodeBlocks } from '../packages/core/src/content/code.ts';

/** Where the first comment starts, in a text without its code blocks: one shown in a code span is an example. */
function commentStart(prose: string): number | undefined {
  const spans = codeSpans(prose);

  return [...prose.matchAll(/<!--/g)]
    .map(({ index }) => index)
    .find((index) => !spans.some(({ start, end }) => start < index && index < end));
}

/** The text without its comments, one left open to the end. A blank takes the place of each: none makes a heading. */
export function withoutIssueComments(body: string): string {
  let text = body;

  for (;;) {
    const prose = withoutCodeBlocks(text);
    const start = commentStart(prose);

    if (start === undefined) return text;

    // The same place in the text itself: a block out leaves its lines, empty.
    const before = prose.slice(0, start).split('\n');
    const lines = text.split('\n').slice(0, before.length - 1);
    const at = lines.reduce((sum, line) => sum + line.length + 1, before.at(-1)?.length ?? 0);
    const end = text.indexOf('-->', at + 4);

    const removed = end === -1 ? text.slice(at) : text.slice(at, end + 3);
    const newlines = removed.replace(/[^\n]/g, '');

    text = `${text.slice(0, at)} ${newlines}${end === -1 ? '' : text.slice(end + 3)}`;
  }
}

/** The text without its comments nor its code blocks: what an issue asks for, its examples aside. */
export function issueProse(body: string): string {
  return withoutCodeBlocks(withoutIssueComments(body));
}
