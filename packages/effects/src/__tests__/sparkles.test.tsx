// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Sparkles } from '../sparkles.js';

afterEach(() => {
  cleanup();
});

describe('Sparkles', () => {
  it('is decorative: a canvas hidden from assistive technologies, with no text', () => {
    const { container } = render(<Sparkles />);
    const canvas = container.querySelector('canvas');

    expect(canvas?.dataset['slot']).toBe('sparkles');
    expect(canvas?.getAttribute('aria-hidden')).toBe('true');
    expect(canvas?.textContent).toBe('');
  });

  it('mounts and unmounts without a 2D context (happy-dom has none): nothing drawn, nothing left running', () => {
    const { unmount } = render(<Sparkles />);

    expect(() => {
      unmount();
    }).not.toThrow();
  });
});

describe('Sparkles, on resize', () => {
  // The browser's edges: a 2D context that draws nothing, the canvas's box, and a ResizeObserver fired by hand.
  const context = {
    setTransform: (): void => undefined,
    clearRect: (): void => undefined,
    beginPath: (): void => undefined,
    arc: (): void => undefined,
    fill: (): void => undefined,
    fillStyle: '',
    globalAlpha: 1,
  };
  let box = 1000;
  let resized: (() => void)[] = [];
  let disconnected = false;

  beforeEach(() => {
    box = 1000;
    resized = [];
    disconnected = false;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { configurable: true, value: () => context });
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => box });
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
    vi.unstubAllGlobals();
  });

  const resize = (width: number): void => {
    box = width;
    act(() => {
      for (const callback of resized) callback();
    });
  };

  it('sizes the canvas immediately on every resize', () => {
    const { container } = render(<Sparkles />);
    const canvas = container.querySelector('canvas');

    expect(canvas?.width).toBe(1000);
    resize(1200);
    expect(canvas?.width).toBe(1200);
    resize(1600);
    expect(canvas?.width).toBe(1600);
  });

  it('disconnects its ResizeObserver on unmount', () => {
    const { container, unmount } = render(<Sparkles />);
    const canvas = container.querySelector('canvas');

    resize(1200);
    unmount();
    resize(1600);

    expect(disconnected).toBe(true);
    expect(canvas?.width).toBe(1200);
  });
});
