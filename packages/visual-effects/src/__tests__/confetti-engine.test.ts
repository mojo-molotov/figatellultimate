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
  let anchor: HTMLDivElement;
  let anchorBox: DOMRect;
  let canvas: HTMLCanvasElement;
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

    anchor = document.createElement('div');
    anchorBox = new DOMRect(0, 0, 76, 58);
    vi.spyOn(anchor, 'getBoundingClientRect').mockImplementation(() => anchorBox);

    canvas = document.createElement('canvas');
    rays = document.createElement('div');
    Object.defineProperty(rays, 'clientWidth', { configurable: true, get: () => 320 });
    Object.defineProperty(rays, 'clientHeight', { configurable: true, get: () => 320 });
    controller = createConfetti(canvas, rays, anchor);
  });

  afterEach(() => {
    controller.destroy();
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'getContext');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientHeight');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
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

  it('adds overlapping bursts instead of resetting particles already in flight @allure.label.severity:minor', () => {
    controller.setActive(true);
    advance(16);
    expect(translations).toHaveLength(90);

    controller.setActive(false);
    controller.setActive(true);
    advance(32);
    expect(translations).toHaveLength(270);
  });

  it('resizes the canvas and keeps in-flight particles centered after a layout change @allure.label.severity:minor', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.25);

    controller.setActive(true);
    advance(16);
    expect(canvas.width).toBe(300);
    expect(canvas.height).toBe(282);
    expect(translations[0]).toBe(150);

    anchorBox = new DOMRect(0, 0, 276, 76);
    advance(50);

    expect(canvas.width).toBe(500);
    expect(canvas.height).toBe(300);
    expect(translations.at(-1)).toBe(250);
  });

  it('fades particles before the canvas clips them @allure.label.severity:minor', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.25);

    controller.setActive(true);
    advance(300);
    const before = context.globalAlpha;

    advance(100);
    expect(context.globalAlpha).toBeGreaterThan(0);
    expect(context.globalAlpha).toBeLessThan(before);

    advance(250);
    expect(context.globalAlpha).toBe(0);
  });

  it('removes and restores the sunburst without restarting confetti @allure.label.severity:minor', () => {
    controller.setActive(true);
    advance(16);

    controller.setSunburst(null);
    expect(rays.hasAttribute('data-active')).toBe(false);
    advance(32);
    expect(translations).toHaveLength(180);

    controller.setSunburst(rays);
    expect(rays.hasAttribute('data-active')).toBe(true);
    advance(50);
    expect(translations).toHaveLength(270);
  });

  it('fades the sunburst back in when reactivated during its fade out @allure.label.severity:minor', () => {
    controller.setActive(true);
    advance(1500);

    controller.setActive(false);
    advance(200);
    controller.setActive(true);
    const resumed = Number.parseFloat(rays.style.opacity);

    advance(50);
    expect(Number.parseFloat(rays.style.opacity)).toBeGreaterThan(resumed);
    expect(Number.parseFloat(rays.style.opacity)).toBeLessThan(0.04);

    advance(500);
    expect(Number.parseFloat(rays.style.opacity)).toBe(0.04);
  });

  it('resumes rotation at the same angle after a completed fade and a new hover @allure.label.severity:minor', () => {
    controller.setActive(true);
    advance(250);
    expect(rays.style.rotate).toBe('3deg');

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

  it('covers every viewport corner from an off-center CTA @allure.label.severity:minor', () => {
    vi.stubGlobal('innerWidth', 1000);
    vi.stubGlobal('innerHeight', 800);
    anchorBox = new DOMRect(100, 200, 320, 320);

    controller.setActive(true);
    advance(1500);

    const radius = (Number.parseFloat(rays.style.scale) * rays.clientWidth) / 2;
    const center = { x: 260, y: 360 };

    expect(rays.style.left).toBe('260px');
    expect(rays.style.top).toBe('360px');

    for (const [x, y] of [
      [0, 0],
      [1000, 0],
      [0, 800],
      [1000, 800],
    ] as const)
      expect(Math.hypot(x - center.x, y - center.y)).toBeLessThan(radius);
  });

  it('expands the sunburst to the viewport, then fades it out at full size @allure.label.severity:minor', () => {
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
    expect(rays.style.opacity).toBe('');
    expect(rays.hasAttribute('data-active')).toBe(false);
    expect(frames.size).toBe(0);
  });
});
