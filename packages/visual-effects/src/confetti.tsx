'use client';

/**
 * Confetti and a sunburst around a CTA: decorative canvas, a shared scheduler, and a full cleanup on unmount or when
 * reduced motion becomes required. `active` adds a burst and grows optional rays; inactivity lets particles finish and
 * fades the rays out at full size. Repeated activations overlap without resetting existing particles.
 *
 * Invariants, checked by `confetti.test.tsx`:
 *     - Every active instance shares one animation loop, stopped when the last instance unmounts.
 *     - Bursts accumulate and end; the sunburst expands then fades out; reduced motion never starts one.
 */
import { useEffect, useRef, type ReactNode } from 'react';

import { createConfetti, type ConfettiController } from './confetti-engine.js';
import { REDUCED_MOTION_MEDIA } from './media.js';

/** Props of `<Confetti>`. */
export interface ConfettiProps {
  /** Add a burst and grow the sunburst; leaving lets particles finish and fades the rays out. */
  readonly active?: boolean | undefined;
  /** Create the sunburst; when false, no rays are rendered or computed and confetti still plays. Default: `true`. */
  readonly sunburst?: boolean | undefined;
}

/**
 * Decorative confetti and sunburst around a CTA. Load on demand with `Suspense`.
 *
 * @param props - `active` adds bursts without resetting earlier ones; `sunburst` creates or removes only the rays.
 * @returns An `aria-hidden` canvas and rays, with no text or pointer handling.
 *
 * @example
 * <Confetti active={hovered} />
 */
export function Confetti({ active = false, sunburst = true }: ConfettiProps): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rays = useRef<HTMLDivElement>(null);
  const controller = useRef<ConfettiController | undefined>(undefined);

  useEffect(() => {
    const reduced = window.matchMedia(REDUCED_MOTION_MEDIA);

    const destroy = (): void => {
      controller.current?.destroy();
      controller.current = undefined;
    };

    reduced.addEventListener('change', destroy);

    return () => {
      reduced.removeEventListener('change', destroy);
      destroy();
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;

    if (element === null || window.matchMedia(REDUCED_MOTION_MEDIA).matches) return;

    controller.current ??= createConfetti(element, null);
    controller.current.setSunburst(sunburst ? rays.current : null);
    controller.current.setActive(active);
  }, [active, sunburst]);

  return (
    <>
      {sunburst ? (
        <div data-slot="sunburst-viewport" aria-hidden="true">
          <div ref={rays} data-slot="sunburst" aria-hidden="true" />
        </div>
      ) : null}
      <canvas ref={canvas} data-slot="confetti" aria-hidden="true" />
    </>
  );
}
