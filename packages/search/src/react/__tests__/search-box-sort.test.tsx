// @vitest-environment happy-dom
import { screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';

import { sorts, renderBox, options, active, violations } from './search-box-harness.js';

describe('SearchBox: sort', () => {
  it('offers no sort unless given one', () => {
    renderBox();
    expect(screen.queryByRole('combobox', { name: '«trier»' })).toBeNull();
  });

  it('sorts in the field: relevance first, then the chosen sort, priming the first result once focus returns to the field @allure.label.tag:accessibility', async () => {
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
});
