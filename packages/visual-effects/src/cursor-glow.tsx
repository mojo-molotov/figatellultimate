'use client';

/**
 * The cursor glow: a glow of `--fig-glow-color` following the mouse behind the content. `Effects` loads it
 * on demand, on devices with a mouse only: decorative code has no business on a phone. Styled by `styles.css`.
 *
 * Invariants, checked by `cursor-glow.test.tsx`, `cursor-glow-layout.test.tsx` in real browsers:
 *     - Decorative, follows the mouse once per frame, a mouse only, hidden when it leaves (even mid-reveal, a frame
 *       still pending), never catching a click.
 */
import { useEffect, useImperativeHandle, useRef, type ComponentProps, type ReactNode } from 'react';

import { REDUCED_MOTION_MEDIA } from './media.js';

/**
 * A glow following the mouse behind the content: put once in the layout; decorative.
 *
 * @param props - A div's props.
 * @returns An `aria-hidden` element the stylesheet shows with a mouse, motion allowed (a theme may restrict it). It
 *   moves through its ref once per frame (no React state, no render per move); in a layout kept by client-side
 *   navigations, it stays put from page to page.
 *
 * @example
 * <CursorGlow /> // or let `Effects` load it on demand
 */
export function CursorGlow({ ref, ...props }: ComponentProps<'div'>): ReactNode {
  const glow = useRef<HTMLDivElement>(null);

  // The caller's ref reads the same element: here before the effect below, which starts from it.
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(ref, () => glow.current, []);

  useEffect(() => {
    const element = glow.current;

    if (element === null) return undefined;

    const reduced = window.matchMedia(REDUCED_MOTION_MEDIA);
    // One frame to place it, one to reveal it: a move during the reveal is never lost.
    let frame = 0;
    let reveal = 0;
    let x = 0;
    let y = 0;
    // Whether the mouse is over the page: a reveal still pending when it leaves never shows the glow.
    let inside = false;

    const place = (): void => {
      frame = 0;
      element.style.setProperty('--glow-x', `${String(x)}px`);
      element.style.setProperty('--glow-y', `${String(y)}px`);

      // Shown the frame after its first place, so that it never slides in from where it was hidden.
      if (!element.hasAttribute('data-visible') && reveal === 0)
        reveal = requestAnimationFrame(() => {
          reveal = 0;

          if (inside) element.setAttribute('data-visible', '');
        });
    };

    // Gone at once, whatever is pending: a place or a reveal scheduled before the mouse left never brings it back.
    const onLeave = (): void => {
      inside = false;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(reveal);
      frame = 0;
      reveal = 0;
      element.removeAttribute('data-visible');
    };

    const onMove = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse' || reduced.matches || document.visibilityState !== 'visible') return;

      inside = true;
      x = event.clientX;
      y = event.clientY;

      if (frame === 0) frame = requestAnimationFrame(place);
    };

    const onStateChange = (): void => {
      if (reduced.matches || document.visibilityState !== 'visible') onLeave();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', onLeave);
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.addEventListener('visibilitychange', onStateChange);
    reduced.addEventListener('change', onStateChange);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(reveal);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', onLeave);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onStateChange);
      reduced.removeEventListener('change', onStateChange);
    };
  }, []);

  return <div ref={glow} aria-hidden data-slot="cursor-glow" {...props} />;
}
