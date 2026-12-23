// @vitest-environment happy-dom
import { defineFacetedCollection, type Engine, type UrlAdapter } from '../../index.js';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createIndexLoader, usePagedCollection, type PagedSlice } from '../index.js';

interface Post {
  readonly url: string;
  readonly date: string;
  readonly tags: readonly string[];
}

// 12 posts, five a page: three pages. Only the last ones carry `harp`, absent from the first page's slice.
const POSTS: readonly Post[] = Array.from({ length: 12 }, (_, i) => ({
  url: `/p/${String(i).padStart(2, '0')}`,
  date: `2026-10-${String(30 - i).padStart(2, '0')}`,
  tags: i >= 10 ? ['harp'] : ['bot'],
}));

const engineOf = (items: readonly Post[], params?: { readonly page: string }): Engine<Post> =>
  defineFacetedCollection<Post>({
    items,
    key: (post) => post.url,
    facets: { tags: { values: (post) => post.tags } },
    sorts: { 'date-desc': (a, b) => (a.date < b.date ? 1 : -1), 'date-asc': (a, b) => (a.date < b.date ? -1 : 1) },
    perPage: 5,
    ...(params === undefined ? {} : { params }),
  });

const SLICE = POSTS.slice(0, 5);
const PAGED: PagedSlice = { page: 1, pages: 3, total: 12 };

/** An index as the server writes it: every post, and whatever else the app adds (its cards). */
interface Index {
  readonly items: readonly Post[];
  readonly cards: Readonly<Record<string, string>>;
}

const INDEX: Index = { items: POSTS, cards: Object.fromEntries(POSTS.map((post) => [post.url, `card ${post.url}`])) };

/** The hook over an in-memory URL: `navigated` records each navigation, `load` counts the index's fetches. */
function setup(search: string, options: { readonly paged?: PagedSlice; readonly fail?: boolean } = {}) {
  const navigated: { readonly search: string; readonly mode: string }[] = [];
  const prefetched: string[] = [];
  let resolve: (index: Index) => void = () => undefined;
  let reject: (error: Error) => void = () => undefined;

  const load = vi.fn(
    () =>
      new Promise<Index>((res, rej) => {
        resolve = res;
        reject = rej;
      }),
  );

  const at = { search };

  const url = (): UrlAdapter => ({
    search: at.search,
    navigate(next, { mode }) {
      navigated.push({ search: next, mode });
      at.search = next;
    },
    prefetch(next) {
      prefetched.push(next);
    },
  });

  const hook = renderHook(
    ({ adapter }: { readonly adapter: UrlAdapter }) =>
      usePagedCollection({
        engine: engineOf,
        items: options.paged === undefined ? POSTS : SLICE,
        paged: options.paged,
        load,
        url: adapter,
      }),
    { initialProps: { adapter: url() } },
  );

  return {
    ...hook,
    navigated,
    prefetched,
    load,
    /** The URL changed: the hook reads it again, as a router would make it. */
    follow: () => {
      hook.rerender({ adapter: url() });
    },
    arrive: async (index: Index = INDEX) => {
      await act(async () => {
        resolve(index);
        await Promise.resolve();
      });
    },
    fail: async () => {
      await act(async () => {
        reject(new Error('offline'));
        await Promise.resolve();
      });
    },
  };
}

describe('usePagedCollection', () => {
  it('with every item at hand, computes every view at once and never loads', () => {
    const { result, load } = setup('?tags=harp');

    expect(result.current.binding.view.keys).toEqual(['/p/10', '/p/11']);
    expect(load).not.toHaveBeenCalled();
  });

  it("shows the page's own slice, its pages and its total from the server, without loading", () => {
    const { result, load } = setup('', { paged: PAGED });

    expect(result.current.binding.view).toMatchObject({ keys: SLICE.map((post) => post.url), total: 12, pages: 3 });
    expect(result.current.index).toBeUndefined();
    expect(load).not.toHaveBeenCalled();
  });

  it("takes a stranger's parameter for no selection: the page the address names, the index never loaded", () => {
    const { result, load, navigated } = setup('?fbclid=a&page=2', { paged: { page: 2, pages: 3, total: 12 } });

    expect(result.current.binding.state.page).toBe(2);
    expect(result.current.binding.view.keys).toEqual(SLICE.map((post) => post.url));
    expect(load).not.toHaveBeenCalled();
    expect(navigated).toEqual([]);
  });

  it("reads its engine's own page parameter: a default page, never a selection loading the index", () => {
    const load = vi.fn(() => Promise.resolve(INDEX));

    const { result } = renderHook(() =>
      usePagedCollection({
        engine: (items: readonly Post[]) => engineOf(items, { page: 'p' }),
        items: SLICE,
        paged: { page: 2, pages: 3, total: 12 },
        load,
        url: { search: '?p=2', navigate: () => undefined },
      }),
    );

    expect(result.current.binding.state.page).toBe(2);
    expect(load).not.toHaveBeenCalled();
  });

  it('reaches another default page by the URL alone, the index never loaded', () => {
    const { result, navigated, load } = setup('', { paged: PAGED });

    act(() => {
      result.current.binding.dispatch({ type: 'page', page: 3 });
    });
    expect(navigated).toEqual([{ search: '?page=3', mode: 'push' }]);
    expect(load).not.toHaveBeenCalled();
  });

  it('loads a default page ahead by its URL alone, a selection asking for nothing but the index', () => {
    const { result, prefetched, load } = setup('', { paged: PAGED });

    result.current.binding.prefetchFor({ type: 'page', page: 3 });
    result.current.binding.prefetchFor({ type: 'toggle', facet: 'tags', value: 'harp' });
    expect(prefetched).toEqual(['?page=3']);
    expect(load).not.toHaveBeenCalled();
  });

  it('loads the index for a selection in the URL, even of a term the slice lacks, then shows it', async () => {
    const { result, load, arrive } = setup('?tags=harp', { paged: PAGED });

    // Precondition: no post of the slice has the term.
    expect(SLICE.some((post) => post.tags.includes('harp'))).toBe(false);
    expect(load).toHaveBeenCalledTimes(1);
    // While it loads: no card of the unselected list, and no page of it to reach.
    expect(result.current.binding.view).toMatchObject({ keys: [], pages: 1 });
    await arrive();
    expect(result.current.binding.view.keys).toEqual(['/p/10', '/p/11']);
    expect(result.current.index?.cards['/p/10']).toBe('card /p/10');
  });

  it('keeps a filter chosen before the index, and applies it once the index is here', async () => {
    const { result, navigated, load, arrive, follow } = setup('', { paged: PAGED });

    act(() => {
      result.current.binding.dispatch({ type: 'toggle', facet: 'tags', value: 'harp' });
    });
    expect(load).toHaveBeenCalledTimes(1);
    expect(navigated).toEqual([]);
    await arrive();
    expect(navigated).toEqual([{ search: '?tags=harp', mode: 'replace' }]);
    follow();
    expect(result.current.binding.view.keys).toEqual(['/p/10', '/p/11']);
  });

  it('prefetches once, as the reader heads for a filter', async () => {
    const { result, load, arrive } = setup('', { paged: PAGED });

    act(() => {
      result.current.prefetch();
      result.current.prefetch();
    });
    expect(load).toHaveBeenCalledTimes(1);
    await arrive();
    act(() => {
      result.current.prefetch();
    });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it.each(['rejects', 'throws at once'])(
    'returns a load that %s as a value, and loads again on the next prefetch',
    async (how) => {
      const { result, load, fail } = setup('', { paged: PAGED });

      if (how === 'throws at once')
        load.mockImplementationOnce(() => {
          throw new Error('offline');
        });

      act(() => {
        result.current.prefetch();
      });

      if (how === 'rejects') await fail();

      expect(result.current.error).toBeInstanceOf(Error);
      // The page's slice stays: a failed index never empties the list.
      expect(result.current.binding.view.keys).toEqual(SLICE.map((post) => post.url));
      act(() => {
        result.current.prefetch();
      });
      expect(load).toHaveBeenCalledTimes(2);
    },
  );

  it('keeps a filter through a failed index, and applies it once a retry loads the index', async () => {
    const { result, navigated, fail, arrive } = setup('', { paged: PAGED });

    act(() => {
      result.current.binding.dispatch({ type: 'toggle', facet: 'tags', value: 'harp' });
    });
    await fail();
    expect([result.current.error, navigated]).toEqual([expect.any(Error), []]);
    act(() => {
      result.current.prefetch();
    });
    expect(result.current.error).toBeUndefined();
    await arrive();

    expect(navigated).toEqual([{ search: '?tags=harp', mode: 'replace' }]);
  });
});

describe('createIndexLoader', () => {
  const response = (body: unknown, status = 200) =>
    Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

  it('fetches each URL once, its body checked by the parser', async () => {
    const fetch = vi.fn(() => response({ items: [1, 2] }));

    const parse = vi.fn((json: unknown) => {
      if (typeof json !== 'object' || json === null || !('items' in json)) throw new TypeError('no items');

      return json;
    });

    const load = createIndexLoader(parse, { fetch });

    expect(await load('/listing/a')).toEqual({ items: [1, 2] });
    expect(await load('/listing/a')).toEqual({ items: [1, 2] });
    await load('/listing/b');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(parse).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['answers an error status', () => response({}, 404), /404/],
    ['does not match the parser', () => response({ nothing: true }), /no items/],
  ])('rejects an index that %s, and fetches it again next time', async (_, answer, message) => {
    const fetch = vi.fn(answer);

    const load = createIndexLoader(
      (json: unknown) => {
        if (typeof json !== 'object' || json === null || !('items' in json)) throw new TypeError('no items');

        return json;
      },
      { fetch },
    );

    await expect(load('/listing/a')).rejects.toThrow(message);
    await expect(load('/listing/a')).rejects.toThrow(message);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('usePagedCollection: batches', () => {
  // 60 posts, five a page: twelve pages; batches of five pages (1–5, 6–10, 11–12).
  const MANY: readonly Post[] = Array.from({ length: 60 }, (_, i) => ({
    url: `/m/${String(i).padStart(2, '0')}`,
    date: `2026-${String(12 - Math.floor(i / 28)).padStart(2, '0')}-${String(28 - (i % 28)).padStart(2, '0')}`,
    tags: ['bot'],
  }));

  const keysOf = (from: number, to: number): string[] => MANY.slice((from - 1) * 5, to * 5).map((post) => post.url);

  /** A listing on a page, its batches loaded by a recorder; the address as an in-memory URL. */
  function batched(
    page: number,
    options: {
      readonly batches?: boolean;
      readonly index?: boolean;
      readonly search?: string;
      readonly offline?: () => boolean;
    } = {},
  ) {
    const navigated: { readonly search: string; readonly mode: string; readonly local: boolean }[] = [];
    const prefetched: string[] = [];
    const asked: number[] = [];
    const at = { search: options.search ?? (page === 1 ? '' : `?page=${String(page)}`) };

    const url = (): UrlAdapter => ({
      search: at.search,
      navigate(next, { mode, local }) {
        navigated.push({ search: next, mode, local: local === true });
        at.search = next;
      },
      prefetch(next) {
        prefetched.push(next);
      },
    });

    const batches = {
      size: 5,
      load: (from: number) => {
        asked.push(from);

        if (options.offline?.() === true) return Promise.reject(new Error('offline'));

        return Promise.resolve({ keys: keysOf(from, Math.min(12, from + 4)) });
      },
    };

    const load = (): Promise<{ readonly items: readonly Post[] }> => Promise.resolve({ items: MANY });

    const hook = renderHook(
      ({ adapter }: { readonly adapter: UrlAdapter }) =>
        usePagedCollection({
          engine: engineOf,
          items: MANY.slice((page - 1) * 5, page * 5),
          paged: { page, pages: 12, total: 60, perPage: 5 },
          ...(options.index === false ? {} : { load }),
          url: adapter,
          ...(options.batches === false ? {} : { batches }),
        }),
      { initialProps: { adapter: url() } },
    );

    return {
      ...hook,
      navigated,
      prefetched,
      asked,
      follow: () => {
        hook.rerender({ adapter: url() });
      },
      /** Idle, then the batches' answers. */
      settle: async () => {
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 300));
        });
      },
    };
  }

  it('without an index, shows its pages from its batches, a selection in the URL read as the default view', async () => {
    // A folder of folders: nothing to filter, so no index; a query it never writes changes nothing.
    const { result, navigated, settle, follow } = batched(2, { index: false, search: '?page=2&tags=harp' });

    expect(result.current.binding.view).toMatchObject({ keys: keysOf(2, 2), pages: 12 });
    await settle();
    act(() => {
      result.current.binding.dispatch({ type: 'page', page: 3 });
    });
    expect(navigated).toEqual([{ search: '?page=3', mode: 'push', local: true }]);
    follow();
    expect(result.current.binding.view.keys).toEqual(keysOf(3, 3));
    expect(result.current.index).toBeUndefined();
    // Page 3 nears batch 1's end: batch 6 arrives before the test ends, never after it.
    await settle();
  });

  it('loads the current page’s batch on idle, and nothing more away from its edges', async () => {
    const { asked, settle } = batched(2);

    expect(asked).toEqual([]);
    await settle();
    expect(asked).toEqual([1]);
  });

  it('shows a page its batch holds without the server: only the address moves, its keys from the batch', async () => {
    const { result, navigated, settle, follow } = batched(2);

    await settle();
    act(() => {
      result.current.binding.dispatch({ type: 'page', page: 3 });
    });
    expect(navigated).toEqual([{ search: '?page=3', mode: 'push', local: true }]);
    follow();
    expect(result.current.binding.state.page).toBe(3);
    expect(result.current.binding.view.keys).toEqual(keysOf(3, 3));
    // Page 3 nears batch 1's end: batch 6 arrives before the test ends, never after it.
    await settle();
  });

  it('reaches a page no loaded batch holds through the server, as without batches', async () => {
    const { result, navigated, settle } = batched(2);

    await settle();
    act(() => {
      result.current.binding.dispatch({ type: 'page', page: 9 });
    });
    expect(navigated).toEqual([{ search: '?page=9', mode: 'push', local: false }]);
  });

  it('leaves a failed batch’s pages to the server, and asks for it again as the reader moves on', async () => {
    let offline = true;
    const { result, asked, navigated, settle, follow } = batched(2, { offline: () => offline });

    await settle();
    act(() => {
      result.current.binding.dispatch({ type: 'page', page: 3 });
    });
    expect(navigated).toEqual([{ search: '?page=3', mode: 'push', local: false }]);

    offline = false;
    follow();
    await settle();

    expect(asked.filter((from) => from === 1)).toHaveLength(2);
    expect(result.current.binding.view.keys).toEqual(keysOf(3, 3));
  });

  it('loads the next batch as the reader nears the edge, and loads ahead no page a batch holds', async () => {
    const { result, asked, prefetched, settle, follow } = batched(2);

    await settle();
    act(() => {
      result.current.binding.dispatch({ type: 'page', page: 3 });
    });
    follow();
    await settle();
    // Page 3, within three pages of batch 1's end (5): batch 6 too.
    expect(asked).toEqual([1, 6]);
    prefetched.length = 0;
    result.current.binding.prefetchFor({ type: 'page', page: 7 });
    result.current.binding.prefetchFor({ type: 'page', page: 12 });
    // Page 7 is in a loaded batch: nothing to load ahead; page 12 is not: its prerendered page.
    expect(prefetched).toEqual(['?page=12']);
  });

  it('loads at once the batch of an address its props do not hold, and shows that page from it', async () => {
    const { result, asked, rerender, navigated } = batched(2);

    const restored: UrlAdapter = {
      search: '?page=4',
      navigate: (next, { mode }) => navigated.push({ search: next, mode, local: false }),
    };

    // Back on a history entry whose address is page 4, its props still page 2's (as Next restores a tree): no idle wait.
    rerender({ adapter: restored });
    // Its batch, and the next one, page 4 being within three pages of its end.
    expect(asked).toEqual([1, 6]);
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.binding.view.keys).toEqual(keysOf(4, 4));
    expect(navigated).toEqual([]);
  });

  it('clamps an out-of-range address to the last page instead of requesting a missing route', async () => {
    const { result, asked, navigated, settle } = batched(2, { search: '?page=999' });

    expect(result.current.binding.state.page).toBe(12);
    expect(navigated).toEqual([{ search: '?page=12', mode: 'replace', local: false }]);
    await settle();
    expect(asked).toEqual([11, 6]);
    expect(result.current.binding.view.keys).toEqual(keysOf(12, 12));
  });

  it('shows every page here once the whole index is at hand, a filter having loaded it', async () => {
    const { result, navigated, settle } = batched(2);

    act(() => {
      result.current.prefetch();
    });
    await settle();
    // Precondition: the index is here.
    expect(result.current.index?.items).toHaveLength(60);
    act(() => {
      result.current.binding.dispatch({ type: 'page', page: 11 });
    });
    expect(navigated).toEqual([{ search: '?page=11', mode: 'push', local: true }]);
  });

  it('without batches, takes back to the server an address its props do not hold', () => {
    const { navigated, rerender } = batched(2, { batches: false });

    const moved: UrlAdapter = {
      search: '?page=4',
      navigate: (next, { mode }) => navigated.push({ search: next, mode, local: false }),
    };

    rerender({ adapter: moved });
    expect(navigated).toEqual([{ search: '?page=4', mode: 'replace', local: false }]);
  });

  it('does not strip active filters when an out-of-range page arrives before the index loads', async () => {
    const { result, navigated, load, arrive } = setup('?tags=harp&page=999', { paged: PAGED });

    expect(load).toHaveBeenCalledTimes(1);
    expect(navigated).toEqual([]);
    await arrive();
    expect(navigated).toEqual([]);
    expect(result.current.binding.state.facets['tags']).toEqual(['harp']);
    expect(result.current.binding.view.keys).toEqual(['/p/10', '/p/11']);
  });

  it('resets cached index and batches when the loader changes, without resetting on a new batches wrapper identity', async () => {
    const batchLoad = vi.fn(() => Promise.resolve({ keys: ['/p/00'] }));
    const firstLoad = vi.fn(() => Promise.resolve(INDEX));
    const secondLoad = vi.fn(() => Promise.resolve({ items: SLICE, cards: {} }));
    const url: UrlAdapter = { search: '', navigate: () => undefined };

    const { result, rerender } = renderHook(
      ({
        load,
        batches,
      }: {
        readonly load: () => Promise<Index>;
        readonly batches: { readonly load: typeof batchLoad; readonly size: number };
      }) =>
        usePagedCollection({
          engine: engineOf,
          items: SLICE,
          paged: { ...PAGED, perPage: 5 },
          load,
          batches,
          url,
        }),
      { initialProps: { load: firstLoad, batches: { load: batchLoad, size: 5 } } },
    );

    act(() => {
      result.current.prefetch();
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.index).toBe(INDEX);

    // Same functions in a fresh wrapper object: must NOT drop the loaded index.
    rerender({ load: firstLoad, batches: { load: batchLoad, size: 5 } });
    expect(result.current.index).toBe(INDEX);

    // Different loader: resets the cached index.
    rerender({ load: secondLoad, batches: { load: batchLoad, size: 5 } });
    expect(result.current.index).toBeUndefined();
  });

  it.each(['answers', 'fails'])('ignores the index and the batch of a listing left before it %s', async (ending) => {
    const url: UrlAdapter = { search: '?page=2', navigate: () => undefined };
    const late: (() => void)[] = [];

    const slow = <T,>(value: T) =>
      vi.fn(
        () =>
          new Promise<T>((resolve, reject) => {
            late.push(() => {
              if (ending === 'answers') resolve(value);
              else reject(new Error('offline'));
            });
          }),
      );

    const listing = { load: slow(INDEX), batches: { load: slow({ keys: POSTS.map((post) => post.url) }), size: 5 } };
    const next = { load: slow(INDEX), batches: { load: slow({ keys: [] }), size: 5 } };

    const { result, rerender } = renderHook(
      ({ load, batches }: typeof listing | typeof next) =>
        usePagedCollection({ engine: engineOf, items: SLICE, paged: { ...PAGED, perPage: 5 }, load, batches, url }),
      { initialProps: listing },
    );

    act(() => {
      result.current.prefetch();
    });

    // Precondition: both were asked for, and neither has answered.
    expect([listing.load.mock.calls.length, listing.batches.load.mock.calls.length]).toEqual([1, 1]);
    const asked = late.splice(0);

    rerender(next);
    const before = result.current.binding.view.keys;

    await act(async () => {
      for (const end of asked) end();

      await Promise.resolve();
    });

    expect([result.current.index, result.current.error]).toEqual([undefined, undefined]);
    expect(result.current.binding.view.keys).toEqual(before);
    expect(before).not.toContain('/p/05');
  });
});
