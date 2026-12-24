/**
 * An entry's reading: how many words of prose it holds, and how long they take to read.
 *
 *     the entry's MDX source ──> its prose (code, ESM, tags, addresses out) ──> words, by language ──> minutes
 *
 * Key design decisions:
 *     - Prose only: a code block, inline code, MDX's imports and exports, a frontmatter, an image and an address are
 *       not read word by word; a reader skims code, and counting it would make a code-heavy page look longer than it
 *       reads. A link keeps its text, a tag its children.
 *     - Words as the entry's language segments them (`Intl.Segmenter`): a script without spaces between words
 *       (Japanese, Chinese, Thai) is counted, never read as one word.
 *     - 230 words a minute (`WORDS_PER_MINUTE`), rounded up, one minute at least: an adult's silent reading of
 *       on-screen prose, and a page always takes some time.
 *     - From the source, pure, at build time: no compiled HTML, no I/O; the generated index carries the result.
 *
 * Invariants, checked by `reading.test.ts`:
 *     - Code, ESM, comments, frontmatter, images, addresses, tags and character names (`&nbsp;`) are never counted.
 *     - Words are segmented by language, and the time is a minute at least.
 *
 * Limitations: a component's own text (a chart's labels, written in its code) is not seen; an MDX expression's
 * text (`{'text'}`) is counted as prose; a letter written by its number (`&#233;`) parts its word in two.
 */

import { withoutCode } from './code.js';
import { IMAGE, LINK } from './labels.js';

/** The pace of reading: words of prose a minute. */
export const WORDS_PER_MINUTE = 230;

/** An entry's reading: its words of prose, and the minutes they take to read. */
export interface Reading {
  readonly words: number;
  /** Rounded up, 1 at least. */
  readonly minutes: number;
}

/** A frontmatter, when the source still holds it. */
const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/;

/** A line after which a paragraph starts anew: empty, a heading, a rule, a tag alone, the end of a comment. */
const BEFORE_A_BLOCK = /^\s*$|^ {0,3}#{1,6}(?:\s|$)|^ {0,3}([-*_])(?:[ \t]*\1){2,}\s*$|^\s*<.*>\s*$|\*\/\s*\}\s*$/;

/** The strings and comments of a code, whose brackets do not count, then its brackets. */
const BRACKETS = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|[()[\]{}]/g;

/** Whether each bracket of a code is closed. */
function isClosed(code: string): boolean {
  let depth = 0;

  for (const [token] of code.matchAll(BRACKETS)) depth += '([{'.includes(token) ? 1 : ')]}'.includes(token) ? -1 : 0;

  return depth <= 0;
}

/**
 * A text without MDX's ESM: a paragraph starting with `import` or `export`, up to the empty line where its statements
 * are whole, as MDX reads it; up to the first empty line when they never are.
 */
function withoutEsm(text: string): string {
  const lines = text.split('\n');
  const kept: string[] = [];
  let at = 0;

  while (at < lines.length) {
    const line = lines[at] ?? '';

    if (!/^(?:import|export)\b/.test(line) || !BEFORE_A_BLOCK.test(kept.at(-1) ?? '')) {
      kept.push(line);
      at += 1;
      continue;
    }

    const ends = lines.flatMap((later, index) => (index > at && later.trim() === '' ? [index] : []));
    const start = at;

    at = [...ends, lines.length].find((end) => isClosed(lines.slice(start, end).join('\n'))) ?? ends[0] ?? lines.length;
    kept.push('');
  }

  return kept.join('\n');
}

/** A character of an address without parentheses, an escaped one with its backslash; it holds no space. */
const PLAIN = String.raw`\\\S|\\(?!\S)|[^\s()\\]`;

/** An address after its opening parenthesis, and its closing one: Markdown wants its own parentheses in pairs. */
const ADDRESS = String.raw`\s*(?:(?:<[^<>\n]*>|(?:${PLAIN}|\((?:${PLAIN}|\((?:${PLAIN})*\))*\))+)(?:\s+(?:"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\((?:\\[\s\S]|[^()\\])*\)))?\s*)?\)`;

/**
 * What is never prose once the code is out, in the order it is removed: a block before the inline syntax it may hold. No
 * pattern reads to the end from each opening left open: a label stops at the next one, a scheme at its length.
 */
const NOT_PROSE: readonly (readonly [RegExp, string])[] = [
  // MDX's comments.
  [/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, ' '],
  [new RegExp(IMAGE + ADDRESS, 'g'), ''],
  // A link: its text kept, its address out.
  [new RegExp(LINK + ADDRESS, 'g'), '$1'],
  [/<\/?[A-Za-z][^<>]*>/g, ' '],
  [/\b[a-z][a-z\d+.-]{0,40}:\/\/\S+/gi, ''],
  // A character written by its name or number: a letter or an apostrophe belongs to its word, any other parts two.
  [/&(?:[a-z]+(?:acute|grave|circ|uml|tilde|cedil|ring|slash|caron|lig));/gi, 'e'],
  [/&(?:[lr]squo|apos|#39|#8217|#x27|#x2019);/gi, '’'],
  [/&(?:[a-z][a-z\d]*|#\d+|#x[\da-f]+);/gi, ' '],
];

const segmenters = new Map<string, Intl.Segmenter>();

function segmenterFor(locale: string): Intl.Segmenter {
  let segmenter = segmenters.get(locale);

  if (segmenter === undefined) {
    try {
      segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
    } catch {
      segmenter = new Intl.Segmenter('en', { granularity: 'word' });
    }

    segmenters.set(locale, segmenter);
  }

  return segmenter;
}

/**
 * An entry's reading, from its MDX source.
 *
 * @param body - Its MDX source.
 * @param locale - Its language, by which its words are segmented.
 * @returns Its words of prose, and the minutes they take at `WORDS_PER_MINUTE`, rounded up, 1 at least.
 *
 * @example
 * readingOf(entry.body, entry.descriptor.locale); // { words: 812, minutes: 4 }
 */
export function readingOf(body: string, locale: string): Reading {
  const source = withoutEsm(withoutCode(body).replace(FRONTMATTER, ''));
  const text = NOT_PROSE.reduce((rest, [pattern, by]) => rest.replace(pattern, by), source);
  let words = 0;

  for (const segment of segmenterFor(locale).segment(text)) if (segment.isWordLike === true) words += 1;

  return { words, minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)) };
}
