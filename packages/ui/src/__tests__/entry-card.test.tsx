// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { ENTRY_CARD_IMAGE_SIZES, EntryCard } from '../index.js';

function renderCard(locale = 'fr') {
  const user = userEvent.setup();

  render(
    <main>
      <EntryCard
        href="/blog/news/bot/post-01"
        title="«Le bot démarre»"
        description="«Une description»"
        image="/covers/post-01.svg"
        date="2026-11-12"
        locale={locale}
        tags={[{ key: 'bot', label: '«Bot»' }]}
        authors={[
          { key: 'gustave', name: '«Gustave»', avatar: '/authors/gustave.svg', bio: '«Écrit le bot.»' },
          { key: 'arnaud', name: '«Arnaud»' },
        ]}
        labels={{ tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' }}
      />
    </main>,
  );

  return { user };
}

afterEach(() => {
  cleanup();
});

describe('EntryCard', () => {
  it('is an article named by its title link, the image decorative, and passes axe @allure.label.tag:accessibility', async () => {
    renderCard();
    const article = screen.getByRole('article');

    expect(within(article).getByRole('link', { name: '«Le bot démarre»' }).getAttribute('href')).toBe(
      '/blog/news/bot/post-01',
    );
    // One link for assistive technologies: the image's is hidden and out of the tab order.
    expect(within(article).getAllByRole('link')).toHaveLength(1);
    expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });

  it.each([
    [undefined, 'lazy', null],
    [true, 'eager', 'high'],
  ])(
    'loads its image lazily, or at once with a high priority as one of the first cards in view (priority: %s)',
    (priority, loading, fetchPriority) => {
      render(
        <EntryCard
          href="/blog/a"
          title="«A»"
          image="/covers/a.svg"
          locale="fr"
          labels={{ tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' }}
          {...(priority === undefined ? {} : { priority })}
        />,
      );
      const image = document.querySelector('[data-slot="entry-card-image"]');

      expect(image?.getAttribute('loading')).toBe(loading);
      expect(image?.getAttribute('fetchpriority')).toBe(fetchPriority);
      // The sizes an app's preload of the image repeats, so that the browser fetches it once.
      expect(image?.getAttribute('sizes')).toBe(ENTRY_CARD_IMAGE_SIZES);
    },
  );

  it('forwards custom imageSizes when a layout sizes the card media differently', () => {
    render(
      <EntryCard
        href="/blog/a"
        title="«A»"
        image="/covers/a.svg"
        imageSizes="(max-width: 36rem) 5.5rem, 8rem"
        locale="fr"
        labels={{ tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' }}
      />,
    );

    expect(document.querySelector('[data-slot="entry-card-image"]')?.getAttribute('sizes')).toBe(
      '(max-width: 36rem) 5.5rem, 8rem',
    );
  });

  it.each([
    [{ title: '«Saga»', label: '«Saga · 2/4»', href: '/series/saga' }, 'A', '«Saga · 2/4»', '/series/saga'],
    [{ title: '«Saga»' }, 'SPAN', '«Saga»', null],
  ])(
    "shows the series it belongs to, its label or its title, linked to the series' page when given one",
    (series, tag, text, href) => {
      render(
        <EntryCard
          href="/blog/a"
          title="«A»"
          locale="fr"
          series={series}
          labels={{ tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' }}
        />,
      );
      const badge = document.querySelector('[data-slot="entry-card-series-badge"]');

      expect([badge?.tagName, badge?.textContent, badge?.getAttribute('href') ?? null]).toEqual([tag, text, href]);
    },
  );

  it('shows no series badge for an entry in no series', () => {
    renderCard();

    expect(document.querySelector('[data-slot="entry-card-series"]')).toBeNull();
  });

  it('shows the date for the locale, without shifting it by a day', () => {
    renderCard('fr');
    expect(screen.getByText('12 novembre 2026').getAttribute('datetime')).toBe('2026-11-12');
    cleanup();
    renderCard('en');
    expect(screen.getByText('November 12, 2026')).toBeDefined();
  });

  it('shows the reading time the app words beside the date, and alone without a date; nothing without either', () => {
    const labels = { tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' };
    const meta = () => document.querySelector('[data-slot="entry-card-meta"]');

    render(<EntryCard href="/a" title="«A»" locale="fr" date="2026-11-12" reading="«4 min»" labels={labels} />);
    expect(meta()?.textContent).toBe('12 novembre 2026«4 min»');
    cleanup();
    render(<EntryCard href="/a" title="«A»" locale="fr" reading="«4 min»" labels={labels} />);
    expect(meta()?.textContent).toBe('«4 min»');
    cleanup();
    render(<EntryCard href="/a" title="«A»" locale="fr" labels={labels} />);
    expect(meta()).toBeNull();
  });

  it('reads a date and time without a time zone as UTC, as the site does, whatever the machine’s time zone', () => {
    render(
      <EntryCard
        href="/a"
        title="«A»"
        locale="fr"
        date="2027-01-01 00:30"
        labels={{ tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' }}
      />,
    );

    expect(screen.getByText('1 janvier 2027')).toBeDefined();
  });

  it('names its lists by the labels, tags and authors from the app', () => {
    renderCard();
    expect(within(screen.getByRole('list', { name: '«Tags»' })).getByText('«Bot»')).toBeDefined();
    expect(within(screen.getByRole('list', { name: '«Auteurs»' })).getAllByRole('listitem')).toHaveLength(2);
  });

  it('keyboard: an author with a bio is focusable and opens its preview on focus @allure.label.tag:accessibility', async () => {
    const { user } = renderCard();

    await user.tab();
    await user.tab();
    expect(document.activeElement?.textContent).toBe('«Gustave»');
    expect(await screen.findByText('«Écrit le bot.»')).toBeDefined();
    // An author without a bio is plain text: not in the tab order.
    await user.tab();
    expect(document.activeElement?.textContent).not.toBe('«Arnaud»');
  });

  it('touch/click: an author with a bio and no page link is a button whose popover opens on click, closes on Escape without reopening, and passes axe @allure.label.tag:accessibility', async () => {
    const { user } = renderCard();
    const gustave = screen.getByRole('button', { name: '«Gustave»' });

    await user.click(gustave);
    expect(await screen.findByText('«Écrit le bot.»')).toBeDefined();
    expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
    // Hovering a click-pinned popover and leaving must not flip it back to hover-dismissed.
    await user.hover(gustave);
    await new Promise((resolve) => setTimeout(resolve, 250));
    await user.unhover(gustave);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(screen.getByText('«Écrit le bot.»')).toBeDefined();
    await user.keyboard('{Escape}');
    expect(screen.queryByText('«Écrit le bot.»')).toBeNull();
    expect(document.activeElement).toBe(gustave);
    // Re-opening by click and clicking the trigger again closes it on the first click.
    await user.click(gustave);
    expect(await screen.findByText('«Écrit le bot.»')).toBeDefined();
    await user.click(gustave);
    expect(screen.queryByText('«Écrit le bot.»')).toBeNull();
  });

  it('an author with a page is a link to it, still previewing its bio on focus, and passes axe @allure.label.tag:accessibility', async () => {
    const user = userEvent.setup();

    render(
      <main>
        <EntryCard
          href="/blog/news/bot/post-01"
          title="«Le bot démarre»"
          locale="fr"
          authors={[
            { key: 'gustave', name: '«Gustave»', bio: '«Écrit le bot.»', href: '/authors/gustave' },
            { key: 'arnaud', name: '«Arnaud»', href: '/authors/arnaud' },
          ]}
          labels={{ tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' }}
        />
      </main>,
    );
    const gustave = screen.getByRole('link', { name: '«Gustave»' });

    expect(gustave.getAttribute('href')).toBe('/authors/gustave');
    // Without a bio, still a link: the page is the point.
    expect(screen.getByRole('link', { name: '«Arnaud»' }).getAttribute('href')).toBe('/authors/arnaud');
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(gustave);
    expect(await screen.findByText('«Écrit le bot.»')).toBeDefined();
    expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });

  it.each([
    ['by default, a level 2 heading: the page title above it is its h1', undefined, 2],
    ['a level 3 heading under a section heading', 3, 3],
    ['a level 6 heading as deep as needed', 6, 6],
  ] as const)('titles the card with %s', (_, headingLevel, level) => {
    render(
      <EntryCard
        href="/blog/a"
        title="«Un article»"
        locale="fr"
        labels={{ tags: '«Tags»', authors: '«Auteurs»', more: '«Autres tags»' }}
        {...(headingLevel === undefined ? {} : { headingLevel })}
      />,
    );

    expect(screen.getByRole('heading', { name: '«Un article»' }).tagName).toBe(`H${String(level)}`);
  });

  it('renders no text of its own', () => {
    renderCard();
    const texts: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? '';

      if (text !== '') texts.push(text);
    }

    // Every text is the app's data, or what the locale formats: the date, and the tags pill's count (`+2`).
    expect(
      texts.filter((text) => !/^«[^«»]*»$/.test(text) && text !== '12 novembre 2026' && !/^\+\d+$/.test(text)),
    ).toEqual([]);
  });
});
