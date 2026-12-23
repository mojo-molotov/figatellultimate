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

/** The pace of reading: words of prose a minute. */
export const WORDS_PER_MINUTE = 230;

/** An entry's reading: its words of prose, and the minutes they take to read. */
export interface Reading {
  readonly words: number;
  /** Rounded up, 1 at least. */
  readonly minutes: number;
}

/** What is never prose once the code is out, in the order it is removed: a block before the inline syntax it may hold. */
const NOT_PROSE: readonly (readonly [RegExp, string])[] = [
  // A frontmatter, when the source still holds it.
  [/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, ''],
  // MDX's ESM: a paragraph starting with `import` or `export`, to the next empty line.
  [/(?<=^\s*|\n[^\S\n]*\n)(?:import|export)\b(?:(?!\n[^\S\n]*(?:\n|$))[\s\S])*/g, ''],
  // MDX's comments.
  [/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, ' '],
  [/!\[[^\]]*\]\([^)]*\)/g, ''],
  // A link: its text kept, its address out.
  [/\[([^\]]*)\]\([^)]*\)/g, '$1'],
  [/<\/?[A-Za-z][^<>]*>/g, ' '],
  [/\b[a-z][a-z\d+.-]*:\/\/\S+/gi, ''],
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
  const text = NOT_PROSE.reduce((rest, [pattern, by]) => rest.replace(pattern, by), withoutCode(body));
  let words = 0;

  for (const segment of segmenterFor(locale).segment(text)) if (segment.isWordLike === true) words += 1;

  return { words, minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)) };
}
