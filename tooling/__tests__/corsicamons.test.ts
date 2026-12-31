/**
 * The example's Corsicamons (`examples/next/components/content/corsicamon.tsx`): the sprites a page names exist, and
 * the content shows them sparingly, each mini a reader's question answered by the paragraph under it.
 *
 *     content/**.mdx  ──> every <Corsicamon …> and <Question …>  ──> public/corsicamojis/<who>/<size>/<mood>.png
 *                                                └─> placed and worded by the rules below
 *
 * The rules, from the docs-writing skill's `references/mascots.md`:
 *     - only the Corsicamons of the Corsicadex exist: the sprites' folders, each post about a Corsicamon and each
 *       table of them name no other;
 *     - at most one Corsicamon per section (the text under a `##` heading, or before the first), one big per page but
 *       the home page, which gives life to several; the questions of a `<Questions>` (`<Question>`, one mini each), the
 *       closing recap and one mini under each reason of the home page (its `###` headings) aside;
 *     - a documentation page but its index asks at least one question, and shows one Corsicamon, the one who asks
 *       all its questions; two pages next to each other in reading order show different ones, and the pages are
 *       shared out evenly among the eight;
 *     - a documentation page whose minis ask questions ends on its recap: a big Corsicamon, last on the page, the one
 *       who asked, whose caption names it; no other page has one;
 *     - a mini asks one question, in one paragraph ending with "?";
 *     - its answer, the paragraph right under it or the `<Question>`'s children, opens as an answer does ("Oui", "Non",
 *       "En effet", "Yes", …), and is prose: never a heading, a code block, a table or another component;
 *     - a page and its translation show the same Corsicamons, in the same order.
 *
 * Key design decision: the MDX is read as text, as the other content checks do: the rules are about where a
 * Corsicamon stands among the lines, which the source shows as the reader sees it. A code block is left out: it shows
 * a component's source, as the Next.js guide does for `<Question>`, not one on the page. Limitations: which Corsicamon
 * suits a passage, whether a reader really asks its question there, and whether the answer reassures, is the
 * writer's judgment.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const EXAMPLE = join(import.meta.dirname, '..', '..', 'examples', 'next');
const SPRITES = join(EXAMPLE, 'public', 'corsicamojis');
const CONTENT = join(EXAMPLE, 'content');

/** One `<Corsicamon>` or `<Question>` of a page: its attributes, its words, and its first and last lines (from 0). */
interface Placement {
  readonly who: string;
  readonly size: string;
  readonly mood: string;
  readonly says: string;
  /** A big one's line under its sprite (`caption`), empty when it has none. */
  readonly caption: string;
  /** A `<Question>`'s answer, its children; empty for a `<Corsicamon>`, whose answer is the paragraph after it. */
  readonly answer: string;
  readonly line: number;
  readonly endLine: number;
}

/**
 * The Corsicamons of an MDX text, in order.
 *
 * @param text - The MDX.
 * @returns Each one with its attributes, its words, and its first and last lines.
 */
function placementsOf(text: string): Placement[] {
  const pattern = /<(Corsicamon|Question)\b([^>]*?)(?:\/>|>([^]*?)<\/\1>)/g;
  // A code block shows a component's source, not one on the page: blanked, its lines kept so that the others count true.
  const prose = text.replace(/^```[^]*?^```/gm, (block) => block.replaceAll(/[^\n]/g, ' '));

  return [...prose.matchAll(pattern)].map((match) => {
    const attributes = Object.fromEntries(
      [...(match[2] ?? '').matchAll(/(\w+)="([^"]*)"/g)].map(([, name = '', value = '']) => [name, value]),
    );

    const question = match[1] === 'Question';

    return {
      who: attributes['who'] ?? '',
      size: question ? 'mini' : (attributes['size'] ?? ''),
      mood: attributes['mood'] ?? '',
      says: question ? (attributes['question'] ?? '') : (match[3] ?? '').trim(),
      caption: attributes['caption'] ?? '',
      answer: question ? (match[3] ?? '').trim() : '',
      line: text.slice(0, match.index).split('\n').length - 1,
      endLine: text.slice(0, match.index + match[0].length).split('\n').length - 1,
    };
  });
}

/** What may not follow a mini: a heading, a fence, a table, a component. */
const NOT_AFTER = /^(?:#|```|\||<)/;

/** How an answer opens, in French or English: a yes, a no, or their nuances; what it costs, to who asks the price. */
const ANSWER =
  /^(?:Oui|Non|Si|Rien|En effet|Bien sûr|Pas du tout|Tout à fait|Nous, on est gratuit|Yes|No|Nothing|Indeed|Of course|Not at all|We’re free)\b/u;

/**
 * The Corsicadex: the only Corsicamons that exist, as `mojo-molotov/tests-workers` defines them
 * (`consts/corsicadexData.ts`), each with the name the site's text writes.
 */
const CORSICADEX = {
  castagna: 'Castagna',
  'casu-martzu': 'Casu Martzu',
  coppa: 'Coppa',
  'donkey-sausage': 'Donkey Sausage',
  fiadone: 'Fiadone',
  figatellu: 'Figatellu',
  pietra: 'Pietra',
  prisuttu: 'Prisuttu',
} as const;

const sprites = readdirSync(SPRITES, { recursive: true, encoding: 'utf8' })
  .map((path) => path.split('\\').join('/'))
  .filter((path) => path.endsWith('.png'));

const moods = new Set(sprites.map((path) => path.replace(/\.png$/, '')));

const pages = readdirSync(CONTENT, { recursive: true, encoding: 'utf8' })
  .map((path) => path.split('\\').join('/'))
  .filter((path) => path.endsWith('.mdx'))
  .map((path) => ({ path, text: readFileSync(join(CONTENT, path), 'utf8') }))
  .map((page) => ({ ...page, placements: placementsOf(page.text) }));

const shown = pages.filter((page) => page.placements.length > 0);

/** The closing recap of a page: a big Corsicamon with a caption. */
const isRecap = (placement: Placement): boolean => placement.size === 'big' && placement.caption !== '';

/** A Corsicamon's name as a caption writes it: `casu-martzu` is "Casu Martzu". */
const nameOf = (who: string): string =>
  who
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

describe("the example's Corsicamons", () => {
  it('reads no Corsicamon in a code block, which shows a source', () => {
    const text =
      '<Corsicamon who="coppa" size="mini" mood="thinking">\n  Ici&nbsp;?\n</Corsicamon>\n\nOui.\n\n```mdx\n<Question question="Là ?">Non.</Question>\n```\n';

    expect(placementsOf(text).map(({ says, line }) => [says, line])).toEqual([['Ici&nbsp;?', 0]]);
  });

  it('reads the sprites, the content, and the pages that show a Corsicamon', () => {
    // Precondition: every sheet was sliced (25 moods, two sizes, eight Corsicamons), and the content shows some.
    expect(sprites.length).toBe(400);
    expect(pages.length).toBeGreaterThan(50);
    expect(shown.length).toBeGreaterThan(2);
  });

  it('names only the Corsicamons of the Corsicadex, in the sprites, the posts about them and their tables', () => {
    const names: readonly string[] = Object.values(CORSICADEX);
    const folders = readdirSync(SPRITES).sort();
    const posts = pages.filter(({ path }) => path.startsWith('blog/maquis/corsicamon/'));

    const untitled = posts
      .filter(({ text }) => !names.some((name) => (/^title: '(.*)'$/m.exec(text)?.[1] ?? '').includes(name)))
      .map(({ path }) => path);

    const rows = pages.flatMap(({ path, text }) =>
      [...text.matchAll(/^\| Corsicamon[^\n]*\n\|[^\n]*\n((?:\|[^\n]*\n?)+)/gm)].flatMap((table) =>
        (table[1] ?? '')
          .split('\n')
          .map((row) => row.split('|')[1]?.trim() ?? '')
          .filter((cell) => cell !== '' && !names.includes(cell))
          .map((cell) => `${path}: ${cell}`),
      ),
    );

    // Precondition: the posts about the Corsicamons were read.
    expect(posts.length).toBeGreaterThan(8);
    expect(folders).toEqual(Object.keys(CORSICADEX).sort());
    expect(untitled).toEqual([]);
    expect(rows).toEqual([]);
  });

  it.each(shown)('$path: names existing sprites, each mini asking one question', ({ placements }) => {
    for (const { who, size, mood, says } of placements) {
      expect(moods.has(`${who}/${size}/${mood}`), `${who} ${size} ${mood}: public/corsicamojis has it`).toBe(true);

      if (size === 'mini') {
        expect(says, `${who} ${mood}: one paragraph`).not.toMatch(/\n\s*\n/);
        expect(says, `${who} ${mood}: a question`).toMatch(/\?$/);
      }
    }
  });

  it.each(shown)(
    '$path: at most one Corsicamon per section but the questions, and one big per page but the home page',
    ({ path, text, placements }) => {
      const lines = text.split('\n');

      const home = /^pages\/(?:en\/)?index\.mdx$/.test(path);

      // Each reason of the home page is a section of its own for the question it answers.
      const sectionOf = ({ line, size }: Placement): string => {
        const level = home && size === 'mini' ? /^###? / : /^## /;

        const heading = lines
          .slice(0, line)
          .reverse()
          .find((row) => level.test(row));

        return `${home ? size : ''} ${heading ?? ''}`;
      };

      const sections = placements.filter((placement) => placement.answer === '' && !isRecap(placement)).map(sectionOf);

      expect(new Set(sections).size).toBe(sections.length);

      expect(placements.filter(({ size }) => size === 'big').length).toBeLessThanOrEqual(home ? Infinity : 1);
    },
  );

  it.each(shown)('$path: answers each mini, under it or in its FAQ item', ({ text, placements }) => {
    const lines = text.split('\n');

    for (const { who, mood, endLine, answer } of placements.filter((placement) => placement.size === 'mini')) {
      const after = (answer || (lines.slice(endLine + 1).find((row) => row.trim() !== '') ?? '#')).trim();

      expect(NOT_AFTER.test(after), `${who} ${mood}: answered by "${after}"`).toBe(false);
      expect(after, `${who} ${mood}: answered`).toMatch(ANSWER);
    }
  });

  it.each(shown)(
    '$path: ends on a recap by one of its questioners when it is a documentation page with questions',
    ({ path, text, placements }) => {
      const questioners = new Set(placements.filter(({ size }) => size === 'mini').map(({ who }) => who));
      const recaps = placements.filter(isRecap);
      const wanted = /(^|\/)docs\//.test(path) && questioners.size > 0;

      expect(recaps.length, 'one recap where the page asks questions').toBe(wanted ? 1 : 0);

      for (const recap of recaps) {
        expect(
          text
            .split('\n')
            .slice(recap.endLine + 1)
            .join('')
            .trim(),
          'nothing after the recap',
        ).toBe('');
        expect(questioners.has(recap.who), `${recap.who}: one of those who asked`).toBe(true);
        expect(recap.caption, 'the caption names it').toContain(nameOf(recap.who));
        expect(recap.says, 'the recap speaks').not.toBe('');
      }
    },
  );

  it.each(pages.filter(({ path }) => /(^|\/)docs\/(?!index\.mdx$)/.test(path)))(
    '$path: asks at least one question, and shows one Corsicamon, as a documentation page',
    ({ placements }) => {
      expect(placements.filter(({ size }) => size === 'mini').length).toBeGreaterThan(0);
      expect(new Set(placements.map(({ who }) => who)).size).toBe(1);
    },
  );

  it('varies the Corsicamons from one documentation page to the next, the pages shared out evenly', () => {
    const docs = pages
      .filter(({ path }) => /^pages\/docs\/(?!index\.mdx$)/.test(path))
      .map(({ path, text, placements }) => ({
        path,
        order: Number(/^order:\s*(\d+)/m.exec(text)?.[1] ?? NaN),
        who: placements[0]?.who ?? '',
      }))
      .sort((a, b) => a.order - b.order);

    const neighbors = docs.slice(1).flatMap((page, index) => {
      const previous = docs[index];

      return previous?.who === page.who ? [`${previous.path} and ${page.path}: ${page.who}`] : [];
    });

    const worn = docs.map(({ who }) => who);
    const share = Math.ceil(docs.length / new Set(worn).size);
    const overused = [...new Set(worn)].filter((who) => worn.filter((one) => one === who).length > share);

    // Precondition: every page has an order and a Corsicamon, so that an empty name cannot pass for a variety.
    expect(docs.length).toBeGreaterThan(8);
    expect(new Set(worn).size).toBe(8);
    expect(docs.every(({ order, who }) => Number.isFinite(order) && who !== '')).toBe(true);
    expect(neighbors).toEqual([]);
    expect(overused).toEqual([]);
  });

  it('shows the same Corsicamons on a page and its translation, in the same order', () => {
    const byEntry = new Map<string, string[]>();

    for (const page of pages) {
      const entry = page.path.replace(/(^|\/)en\//, '$1');
      const sequence = page.placements.map(({ who, size, mood }) => `${who} ${size} ${mood}`).join(', ');

      byEntry.set(entry, [...(byEntry.get(entry) ?? []), `${page.path}: ${sequence}`]);
    }

    const differing = [...byEntry.values()].filter(
      (versions) => new Set(versions.map((version) => version.slice(version.indexOf(':')))).size > 1,
    );

    expect(differing).toEqual([]);
  });
});
