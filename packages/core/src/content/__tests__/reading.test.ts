import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { readingOf, WORDS_PER_MINUTE } from '../reading.js';
import { processorTime } from './processor-time.js';

/** `n` distinct-looking prose words. */
const prose = (n: number): string => Array.from({ length: n }, (_, index) => `mot${String(index)}`).join(' ');

describe('readingOf', () => {
  it('counts the prose words, and its reading time at the pace of a reader, a minute at least', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3000 }), (words) => {
        expect(readingOf(prose(words), 'fr')).toEqual({
          words,
          minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
        });
      }),
      { examples: [[0], [1], [WORDS_PER_MINUTE], [WORDS_PER_MINUTE + 1]] },
    );
  });

  // No line of a sample may be left out by another rule than its own: an `export` in the code hid that only the first
  // line of a block was removed.
  it.each([
    ['a fenced code block', 'Un deux.\n\n```ts\nconst a = b + c;\nconst d = a;\nrun(d);\n```\n\nTrois.'],
    ['a tilde code block', 'Un deux.\n\n~~~\nnpm install figatellultimate\n~~~\n\nTrois.'],
    ['inline code', 'Un `const answer = 42` deux trois.'],
    ['the ESM of MDX', "import { Chart } from './chart';\nexport const meta = { a: 1 };\n\nUn deux trois."],
    ['the ESM under a frontmatter', "---\ntitle: a\n---\n\nimport { Chart } from './chart';\n\nUn deux trois."],
    ['ESM over several lines', 'export const meta = {\n  title: Ignored,\n  tags: words,\n};\n\nUn deux trois.'],
    [
      'ESM with an empty line in its code',
      "export const Demo = () => {\n  const open = '(';\n\n  return <Chart value={total} />;\n};\n\nUn deux trois.",
    ],
    ['ESM never closed, up to its empty line', 'export const broken = {\n  a: 1,\n\nUn deux trois.'],
    ['ESM right under a heading', "# Un\nimport { Chart } from './chart';\n\nDeux trois."],
    ['ESM right under a comment', "{/* a note */}\nimport { Chart } from './chart';\n\nUn deux trois."],
    ['a comment of MDX', 'Un {/* to rewrite\nlater */} deux trois.'],
    ['a character’s name or number', 'Un&nbsp;deux&#160;: trois&#x202f;!'],
    ['a word written with a character’s name', 'R&eacute;sum&eacute;s l&rsquo;&oelig;uvre&mdash;trois.'],
    ['a frontmatter', '---\ntitle: Ignored title words\n---\nUn deux trois.'],
    ['an image', 'Un ![a long alternative text](/images/picture.png) deux trois.'],
    ['a link’s address, its text kept', 'Un [deux](https://example.com/some/long/path) trois.'],
    ['an address holding pairs of parentheses', 'Un [deux](/a_(b_(c))) ![d](/e_(f).png) trois.'],
    ['a title holding a parenthesis', 'Un [deux](/a "smile :(") trois.'],
    ['an image whose text holds brackets', 'Un ![a [b, c]](/d.png) deux [trois](/e).'],
    ['no image in an opening left alone', '![ [Un](/a) deux [trois](/b)'],
    ['a bare URL', 'Un deux trois https://example.com/a/b/c.'],
    ['JSX and HTML tags, their text kept', 'Un <Callout kind="note" title="x">deux</Callout> <br /> trois.'],
    ['Markdown punctuation', '# Un\n\n- **deux**\n- _trois_'],
  ])('reads %s as no prose', (_, body) => {
    expect(readingOf(body, 'fr').words).toBe(3);
  });

  it('counts a line starting with a word of the ESM, inside a paragraph', () => {
    expect(readingOf('Un deux\nexport trois quatre.', 'fr').words).toBe(5);
  });

  it('keeps the prose that follows a link, up to a later parenthesis', () => {
    expect(readingOf('Un [deux](/a "1( b") trois quatre (cinq) six) sept', 'fr').words).toBe(7);
  });

  it('segments words by the entry’s language, a script without spaces included', () => {
    // Japanese writes no space between words: a naive split would read the sentence as one word.
    const { words } = readingOf('私は猫が好きです。', 'ja');

    expect(words).toBeGreaterThan(1);
  });

  // From two seconds to over forty when each opening was read to the end of the text; some thirty milliseconds now.
  it.each(['![](', '[', '[a](b "', '[a](b(', 'a.'])('reads a long text of “%s” at once', (opening) => {
    const text = opening.repeat(400_000 / opening.length);

    const time = processorTime(() => {
      expect(readingOf(text, 'en').minutes).toBeGreaterThan(0);
    });

    expect(time).toBeLessThan(1_000);
  });
});
