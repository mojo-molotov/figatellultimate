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
 * Invariants (`reading.test.ts`): the prose's words counted, the minutes at the pace, a minute at least; code, ESM,
 * frontmatter, images, addresses and tags never counted; words segmented by language.
 *
 * Limitations: a component's own text (a chart's labels, written in its code) is not seen; an MDX expression's
 * text (`{'text'}`) is counted as prose.
 */

/** The pace of reading: words of prose a minute. */
export const WORDS_PER_MINUTE = 230;

/** An entry's reading: its words of prose, and the minutes they take to read. */
export interface Reading {
  readonly words: number;
  /** Rounded up, 1 at least. */
  readonly minutes: number;
}

/** What is never prose, in the order it is removed: a block before the inline syntax it may hold. */
const NOT_PROSE: readonly (readonly [RegExp, string])[] = [
  // A frontmatter, when the source still holds it.
  [/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, ''],
  // Fenced code blocks, ``` or ~~~, closed by the same fence or the end.
  [/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:\n {0,3}\1[^\S\n]*(?=\n|$)|$)/gm, ''],
  // MDX's ESM: a line starting with `import` or `export`.
  [/^(?:import|export)\b[^\n]*$/gm, ''],
  [/`+[^`\n]*`+/g, ''],
  [/!\[[^\]]*\]\([^)]*\)/g, ''],
  // A link: its text kept, its address out.
  [/\[([^\]]*)\]\([^)]*\)/g, '$1'],
  [/<\/?[A-Za-z][^<>]*>/g, ' '],
  [/\b[a-z][a-z\d+.-]*:\/\/\S+/gi, ''],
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
  const text = NOT_PROSE.reduce((rest, [pattern, by]) => rest.replace(pattern, by), body);
  let words = 0;

  for (const segment of segmenterFor(locale).segment(text)) if (segment.isWordLike === true) words += 1;

  return { words, minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)) };
}
