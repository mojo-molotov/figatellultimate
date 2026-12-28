import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import {
  CARD_CHUNK,
  SPLIT_INDEX_AT,
  chunkOf,
  chunkPath,
  chunksOf,
  indexStrategyOf,
  ranksOf,
  termsOf,
} from '../index.js';

describe('indexStrategyOf', () => {
  it.each([
    [0, 'whole'],
    [SPLIT_INDEX_AT, 'whole'],
    [SPLIT_INDEX_AT + 1, 'split'],
    [10_000, 'split'],
  ] as const)('keeps a listing of %i items %s', (count, strategy) => {
    expect(indexStrategyOf(count)).toBe(strategy);
  });

  it('splits from the threshold an app gives', () => {
    expect([indexStrategyOf(51, 50), indexStrategyOf(50, 50)]).toEqual(['split', 'whole']);
  });
});

describe('ranksOf', () => {
  it('ranks items in the order a comparison gives, equals sharing their rank, the items left in place', () => {
    const titles = ['Ciel', 'abeille', 'Banane', 'abeille'];

    expect(ranksOf(titles, (a, b) => a.localeCompare(b, 'fr'))).toEqual([2, 0, 1, 0]);
  });

  it('sorts by the ranks exactly as by the comparison, whatever the items (a property)', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: -5, max: 5 })), (values) => {
        const ranks = ranksOf(values, (a, b) => a - b);
        const byValue = [...values.keys()].sort((a, b) => (values[a] ?? 0) - (values[b] ?? 0));
        const byRank = [...values.keys()].sort((a, b) => (ranks[a] ?? 0) - (ranks[b] ?? 0));

        expect(byRank.map((index) => values[index])).toEqual(byValue.map((index) => values[index]));
      }),
    );
  });
});

describe('the card chunks', () => {
  it('puts each position in its chunk, CARD_CHUNK positions each, named under cards/', () => {
    expect([chunkOf(0), chunkOf(CARD_CHUNK - 1), chunkOf(CARD_CHUNK), chunkOf(50, 10)]).toEqual([0, 0, 1, 5]);
    expect(chunkPath(3)).toEqual(['cards', '3']);
  });

  it('gives the chunks a view needs, once each and in order, without changing the positions (a property)', () => {
    fc.assert(
      fc.property(fc.array(fc.nat({ max: 500 })), fc.integer({ min: 1, max: 40 }), (positions, size) => {
        const input = [...positions];
        const chunks = chunksOf(input, size);

        expect(input).toEqual(positions);
        expect(chunks).toEqual(
          [...new Set(positions.map((position) => Math.floor(position / size)))].sort((a, b) => a - b),
        );
      }),
    );
  });
});

describe('termsOf', () => {
  it('gives every term once, sorted, and each item its terms as their numbers there', () => {
    const lists = [['tuba', 'harp'], [], ['harp']];
    const { terms, ids } = termsOf(lists);

    expect(terms).toEqual(['harp', 'tuba']);
    expect(ids).toEqual([[1, 0], [], [0]]);
    // Round trip: the numbers read back to the terms.
    expect(ids.map((list) => list.map((id) => terms[id]))).toEqual(lists);
  });
});
