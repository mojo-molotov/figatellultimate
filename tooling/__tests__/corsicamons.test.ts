/**
 * The example's Corsicamons (`examples/next/components/content/corsicamon.tsx`): the sprites a page names exist, and
 * the content shows them sparingly, each mini a reader's question answered by the paragraph under it.
 *
 *     content/**.mdx  ──> every <Corsicamon …>  ──> a file of public/corsicamojis/<who>/<size>/<mood>.png
 *                                                └─> placed and worded by the rules below
 *
 * The rules, from the docs-writing skill's `references/mascots.md`:
 *     - at most one Corsicamon per section (the text under a `##` heading, or before the first), one big per page; a
 *       section of frequently asked questions holds one mini per question;
 *     - a mini asks one question, in one paragraph ending with "?";
 *     - the paragraph right under it answers, opening as an answer does ("Oui", "Non", "En effet", "Yes", …): never a
 *       heading, a code block, a table or another component;
 *     - a page and its translation show the same Corsicamons, in the same order.
 *
 * Key design decision: the MDX is read as text, as the other content checks do: the rules are about where a
 * Corsicamon stands among the lines, which the source shows as the reader sees it. Limitations: which Corsicamon
 * suits a passage, whether a reader really asks its question there, and whether the answer reassures, is the
 * writer's judgment.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const EXAMPLE = join(import.meta.dirname, '..', '..', 'examples', 'next');
const SPRITES = join(EXAMPLE, 'public', 'corsicamojis');
const CONTENT = join(EXAMPLE, 'content');

/** One `<Corsicamon>` of a page: its attributes, its words, and its first and last lines (from 0). */
interface Placement {
  readonly who: string;
  readonly size: string;
  readonly mood: string;
  readonly says: string;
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
  return [...text.matchAll(/<Corsicamon\b([^>]*?)(?:\/>|>([^]*?)<\/Corsicamon>)/g)].map((match) => {
    const attributes = Object.fromEntries(
      [...(match[1] ?? '').matchAll(/(\w+)="([^"]*)"/g)].map(([, name = '', value = '']) => [name, value]),
    );

    return {
      who: attributes['who'] ?? '',
      size: attributes['size'] ?? '',
      mood: attributes['mood'] ?? '',
      says: (match[2] ?? '').trim(),
      line: text.slice(0, match.index).split('\n').length - 1,
      endLine: text.slice(0, match.index + match[0].length).split('\n').length - 1,
    };
  });
}

/** What may not follow a mini: a heading, a fence, a table, a component. */
const NOT_AFTER = /^(?:#|```|\||<)/;

/** How an answer opens, in French or English: a yes, a no, or their nuances. */
const ANSWER = /^(?:Oui|Non|Si|En effet|Bien sûr|Pas du tout|Tout à fait|Yes|No|Indeed|Of course|Not at all)\b/u;

/** The headings of a section of frequently asked questions, where each question has its mini. */
const FAQ = /^## (?:Questions fréquentes|Frequently asked questions)$/;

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

describe("the example's Corsicamons", () => {
  it('reads the sprites, the content, and the pages that show a Corsicamon', () => {
    // Precondition: every sheet was sliced (25 moods, two sizes, eight Corsicamons), and the content shows some.
    expect(sprites.length).toBe(400);
    expect(pages.length).toBeGreaterThan(50);
    expect(shown.length).toBeGreaterThan(2);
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
    '$path: at most one Corsicamon per section but the questions, and one big per page',
    ({ text, placements }) => {
      const lines = text.split('\n');
      const headingOf = (line: number): string =>
        lines
          .slice(0, line)
          .reverse()
          .find((row) => row.startsWith('## ')) ?? '';
      const sections = placements.map(({ line }) => headingOf(line)).filter((heading) => !FAQ.test(heading));

      expect(new Set(sections).size).toBe(sections.length);
      expect(placements.filter(({ size }) => size === 'big').length).toBeLessThanOrEqual(1);
    },
  );

  it.each(shown)('$path: answers each mini in the paragraph under it', ({ text, placements }) => {
    const lines = text.split('\n');

    for (const { who, mood, endLine } of placements.filter((placement) => placement.size === 'mini')) {
      const after = (lines.slice(endLine + 1).find((row) => row.trim() !== '') ?? '#').trim();

      expect(NOT_AFTER.test(after), `${who} ${mood}: followed by "${after}"`).toBe(false);
      expect(after, `${who} ${mood}: answered`).toMatch(ANSWER);
    }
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
