// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { BackToTop } from '../index.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('keeps the button hidden at the bottom and during elastic overscroll', () => {
  const root = document.documentElement;
  const scroller = document.scrollingElement ?? root;

  vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(600);
  vi.spyOn(scroller, 'scrollHeight', 'get').mockReturnValue(2000);
  render(<BackToTop label="Back to top" />);
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Back to top' });

  const scroll = (y: number): void => {
    vi.stubGlobal('scrollY', y);
    fireEvent.scroll(window);
  };

  scroll(480);
  expect(button.hasAttribute('data-visible')).toBe(true);
  expect(button.disabled).toBe(false);

  for (const y of [1399.5, 1400, 1530, 1400]) {
    scroll(y);
    expect(button.hasAttribute('data-visible')).toBe(false);
    expect(button.disabled).toBe(true);
  }

  scroll(480);
  expect(button.hasAttribute('data-visible')).toBe(true);
  expect(button.disabled).toBe(false);
});
