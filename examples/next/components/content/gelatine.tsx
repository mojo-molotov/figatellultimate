'use client';

/**
 * A box that wobbles like jelly each time the pointer comes over it (`<Gelatine>`), for the Corsicamons' sprites.
 *
 *     pointerenter ──> the running wobble, if any, cancelled ──> next frame ──> a new one, 285 ms
 *     pointerleave ──> nothing: a wobble under way plays to its end
 *
 * Key design decisions:
 *     - The Web Animations API, not `:hover` in CSS: a pointer moving quickly in and out replays the wobble from its
 *       start on each entry, and leaving never cuts it short, which a hover rule can do neither of.
 *     - A new wobble starts on the next frame, the box shown at rest for that frame: each replay reads as a new
 *       bounce, not as a jump inside the one under way.
 *     - On a computer only (`(hover: hover) and (pointer: fine)`), where a pointer hovers; a reader who asked for
 *       less motion (`prefers-reduced-motion: reduce`) gets none.
 *     - The box is reached through its ref, as React elements are here.
 */
import { useRef, type ReactNode } from 'react';

/** The wobble: squeezed tall, then wide, then back, as jelly settles. */
const KEYFRAMES: Keyframe[] = [
  { transform: 'scale(1, 1)' },
  { transform: 'scale(0.9, 1.1)' },
  { transform: 'scale(1.1, 0.9)' },
  { transform: 'scale(0.95, 1.05)' },
  { transform: 'scale(1, 1)' },
];

/** Where a pointer hovers, and motion is welcome. */
const WOBBLES = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/** What a `<Gelatine>` receives. */
export interface GelatineProps {
  /** The box's classes: its size and position, as the element it replaces would have them. */
  readonly className: string;
  readonly children: ReactNode;
  readonly 'data-slot'?: 'corsicamon-face' | 'home-logo' | 'home-cta-mascot';
  readonly 'data-corsicamon'?: 'big';
  readonly 'aria-hidden'?: 'true';
}

/**
 * A `<span>` that wobbles like jelly on each pointer entry, on a computer.
 *
 * @param props - The box's classes and its content.
 * @returns The box, `data-slot="corsicamon-face"` unless another slot is given.
 *
 * @example
 * <Gelatine className="relative block size-[72px]"><Image src="/face.png" alt="" fill /></Gelatine>
 */
export function Gelatine({
  className,
  children,
  'data-slot': slot = 'corsicamon-face',
  ...attributes
}: GelatineProps): ReactNode {
  const box = useRef<HTMLSpanElement>(null);
  const wobble = useRef<Animation | null>(null);
  const frame = useRef(0);

  const replay = (): void => {
    const element = box.current;

    // The home page's logo and its mascot have their own dance while the music plays: a wobble on top of it would not be seen.
    if (element === null || 'dancing' in element.dataset || !window.matchMedia(WOBBLES).matches) return;

    wobble.current?.cancel();
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      wobble.current = element.animate(KEYFRAMES, { duration: 285, easing: 'ease-in-out' });
    });
  };

  return (
    <span ref={box} {...attributes} data-slot={slot} className={className} onPointerEnter={replay}>
      {children}
    </span>
  );
}
