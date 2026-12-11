// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createConfetti, type ConfettiController } from '../confetti-engine.js';

const translations: number[] = [];

const context = {
  setTransform: (): void => undefined,
  clearRect: (): void => undefined,
  beginPath: (): void => undefined,
  arc: (): void => undefined,
  fill: (): void => undefined,
  fillRect: (): void => undefined,
  save: (): void => undefined,
  restore: (): void => undefined,
  translate: (x: number): void => {
    translations.push(x);
  },
  rotate: (): void => undefined,
  fillStyle: '',
  globalAlpha: 1,
};

describe('Confetti controller', () => {
  let frames: Map<number, FrameRequestCallback>;
  let controller: ConfettiController;
  let rays: HTMLDivElement;
  let now: number;

  beforeEach(() => {
    translations.length = 0;
    frames = new Map();
    now = 0;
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

    const canvas = document.createElement('canvas');

    rays = document.createElement('div');
    Object.defineProperty(rays, 'clientWidth', { configurable: true, get: () => 320 });
    Object.defineProperty(rays, 'clientHeight', { configurable: true, get: () => 320 });
    controller = createConfetti(canvas, rays);
  });

  afterEach(() => {
    controller.destroy();
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'getContext');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientHeight');
    vi.unstubAllGlobals();
  });

  const advance = (milliseconds: number): void => {
    for (let time = 0; time < milliseconds; time += 50) {
      now += 50;

      for (const [id, frame] of [...frames.entries()]) {
        frames.delete(id);
        frame(now);
      }
    }
  };

  it('adds overlapping bursts instead of resetting particles already in flight', () => {
    controller.setActive(true);
    advance(16);
    expect(translations).toHaveLength(90);

    controller.setActive(false);
    controller.setActive(true);
    advance(32);
    expect(translations).toHaveLength(270);
  });

  it('resumes rotation at the same angle after a completed fade and a new hover', () => {
    controller.setActive(true);
    advance(250);

    controller.setActive(false);
    advance(2500);
    const angle = rays.style.rotate;

    expect(rays.hasAttribute('data-active')).toBe(false);
    expect(rays.style.rotate).toBe(angle);

    controller.setActive(true);
    expect(rays.style.rotate).toBe(angle);
    advance(50);
    expect(Number.parseFloat(rays.style.rotate)).toBeGreaterThanOrEqual(Number.parseFloat(angle));
  });

  it('expands the sunburst to the viewport, then fades it out at full size', () => {
    controller.setActive(true);
    advance(1);
    expect(rays.style.scale).toBe('0');
    advance(1500);
    expect(rays.style.scale).not.toBe('');
    expect(rays.hasAttribute('data-active')).toBe(true);

    controller.setActive(false);
    const fullSize = rays.style.scale;

    advance(200);
    expect(rays.style.scale).toBe(fullSize);
    expect(rays.hasAttribute('data-active')).toBe(true);
    expect(Number.parseFloat(rays.style.opacity)).toBeLessThan(0.04);

    advance(2000);
    expect(rays.style.opacity).toBe('0');
    expect(rays.hasAttribute('data-active')).toBe(false);
    expect(frames.size).toBe(0);
  });
});
