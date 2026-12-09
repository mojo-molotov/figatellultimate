'use client';

/**
 * The home page's parade: now and then, a Corsicamon crosses the page (`corsicamon-walk.tsx`), and several may be out
 * at once, walking different ways. Loaded on demand through the generated MDX component registry.
 *
 *     arrival ──3 to 6 s──> a start ──5 to 12 s──> a start ──5 to 12 s──> …   (each crossing 8 to 11 s)
 *                             │                      │
 *                             ▼                      ▼
 *                     one not on screen, the way opposite to the last one's, at a height clear of the others'
 *
 * Key design decisions:
 *     - One timer starts the walkers one after the other, at least five seconds apart: never two starts at once. A
 *       crossing lasting longer than the gap, two or three may share the screen.
 *     - Who walks, which way and at which height follow `strollers.ts`: never the same Corsicamon twice on screen,
 *       each crossing the way opposite to the previous one's.
 *     - Still for a reader who asks for less motion (`prefers-reduced-motion: reduce`): no walker starts, and those
 *       out leave the page at once. Castagna's stroll on its post keeps walking: there, one Corsicamon is the point.
 *     - Nothing drawn on arrival: the state starts empty and the timers alone draw, after hydration, so that the first
 *       render is the same on the server and in the browser.
 *     - Its walkers live in one container portaled to `<body>`, which says whether the parade is still
 *       (`data-motion`), so that a check can read the decision without waiting for a walker that never comes.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { CorsicamonWalk, walkerHeight, type Walk } from './corsicamon-walk';
import { PARADE, drawIn, nextWalker, walkerTop } from './strollers';

const REDUCE = '(prefers-reduced-motion: reduce)';

const subscribe = (change: () => void): (() => void) => {
  const query = window.matchMedia(REDUCE);

  query.addEventListener('change', change);

  return () => {
    query.removeEventListener('change', change);
  };
};

/** A walker on screen, keyed by the order it started in. */
interface Walking extends Walk {
  readonly id: number;
}

/**
 * Corsicamons crossing the home page now and then, several at once, for as long as the page is open.
 *
 * @returns The walkers' container, portaled to `<body>`; empty for a reader asking for less motion.
 *
 * @example
 * <CorsicamonParade />
 */
export default function CorsicamonParade(): ReactNode {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );

  const [walks, setWalks] = useState<readonly Walking[]>([]);
  /** The walkers on screen, as the timer reads them between two renders. */
  const out = useRef<readonly Walking[]>([]);
  /** The way of the last crossing; `undefined` before the first. */
  const lastRightward = useRef<boolean | undefined>(undefined);
  const started = useRef(0);

  useEffect(() => {
    out.current = walks;
  }, [walks]);

  // Starts a walker now and then, one at a time, while the reader accepts motion.
  useEffect(() => {
    if (reduced) return undefined;

    let timer: ReturnType<typeof setTimeout>;

    const start = (): void => {
      const next = nextWalker(
        out.current.map(({ who }) => who),
        lastRightward.current,
        Math.random,
      );

      if (next !== null) {
        const view = { scrollY: window.scrollY, screen: window.innerHeight, height: walkerHeight(window.innerWidth) };

        const walk = {
          ...next,
          id: (started.current += 1),
          top: walkerTop(
            out.current.map(({ top }) => top),
            view,
            Math.random,
          ),
          duration: drawIn(PARADE.crossing, Math.random),
        };

        lastRightward.current = next.rightward;
        out.current = [...out.current, walk];
        setWalks(out.current);
      }

      timer = setTimeout(start, drawIn(PARADE.between, Math.random));
    };

    timer = setTimeout(start, drawIn(PARADE.first, Math.random));

    return () => {
      clearTimeout(timer);
    };
  }, [reduced]);

  return createPortal(
    <div data-slot="corsicamon-parade" data-motion={reduced ? 'reduce' : 'no-preference'}>
      {reduced
        ? null
        : walks.map((walk) => (
            <CorsicamonWalk
              key={walk.id}
              walk={walk}
              onDone={() => {
                out.current = out.current.filter(({ id }) => id !== walk.id);
                setWalks(out.current);
              }}
            />
          ))}
    </div>,
    document.body,
  );
}
