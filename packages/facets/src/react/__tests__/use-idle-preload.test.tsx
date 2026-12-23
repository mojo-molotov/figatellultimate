// @vitest-environment happy-dom
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { IdlePreload, useIdlePreload } from '../index.js';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('useIdlePreload', () => {
  it('skips preloading when skipMedia matches', () => {
    const load = vi.fn(() => Promise.resolve());

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    );
    vi.useFakeTimers();

    function Probe() {
      useIdlePreload(load);

      return null;
    }

    render(<Probe />);
    vi.advanceTimersByTime(2000);
    expect(load).not.toHaveBeenCalled();
  });

  it('uses requestIdleCallback when available and cancels on unmount', () => {
    const load = vi.fn(() => Promise.resolve());
    let scheduled: (() => void) | undefined;
    let longest: number | undefined;
    const cancel = vi.fn();

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    vi.stubGlobal(
      'requestIdleCallback',
      vi.fn((cb: () => void, options?: IdleRequestOptions) => {
        scheduled = cb;
        longest = options?.timeout;

        return 42;
      }),
    );
    vi.stubGlobal('cancelIdleCallback', cancel);

    function Probe() {
      useIdlePreload(load, { maxDelay: 300 });

      return null;
    }

    const { unmount } = render(<Probe />);

    expect(scheduled).toBeDefined();
    // A page that is never idle loads it all the same.
    expect(longest).toBe(300);
    scheduled?.();
    expect(load).toHaveBeenCalledTimes(1);
    unmount();
    expect(cancel).toHaveBeenCalledWith(42);
  });

  it('falls back to setTimeout when requestIdleCallback is absent', () => {
    const load = vi.fn(() => Promise.resolve());

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    // The fake timers first: in a real browser they install a fake `requestIdleCallback` too, which the stub then removes.
    vi.useFakeTimers();
    vi.stubGlobal('requestIdleCallback', undefined);

    function Probe() {
      useIdlePreload(load, { fallbackDelay: 500 });

      return null;
    }

    render(<Probe />);
    vi.advanceTimersByTime(499);
    expect(load).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('IdlePreload renders nothing and delegates to useIdlePreload', () => {
    const load = vi.fn(() => Promise.resolve());

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
    vi.useFakeTimers();
    vi.stubGlobal('requestIdleCallback', undefined);

    const { container } = render(<IdlePreload load={load} fallbackDelay={200} />);

    expect(container.innerHTML).toBe('');
    vi.advanceTimersByTime(200);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
