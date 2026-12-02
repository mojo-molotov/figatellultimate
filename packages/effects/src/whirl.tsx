'use client';

/**
 * An icon whirling once as the control it sits in is hovered, styled by `styles.css`: a turn and a half, fast at
 * first, slowing down to a stop, a sense of speed.
 *
 * Key design decisions:
 *     - Started by the hover, ended by the animation itself (`animationend`), never by the hover's end: a whirl left
 *       half-way snaps back, a finished one comes to rest. A CSS `:hover` alone cannot do it, its animation dropped
 *       the moment the pointer leaves.
 *     - The hover is its host's, the nearest button or link holding it (its ancestors, from the ref), never its own
 *       few pixels, nor a wrapper's a component puts around an icon: the whole control starts it.
 *     - A mouse or a trackpad only: a touch screen has no hover, a tap would start it for nothing. Never with reduced
 *       motion (`styles.css`).
 *     - Its look a token (`--fig-whirl-turn`, `--fig-whirl-duration`, `--fig-whirl-easing`): a turn the icon's
 *       symmetry ends on (a six-toothed gear: a multiple of 60deg), never a jump at its end.
 *
 * Invariants (`whirl.test.tsx`): whirling as its host is hovered with a mouse, never a touch; still whirling once the
 * pointer leaves, until its animation ends; whirling again on the next hover.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * An icon that whirls once as the control holding it is hovered with a mouse, to the end of its turn.
 *
 * @param props - The icon.
 * @returns A `data-slot="whirl"` box around the icon, `data-whirling` while it turns.
 *
 * @example
 * <ListingOptions icon={<Whirl><Cog6ToothIcon /></Whirl>} … />
 */
export function Whirl({ children }: { readonly children: ReactNode }): ReactNode {
  const box = useRef<HTMLSpanElement>(null);
  const [whirling, setWhirling] = useState(false);

  useEffect(() => {
    let host = box.current?.parentElement ?? null;

    while (host !== null && !(host instanceof HTMLButtonElement || host instanceof HTMLAnchorElement))
      host = host.parentElement;

    if (host === null) return;

    const start = (event: Event): void => {
      if (event instanceof PointerEvent && event.pointerType === 'mouse') setWhirling(true);
    };

    host.addEventListener('pointerenter', start);

    return () => {
      host.removeEventListener('pointerenter', start);
    };
  }, []);

  return (
    <span
      ref={box}
      data-slot="whirl"
      data-whirling={whirling ? '' : undefined}
      onAnimationEnd={() => {
        setWhirling(false);
      }}
    >
      {children}
    </span>
  );
}
