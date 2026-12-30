// @vitest-environment happy-dom
// Layout, with the stylesheet: only a real browser computes it (`pnpm test:browser`); skipped in happy-dom.
import '../styles.css';

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { defineFacetedCollection } from '@figatellultimate/facets';
import { FacetOptions, PageSelect, SortSelect, useFacetedCollection } from '@figatellultimate/facets/react';
import { userEvent } from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { EntryCardTags } from '../entry-card-tags.js';
import { LocaleSwitcher, Navbar, type NavigationNode } from '../index.js';

const inBrowser = !navigator.userAgent.includes('HappyDOM');

afterEach(() => {
  cleanup();
});

/** The open popup by its slot, and its items: found once it shows. */
async function opened(slot: string, item: string): Promise<{ content: HTMLElement; items: HTMLElement[] }> {
  const content = await waitFor(() => {
    const found = document.querySelector(`[data-slot="${slot}"]`);

    if (!(found instanceof HTMLElement)) throw new Error(`no ${slot}`);

    return found;
  });

  return { content, items: [...content.querySelectorAll<HTMLElement>(`[data-slot="${item}"]`)] };
}

/** A popup holding many items stays within the screen, and its last item is reached inside it, in sight. */
async function expectReachable({ content, items }: { content: HTMLElement; items: HTMLElement[] }): Promise<void> {
  const frame = content.getBoundingClientRect();
  const last = items.at(-1);

  // Precondition: more items than a screen holds.
  expect(items.length).toBeGreaterThan(40);
  expect([frame.top >= -1, frame.bottom <= window.innerHeight + 1]).toEqual([true, true]);
  last?.scrollIntoView({ block: 'nearest' });
  await waitFor(() => {
    const box = last?.getBoundingClientRect();
    const now = content.getBoundingClientRect();

    expect(
      box !== undefined && box.top >= now.top - 1 && box.bottom <= Math.min(now.bottom, window.innerHeight) + 1,
    ).toBe(true);
  });
}

describe.skipIf(!inBrowser)('popups holding many items, with styles.css', () => {
  it('keeps sixty plain language links reachable when the menu chunk fails', async () => {
    render(
      <div>
        <button type="button">Language</button>
        <span data-slot="locale-switcher-links">
          {Array.from({ length: 60 }, (_, i) => (
            <a key={i} href={'#l' + String(i)} data-slot="locale-switcher-item">
              Language {i}
            </a>
          ))}
        </span>
      </div>,
    );
    const list = await opened('locale-switcher-links', 'locale-switcher-item');

    await expectReachable(list);
    expect(list.content.scrollTop).toBeGreaterThan(0);
  });

  it("keeps the locale switcher's menu of sixty locales within the screen, scrolling", async () => {
    const user = userEvent.setup();
    const locales = Array.from({ length: 60 }, (_, index) => `l${String(index)}`);

    render(
      <LocaleSwitcher
        links={locales.map((locale, index) => ({ locale, url: `/${locale}`, kind: 'entry', current: index === 0 }))}
        names={(locale) => `Langue ${locale}`}
        labels={{ language: 'Langue' }}
      />,
    );
    await user.click(screen.getByRole('button'));

    await expectReachable(await opened('locale-switcher-content', 'locale-switcher-item'));
  });

  it("keeps a navbar section's menu of eighty pages within the screen, scrolling", async () => {
    const user = userEvent.setup();

    const items: NavigationNode[] = [
      {
        kind: 'section',
        label: 'docs',
        children: Array.from({ length: 80 }, (_, index) => ({
          kind: 'entry' as const,
          url: `/docs/${String(index)}`,
          title: `Page ${String(index)}`,
          key: `docs/${String(index)}`,
        })),
      },
    ];

    render(<Navbar items={items} t={(key) => key} labels={{ nav: 'Navigation', menu: 'Menu' }} current="/" />);
    await user.click(screen.getByRole('button', { name: 'docs' }));

    await expectReachable(await opened('navbar-content', 'navbar-link'));
  });

  it("keeps a compact navbar's menu, a section of eighty pages open in it, within the screen, scrolling", async () => {
    const user = userEvent.setup();

    const items: NavigationNode[] = [
      ...Array.from({ length: 6 }, (_, index) => ({
        kind: 'entry' as const,
        url: `/page-${String(index)}`,
        title: `Une page numéro ${String(index)}`,
        key: `page-${String(index)}`,
      })),
      {
        kind: 'section',
        label: 'docs',
        children: Array.from({ length: 80 }, (_, index) => ({
          kind: 'entry' as const,
          url: `/docs/${String(index)}`,
          title: `Page ${String(index)}`,
          key: `docs/${String(index)}`,
        })),
      },
    ];

    render(
      <div style={{ width: '320px' }}>
        <Navbar items={items} t={(key) => key} labels={{ nav: 'Navigation', menu: 'Menu' }} current="/" />
      </div>,
    );
    await waitFor(() => {
      expect(document.querySelector('[data-slot="navbar"]')?.hasAttribute('data-compact')).toBe(true);
    });
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    await user.click(screen.getByRole('button', { name: 'docs' }));
    const links = [...document.querySelectorAll<HTMLElement>('[data-slot="navbar-content"] [data-slot="navbar-link"]')];
    const last = links.at(-1);

    // Precondition: more pages than a screen holds.
    expect(links.length).toBe(80);
    last?.scrollIntoView({ block: 'nearest' });
    await waitFor(() => {
      const box = last?.getBoundingClientRect();

      expect(box !== undefined && box.top >= 0 && box.bottom <= window.innerHeight + 1).toBe(true);
    });
  });

  it("keeps a card's hidden tags, three hundred of them, within the screen, scrolling", async () => {
    const user = userEvent.setup();

    render(
      <EntryCardTags
        tags={Array.from({ length: 300 }, (_, index) => ({ key: `t${String(index)}`, label: `Tag ${String(index)}` }))}
        labels={{ tags: 'Tags', more: 'Autres tags' }}
        locale="fr"
      />,
    );
    await user.click(await screen.findByRole('button', { name: /Autres tags/ }));

    await expectReachable(await opened('entry-card-tags-more-content', 'entry-card-tag'));
  });

  // The listing's popups (`@figatellultimate/facets/react`), styled by this stylesheet.
  const TERMS = Array.from({ length: 300 }, (_, index) => `t${String(index)}`);
  const SORTS = Array.from({ length: 60 }, (_, index) => `s${String(index)}`);

  const engine = defineFacetedCollection<string>({
    items: TERMS,
    key: String,
    facets: { tags: { values: (item) => [item] } },
    sorts: Object.fromEntries(SORTS.map((sort) => [sort, () => 0])),
    perPage: 1,
  });

  /** A listing of three hundred items, one a page, each its own term, sorted sixty ways. */
  function Listing({
    children,
  }: {
    readonly children: (binding: ReturnType<typeof useFacetedCollection>) => ReactNode;
  }) {
    return children(useFacetedCollection(engine, { search: '', navigate: () => undefined }));
  }

  it.each([
    [
      'a sort select of sixty sorts',
      'sort-select-content',
      'sort-select-item',
      (binding: ReturnType<typeof useFacetedCollection>) => (
        <SortSelect binding={binding} labels={{ trigger: 'Trier', sort: (sort) => `Tri ${sort}` }} />
      ),
      'Trier',
    ],
    [
      'a page select of three hundred pages',
      'page-select-content',
      'page-select-item',
      (binding: ReturnType<typeof useFacetedCollection>) => (
        <PageSelect
          binding={binding}
          locale="fr"
          labels={{ trigger: 'Aller à la page', current: (page, pages) => `${String(page)}/${String(pages)}` }}
        />
      ),
      'Aller à la page',
    ],
    [
      'a facet of three hundred terms',
      'facet-options-content',
      'facet-options-item',
      (binding: ReturnType<typeof useFacetedCollection>) => (
        <FacetOptions
          binding={binding}
          facet="tags"
          locale="fr"
          labels={{
            trigger: () => 'Tags',
            filter: 'Filtrer',
            list: 'Tags',
            empty: 'Aucun',
            term: (term) => term,
            clear: 'Effacer',
            unavailable: 'Indisponible',
          }}
        />
      ),
      'Tags',
    ],
  ] as const)('keeps %s within the screen, scrolling', async (_, slot, item, widget, name) => {
    const user = userEvent.setup();

    render(<Listing>{widget}</Listing>);
    await user.click(screen.getByRole(slot === 'facet-options-content' ? 'button' : 'combobox', { name }));

    await expectReachable(await opened(slot, item));
  });
});
