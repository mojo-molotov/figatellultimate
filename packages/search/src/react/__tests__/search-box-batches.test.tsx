// @vitest-environment happy-dom
import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderBox, options, active, mockTouchScreen } from './search-box-harness.js';

describe('SearchBox: further batches', () => {
  it('"see more" loads the next batch, makes its first result active and brings focus back to the field @allure.label.tag:accessibility', async () => {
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
    // Compare as booleans so allure-vitest never attempts an unbounded JSON.stringify on a live DOM node.
    expect(document.activeElement === field()).toBe(true);
    expect(screen.queryByRole('button', { name: '«voir plus»' }) === null).toBe(true);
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

      expect(sentinel !== null).toBe(true);
      await waitFor(() => {
        expect(observedTarget === sentinel).toBe(true);
      });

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
      expect(document.activeElement === field()).toBe(false);
      expect(active()).toBeNull();
      // Once every result is loaded, the sentinel unmounts and disconnects its observer.
      await waitFor(() => {
        expect(document.querySelector('[data-slot="search-box-more-sentinel"]') === null).toBe(true);
        expect(disconnected).toBe(true);
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('"see more" tapped on a touch screen loads the next batch without returning focus to the field @allure.label.tag:accessibility', async () => {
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
      expect(document.activeElement === field()).toBe(false);
      // Without focus in the field, no result appears active until the user returns to the field.
      expect(active()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('"see more" activated by keyboard still returns focus to the field on a touch screen @allure.label.tag:accessibility', async () => {
    mockTouchScreen();

    const { user, field } = renderBox();

    try {
      await user.type(field(), 'chevaux');
      await waitFor(() => {
        expect(options()).toHaveLength(5);
      });
      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
      expect(document.activeElement === screen.getByRole('button', { name: '«voir plus»' })).toBe(true);
      await user.keyboard('{Enter}');
      await waitFor(() => {
        expect(options()).toHaveLength(7);
      });
      expect(document.activeElement === field()).toBe(true);
      expect(active()).toBe('/doc/5');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
