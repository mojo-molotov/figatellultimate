// @vitest-environment happy-dom
import { createSearch, type Search } from '../../index.js';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SearchBox, SearchBoxInput, SearchBoxResults, type SearchBoxLabels } from '../index.js';

type Collection = 'pages' | 'blog';

// Seven documents: two batches of five and two; the term matches the text, the filter the collection.
const DOCUMENTS = Array.from({ length: 7 }, (_, i) => ({
  url: `/doc/${String(i)}`,
  title: `«titre ${String(i)}»`,
  text: 'chevaux',
  collection: i < 4 ? 'blog' : 'pages',
}));

const sorts: unknown[] = [];

/** Pagefind's browser module, simulated: the shape `@figatellultimate/search` reads. */
const pagefind = {
  search: (term: string, options?: { filters?: { collection?: { any?: readonly string[] } }; sort?: unknown }) => {
    sorts.push(options?.sort);
    const allowed = options?.filters?.collection?.any;

    const matching = DOCUMENTS.filter(
      (d) => d.text.includes(term) && (allowed === undefined || allowed.includes(d.collection)),
    );

    // Titles descending: the order reversed, so that a sort that does nothing cannot pass.
    const descending = JSON.stringify(options?.sort) === JSON.stringify({ title: 'desc' });
    const found = descending ? [...matching].reverse() : matching;

    return Promise.resolve({
      results: found.map((d) => ({
        data: () =>
          Promise.resolve({
            url: d.url,
            excerpt: `«extrait <mark>${term}</mark>»`,
            meta: {
              title: d.title,
              // Blog posts are dated and have a trail; pages have neither.
              ...(d.collection === 'blog' ? { breadcrumb: `«blog › ${d.url}»`, date: '2026-11-04' } : {}),
            },
            filters: { collection: [d.collection] },
          }),
      })),
    });
  },
};

const LABELS: SearchBoxLabels<Collection> = {
  input: '«rechercher»',
  pause: '«, »',
  placeholder: '«tapez»',
  collection: (c) => `«collection ${c}»`,
  results: '«résultats»',
  status: {
    tooShort: (n) => `«au moins ${String(n)}»`,
    searching: '«recherche»',
    unavailable: '«indisponible»',
    found: (n) => `«${String(n)} trouvés»`,
  },
  more: '«voir plus»',
};

const SORT = {
  sorts: ['relevance', 'title-asc', 'title-desc'],
  labels: { trigger: '«trier»', sort: (sort: string) => `«tri ${sort}»` },
} as const;

function renderBox(
  options: {
    search?: Search<Collection>;
    dir?: 'ltr' | 'rtl';
    sort?: boolean | 'spoken';
    locale?: string;
    labels?: SearchBoxLabels<Collection>;
  } = {},
) {
  const opened: string[] = [];
  const highlighted: string[] = [];
  const tabs: string[] = [];

  const search =
    options.search ??
    createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.resolve(pagefind),
    });

  const user = userEvent.setup();

  render(
    <main>
      <SearchBox
        search={search}
        filter={{ collections: ['pages', 'blog'], label: '«collections»' }}
        labels={options.labels ?? LABELS}
        onNavigate={(url) => opened.push(url)}
        onOpenInNewTab={(url) => tabs.push(url)}
        onHighlight={(url) => highlighted.push(url)}
        {...(options.sort === true ? { sort: SORT } : {})}
        {...(options.sort === 'spoken'
          ? { sort: { ...SORT, labels: { ...SORT.labels, spoken: (sort: string) => `«nom ${sort}»` } } }
          : {})}
        {...(options.locale === undefined ? {} : { locale: options.locale })}
        dir={options.dir}
      />
    </main>,
  );
  const field = (): HTMLElement => screen.getByRole('combobox', { name: '«rechercher»' });

  return { user, opened, tabs, field, highlighted };
}

const status = (): string => screen.getByRole('status').textContent;
const options = (): HTMLElement[] => screen.queryAllByRole('option');

const active = (): string | null =>
  options()
    .find((o) => o.getAttribute('aria-selected') === 'true')
    ?.getAttribute('data-value') ?? null;

async function violations(): Promise<string[]> {
  const result = await axe.run(document.body, { rules: { region: { enabled: false } } });

  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`);
}

function mockMobileViewport(): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: !query.includes('min-width: 40rem'),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  );
}

/** A touch screen whose "see more" sentinel is never seen: batches load by the button alone. */
function mockTouchScreen(): void {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('(hover: none) and (pointer: coarse)'),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sorts.length = 0;
});

describe('SearchBox', () => {
  it('passes axe, empty and with results', async () => {
    const { user, field } = renderBox();

    expect(await violations()).toEqual([]);
    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(status()).toBe('«7 trouvés»');
    });
    expect(await violations()).toEqual([]);
  });

  it('announces its status politely: too short, then found', async () => {
    const { user, field } = renderBox();

    expect(status()).toBe('');
    await user.type(field(), 'ch');
    await waitFor(() => {
      expect(status()).toBe('«au moins 3»');
    });
    await user.type(field(), 'evaux');
    await waitFor(() => {
      expect(status()).toBe('«7 trouvés»');
    });
    expect(screen.getByRole('status').getAttribute('data-status')).toBe('done');
  });

  it('keyboard: ↓ ↑ move through results with focus staying in the field, Enter opens the active one', async () => {
    const { user, field, opened } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    expect(active()).toBe('/doc/0');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
    expect(active()).toBe('/doc/1');
    expect(document.activeElement).toBe(field());
    expect(field().getAttribute('aria-activedescendant')).toBe(
      options().find((o) => o.getAttribute('data-value') === '/doc/1')?.id,
    );
    await user.keyboard('{Enter}');
    expect(opened).toEqual(['/doc/1']);
  });

  it('announces the highlighted result, once each time it changes, for the app to prefetch it', async () => {
    const { user, field, highlighted } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    // The query's first result is highlighted by itself.
    expect(highlighted).toEqual(['/doc/0']);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
    expect(highlighted).toEqual(['/doc/0', '/doc/1', '/doc/2', '/doc/1']);
    const fourth = options()[3];

    if (fourth === undefined) throw new Error('no fourth result');

    await user.hover(fourth);
    expect(highlighted.at(-1)).toBe('/doc/3');
  });

  it.each([
    ['fr', '4 novembre 2026'],
    ['en', 'November 4, 2026'],
  ])("shows a dated result's date for its locale, %s, on its trail line", async (locale, shown) => {
    const { user, field } = renderBox({ locale });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    const blog = options()[0];
    const time = blog?.querySelector('time[data-slot="search-box-result-date"]');

    expect(time?.getAttribute('datetime')).toBe('2026-11-04');
    expect(time?.textContent).toBe(shown);
    // A page has no date.
    expect(options()[4]?.querySelector('time')).toBeNull();
  });

  it('does not reinterpret an invalid indexed calendar time', async () => {
    const invalid = {
      search: () =>
        Promise.resolve({
          results: [
            {
              data: () =>
                Promise.resolve({
                  url: '/blog/invalid',
                  excerpt: 'chevaux',
                  meta: { title: 'Invalid', date: '2026-12-01 24:00' },
                  filters: { collection: ['blog'] },
                }),
            },
          ],
        }),
    };

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.resolve(invalid),
    });

    const { user, field } = renderBox({ search, locale: 'fr' });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(1);
    });
    expect(options()[0]?.querySelector('time')).toBeNull();
  });

  it('shows no date without a locale', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    expect(document.querySelector('time')).toBeNull();
  });

  it('has a decorative spinner in its field, shown by the stylesheet while it searches', async () => {
    const { user, field } = renderBox();
    const spinner = document.querySelector('[data-slot="search-box-spinner"]');

    expect(spinner?.closest('[data-slot="search-box-field"]')).toBe(field().closest('[data-slot="search-box-field"]'));
    expect(spinner?.getAttribute('aria-hidden')).toBe('true');
    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(document.querySelector('[data-slot="search-box"]')?.getAttribute('data-status')).toBe('done');
    });
  });

  it('offers no sort unless given one', () => {
    renderBox();
    expect(screen.queryByRole('combobox', { name: '«trier»' })).toBeNull();
  });

  it('sorts in the field: relevance first, then the chosen sort, priming the first result once focus returns to the field', async () => {
    const { user, field } = renderBox({ sort: true });
    const select = screen.getByRole('combobox', { name: '«trier»' });

    // In the field, next to the input (filter dropdown sits directly to the left of sort on desktop).
    const filterButton = screen.getByRole('button', { name: '«collections»' });

    expect(filterButton.closest('[data-slot="search-box-field"]')).toBe(
      field().closest('[data-slot="search-box-field"]'),
    );
    expect(select.closest('[data-slot="search-box-field"]')).toBe(field().closest('[data-slot="search-box-field"]'));
    expect(filterButton.compareDocumentPosition(select) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(select.textContent).toBe('«tri relevance»');
    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    expect(active()).toBe('/doc/0');
    await user.click(select);
    await user.click(screen.getByRole('option', { name: '«tri title-desc»' }));
    await waitFor(() => {
      expect(options()[0]?.getAttribute('data-value')).toBe('/doc/6');
    });
    // Focus is on the sort trigger, not the search input: no result appears selected until focus returns to the field.
    expect(document.activeElement).toBe(select);
    expect(active()).toBeNull();
    expect(field().hasAttribute('aria-activedescendant')).toBe(false);
    expect(sorts.at(-1)).toEqual({ title: 'desc' });
    expect(select.textContent).toBe('«tri title-desc»');
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(filterButton);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(field());
    expect(active()).toBe('/doc/6');
    expect(await violations()).toEqual([]);
  });

  it('clears the active result when tabbing from the field to the sort select, chooses a sort with Enter, and restores selection on Shift+Tab', async () => {
    const { user, field, opened } = renderBox({ sort: true });
    const filterButton = screen.getByRole('button', { name: '«collections»' });
    const select = screen.getByRole('combobox', { name: '«trier»' });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    // Precondition: a result is active while focus is in the field.
    expect(active()).toBe('/doc/0');
    expect(field().hasAttribute('aria-activedescendant')).toBe(true);
    // Tab to the filter trigger, then the sort select: no result appears active behind either control.
    await user.tab();
    expect(document.activeElement).toBe(filterButton);
    expect(active()).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(select);
    expect(active()).toBeNull();
    expect(field().hasAttribute('aria-activedescendant')).toBe(false);
    await user.keyboard('{Enter}');
    await screen.findByRole('option', { name: '«tri title-desc»' });
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    await waitFor(() => {
      expect(options()[0]?.getAttribute('data-value')).toBe('/doc/6');
    });
    expect(sorts.at(-1)).toEqual({ title: 'desc' });
    expect(opened).toEqual([]);
    expect(document.activeElement).toBe(select);
    expect(active()).toBeNull();
    // Shift+Tab back into the field restores the active highlight on the first result of the new order.
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(field());
    expect(active()).toBe('/doc/6');
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[0]?.id);
  });

  it('allows transient mouse hover over results while focus is outside the field without setting aria-activedescendant', async () => {
    const { user, field, highlighted } = renderBox({ sort: true });
    const select = screen.getByRole('combobox', { name: '«trier»' });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(select);
    expect(active()).toBeNull();

    const third = options()[2];

    if (third === undefined) throw new Error('no third result');

    await user.hover(third);
    expect(active()).toBe('/doc/2');
    expect(highlighted.at(-1)).toBe('/doc/2');
    expect(field().hasAttribute('aria-activedescendant')).toBe(false);
    await user.unhover(third);
    expect(active()).toBeNull();

    // Pressing a key while focus is on the sort select also clears any transient pointer hover.
    await user.hover(third);
    expect(active()).toBe('/doc/2');
    await user.keyboard('{Escape}');
    expect(active()).toBeNull();
  });

  it('shows a sort short when closed, read by its spoken name, and its list by the spoken names', async () => {
    const { user } = renderBox({ sort: 'spoken' });
    const select = screen.getByRole('combobox', { name: '«trier»' });

    expect(select.querySelector('[aria-hidden="true"]')?.textContent).toBe('«tri relevance»');
    expect(select.textContent).toContain('«nom relevance»');
    await user.click(select);
    expect(screen.getByRole('option', { name: '«nom title-asc»' }).textContent).toBe('«nom title-asc»');
    // The list alone: while it is open, Radix hides the rest of the page from assistive technologies.
    const list = await axe.run(screen.getByRole('listbox', { name: '' }));

    expect(list.violations.map((violation) => violation.id)).toEqual([]);
  });

  it('closes its sort on a tap on its trigger while open, never reopening at once (a touch screen)', async () => {
    // On a touch screen, the tap's pointerdown closed it as outside, then its click on the trigger opened it again.
    renderBox({ sort: true });
    // The page under the open list takes no pointer (Radix): a finger's tap reaches the trigger all the same, as here.
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const select = screen.getByRole('combobox', { name: '«trier»' });

    // Its own list, by its slot: the results are a listbox too.
    const list = (): Element | null => document.querySelector('[data-slot="search-box-sort-content"]');

    await user.pointer({ keys: '[TouchA]', target: select });
    await waitFor(() => {
      expect(list() === null).toBe(false);
    });
    await user.pointer({ keys: '[TouchA]', target: select });
    await waitFor(() => {
      expect(list() === null).toBe(true);
    });
  });

  it('a modifier opens the result in a new tab: Ctrl or Shift + Enter, a modified or middle click', async () => {
    const { user, field, opened, tabs } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.keyboard('{ArrowDown}{Control>}{Enter}{/Control}');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    const third = options()[2];

    if (third === undefined) throw new Error('no third result');

    await user.keyboard('{Meta>}');
    await user.click(third);
    await user.keyboard('{/Meta}');
    await user.pointer({ keys: '[MouseMiddle]', target: third });
    expect(tabs).toEqual(['/doc/1', '/doc/1', '/doc/2', '/doc/2']);
    expect(opened).toEqual([]);
  });

  it('keyboard: ↓ on the last result reaches "see more" alone (no active result), Enter loads more, ↑ comes back to the last', async () => {
    const { user, field, opened } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.keyboard('{End}');
    expect(active()).toBe('/doc/4');
    const more = screen.getByRole('button', { name: '«voir plus»' });

    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(more);
    expect(active()).toBeNull();
    expect(field().hasAttribute('aria-activedescendant')).toBe(false);
    // At the list's end, ↓ stays on the last item and leaves no result active behind it.
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(more);
    expect(active()).toBeNull();
    const focus = vi.spyOn(field(), 'focus');

    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(field());
    expect(active()).toBe('/doc/4');
    // Returning to the field must not scroll a tall dialog back to the top, away from the last result.
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    // Enter on "see more" activates the button (loads the next batch) instead of opening the last result.
    await user.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => {
      expect(options()).toHaveLength(7);
    });
    expect(opened).toEqual([]);
    expect(active()).toBe('/doc/5');
    expect(document.activeElement).toBe(field());
  });

  it('keyboard: ↓ on the last result stays on it when there is no "see more"', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.click(screen.getByRole('button', { name: '«voir plus»' }));
    await waitFor(() => {
      expect(options()).toHaveLength(7);
    });
    await user.keyboard('{End}{ArrowDown}');
    expect(active()).toBe('/doc/6');
    expect(document.activeElement).toBe(field());
  });

  it('keyboard: ↑ on the first result leaves the results for the field alone, scrolls it into view, ↓ comes back to the first', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    expect(active()).toBe('/doc/0');
    const row = field().closest('[data-slot="search-box-field"]');

    if (row === null) throw new Error('no search-box-field');

    const scroll = vi.spyOn(row, 'scrollIntoView');

    await user.keyboard('{ArrowUp}');
    expect(active()).toBeNull();
    expect(document.activeElement).toBe(field());
    expect(field().hasAttribute('aria-activedescendant')).toBe(false);
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
    // Still brings the field back into view if ↑ is pressed again with no active result.
    scroll.mockClear();
    await user.keyboard('{ArrowUp}');
    expect(active()).toBeNull();
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
    await user.keyboard('{ArrowDown}');
    expect(active()).toBe('/doc/0');
  });

  it('keyboard: Home and End go to the first and last result', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.keyboard('{End}');
    expect(active()).toBe('/doc/4');
    await user.keyboard('{Home}');
    expect(active()).toBe('/doc/0');
  });

  it('keyboard: Escape clears the term', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await user.keyboard('{Escape}');
    expect(field()).toHaveProperty('value', '');
    await waitFor(() => {
      expect(options()).toHaveLength(0);
    });
  });

  it('keyboard: on mobile, the collections are one Tab stop, ← → move between them, Space toggles', async () => {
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

  it('keyboard: in a right-to-left locale on mobile, ← moves forward in the collections', async () => {
    mockMobileViewport();
    const { user, field } = renderBox({ dir: 'rtl' });

    await user.type(field(), 'chevaux');
    const [pages, blog] = within(screen.getByRole('toolbar', { name: '«collections»' })).getAllByRole('button');

    await user.tab();
    expect(document.activeElement).toBe(pages);
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(blog);
  });

  it('"see more" loads the next batch, makes its first result active and brings focus back to the field', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.click(screen.getByRole('button', { name: '«voir plus»' }));
    await waitFor(() => {
      expect(options()).toHaveLength(7);
    });
    expect(active()).toBe('/doc/5');
    expect(document.activeElement).toBe(field());
    expect(screen.queryByRole('button', { name: '«voir plus»' })).toBeNull();
  });

  it('auto-loads further batches on scroll on mobile viewports without showing a "see more" button or refocusing the field', async () => {
    let observedCallback: IntersectionObserverCallback | undefined;
    let observedTarget: Element | null = null;
    let disconnected = false;

    class StubObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly scrollMargin = '';
      readonly thresholds: readonly number[] = [];

      constructor(cb: IntersectionObserverCallback) {
        observedCallback = cb;
      }

      observe(target: Element): void {
        observedTarget = target;
      }

      unobserve(): void {
        // Unused in this test.
      }

      disconnect(): void {
        disconnected = true;
      }

      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    vi.stubGlobal('IntersectionObserver', StubObserver);
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query.includes('max-width: 36rem'),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      })),
    );

    try {
      const { user, field } = renderBox();

      await user.type(field(), 'chevaux');
      await waitFor(() => {
        expect(options()).toHaveLength(5);
      });
      // Mobile renders an invisible scroll sentinel plus a focus-revealed "see more" button for keyboard/AT access.
      const moreButton = screen.getByRole('button', { name: '«voir plus»' });

      expect(moreButton.hasAttribute('data-auto-load')).toBe(true);
      const sentinel = document.querySelector('[data-slot="search-box-more-sentinel"]');

      expect(sentinel).not.toBeNull();
      expect(observedTarget).toBe(sentinel);

      // Simulate scrolling down while the field is blurred (e.g. keyboard dismissed on phone).
      act(() => {
        field().blur();
      });
      const focus = vi.spyOn(field(), 'focus');

      if (observedCallback === undefined || sentinel === null) throw new Error('observer not attached');

      const trigger = observedCallback;

      act(() => {
        trigger(
          [
            {
              isIntersecting: true,
              target: sentinel,
              boundingClientRect: sentinel.getBoundingClientRect(),
              intersectionRatio: 1,
              intersectionRect: sentinel.getBoundingClientRect(),
              rootBounds: null,
              time: 0,
            },
          ],
          new StubObserver(() => undefined),
        );
      });
      await waitFor(() => {
        expect(options()).toHaveLength(7);
      });
      expect(focus).not.toHaveBeenCalled();
      expect(document.activeElement).not.toBe(field());
      expect(active()).toBeNull();
      // Once every result is loaded, the sentinel unmounts and disconnects its observer.
      expect(document.querySelector('[data-slot="search-box-more-sentinel"]')).toBeNull();
      expect(disconnected).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('"see more" tapped on a touch screen loads the next batch without returning focus to the field', async () => {
    mockTouchScreen();

    const { user, field } = renderBox();

    try {
      await user.type(field(), 'chevaux');
      await waitFor(() => {
        expect(options()).toHaveLength(5);
      });
      const focus = vi.spyOn(field(), 'focus');

      await user.click(screen.getByRole('button', { name: '«voir plus»' }));
      await waitFor(() => {
        expect(options()).toHaveLength(7);
      });
      expect(focus).not.toHaveBeenCalled();
      expect(document.activeElement).not.toBe(field());
      // Without focus in the field, no result appears active until the user returns to the field.
      expect(active()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('"see more" activated by keyboard still returns focus to the field on a touch screen', async () => {
    mockTouchScreen();

    const { user, field } = renderBox();

    try {
      await user.type(field(), 'chevaux');
      await waitFor(() => {
        expect(options()).toHaveLength(5);
      });
      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
      expect(document.activeElement).toBe(screen.getByRole('button', { name: '«voir plus»' }));
      await user.keyboard('{Enter}');
      await waitFor(() => {
        expect(options()).toHaveLength(7);
      });
      expect(document.activeElement).toBe(field());
      expect(active()).toBe('/doc/5');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('says the search is unavailable when the bundle is missing', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.reject(new Error('404')),
    });

    const { user, field } = renderBox({ search });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(status()).toBe('«indisponible»');
    });
  });

  it('shows its placeholder and reads it as the field placeheld, with no spoken one', () => {
    const { field } = renderBox();

    expect(field().getAttribute('placeholder')).toBe('«tapez»');
    expect(document.querySelector('[data-slot="search-box-placeholder"]')).toBeNull();
  });

  it('with a spoken placeholder, shows its placeholder never heard, the field described by the spoken one', async () => {
    const { user, field } = renderBox({ labels: { ...LABELS, spoken: { placeholder: '«au moins trois lettres»' } } });
    const shown = (): Element | null => document.querySelector('[data-slot="search-box-placeholder"]');

    expect(field().hasAttribute('placeholder')).toBe(false);
    expect(shown()?.textContent).toBe('«tapez»');
    expect(shown()?.getAttribute('aria-hidden')).toBe('true');
    expect(
      (field().getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent)
        .join(' '),
    ).toBe('«au moins trois lettres»');
    expect(await violations()).toEqual([]);
    // Gone once typed, as a placeholder.
    await user.type(field(), 'ch');
    expect(shown()).toBeNull();
  });

  it('renders no text of its own, and its parts carry their data-slot', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      if (['STYLE', 'SCRIPT'].includes(node.parentElement?.tagName ?? '')) continue;

      const text = node.textContent?.trim() ?? '';

      if (text !== '') found.push(text);
    }

    for (const element of document.body.querySelectorAll('*')) {
      for (const name of ['aria-label', 'placeholder', 'title']) {
        const value = element.getAttribute(name)?.trim();

        if (value !== undefined && value !== '') found.push(value);
      }
    }

    // Every text is a label's marker, or the content: titles, excerpts (split around <mark>), the typed term.
    expect(found.length).toBeGreaterThan(10);
    expect(found.filter((text) => !/^«.*»$/.test(text) && !['«extrait', 'chevaux', '»'].includes(text))).toEqual([]);

    for (const slot of [
      'search-box',
      'search-box-input',
      'search-box-filter',
      'search-box-status',
      'search-box-results',
      'search-box-result',
      'search-box-more',
    ])
      expect(document.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
  });

  it("shows each result's trail when the app gives one, its collection otherwise", async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(<SearchBox search={search} labels={LABELS} trail={(result) => result.meta['breadcrumb']} />);
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
    });
    const first = screen.getAllByRole('option')[0];

    // Precondition: the first result is a post, which carries a breadcrumb.
    expect(first?.getAttribute('data-collection')).toBe('blog');
    expect(first?.querySelector('[data-slot="search-box-result-trail"]')?.textContent).toBe('«blog › /doc/0»');
    expect(first?.querySelector('[data-slot="search-box-result-collection"]')).toBeNull();
    // A page carries none: its collection, as without a trail.
    await user.click(screen.getByRole('button', { name: '«voir plus»' }));
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBe(7);
    });
    const page = screen.getAllByRole('option').find((option) => option.getAttribute('data-collection') === 'pages');

    expect(page?.querySelector('[data-slot="search-box-result-collection"]')?.textContent).toBe('«collection pages»');
  });

  it('names a result by its title, place and date, its excerpt its description, a trail read without separators', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(
      <SearchBox
        search={search}
        labels={LABELS}
        locale="fr"
        trail={(result) => result.meta['breadcrumb']?.split(' › ')}
      />,
    );
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
    });
    const first = screen.getAllByRole('option')[0];
    const title = first?.querySelector('[data-slot="search-box-result-title"]')?.textContent ?? '';
    const date = first?.querySelector('[data-slot="search-box-result-date"]')?.textContent ?? '';
    const description = document.getElementById(first?.getAttribute('aria-describedby') ?? '')?.textContent;

    // Precondition: a dated post with a trail.
    expect(title !== '' && date !== '').toBe(true);
    // Short: what it is and where it sits, as a list's item; the excerpt heard after a pause, as its description.
    expect(first?.textContent).toContain('«, »');
    // Spaces aside: happy-dom spaces out elements a browser runs together.
    const spaced = (text: string): string => text.replaceAll(/\s+/g, '');
    const name = `${title}«, »«blog«, »/doc/0»«, »${date}`;

    expect(screen.getByRole('option', { name: (given) => spaced(given) === spaced(name) })).toBe(first);
    expect(description).toBe('«extrait chevaux»');
    // The trail's separators are seen, not heard.
    expect(
      [...(first?.querySelectorAll('[data-slot="search-box-result-separator"]') ?? [])].map((separator) =>
        separator.getAttribute('aria-hidden'),
      ),
    ).toEqual(['true']);
  });

  it('marks the result of the page being read (`current`), and only it', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(<SearchBox search={search} labels={LABELS} current="/doc/1" />);
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBe(5);
    });
    const marked = screen.getAllByRole('option').filter((option) => option.hasAttribute('data-current'));

    expect(marked.map((option) => option.getAttribute('data-value') ?? option.textContent)).toHaveLength(1);
    expect(marked[0]?.getAttribute('aria-current')).toBe('page');
    expect(marked[0]?.textContent).toContain('«titre 1»');
  });

  it('without a filter, offers no collection toggles', () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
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
      debounce: 0,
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
      debounce: 0,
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

  it('navigates and opens in a new tab with the matching section anchor while keeping the page URL for current', async () => {
    const anchored = {
      search: () =>
        Promise.resolve({
          results: [
            {
              data: () =>
                Promise.resolve({
                  url: '/docs/config',
                  excerpt: '…<mark>collections</mark>…',
                  meta: { title: 'Configuration' },
                  filters: { collection: ['pages'] },
                  sub_results: [{ anchor: { id: 'collections' } }],
                }),
            },
          ],
        }),
    };

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.resolve(anchored),
    });

    const navigated: string[] = [];
    const opened: string[] = [];
    const user = userEvent.setup();

    render(
      <SearchBox
        search={search}
        current="/docs/config"
        labels={LABELS}
        onNavigate={(url) => {
          navigated.push(url);
        }}
        onOpenInNewTab={(url) => {
          opened.push(url);
        }}
      />,
    );
    await user.type(screen.getByRole('combobox'), 'collections');
    await waitFor(() => {
      expect(options()).toHaveLength(1);
    });
    expect(options()[0]?.getAttribute('aria-current')).toBe('page');
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(opened).toEqual(['/docs/config#collections']);
    await user.keyboard('{Enter}');
    expect(navigated).toEqual(['/docs/config#collections']);
  });

  it('composes from its parts, forwarding className', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(
      <SearchBox search={search} filter={{ collections: ['blog'], label: '«collections»' }} labels={LABELS}>
        <SearchBoxInput className="field" />
        <SearchBoxResults className="list" />
      </SearchBox>,
    );
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    expect(document.querySelector('[data-slot="search-box-input"]')?.classList.contains('field')).toBe(true);
    expect(document.querySelector('[data-slot="search-box-results"]')?.classList.contains('list')).toBe(true);
    expect(screen.queryByRole('status')).toBeNull();
    // Without SearchBoxField, ↑ on the first result falls back to scrolling the input itself into view.
    const input = screen.getByRole('combobox');
    const scroll = vi.spyOn(input, 'scrollIntoView');

    await user.keyboard('{ArrowUp}');
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('renders optional decorative media per result without altering its accessible name', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      debounce: 0,
      load: () =>
        Promise.resolve({
          search: () =>
            Promise.resolve({
              results: [
                {
                  data: () =>
                    Promise.resolve({
                      url: '/blog/post',
                      excerpt: 'Extrait',
                      meta: { title: 'Avec couverture', cover: '/covers/post.jpg' },
                      filters: { collection: ['blog'] },
                    }),
                },
                {
                  data: () =>
                    Promise.resolve({
                      url: '/docs/plain',
                      excerpt: 'Extrait',
                      meta: { title: 'Sans couverture' },
                      filters: { collection: ['pages'] },
                    }),
                },
              ],
            }),
        }),
    });

    const user = userEvent.setup();

    render(
      <SearchBox
        search={search}
        labels={LABELS}
        media={(result) => (result.meta['cover'] === undefined ? undefined : <img src={result.meta['cover']} alt="" />)}
      />,
    );
    await user.type(screen.getByRole('combobox'), 'couverture');
    await waitFor(() => {
      expect(options()).toHaveLength(2);
    });
    const [withCover, plain] = options();

    expect(withCover?.querySelector('[data-slot="search-box-result-media"]')?.getAttribute('aria-hidden')).toBe('true');
    expect(withCover?.querySelector('[data-slot="search-box-result-media"] img')?.getAttribute('src')).toBe(
      '/covers/post.jpg',
    );
    expect(plain?.querySelector('[data-slot="search-box-result-media"]')).toBeNull();
  });

  it('navigates in all four arrow directions when results are arranged in a multi-column grid', async () => {
    const entries = Array.from({ length: 8 }, (_, index) => ({
      url: `/blog/post-${String(index)}`,
      title: `Post ${String(index)}`,
    }));

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      batch: 6,
      debounce: 0,
      load: () =>
        Promise.resolve({
          search: () =>
            Promise.resolve({
              results: entries.map((entry) => ({
                data: () =>
                  Promise.resolve({
                    url: entry.url,
                    excerpt: 'Extrait',
                    meta: { title: entry.title },
                    filters: { collection: ['blog'] },
                  }),
              })),
            }),
        }),
    });

    const user = userEvent.setup();

    render(<SearchBox search={search} labels={LABELS} />);
    const input = screen.getByRole('combobox');

    await user.type(input, 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(6);
    });
    // Lay out the 6 options as a 3×2 grid so `gridColumns()` detects 3 columns.
    options().forEach((option, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);

      vi.spyOn(option, 'getBoundingClientRect').mockReturnValue(new DOMRect(col * 300, row * 240, 280, 220));
    });

    const active = (): string | null =>
      options()
        .find((option) => option.getAttribute('aria-selected') === 'true')
        ?.getAttribute('data-value') ?? null;

    expect(active()).toBe('/blog/post-0');
    await user.keyboard('{ArrowRight}');
    expect(active()).toBe('/blog/post-1');
    await user.keyboard('{ArrowDown}');
    expect(active()).toBe('/blog/post-4');
    await user.keyboard('{ArrowRight}');
    expect(active()).toBe('/blog/post-5');
    // ↓ on the bottom row moves focus to "see more"; ↑ returns to the last card.
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: LABELS.more }));
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(input);
    expect(active()).toBe('/blog/post-5');
    await user.keyboard('{ArrowUp}');
    expect(active()).toBe('/blog/post-2');
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(active()).toBe('/blog/post-0');
    // ← past card 0 releases the grid back to text editing in the field.
    await user.keyboard('{ArrowLeft}');
    expect(active()).toBeNull();
    // ↓ re-enters the grid at card 0.
    await user.keyboard('{ArrowDown}');
    expect(active()).toBe('/blog/post-0');
  });

  it('keeps 4-way grid arrows working after Tab/Shift+Tab selection and isolates collection toolbar arrows from cmdk', async () => {
    mockMobileViewport();

    const entries = Array.from({ length: 6 }, (_, index) => ({
      url: `/blog/post-${String(index)}`,
      title: `Post ${String(index)}`,
    }));

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      batch: 6,
      debounce: 0,
      load: () =>
        Promise.resolve({
          search: () =>
            Promise.resolve({
              results: entries.map((entry) => ({
                data: () =>
                  Promise.resolve({
                    url: entry.url,
                    excerpt: 'Extrait',
                    meta: { title: entry.title },
                    filters: { collection: ['blog'] },
                  }),
              })),
            }),
        }),
    });

    const user = userEvent.setup();

    render(
      <SearchBox search={search} filter={{ collections: ['pages', 'blog'], label: '«collections»' }} labels={LABELS} />,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');

    await user.type(input, 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(6);
    });
    options().forEach((option, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);

      vi.spyOn(option, 'getBoundingClientRect').mockReturnValue(new DOMRect(col * 300, row * 240, 280, 220));
    });

    const active = (): string | null =>
      options()
        .find((option) => option.getAttribute('aria-selected') === 'true')
        ?.getAttribute('data-value') ?? null;

    // Tab into the collection toolbar: no result appears selected, and ↑/↓ must not leak to cmdk.
    await user.tab();
    expect(document.activeElement).toBe(
      within(screen.getByRole('toolbar', { name: '«collections»' })).getAllByRole('button')[0],
    );
    expect(active()).toBeNull();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(active()).toBeNull();

    // Shift+Tab back into the field (simulating browser select-all on Tab focus): ←/→ must still navigate cards.
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(input);
    expect(active()).toBe('/blog/post-0');
    input.setSelectionRange(0, input.value.length);
    await user.keyboard('{ArrowRight}');
    expect(active()).toBe('/blog/post-1');
    expect(input.selectionStart).toBe(input.value.length);

    // Moving the caret mid-text and pressing ↓ to resume grid navigation collapses the caret to the end so ←/→ work.
    input.setSelectionRange(2, 2);
    await user.keyboard('{ArrowDown}');
    expect(active()).toBe('/blog/post-4');
    await user.keyboard('{ArrowLeft}');
    expect(active()).toBe('/blog/post-3');

    // Leaving the grid with ↑ past row 0 and pressing → at the end of the query re-enters the grid at card 0.
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(active()).toBeNull();
    input.setSelectionRange(0, input.value.length);
    await user.keyboard('{ArrowRight}');
    expect(active()).toBe('/blog/post-0');
  });

  it('renders <mark> highlights and HTML entities safely without interpreting arbitrary HTML or unsafe URLs', async () => {
    const navigate = vi.fn();

    const customSearch: Search<Collection> = {
      minLength: 1,
      preload: () => Promise.resolve(),
      query: () =>
        Promise.resolve({
          status: 'done',
          total: 4,
          results: [
            {
              url: '/docs/safe',
              title: 'Safe',
              excerpt: 'Q&amp;A <mark>alert</mark> &lt;tag&gt; <img src="x" onerror="boom()">',
              collection: 'pages',
              meta: {},
            },
            {
              url: 'javascript:alert(1)',
              title: 'Unsafe',
              excerpt: 'blocked',
              collection: 'pages',
              meta: {},
            },
            {
              url: '/\\evil.com',
              title: 'Backslash',
              excerpt: 'blocked',
              collection: 'pages',
              meta: {},
            },
            {
              url: '/\t/evil.com',
              title: 'ControlChar',
              excerpt: 'blocked',
              collection: 'pages',
              meta: {},
            },
          ],
          more: undefined,
        }),
    };

    const user = userEvent.setup();
    const { container } = render(<SearchBox search={customSearch} labels={LABELS} onNavigate={navigate} />);

    await user.type(screen.getByRole('combobox'), 'xss');
    await waitFor(() => {
      expect(options()).toHaveLength(4);
    });

    const excerpt = container.querySelector('[data-slot="search-box-result-excerpt"]');

    expect(excerpt?.querySelector('mark')?.textContent).toBe('alert');
    expect(excerpt?.querySelector('img')).toBeNull();
    expect(excerpt?.textContent).toBe('Q&A alert <tag> <img src="x" onerror="boom()">');

    const [safeOption, unsafeOption, backslashOption, controlOption] = options();

    expect(safeOption).toBeDefined();
    expect(unsafeOption).toBeDefined();
    expect(backslashOption).toBeDefined();
    expect(controlOption).toBeDefined();

    for (const bad of [unsafeOption, backslashOption, controlOption]) {
      if (bad !== undefined) await user.click(bad);
    }

    expect(navigate).not.toHaveBeenCalled();

    if (safeOption !== undefined) await user.click(safeOption);

    expect(navigate).toHaveBeenCalledWith('/docs/safe');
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

    pending.at(-1)?.({
      status: 'done',
      total: 12,
      results: [{ url: '/blog/a', title: 'A', excerpt: 'a', collection: 'blog', meta: {} }],
      more: undefined,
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
    pending.at(-1)?.({
      status: 'done',
      total: 0,
      results: [],
      more: undefined,
    });

    await waitFor(() => {
      expect(status()).toBe('«0 trouvés»');
    });

    // Even from 0 results, toggling another filter keeps showing 0 rather than flashing «recherche».
    await user.click(screen.getByRole('menuitemcheckbox', { name: '«Docs»' }));
    expect(status()).toBe('«0 trouvés»');

    pending.at(-1)?.({
      status: 'done',
      total: 9,
      results: [{ url: '/docs/b', title: 'B', excerpt: 'b', collection: 'pages', meta: {} }],
      more: undefined,
    });

    await waitFor(() => {
      expect(status()).toBe('«9 trouvés»');
      expect(screen.getByRole('status').getAttribute('data-status')).toBe('done');
    });
  });
});
