/**
 * Markdown labels and destinations shared by `images.ts`, `links.ts` and `reading.ts`.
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
 * Limitations: up to 32 nested pairs in a bare destination. After images are removed, a link's label cannot hold
 * further unescaped brackets.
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

/** A character of an address without parentheses, an escaped one with its backslash; it holds no space. */
const PLAIN = String.raw`\\\S|\\(?!\S)|[^\s()\\]`;

// CommonMark readers may limit nesting. Each deeper pair adds one alternative with a distinct opening character.
let bare = PLAIN;

for (let depth = 0; depth < 32; depth += 1) bare = String.raw`${PLAIN}|\((?:${bare})*\)`;

const OPTIONAL_TITLE = String.raw`(?:\s+(?:"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\((?:\\[\s\S]|[^()\\])*\)))?`;

/** An address after its opening parenthesis, and its closing one: Markdown wants its own parentheses in pairs. */
export const ADDRESS: string = String.raw`\s*(?:(?:<(?<angle>[^<>\n]*)>|(?<bare>(?:${bare})+))${OPTIONAL_TITLE}\s*)?\)`;

// Only the diagnostic reader accepts extra words. Stop as soon as the rest is a title.
const word = String.raw`(?:(?!\!\[|[<>])(?:${bare}))`;
const spaced = String.raw`\s*(?<spaced>\/(?!\/)${word}*(?: +${word}+)+?)${OPTIONAL_TITLE}\s*\)`;

/** Prefer a valid destination, then recover local paths with bare spaces for the CLI. */
export const CHECKED_IMAGE: RegExp = new RegExp(IMAGE + `(?:${ADDRESS}|${spaced})`, 'g');

/** A whole image, including any brackets in its alternative text, can stand inside a link's label. */
export const MARKDOWN_IMAGE: RegExp = new RegExp(IMAGE + ADDRESS, 'g');

/**
 * Decodes CommonMark backslash escapes for ASCII punctuation in a destination.
 *
 * @param raw - Raw destination text as written in Markdown.
 * @returns The decoded destination string.
 */
export function unescapeAddress(raw: string): string {
  let address = '';

  for (let index = 0; index < raw.length; index += 1) {
    if (raw[index] === '\\' && /[!-/:-@[-`{-~]/.test(raw[index + 1] ?? '')) index += 1;

    address += raw.charAt(index);
  }

  return address;
}

/**
 * Markdown backslash escapes quote ASCII punctuation in a destination.
 *
 * @param groups - Named captures from the shared destination pattern.
 * @returns The decoded bare or angle-bracketed destination, or an empty string when absent.
 */
export function addressOf(groups: Record<string, string> | undefined): string {
  return unescapeAddress(groups?.['bare'] ?? groups?.['angle'] ?? '');
}
