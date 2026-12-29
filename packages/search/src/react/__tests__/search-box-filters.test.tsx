// @vitest-environment happy-dom
import { PAGEFIND_SORT_KEYS } from '@figatellultimate/core';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { createSearch, type Search } from '../../index.js';
import { SearchBox } from '../index.js';
import { type Collection, pagefind, LABELS, renderBox, status, mockMobileViewport } from './search-box-harness.js';

describe('SearchBox: collection filters', () => {
  it('keyboard: on mobile, the collections are one Tab stop, ← → move between them, Space toggles @allure.label.tag:accessibility', async () => {
    mockMobileViewport();
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    const group = screen.getByRole('toolbar', { name: '«collections»' });
    const [pages, blog] = within(group).getAllByRole('button');

    await user.tab();
    expect(document.activeElement).toBe(pages);
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(blog);
    await user.keyboard(' ');
    expect(blog?.getAttribute('aria-pressed')).toBe('true');
    await waitFor(() => {
      expect(status()).toBe('«4 trouvés»');
    });
    // One Tab stop: Tab leaves the group.
    await user.tab();
    expect(group.contains(document.activeElement)).toBe(false);
  });

  it('keyboard: in a right-to-left locale on mobile, ← moves forward in the collections @allure.label.tag:accessibility', async () => {
    mockMobileViewport();
    const { user, field } = renderBox({ dir: 'rtl' });

    await user.type(field(), 'chevaux');
    const [pages, blog] = within(screen.getByRole('toolbar', { name: '«collections»' })).getAllByRole('button');

    await user.tab();
    expect(document.activeElement).toBe(pages);
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(blog);
  });

  it('without a filter, offers no collection toggles', () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(pagefind),
    });

    render(<SearchBox search={search} labels={LABELS} />);
    expect(screen.queryByRole('toolbar')).toBeNull();
    expect(document.querySelector('[data-slot="search-box-collections"]')).toBeNull();
  });

  it('supports multi-select scope filter toggles (single scope, multiple combined, and none)', async () => {
    const queries: unknown[] = [];

    const scopedPagefind = {
      search: (_term: string, options?: { readonly filters?: unknown }) => {
        queries.push(options?.filters);

        return Promise.resolve({ results: [] });
      },
    };

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(scopedPagefind),
    });

    const user = userEvent.setup();

    render(
      <SearchBox
        search={search}
        labels={LABELS}
        filter={{
          label: 'Filtrer par section',
          scopes: [
            { value: 'docs', label: 'Documentation' },
            { value: 'blog', label: 'Blog' },
          ],
        }}
      />,
    );

    await user.type(screen.getByRole('combobox'), 'guide');
    await waitFor(() => {
      expect(queries.length).toBeGreaterThan(0);
      expect(queries.at(-1)).toBeUndefined();
    });

    // On desktop, the filter opens a multi-select checkbox menu that stays open while toggling options.
    const trigger = screen.getByRole('button', { name: 'Filtrer par section' });

    await user.click(trigger);
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Documentation' }));
    await waitFor(() => {
      expect(queries.at(-1)).toEqual({ scope: { any: ['docs'] } });
    });
    expect(trigger.hasAttribute('data-active')).toBe(true);
    expect(trigger.querySelector('[data-slot="search-box-filter-value"]')?.textContent).toBe('Documentation');

    // Menu stays open so a second scope can be combined without reopening.
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Blog' }));
    await waitFor(() => {
      expect(queries.at(-1)).toEqual({ scope: { any: ['docs', 'blog'] } });
    });
    expect(trigger.querySelector('[data-slot="search-box-filter-count"]')?.textContent).toBe('2');

    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Documentation' }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Blog' }));
    await waitFor(() => {
      expect(queries.at(-1)).toBeUndefined();
    });
    expect(trigger.hasAttribute('data-active')).toBe(false);
  });

  it('starts from the options and the sort it is given, with an empty field, and lets the reader change them', async () => {
    const user = userEvent.setup();
    const queries: unknown[] = [];

    const search = createSearch<'pages' | 'blog'>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () =>
        Promise.resolve({
          search: (_term: string, options?: { readonly filters?: unknown; readonly sort?: unknown }) => {
            queries.push([options?.filters, options?.sort]);

            return Promise.resolve({ results: [] });
          },
        }),
    });

    render(
      <SearchBox
        search={search}
        labels={LABELS}
        filter={{
          label: 'Filtrer',
          scopes: [
            { value: 'docs', label: 'Documentation' },
            { value: 'blog', label: 'Blog' },
          ],
        }}
        sort={{ sorts: ['relevance', 'date-desc'], labels: { trigger: 'Trier', sort: (sort) => sort } }}
        initial={{ filter: ['docs', 'gone'], sort: 'date-desc' }}
      />,
    );

    const field = screen.getByRole('combobox', { name: LABELS.input });

    expect(field).toHaveProperty('value', '');
    expect(document.querySelector('[data-slot="search-box-filter-value"]')?.textContent).toBe('Documentation');
    expect(document.querySelector('[data-slot="search-box-filter-count"]')).toBeNull();

    await user.type(field, 'mot');
    await waitFor(() => {
      expect(queries.at(-1)).toEqual([{ scope: { any: ['docs'] } }, { [PAGEFIND_SORT_KEYS.newest]: 'desc' }]);
    });

    await user.click(screen.getByRole('button', { name: /Documentation/ }));
    await user.click(await screen.findByRole('menuitemcheckbox', { name: 'Documentation' }));
    await waitFor(() => {
      expect(JSON.stringify(queries.at(-1))).not.toContain('docs');
    });
  });

  it('supports multi-select scope filter toggles on mobile', async () => {
    mockMobileViewport();
    const queries: unknown[] = [];

    const scopedPagefind = {
      search: (_term: string, options?: { filters?: unknown }) => {
        queries.push(options?.filters);

        return Promise.resolve({ results: [] });
      },
    };

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(scopedPagefind),
    });

    const user = userEvent.setup();

    render(
      <SearchBox
        search={search}
        labels={LABELS}
        filter={{
          label: 'Filtrer par section',
          scopes: [
            { value: 'docs', label: 'Documentation' },
            { value: 'blog', label: 'Blog' },
          ],
        }}
      />,
    );

    await user.type(screen.getByRole('combobox'), 'guide');
    await waitFor(() => {
      expect(queries.length).toBeGreaterThan(0);
      expect(queries.at(-1)).toBeUndefined();
    });

    await user.click(screen.getByRole('button', { name: 'Documentation' }));
    await waitFor(() => {
      expect(queries.at(-1)).toEqual({ scope: { any: ['docs'] } });
    });

    await user.click(screen.getByRole('button', { name: 'Blog' }));
    await waitFor(() => {
      expect(queries.at(-1)).toEqual({ scope: { any: ['docs', 'blog'] } });
    });

    await user.click(screen.getByRole('button', { name: 'Documentation' }));
    await user.click(screen.getByRole('button', { name: 'Blog' }));
    await waitFor(() => {
      expect(queries.at(-1)).toBeUndefined();
    });
  });

  it('shows searching on an initial query, then keeps the settled count steady across filter toggles', async () => {
    const pending: ((page: {
      readonly status: 'done';
      readonly total: number;
      readonly results: readonly {
        readonly url: string;
        readonly title: string;
        readonly excerpt: string;
        readonly collection: Collection;
        readonly meta: Readonly<Record<string, string>>;
      }[];
      readonly more: undefined;
    }) => void)[] = [];

    const controlled: Search<Collection> = {
      minLength: 1,
      preload: () => Promise.resolve(),
      query: () =>
        new Promise((resolve) => {
          pending.push(resolve);
        }),
    };

    const user = userEvent.setup();

    render(
      <SearchBox
        search={controlled}
        labels={LABELS}
        filter={{
          label: '«sections»',
          scopes: [
            { value: 'docs', label: '«Docs»' },
            { value: 'blog', label: '«Blog»' },
          ],
        }}
      />,
    );

    // Initial search (no settled results yet): status announces searching.
    await user.type(screen.getByRole('combobox'), 'corse');
    expect(pending.length).toBeGreaterThan(0);
    expect(status()).toBe('«recherche»');
    expect(screen.getByRole('status').getAttribute('data-status')).toBe('searching');

    act(() => {
      pending.at(-1)?.({
        status: 'done',
        total: 12,
        results: [{ url: '/blog/a', title: 'A', excerpt: 'a', collection: 'blog', meta: {} }],
        more: undefined,
      });
    });

    await waitFor(() => {
      expect(status()).toBe('«12 trouvés»');
    });

    // Toggling "Blog" refreshes an already-settled search: the counter keeps showing 12 (never flashes «recherche»),
    // while the root carries data-status="searching" for the spinner.
    await user.click(screen.getByRole('button', { name: '«sections»' }));
    await user.click(await screen.findByRole('menuitemcheckbox', { name: '«Blog»' }));
    expect(status()).toBe('«12 trouvés»');
    expect(screen.getByRole('status').getAttribute('data-status')).toBe('done');
    expect(document.querySelector('[data-slot="search-box"]')?.getAttribute('data-status')).toBe('searching');

    // Settling to 0 results transitions directly from 12 to 0.
    act(() => {
      pending.at(-1)?.({
        status: 'done',
        total: 0,
        results: [],
        more: undefined,
      });
    });

    await waitFor(() => {
      expect(status()).toBe('«0 trouvés»');
    });

    // Even from 0 results, toggling another filter keeps showing 0 rather than flashing «recherche».
    await user.click(screen.getByRole('menuitemcheckbox', { name: '«Docs»' }));
    expect(status()).toBe('«0 trouvés»');

    act(() => {
      pending.at(-1)?.({
        status: 'done',
        total: 9,
        results: [{ url: '/docs/b', title: 'B', excerpt: 'b', collection: 'pages', meta: {} }],
        more: undefined,
      });
    });

    await waitFor(() => {
      expect(status()).toBe('«9 trouvés»');
      expect(screen.getByRole('status').getAttribute('data-status')).toBe('done');
    });

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('menu') === null).toBe(true);
    });
  });
});
