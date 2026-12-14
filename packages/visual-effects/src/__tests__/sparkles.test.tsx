// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Sparkles } from '../sparkles.js';

afterEach(() => {
  cleanup();
});

describe('Sparkles', () => {
  it('is decorative: a canvas hidden from assistive technologies, with no text @allure.label.severity:minor', () => {
    const { container } = render(<Sparkles />);
    const canvas = container.querySelector('canvas');

    expect(canvas?.dataset['slot']).toBe('sparkles');
    expect(canvas?.getAttribute('aria-hidden')).toBe('true');
    expect(canvas?.textContent).toBe('');
  });

  it('mounts and unmounts without a 2D context (happy-dom has none): nothing drawn, nothing left running @allure.label.severity:minor', () => {
    const { unmount } = render(<Sparkles />);

    expect(() => {
      unmount();
    }).not.toThrow();
  });
});

describe('Sparkles, on resize', () => {
  // The browser's edges: a 2D context that records arcs drawn, the canvas's box, and a ResizeObserver fired by hand.
  let drawn: { readonly x: number; readonly y: number; readonly radius: number }[] = [];

  const context = {
    setTransform: (): void => undefined,
    clearRect: (): void => {
      drawn = [];
    },
    beginPath: (): void => undefined,
    arc: (x: number, y: number, radius: number): void => {
      drawn.push({ x, y, radius });
    },
    fill: (): void => undefined,
    fillStyle: '',
    globalAlpha: 1,
  };

  let boxWidth = 1000;
  let boxHeight = 800;
  let resized: (() => void)[] = [];
  let disconnected = false;

  beforeEach(() => {
    drawn = [];
    boxWidth = 1000;
    boxHeight = 800;
    resized = [];
    disconnected = false;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { configurable: true, value: () => context });
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => boxWidth });
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientHeight', { configurable: true, get: () => boxHeight });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized.push(callback);
        }

        observe(): void {
          // Fired by hand.
        }

        disconnect(): void {
          disconnected = true;
          resized = [];
        }
      },
    );
  });

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'getContext');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientHeight');
    vi.unstubAllGlobals();
  });

  const resize = (width: number, height = boxHeight): void => {
    boxWidth = width;
    boxHeight = height;
    act(() => {
      for (const callback of resized) callback();
    });
  };

  it('sizes the canvas immediately and redraws synchronously on every resize @allure.label.severity:minor', () => {
    const { container } = render(<Sparkles />);
    const canvas = container.querySelector('canvas');

    expect(canvas?.width).toBe(1000);
    expect(drawn.length).toBeGreaterThan(0);
    resize(1200);
    expect(canvas?.width).toBe(1200);
    expect(drawn.length).toBeGreaterThan(0);
    resize(1600);
    expect(canvas?.width).toBe(1600);
    expect(drawn.length).toBeGreaterThan(0);
  });

  it('preserves existing particles across resizes instead of regenerating them on every pixel @allure.label.severity:minor', () => {
    const cancel = vi.spyOn(window, 'cancelAnimationFrame');

    render(<Sparkles />);
    const before = [...drawn];

    expect(before.length).toBeGreaterThan(0);
    cancel.mockClear();

    resize(1200);
    const after = [...drawn];

    // Widening by 200px keeps every start-margin particle at its exact (x, y) and shifts every end-margin particle by +200px.
    for (const particle of before) {
      const preserved = after.some(
        (candidate) =>
          candidate.y === particle.y &&
          candidate.radius === particle.radius &&
          (candidate.x === particle.x || candidate.x === particle.x + 200),
      );

      expect(preserved).toBe(true);
    }

    // Active animation keeps running without cancelling/restarting rAF on every resize callback.
    expect(cancel).not.toHaveBeenCalled();
  });

  it('disconnects its ResizeObserver on unmount @allure.label.severity:minor', () => {
    const { container, unmount } = render(<Sparkles />);
    const canvas = container.querySelector('canvas');

    resize(1200);
    unmount();
    resize(1600);

    expect(disconnected).toBe(true);
    expect(canvas?.width).toBe(1200);
  });
});
