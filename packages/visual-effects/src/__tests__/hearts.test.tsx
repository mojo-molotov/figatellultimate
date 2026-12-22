// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import * as fc from 'fast-check';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HEARTS, Hearts, nextHeart } from '../hearts.js';

const shown = (container: HTMLElement): string | null | undefined =>
  container.querySelector('[data-state="shown"]')?.textContent;

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('nextHeart', () => {
  it('always gives another heart of the list', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...HEARTS),
        fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true }),
        (current, random) => {
          const next = nextHeart(HEARTS, current, random);

          expect(next).not.toBe(current);
          expect(HEARTS).toContain(next);
        },
      ),
    );
  });

  it('keeps the only heart there is', () => {
    expect(nextHeart(['❤️'], '❤️', 0.5)).toBe('❤️');
  });
});

describe('Hearts', () => {
  it('starts with the first heart, both slots hidden from assistive technologies, the label read instead', () => {
    const { container } = render(<Hearts label="love" />);

    expect(shown(container)).toBe('❤️');
    expect(container.querySelectorAll('[data-state="shown"]')).toHaveLength(1);

    for (const heart of container.querySelectorAll('[data-slot="heart"]'))
      expect(heart.getAttribute('aria-hidden')).toBe('true');

    expect(container.querySelector('[data-slot="hearts-label"]')?.textContent).toBe('love');
  });

  it('changes heart every `every` milliseconds, never to the same one, one shown at a time, whatever the app renders meanwhile', () => {
    // The app's props written inline: a new list and a new function at each of its renders.
    const hearts = () => <Hearts label="love" every={1000} values={[...HEARTS]} random={() => 0.5} />;
    const { container, rerender } = render(hearts());
    let previous = shown(container);

    for (let change = 0; change < 20; change++) {
      act(() => {
        vi.advanceTimersByTime(500);
      });
      rerender(hearts());
      act(() => {
        vi.advanceTimersByTime(499);
      });
      expect(shown(container)).toBe(previous);
      act(() => {
        vi.advanceTimersByTime(1);
      });
      const current = shown(container);

      expect(current).not.toBe(previous);
      expect(container.querySelectorAll('[data-state="shown"]')).toHaveLength(1);
      previous = current;
    }
  });

  it('stops its timer once unmounted', () => {
    const { unmount } = render(<Hearts label="love" every={1000} />);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
