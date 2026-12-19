// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { Series } from '../index.js';

const PARTS = [
  { url: '/blog/a', title: 'Part One', order: 1, current: false },
  { url: '/blog/b', title: 'Part Two', order: 2, current: true },
  { url: '/blog/c', title: 'Part Three', order: 3, current: false },
];

const LABELS = {
  nav: '«series.nav»',
  progress: '«Part 2 of 3»',
  overview: '«View all parts»',
};

afterEach(() => {
  cleanup();
});

describe('Series', () => {
  it('renders a collapsible navigation landmark closed by default, marks the current part, and passes axe @allure.label.tag:accessibility', async () => {
    const { container } = render(<Series title="«Saga»" parts={PARTS} href="/series/saga" labels={LABELS} />);
    const nav = screen.getByRole('navigation', { name: '«series.nav»' });
    const details = container.querySelector('details');

    expect(details?.hasAttribute('open')).toBe(false);
    expect(within(nav).getByText('«Part 2 of 3»')).toBeTruthy();
    expect(within(nav).getByText('«Saga»')).toBeTruthy();

    const current = container.querySelector('[aria-current="page"]');

    expect(current?.textContent).toBe('Part Two');
    expect(current?.tagName).toBe('SPAN');

    const links = within(nav).getAllByRole('link');

    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Part One', '/blog/a'],
      ['Part Three', '/blog/c'],
      ['«View all parts»', '/series/saga'],
    ]);

    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });

    expect(results.violations).toEqual([]);
  });

  it('starts expanded when defaultOpen is true and renders nothing when parts is empty @allure.label.tag:navigation', () => {
    const { rerender, container } = render(<Series title="«Saga»" parts={PARTS} labels={LABELS} defaultOpen />);

    expect(container.querySelector('details')?.hasAttribute('open')).toBe(true);

    rerender(<Series title="«Saga»" parts={[]} labels={LABELS} />);
    expect(container.innerHTML).toBe('');
  });
});
