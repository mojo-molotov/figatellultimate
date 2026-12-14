/**
 * Where an arrow key leads among results laid out in a grid, pure: the search box reads the layout and moves the focus.
 *
 * Invariants, checked by `grid-navigation.test.ts`:
 *     - A move never leaves the results but for the field above them, and "see more" below.
 */

/** An arrow's direction, in reading order: `next` is the left arrow in a right-to-left script. */
export type GridDirection = 'down' | 'up' | 'next' | 'previous';

/** The result to select, by index; else back to the field, down to "see more", or left to the text's own caret. */
export type GridMove = number | 'field' | 'more' | 'text';

/**
 * The result an arrow key selects.
 *
 * @param direction - The arrow, in reading order.
 * @param grid - The selected result's index (-1 for none), the columns, and how many results there are (one at least).
 * @returns The move.
 *
 * @example
 * gridMove('down', { index: 1, columns: 3, count: 5 }); // 4
 */
export function gridMove(
  direction: GridDirection,
  grid: { readonly index: number; readonly columns: number; readonly count: number },
): GridMove {
  const { index, columns, count } = grid;
  const last = count - 1;

  switch (direction) {
    case 'down': {
      if (index === -1) return 0;

      if (index + columns <= last) return index + columns;

      // Nothing right below, on a shorter last row: its last result.
      return Math.floor(index / columns) < Math.floor(last / columns) ? last : 'more';
    }
    case 'up':
      return index < columns ? 'field' : index - columns;
    case 'next':
      return Math.min(last, index + 1);
    case 'previous':
      return index <= 0 ? 'text' : index - 1;
  }
}
