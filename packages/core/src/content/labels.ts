/**
 * How Markdown writes the label of a link and of an image, in patterns that `images.ts`, `links.ts` and `reading.ts`
 * share.
 *
 * Key design decisions:
 *     - Patterns, not a Markdown parser: three checks read every body at each build, and need no tree.
 *     - A label stops at the next opening of its own kind (`[` for a link, `![` for an image), so that a long text of
 *       openings left open is read once, not from each of them to its end.
 *
 * Invariants, checked by the tests of the three modules:
 *     - An escaped bracket is text, in a label as before one: `![a \[b](/c.png)` is an image, `\[a](/b)` no link.
 *     - Brackets go in pairs in an image's label, as Markdown reads them: `![a [2]](/b.png)` is an image, and
 *       `![a [2](/b.png)` is none, but `![a ` and a link. So the label never runs on to a later link of the text.
 *
 * Limitation: a link's label holding brackets of its own, an image in a link among them, is not read as one label.
 */

/** One character of a link's label, an escaped one with its backslash. */
export const LINK_LABEL: string = String.raw`(?:\\[\s\S]|[^[\]\\])`;

/** One character of an image's label, an escaped one with its backslash, or a whole pair of brackets: never one alone. */
const IMAGE_LABEL = String.raw`(?:\\[\s\S]|!(?!\[)|\[${LINK_LABEL}*\]|[^[\]\\!])`;

/** After an opening: not one that an odd number of backslashes escapes. Read there, and not at each character. */
const unescaped = (opening: string): string => String.raw`${opening}(?<!(?<!\\)(?:\\\\)*\\${opening})`;

/** A link up to its address, its text in the first group. */
export const LINK: string = String.raw`${unescaped(String.raw`\[`)}(${LINK_LABEL}*)\]\(`;

/** An image up to its address. */
export const IMAGE: string = String.raw`${unescaped(String.raw`!\[`)}${IMAGE_LABEL}*\]\(`;
