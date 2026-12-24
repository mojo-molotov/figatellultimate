import { describe, expect, it } from 'vitest';

import { gridMove } from '../grid-navigation.js';

describe('gridMove', () => {
  // Five results in three columns: 0 1 2 / 3 4.
  it.each([
    ['down', -1, 0],
    ['down', 1, 4],
    ['down', 2, 4],
    ['down', 4, 'more'],
    ['up', 4, 1],
    ['up', 3, 0],
    ['up', 2, 'field'],
    ['up', -1, 'field'],
    ['next', -1, 0],
    ['next', 2, 3],
    ['next', 4, 4],
    ['previous', 3, 2],
    ['previous', 0, 'text'],
    ['previous', -1, 'text'],
  ] as const)('%s from result %i: %s @allure.label.tag:accessibility', (direction, index, move) => {
    expect(gridMove(direction, { index, columns: 3, count: 5 })).toBe(move);
  });
});
