/**
 * Geometry, memory and contents of the home page's deck of cards
 * (`examples/next/components/content/home-cards-state.ts` and `home-card-scenes-copy.ts`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

import { CARD_SCENES_COPY } from '../../examples/next/components/content/home-card-scenes-copy.ts';
import { landingOf, offsetOf, parseUnlocked, poseAt } from '../../examples/next/components/content/home-cards-state.ts';
import { DIALOGUE_IDS } from '../../examples/next/components/content/home-dialogue-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

/** A post's own fields: a translation leaves out those it shares with the French file. */
function frontmatterOf(file: string): Readonly<Record<string, unknown>> {
  const source = readFileSync(join(EXAMPLE_DIR, 'content', 'blog', `${file}.mdx`), 'utf8');
  const fields: unknown = parse(source.split('---\n')[1] ?? '');

  if (typeof fields !== 'object' || fields === null) throw new Error(`${file}.mdx has no frontmatter.`);

  return { ...fields };
}

describe('the home page’s deck of cards', () => {
  it('sees each card by its shortest way round, however far the deck has gone', () => {
    fc.assert(
      fc.property(fc.nat({ max: 7 }), fc.integer({ min: -40, max: 40 }), (index, place) => {
        const offset = offsetOf(index, place, 8);

        expect(Math.abs(offset)).toBeLessThanOrEqual(4);
        expect((((place + offset - index) % 8) + 8) % 8).toBe(0);
      }),
    );
  });

  it('parts two cards by more than a card before one passes in front of the other', () => {
    const leaving = poseAt(-0.5);
    const coming = poseAt(0.5);

    expect(coming.x - leaving.x).toBeGreaterThan(1);
    expect(poseAt(0.49).order).toBeGreaterThan(poseAt(-0.51).order);
    expect(poseAt(-0.49).order).toBeGreaterThan(poseAt(0.51).order);
  });

  it('moves without a jump, and hides a card before it comes round from the other side', () => {
    for (let offset = -4; offset < 4; offset += 0.01) {
      expect(Math.abs(poseAt(offset + 0.01).x - poseAt(offset).x)).toBeLessThan(0.03);
    }

    expect([poseAt(-4).opacity, poseAt(4).opacity]).toEqual([0, 0]);
  });

  it.each([
    ['a short drag, let go slowly', 2, 2.15, 0.1, 2],
    ['a drag past a fifth of the way', 2, 2.25, 0, 3],
    ['a flick to the next card', 2, 2.05, 2, 3],
    ['a flick to the previous card', 0, -0.05, -2, -1],
    ['a card thrown back where it was', 2, 2.15, -2, 2],
  ])('settles %s', (_, from, place, speed, landing) => {
    expect(landingOf(from, place, speed)).toBe(landing);
  });

  it('remembers only cards that exist, each once, in the order of the deck', () => {
    expect(parseUnlocked('')).toEqual([]);
    expect(parseUnlocked('prisuttu napoleon __proto__ figatellu prisuttu')).toEqual(['figatellu', 'prisuttu']);
    expect(parseUnlocked([...DIALOGUE_IDS].reverse().join(' '))).toEqual(DIALOGUE_IDS);
  });

  it('shows posts of this site, as their files give them', () => {
    for (const { file, cover, title, summary } of Object.values(CARD_SCENES_COPY.fr.posts)) {
      const post = frontmatterOf(file);

      expect(
        { cover: post['featuredPictureUrl'], title: post['title'], summary: post['metadescription'] },
        file,
      ).toEqual({ cover, title, summary });
      expect(existsSync(join(EXAMPLE_DIR, 'public', cover)), cover).toBe(true);
    }

    for (const [name, { file, cover, title, summary }] of Object.entries(CARD_SCENES_COPY.en.posts)) {
      const post = frontmatterOf(file.replace(/([^/]+)$/, 'en/$1'));

      expect({ title: post['title'], summary: post['metadescription'] }, file).toEqual({ title, summary });
      expect(Object.entries(CARD_SCENES_COPY.fr.posts).find(([key]) => key === name)?.[1]).toMatchObject({
        file,
        cover,
      });
    }
  });

  it('shows the table of the post it is taken from', () => {
    for (const locale of ['fr', 'en'] as const) {
      const { table, posts } = CARD_SCENES_COPY[locale];
      const file = locale === 'fr' ? posts.harvest.file : posts.harvest.file.replace(/([^/]+)$/, 'en/$1');

      const rows = readFileSync(join(EXAMPLE_DIR, 'content', 'blog', `${file}.mdx`), 'utf8')
        .split('\n')
        .filter((line) => line.startsWith('|') && !line.startsWith('| -'))
        .map((line) =>
          line
            .split('|')
            .slice(1, -1)
            .map((cell) => cell.trim()),
        );

      expect(rows).toEqual([table.head, ...table.rows]);
    }
  });
});
