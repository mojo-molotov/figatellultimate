// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server.browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Confetti } from '../confetti.js';

class ReducedMotionMedia extends EventTarget implements MediaQueryList {
  onchange: MediaQueryList['onchange'] = null;
  readonly matches = true;

  constructor(readonly media: string) {
    super();
  }

  addListener(): void {
    return undefined;
  }

  removeListener(): void {
    return undefined;
  }
}

const context = {
  setTransform: (): void => undefined,
  clearRect: (): void => undefined,
  beginPath: (): void => undefined,
  arc: (): void => undefined,
  fill: (): void => undefined,
  fillRect: (): void => undefined,
  save: (): void => undefined,
  restore: (): void => undefined,
  translate: (): void => undefined,
  rotate: (): void => undefined,
  fillStyle: '',
  globalAlpha: 1,
};

describe('Confetti', () => {
  let frames: Map<number, FrameRequestCallback>;

  beforeEach(() => {
    frames = new Map();
    let next = 0;

    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { configurable: true, value: () => context });
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => 300 });
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientHeight', { configurable: true, get: () => 200 });
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      next += 1;
      frames.set(next, callback);

      return next;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      frames.delete(id);
    });
  });

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'getContext');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientHeight');
    vi.unstubAllGlobals();
  });

  it('shares one animation loop between instances and releases it on unmount', () => {
    const first = render(<Confetti active />);
    const second = render(<Confetti active />);

    expect(frames.size).toBe(1);
    first.unmount();
    expect(frames.size).toBe(1);
    second.unmount();
    expect(frames.size).toBe(0);
  });

  it('stops by itself once every particle is spent and the sunburst has faded', () => {
    const { rerender } = render(<Confetti active />);

    expect(frames.size).toBe(1);

    act(() => {
      for (let time = 0; time < 4000; time += 16) {
        for (const [id, frame] of [...frames.entries()]) {
          frames.delete(id);
          frame(time);
        }
      }
    });

    rerender(<Confetti active={false} />);

    act(() => {
      for (let time = 4000; time < 6000; time += 16) {
        for (const [id, frame] of [...frames.entries()]) {
          frames.delete(id);
          frame(time);
        }
      }
    });

    expect(frames.size).toBe(0);
  });

  it('renders and animates no sunburst when disabled, while confetti plays', () => {
    render(<Confetti active sunburst={false} />);

    expect(document.querySelector('[data-slot="sunburst"]')).toBeNull();
    expect(frames.size).toBe(1);

    act(() => {
      for (let time = 0; time < 4000; time += 16) {
        for (const [id, frame] of [...frames.entries()]) {
          frames.delete(id);
          frame(time);
        }
      }
    });

    expect(frames.size).toBe(0);
  });

  it('fades the sunburst out after the CTA becomes inactive', () => {
    const { rerender } = render(<Confetti active />);
    const rays = document.querySelector<HTMLElement>('[data-slot="sunburst"]');

    expect(rays?.hasAttribute('data-active')).toBe(true);
    rerender(<Confetti active={false} />);
    expect(rays?.hasAttribute('data-active')).toBe(true);

    act(() => {
      for (let time = 0; time < 2000; time += 16) {
        for (const [id, frame] of [...frames.entries()]) {
          frames.delete(id);
          frame(time);
        }
      }
    });

    expect(rays?.hasAttribute('data-active')).toBe(false);
    expect(rays?.style.opacity).toBe('');
  });

  it('prerenders without reading the document during render', () => {
    expect(renderToStaticMarkup(<Confetti active />)).not.toContain('sunburst-viewport');
  });

  it('is decorative and stays still with reduced motion @allure.label.tag:accessibility', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((media) => new ReducedMotionMedia(media));
    render(<Confetti active />);
    const canvas = document.body.querySelector('canvas[data-slot="confetti"]');

    expect(canvas?.getAttribute('aria-hidden')).toBe('true');
    expect(canvas?.textContent).toBe('');
    expect(frames.size).toBe(0);
  });
});
