// @vitest-environment happy-dom
import '../styles.css';

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { BackToTop } from '../index.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('keeps the button hidden at the bottom and during elastic overscroll @allure.label.severity:minor', () => {
  const root = document.documentElement;
  const scroller = document.scrollingElement ?? root;

  vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(600);
  vi.spyOn(scroller, 'scrollHeight', 'get').mockReturnValue(2000);
  render(<BackToTop label="Back to top" />);
  const button = screen.getByRole<HTMLButtonElement>('button', { hidden: true });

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

it('shows the inline button only when the page can scroll at least 320 pixels @allure.label.severity:minor', () => {
  const root = document.documentElement;
  const scroller = document.scrollingElement ?? root;
  const height = vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(600);

  vi.spyOn(scroller, 'scrollHeight', 'get').mockReturnValue(919);
  render(<BackToTop label="Back to top" variant="inline" />);
  expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull();

  height.mockReturnValue(599);
  fireEvent(window, new Event('resize'));
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Back to top' }).disabled).toBe(false);

  height.mockReturnValue(600);
  fireEvent(window, new Event('resize'));
  expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull();
});

it.skipIf(navigator.userAgent.includes('HappyDOM'))(
  'updates the inline button in a plain footer as the content grows and shrinks @allure.label.severity:minor',
  async () => {
    const page = (extraHeight: number) => (
      <>
        <main style={{ height: window.innerHeight + extraHeight }} />
        <footer>
          <BackToTop label="Back to top" variant="inline" />
        </footer>
      </>
    );

    const { rerender } = render(page(100));

    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull();
    rerender(page(340));
    await screen.findByRole('button', { name: 'Back to top' });

    rerender(page(100));
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull();
    });
  },
);

it.skipIf(navigator.userAgent.includes('HappyDOM'))(
  'uses the Reveal marker in the explicit inline mode @allure.label.severity:minor',
  () => {
    const button = <BackToTop label="Back to top" variant="inline" inlineVisibility="reveal" />;
    const { rerender } = render(button);

    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull();
    rerender(<div data-slot="reveal">{button}</div>);
    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull();
    rerender(
      <div data-slot="reveal" data-revealing="">
        {button}
      </div>,
    );
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Back to top' }).disabled).toBe(false);
    rerender(<div data-slot="reveal">{button}</div>);
    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull();
  },
);
