/** The two faces of `#kit/lists`: a name in one only would be missing under Next or in a site's own tests. */
import { expect, it } from 'vitest';

import * as lazy from '../lazy-lists.js';
import * as lists from '../lists.js';

it('exports the same lists loaded at once and in their own scripts', () => {
  expect(Object.keys(lists).length).toBeGreaterThan(3);
  expect(Object.keys(lazy).sort()).toEqual(Object.keys(lists).sort());
});
