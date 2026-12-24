// The `keepReadingPosition` transition table, row by row, on the pure engine.
import { describe, expect, it } from 'vitest';

import { backToFirstPage, defineFacetedCollection, keepReadingPosition, type SelectionState } from '../index.js';
import { engine, POSTS, type Post } from './scenario.js';

const url = (i: number): string => `/blog/news/sub/post-${String(i).padStart(2, '0')}`;
const at = (search: string): SelectionState => engine().read(search);

describe('transitions (keepReadingPosition)', () => {
  it('change sort: goes directly back to page 1 without reconciliation, forgetting any remembered page', () => {
    const before = at('?page=2');
    const { state, search } = engine().transition(before, { type: 'sort', sort: 'date-asc' });

    expect(state.page).toBe(1);
    expect(state.remembered).toBeUndefined();
    expect(search).toBe('?sort=date-asc');

    // With an active facet selection too: sort still resets straight to page 1 and drops remembered.
    const filtered = engine().transition(at('?page=3'), { type: 'toggle', facet: 'tags', value: 'release' }).state;

    expect(filtered.page).toBe(2);
    expect(filtered.remembered).toBe(3);
    const sorted = engine().transition(filtered, { type: 'sort', sort: 'date-asc' });

    expect(sorted.state.page).toBe(1);
    expect(sorted.state.remembered).toBeUndefined();
    expect(sorted.search).toBe('?tags=release&sort=date-asc');
  });

  it('add a value: same rule, on the new filtered and sorted list, and remember the page before the first selection', () => {
    // date-desc page 3 shows posts 1, 0; with tags=release (posts 10,9,7,6,4,3,1,0), post 1 is the 7th: page 2.
    const before = at('?page=3');

    expect(engine().view(before).keys[0]).toBe(url(1));
    const { state } = engine().transition(before, { type: 'toggle', facet: 'tags', value: 'release' });

    expect(state.facets['tags']).toEqual(['release']);
    expect(state.page).toBe(2);
    expect(state.remembered).toBe(3);
  });

  it('add a value whose list loses the first visible element: the page of the next one it still lists', () => {
    // date-asc page 3 starts with post 10 (gustave); with authors=arnaud (01, 03, … 11) it is gone, and post 11, next
    // and listed, is on page 2: never page 1, where the reader was not.
    const before = at('?sort=date-asc&page=3');

    expect(engine().view(before).keys[0]).toBe(url(10));
    const { state } = engine().transition(before, { type: 'toggle', facet: 'authors', value: 'arnaud' });

    expect(state.page).toBe(2);
    expect(engine().view(state).keys).toContain(url(11));
  });

  it.each([
    // Reading from post 20 on: filtered out, the next card listed is post 21, on the new list's page 3.
    ['the next card still listed', 20, Array.from({ length: 30 }, (_, i) => i).filter((i) => i !== 20), 21, 3],
    // Reading the last posts, every one from it on filtered out: the last card listed before it, its page.
    ['the card before it, when none after remains', 25, Array.from({ length: 22 }, (_, i) => i), 21, 3],
  ] as const)(
    'follows the reading position when the first card is filtered out: %s',
    (_, first, kept, followed, page) => {
      const previousOrder = Array.from({ length: 30 }, (_, i) => `post-${String(i)}`);
      const nextOrder = kept.map((i) => `post-${String(i)}`);

      const { page: chosen } = keepReadingPosition({
        before: { facets: { tags: ['bot'] }, sort: 'date-desc', page: 3 },
        after: { facets: { tags: ['bot', 'guide'] }, sort: 'date-desc', page: 3 },
        action: { type: 'toggle', facet: 'tags', value: 'guide' },
        previousKeys: previousOrder.slice(first, first + 5),
        previousOrder,
        nextOrder,
        perPage: 10,
      });

      // Precondition: the first card read is gone from the new list.
      expect(nextOrder).not.toContain(`post-${String(first)}`);
      expect(chosen).toBe(page);
      expect(Math.floor(nextOrder.indexOf(`post-${String(followed)}`) / 10) + 1).toBe(page);
    },
  );

  it('remove a value while others remain: keep the page if the old and new slices share an element', () => {
    // release+bot page 2 vs release alone page 2: they share elements, so the page is kept.
    const before = { ...at('?tags=release&tags=guide&page=2'), remembered: 1 };
    const { state } = engine().transition(before, { type: 'toggle', facet: 'tags', value: 'guide' });

    expect(state.facets['tags']).toEqual(['release']);
    const previous = engine().view(before).keys;
    const next = engine().view({ ...state }).keys;

    expect(next.some((key) => previous.includes(key))).toBe(true);
    expect(state.page).toBe(2);
    expect(state.remembered).toBe(1);
  });

  // The first card read moves to the page before: following it would leave a page that still shows some of the same cards.
  it.each([
    ['the same page, of a list with more pages', 2, 3, 2],
    ['the last page, of a list now shorter', 4, 15, 3],
  ])('remove a value while others remain: stays on %s', (_, page, gone, expected) => {
    const previousOrder = Array.from({ length: 40 }, (_, i) => `post-${String(i)}`);
    const previousKeys = previousOrder.slice((page - 1) * 10, page * 10);
    const nextOrder = previousOrder.slice(gone);

    // Precondition: the first card is on another page than the expected one.
    expect(Math.floor(nextOrder.indexOf(previousKeys[0] ?? '') / 10) + 1).toBe(expected - 1);

    expect(
      keepReadingPosition({
        before: { facets: { tags: ['bot', 'guide'] }, sort: 'date-desc', page },
        after: { facets: { tags: ['bot'] }, sort: 'date-desc', page },
        action: { type: 'toggle', facet: 'tags', value: 'guide' },
        previousKeys,
        previousOrder,
        nextOrder,
        perPage: 10,
      }).page,
    ).toBe(expected);
  });

  it('unchecking the last value or clearing one facet restores the page remembered before the first selection', () => {
    const selected = engine().transition(at('?page=3'), { type: 'toggle', facet: 'tags', value: 'bot' }).state;

    expect(selected.remembered).toBe(3);
    const unchecked = engine().transition(selected, { type: 'toggle', facet: 'tags', value: 'bot' });

    expect(unchecked.state.page).toBe(3);
    expect(unchecked.state.remembered).toBeUndefined();
    expect(unchecked.search).toBe('?page=3');

    const clearedOne = engine().transition(selected, { type: 'clear', facet: 'tags' });

    expect(clearedOne.state.page).toBe(3);
    expect(clearedOne.state.remembered).toBeUndefined();
    expect(clearedOne.search).toBe('?page=3');
  });

  it('resetting all filters at once (clear without facet) goes directly back to page 1', () => {
    const selected = engine().transition(at('?page=3'), { type: 'toggle', facet: 'tags', value: 'release' }).state;

    expect(selected.page).toBe(2);
    expect(selected.remembered).toBe(3);
    const { state, search } = engine().transition(selected, { type: 'clear' });

    expect(state.page).toBe(1);
    expect(state.remembered).toBeUndefined();
    expect(search).toBe('');
  });

  it('paginating during a selection forgets the remembered page; removing the last value then follows the removal rule', () => {
    const selected = engine().transition(at('?page=3'), { type: 'toggle', facet: 'tags', value: 'release' }).state;
    const paged = engine().transition(selected, { type: 'page', page: 1 }).state;

    expect(paged.remembered).toBeUndefined();
    // release page 1 starts with post 10; in the full list (date-desc) post 10 is on page 1.
    const { state } = engine().transition(paged, { type: 'toggle', facet: 'tags', value: 'release' });

    expect(state.page).toBe(1);
  });

  it('clamps a requested page, and writes page 1 as no parameter', () => {
    expect(engine().transition(at(''), { type: 'page', page: 99 }).state.page).toBe(3);
    expect(engine().transition(at('?page=2'), { type: 'page', page: 1 }).search).toBe('');
  });

  it('clears one facet only', () => {
    const before = at('?tags=bot&authors=gustave');
    const { state } = engine().transition(before, { type: 'clear', facet: 'authors' });

    expect(state.facets).toEqual({ tags: ['bot'], authors: [] });
  });

  it('accepts an injected strategy instead of the default one', () => {
    const alwaysFirst = defineFacetedCollection<Post>({
      items: POSTS,
      key: (post) => post.url,
      facets: { tags: { values: (post) => post.tags } },
      sorts: { 'date-desc': (a, b) => (a.date < b.date ? 1 : -1), 'date-asc': (a, b) => (a.date < b.date ? -1 : 1) },
      perPage: 5,
      reconcile: () => ({ page: 1 }),
    });

    const before = alwaysFirst.read('?page=2');

    expect(alwaysFirst.transition(before, { type: 'sort', sort: 'date-asc' }).state.page).toBe(1);
  });

  it('is pure: the input state is never mutated', () => {
    const before = at('?tags=bot');
    const snapshot = JSON.stringify(before);

    engine().transition(before, { type: 'toggle', facet: 'tags', value: 'guide' });
    expect(JSON.stringify(before)).toBe(snapshot);
  });
});

describe('backToFirstPage', () => {
  const first = engine(backToFirstPage);

  it.each([
    ['a sort', { type: 'sort', sort: 'date-asc' }],
    ['an added value', { type: 'toggle', facet: 'tags', value: 'release' }],
    ['a removed value', { type: 'toggle', facet: 'tags', value: 'guide' }],
    ['a clear', { type: 'clear' }],
  ] as const)('%s goes back to page 1, remembering nothing', (_, action) => {
    const before = first.read('?tags=release&tags=guide&page=2');

    // Precondition: not already on page 1, so that a no-op cannot pass.
    expect(before.page).toBe(2);
    const { state } = first.transition(before, action);

    expect(state.page).toBe(1);
    expect(state.remembered).toBeUndefined();
  });

  it('a page change goes to the page asked for, within bounds', () => {
    expect(first.transition(first.read(''), { type: 'page', page: 2 }).state.page).toBe(2);
    expect(first.transition(first.read(''), { type: 'page', page: 99 }).state.page).toBe(3);
  });

  it('keepReadingPosition stays the default', () => {
    // keepReadingPosition follows the first visible element when filtering (page 2), backToFirstPage goes to page 1.
    const before = at('?page=3');

    expect(engine().transition(before, { type: 'toggle', facet: 'tags', value: 'release' }).state.page).toBe(2);
    expect(first.transition(before, { type: 'toggle', facet: 'tags', value: 'release' }).state.page).toBe(1);
  });
});

describe('a page change, whatever the strategy', () => {
  it('goes to the page asked for, clamped: a strategy only decides filters and sorts', () => {
    // A strategy sending every transition to page 1 once sent a page change there too: the pagination went nowhere.
    const firstPage = engine(() => ({ page: 1 }));
    const before = firstPage.read('');

    expect(firstPage.transition(before, { type: 'page', page: 2 }).state.page).toBe(2);
    expect(firstPage.transition(before, { type: 'page', page: 99 }).search).toBe('?page=3');
    // Its filters still follow it.
    expect(firstPage.transition(firstPage.read('?page=2'), { type: 'sort', sort: 'date-asc' }).state.page).toBe(1);
  });
});
