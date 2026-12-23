/**
 * An issue's text as its reader sees it, before headings and acceptance criteria are looked for: one reading for every
 * tool that reads an issue.
 *
 * Key design decision: what comes first wins, as on GitHub. A comment opened in an example is the example's text, and a
 * fence written in a comment is the comment's: taken in turn, one of them hid the rest of the issue.
 *
 * Invariants, checked by `issue-readiness.test.ts` and `evidence-check.test.ts`:
 *     - Both tools find the same criteria in an issue, whatever its examples and its comments hold.
 */
import { withoutCodeBlocks } from '../packages/core/src/content/code.ts';

/** A code block, a code span, or a comment, closed or left open: whichever starts first. */
const HIDING = new RegExp(
  [
    // A block in a quotation: from its fence to a fence as long, or to the end of the quotation.
    /^(?=[^`~\n]*>)(?:[ \t]*(?:>|[-*+][ \t]|\d+[.)][ \t]))*[ \t]*(?<quoted>`{3,}(?=[^`\n]*$)|~{3,})[^\n]*(?:\n[ \t]*>(?![ \t>]*\k<quoted>[`~]*[ \t]*\r?$)[^\n]*)*(?:\n[ \t]*>[ \t>]*\k<quoted>[`~]*[ \t]*\r?$)?/,
    // Any other, from its fence to a fence as long, or to the end.
    /^(?:[ \t]*(?:>|[-*+][ \t]|\d+[.)][ \t]))*[ \t]*(?<fence>`{3,}(?=[^`\n]*$)|~{3,})[\s\S]*?(?:^[ \t>]*\k<fence>[`~]*[ \t]*\r?$|(?![\s\S]))/,
    /(?<span>`+)(?!`)(?:(?!\n\s*\n)[\s\S])*?(?<!`)\k<span>(?!`)/,
    /<!--[\s\S]*?(?:-->|(?![\s\S]))/,
  ]
    .map(({ source }) => source)
    .join('|'),
  'gm',
);

/** The text without its comments. A blank takes the place of each: its removal never makes a heading. */
export function withoutIssueComments(body: string): string {
  return body.replace(HIDING, (found) => (found.startsWith('<!--') ? ' ' : found));
}

/** The text without its comments nor its code blocks: what an issue asks for, its examples aside. */
export function issueProse(body: string): string {
  return withoutCodeBlocks(withoutIssueComments(body));
}
