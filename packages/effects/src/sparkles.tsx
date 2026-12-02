'use client';

/**
 * Twinkling particles in the margins, drawn on a canvas; placed and masked by `styles.css`.
 *
 * Invariants (`sparkles.test.tsx`): decorative (hidden, never catching a click); nothing drawn without a 2D
 * context; resizes update the canvas immediately; every frame and listener released on unmount.
 */
import { useEffect, useRef, type ReactNode } from 'react';

import { REDUCED_MOTION_MEDIA } from './media.js';

/** The text column's width in rem when `--fig-sparkles-column` is unset: particles only beside it. */
const COLUMN_REM = 48;
/** Particles per square pixel of margin: a few dozen on a wide screen. */
const DENSITY = 1 / 6000;
const MAX_PARTICLES = 140;

interface Particle {
  x: number;
  y: number;
  readonly radius: number;
  readonly opacity: number;
  readonly twinkle: number;
  readonly phase: number;
  readonly vx: number;
  readonly vy: number;
  /** Which margin it drifts in, so that it never wanders over the text. */
  readonly side: 'start' | 'end';
}

const between = (min: number, max: number): number => min + Math.random() * (max - min);

/**
 * Twinkling, slowly drifting particles in the margins beside the text column: a fixed canvas behind the page, its
 * particles fading out toward the text (`styles.css` masks the middle). Drawn one frame at a time only while shown
 * (a theme's stylesheet may hide it, e.g. in the light theme: it follows the theme and the screen) and the page
 * visible; still points with `prefers-reduced-motion`. Mounted once, in the layout that client-side navigations
 * keep: the same particles from page to page, Back included.
 *
 * @returns An `aria-hidden` canvas carrying `data-slot="sparkles"`.
 *
 * @example
 * <Sparkles /> // or let `Effects` load it on demand
 */
export function Sparkles(): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');

    if (element == null || context == null) return undefined;

    const reduced = window.matchMedia(REDUCED_MOTION_MEDIA);
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    let particles: Particle[] = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    let margin = 0;
    let fillColor = '';

    /** Resolves `--fig-sparkles-column` (rem, px, or vw) to CSS pixels, falling back to `COLUMN_REM`. */
    const columnPixels = (rem: number, viewportWidth: number): number => {
      const raw = getComputedStyle(element).getPropertyValue('--fig-sparkles-column').trim();

      if (raw === '') return COLUMN_REM * rem;

      const value = Number.parseFloat(raw);

      if (!Number.isFinite(value) || value <= 0) return COLUMN_REM * rem;

      if (raw.endsWith('px')) return value;

      if (raw.endsWith('vw')) return (value / 100) * viewportWidth;

      return value * rem;
    };

    const spawn = (side: 'start' | 'end', fadeIn: boolean, now: number): Particle => {
      const offset = between(0, margin);
      const twinkle = between(0.6, 2.2);

      return {
        x: side === 'start' ? offset : width - offset,
        y: between(0, height),
        radius: between(0.4, 1.4),
        opacity: between(0.3, 1),
        twinkle,
        // Particles added while resizing start at the trough of their twinkle (`sin = -1`) so they fade in smoothly.
        phase: fadeIn ? -Math.PI / 2 - now * twinkle : between(0, Math.PI * 2),
        vx: between(-3, 3),
        vy: between(-12, -3),
        side,
      };
    };

    /**
     * Sizes the canvas buffer to its CSS box and reconciles particles without regenerating them from scratch:
     * existing particles stay anchored to their viewport edge while out-of-bounds or excess particles are pruned
     * and any newly needed ones fade in smoothly.
     */
    const populate = (): void => {
      const ratio = window.devicePixelRatio || 1;
      const nextWidth = element.clientWidth;
      const nextHeight = element.clientHeight;
      const pixelWidth = Math.round(nextWidth * ratio);
      const pixelHeight = Math.round(nextHeight * ratio);

      // Only reassign the canvas backing store when its pixel size actually changes (assigning clears the bitmap).
      if (element.width !== pixelWidth || element.height !== pixelHeight) {
        element.width = pixelWidth;
        element.height = pixelHeight;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      }

      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const nextMargin = Math.max(0, (nextWidth - columnPixels(rem, nextWidth)) / 2);

      if (width === nextWidth && height === nextHeight && margin === nextMargin && particles.length > 0) return;

      const dx = nextWidth - width;

      width = nextWidth;
      height = nextHeight;
      margin = nextMargin;

      const target = Math.min(MAX_PARTICLES, Math.round(2 * margin * height * DENSITY));

      if (target === 0) {
        particles = [];

        return;
      }

      const now = Date.now() / 1000;
      const hadParticles = particles.length > 0;

      if (hadParticles) {
        // Keep right-margin particles anchored to the right edge and drop any that fall outside the resized margins.
        particles = particles.filter((particle) => {
          if (particle.side === 'end') particle.x += dx;

          const inMargin =
            particle.side === 'start'
              ? particle.x >= 0 && particle.x <= margin
              : particle.x >= width - margin && particle.x <= width;

          return inMargin && particle.y >= -2 && particle.y <= height + 2;
        });

        // Trim excess particles by removing the dimmest first so bright stars never blink out abruptly.
        while (particles.length > target) {
          let dimmest = 0;
          let minGlow = Infinity;

          for (let i = 0; i < particles.length; i += 1) {
            const candidate = particles[i];

            if (candidate === undefined) continue;

            const glow = 0.5 + 0.5 * Math.sin(now * candidate.twinkle + candidate.phase);

            if (glow < minGlow) {
              minGlow = glow;
              dimmest = i;
            }
          }

          particles.splice(dimmest, 1);
        }
      }

      let startCount = 0;
      let endCount = 0;

      for (const particle of particles) {
        if (particle.side === 'start') startCount += 1;
        else endCount += 1;
      }

      while (particles.length < target) {
        const side = startCount <= endCount ? 'start' : 'end';

        if (side === 'start') startCount += 1;
        else endCount += 1;

        particles.push(spawn(side, hadParticles, now));
      }
    };

    const move = (seconds: number): void => {
      for (const particle of particles) {
        particle.y += particle.vy * seconds;
        particle.x += particle.vx * seconds;

        // Back in at the bottom once out at the top; kept inside its own margin.
        if (particle.y < -2) particle.y = height + 2;

        const [min, max] = particle.side === 'start' ? [0, margin] : [width - margin, width];

        if (particle.x < min) particle.x = max;
        else if (particle.x > max) particle.x = min;
      }
    };

    /** One frame; the twinkle follows the clock. */
    const draw = (moving: boolean): void => {
      const now = Date.now() / 1000;

      context.clearRect(0, 0, width, height);
      context.fillStyle = fillColor;

      for (const particle of particles) {
        const glow = moving ? 0.5 + 0.5 * Math.sin(now * particle.twinkle + particle.phase) : 1;

        context.globalAlpha = particle.opacity * glow;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = 1;
    };

    let last = 0;
    const step = (time: number): void => {
      move(last === 0 ? 0 : Math.min(0.1, (time - last) / 1000));
      last = time;
      draw(true);
      frame = requestAnimationFrame(step);
    };

    const stop = (): void => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };

    /** Runs, draws still, or stops, as the theme, the screen, the motion preference and the page's visibility say. */
    const update = (): void => {
      const computed = getComputedStyle(element);
      const shown = computed.display !== 'none' && document.visibilityState === 'visible';

      if (!shown) {
        stop();

        return;
      }

      fillColor = computed.color;
      populate();

      if (reduced.matches) {
        stop();
        draw(false);

        return;
      }

      // Redraw synchronously right after sizing so the browser never paints a blank cleared frame during resize.
      draw(true);

      if (frame === 0) frame = requestAnimationFrame(step);
    };

    const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);

    resize?.observe(element);
    // The theme and appearance pickers set attributes on `<html>`: the effect follows them.
    const theme = new MutationObserver(update);

    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-site-palette', 'data-site-theme'],
    });
    // Re-size canvas backing store when the window moves between displays with different pixel densities.
    let dprMedia: MediaQueryList | undefined;
    const onDprChange = (): void => {
      watchDpr();
      update();
    };
    const watchDpr = (): void => {
      dprMedia?.removeEventListener('change', onDprChange);
      dprMedia = window.matchMedia(`(resolution: ${String(window.devicePixelRatio || 1)}dppx)`);
      dprMedia.addEventListener('change', onDprChange);
    };

    watchDpr();
    reduced.addEventListener('change', update);
    dark.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();

    return () => {
      stop();
      resize?.disconnect();
      theme.disconnect();
      dprMedia?.removeEventListener('change', onDprChange);
      reduced.removeEventListener('change', update);
      dark.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return <canvas ref={canvas} data-slot="sparkles" aria-hidden="true" />;
}
