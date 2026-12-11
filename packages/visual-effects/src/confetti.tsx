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
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { createConfetti, type ConfettiController } from './confetti-engine.js';
import { REDUCED_MOTION_MEDIA } from './media.js';

/** Props of `<Confetti>`. */
export interface ConfettiProps {
  /** Add a burst and grow the sunburst; leaving lets particles finish and fades the rays out. */
  readonly active?: boolean | undefined;
  /** Create the sunburst; when false, no rays are rendered or computed and confetti still plays. Default: `true`. */
  readonly sunburst?: boolean | undefined;
}

/* Portal target: `document.body` never changes, so there is nothing to subscribe to. The server snapshot is also
 * used during hydration, so the server HTML and the first client render agree (no portal), then React switches to
 * the client snapshot without an extra effect + setState round trip. Both snapshots are stable references. */
const subscribeNever = (): (() => void) => () => {};
const getBody = (): HTMLElement => document.body;
const getNoBody = (): undefined => undefined;

/* Reduced motion: a real external store, since the user can toggle the OS setting while the page is open. */
const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  const query = window.matchMedia(REDUCED_MOTION_MEDIA);

  query.addEventListener('change', onChange);

  return () => {
    query.removeEventListener('change', onChange);
  };
};

const getReducedMotion = (): boolean => window.matchMedia(REDUCED_MOTION_MEDIA).matches;
/* Never animate on the server or while hydrating; the client snapshot takes over right after. */
const getServerReducedMotion = (): boolean => true;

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
  const viewport = useRef<HTMLDivElement>(null);
  const controller = useRef<ConfettiController | undefined>(undefined);

  const portal = useSyncExternalStore(subscribeNever, getBody, getNoBody);
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getServerReducedMotion);

  // Owns the controller's lifetime: runs its cleanup when reduced motion turns on and on unmount.
  // Declared before the sync effect so that, on a change of `reduced`, teardown happens first.
  useEffect(() => {
    if (reduced) return undefined;

    return () => {
      controller.current?.destroy();
      controller.current = undefined;
    };
  }, [reduced]);

  useEffect(() => {
    const element = canvas.current;
    const anchor = viewport.current?.parentElement;

    if (reduced || element === null || anchor == null) return;

    controller.current ??= createConfetti(element, null, anchor);
    controller.current.setSunburst(sunburst ? rays.current : null);
    controller.current.setActive(active);
  }, [active, portal, reduced, sunburst]);

  return (
    <>
      {sunburst && portal !== undefined
        ? createPortal(
            <div data-slot="sunburst-viewport" aria-hidden="true">
              <div ref={rays} data-slot="sunburst" aria-hidden="true" />
            </div>,
            portal,
          )
        : null}
      <div ref={viewport} data-slot="confetti-viewport" aria-hidden="true">
        <canvas ref={canvas} data-slot="confetti" aria-hidden="true" />
      </div>
    </>
  );
}
