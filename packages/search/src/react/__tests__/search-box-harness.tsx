// What the search box's tests share: the box rendered over a simulated Pagefind, its labels, its status and results,
// and the screens it meets (a phone, a touch screen). It cleans up after each test of a file importing it.
import { createSearch, type Search } from '../../index.js';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent, type UserEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, vi } from 'vitest';

import { SearchBox, type SearchBoxLabels } from '../index.js';

export type Collection = 'pages' | 'blog';

// Seven documents: two batches of five and two; the term matches the text, the filter the collection.
const DOCUMENTS = Array.from({ length: 7 }, (_, i) => ({
  url: `/doc/${String(i)}`,
  title: `«titre ${String(i)}»`,
  text: 'chevaux',
  collection: i < 4 ? 'blog' : 'pages',
}));

export const sorts: unknown[] = [];

/** Pagefind's browser module, simulated: the shape `@figatellultimate/search` reads. */
export const pagefind = {
  search: (
    term: string,
    options?: { filters?: { collection?: { any?: readonly string[] } }; sort?: unknown },
  ): Promise<{ readonly results: readonly { readonly data: () => Promise<unknown> }[] }> => {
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

export const LABELS: SearchBoxLabels<Collection> = {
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

export function renderBox(
  options: {
    search?: Search<Collection>;
    dir?: 'ltr' | 'rtl';
    sort?: boolean | 'spoken';
    locale?: string;
    labels?: SearchBoxLabels<Collection>;
  } = {},
): {
  readonly user: UserEvent;
  readonly opened: string[];
  readonly tabs: string[];
  readonly field: () => HTMLElement;
  readonly highlighted: string[];
} {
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

export const status = (): string => screen.getByRole('status').textContent;
export const options = (): HTMLElement[] => screen.queryAllByRole('option');

export const active = (): string | null =>
  options()
    .find((o) => o.getAttribute('aria-selected') === 'true')
    ?.getAttribute('data-value') ?? null;

export async function violations(): Promise<string[]> {
  const result = await axe.run(document.body, { rules: { region: { enabled: false } } });

  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`);
}

export function mockMobileViewport(): void {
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
export function mockTouchScreen(): void {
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
