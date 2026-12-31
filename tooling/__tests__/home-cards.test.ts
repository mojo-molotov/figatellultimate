/**
 * Geometry, memory and contents of the home page's deck of cards
 * (`examples/next/components/content/home-cards-state.ts` and `home-card-scenes-copy.ts`).
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { CARD_SCENES_COPY } from '../../examples/next/components/content/home-card-scenes-copy.ts';
import {
  CARD_STEP,
  cardGivenBy,
  dealMs,
  HOME_CARDS,
  landingOf,
  offsetOf,
  parseUnlocked,
  PILE_STEP,
  pileAt,
  poseAt,
} from '../../examples/next/components/content/home-cards-state.ts';
import { DIALOGUE_IDS } from '../../examples/next/components/content/home-dialogue-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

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

  it('slides in a straight row at the pace of the drag, no card over another', () => {
    fc.assert(
      fc.property(fc.double({ min: -3, max: 3, noNaN: true }), (offset) => {
        const [card, next] = [poseAt(offset), poseAt(offset + 1)];

        expect(card.x).toBeCloseTo(offset * CARD_STEP, 10);
        expect(next.x - next.scale / 2).toBeGreaterThan(card.x + card.scale / 2);
      }),
    );
  });

  it('settles a card let go sooner than it brings a new one', () => {
    expect(dealMs(0.2)).toBeLessThan(dealMs(1));
    expect(dealMs(-0.8)).toBeLessThanOrEqual(300);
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
    expect(parseUnlocked('fiadone-bonus fiadone')).toEqual(['fiadone', 'fiadone-bonus']);
    expect(parseUnlocked([...DIALOGUE_IDS].reverse().join(' '))).toEqual(DIALOGUE_IDS);
  });

  it('slides the front card of the pile off the next ones, which never change order', () => {
    for (let place = 0; place <= 1; place += 0.05) {
      const orders = [0, 1, 2, 3].map((index) => pileAt(index - place).order);

      expect(orders).toEqual([...orders].sort((one, other) => other - one));
      expect(orders[0]).toBeGreaterThan(orders[1] ?? 0);
      expect(pileAt(-place).x).toBeCloseTo(-place * PILE_STEP);
      expect(pileAt(1 - place).x).toBeLessThan(0.1);
    }

    expect([pileAt(-1).opacity, pileAt(3).opacity]).toEqual([0, 0]);
  });

  it('holds two cards per character, both given by its last two lines', () => {
    const given = DIALOGUE_IDS.flatMap((id) => [3, 2, 1, 0].map((left) => cardGivenBy(id, left)));

    expect(given.slice(0, 4)).toEqual([null, null, 'figatellu', 'figatellu-bonus']);
    expect(new Set(given.filter((id) => id !== null))).toEqual(new Set(HOME_CARDS.map(({ id }) => id)));
  });

  it('shows posts a visitor understands, not the placeholders of this site’s blog', () => {
    const { fr, en } = CARD_SCENES_COPY;

    expect(JSON.stringify([fr, en])).not.toMatch(/corsicamon|maquis|figatell|châtaign|chestnut|kvas|sieste|\bnaps?\b/i);

    for (const [name, { cover }] of Object.entries(fr.posts)) {
      expect(existsSync(join(EXAMPLE_DIR, 'public', cover)), cover).toBe(true);
      expect(Object.entries(en.posts).find(([key]) => key === name)?.[1].cover).toBe(cover);
    }
  });

  it('fills every cell of its table', () => {
    for (const { table } of Object.values(CARD_SCENES_COPY)) {
      for (const row of table.rows) expect(row).toHaveLength(table.head.length);
    }
  });
});
