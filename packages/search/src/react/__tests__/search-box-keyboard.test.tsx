// @vitest-environment happy-dom
import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { createSearch } from '../../index.js';
import { SearchBox } from '../index.js';
import { type Collection, LABELS, renderBox, options, active, mockMobileViewport } from './search-box-harness.js';

describe('SearchBox: keyboard', () => {
  it('keyboard: ↓ ↑ move through results with focus staying in the field, Enter opens the active one @allure.label.tag:accessibility', async () => {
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

  it('keyboard: ↓ on the last result reaches "see more" alone (no active result), Enter loads more, ↑ comes back to the last @allure.label.tag:accessibility', async () => {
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

  it('keyboard: ↓ on the last result stays on it when there is no "see more" @allure.label.tag:accessibility', async () => {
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

  it('keyboard: ↑ on the first result leaves the results for the field alone, scrolls it into view, ↓ comes back to the first @allure.label.tag:accessibility', async () => {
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

  it('keyboard: Home and End go to the first and last result @allure.label.tag:accessibility', async () => {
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

  it('keyboard: Escape clears the term @allure.label.tag:accessibility', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await user.keyboard('{Escape}');
    expect(field()).toHaveProperty('value', '');
    await waitFor(() => {
      expect(options()).toHaveLength(0);
    });
  });

  it('navigates in all four arrow directions when results are arranged in a multi-column grid @allure.label.tag:accessibility', async () => {
    const entries = Array.from({ length: 8 }, (_, index) => ({
      url: `/blog/post-${String(index)}`,
      title: `Post ${String(index)}`,
    }));

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      batch: 6,
      throttle: 0,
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

  it('keeps 4-way grid arrows working after Tab/Shift+Tab selection and isolates collection toolbar arrows from cmdk @allure.label.tag:accessibility', async () => {
    mockMobileViewport();

    const entries = Array.from({ length: 6 }, (_, index) => ({
      url: `/blog/post-${String(index)}`,
      title: `Post ${String(index)}`,
    }));

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      batch: 6,
      throttle: 0,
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
});
