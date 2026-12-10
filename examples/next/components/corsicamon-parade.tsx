'use client';

/**
 * The home page's parade: now and then, one to three Corsicamons cross the page (`corsicamon-walk.tsx`).
 * Loaded on demand through the generated MDX component registry.
 *
 *     arrival ──12 to 18 s──> first group ──35 to 55 s from its last start──> next group
 *
 * Key design decisions:
 *     - A group starts one walker at a time, with 1.2 to 2.4 seconds between starts. The pause after the last start
 *       leaves at least 24 seconds after it finishes crossing.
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
import { PARADE, drawIn, nextWalker, paradeGroupSize, walkerTop } from './strollers';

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
 * Corsicamons crossing the home page now and then, for as long as the page is open.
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

  return createPortal(
    <div data-slot="corsicamon-parade" data-motion={reduced ? 'reduce' : 'no-preference'}>
      {reduced ? null : <ParadeWalkers />}
    </div>,
    document.body,
  );
}

/** Mounts the walkers and their timer while the reader accepts motion. */
function ParadeWalkers(): ReactNode {
  const [walks, setWalks] = useState<readonly Walking[]>([]);
  /** The walkers on screen, as the timer reads them between two renders. */
  const out = useRef<readonly Walking[]>([]);
  /** The way of the last crossing; `undefined` before the first. */
  const lastRightward = useRef<boolean | undefined>(undefined);
  const started = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let remaining = 0;

    const startWalker = (): void => {
      if (out.current.length >= 3) return;

      const next = nextWalker(
        out.current.map(({ who }) => who),
        lastRightward.current,
        Math.random,
      );

      if (next === null) return;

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
    };

    const start = (): void => {
      if (remaining === 0) remaining = paradeGroupSize(Math.random);

      startWalker();
      remaining -= 1;
      timer = setTimeout(start, drawIn(remaining === 0 ? PARADE.between : PARADE.stagger, Math.random));
    };

    timer = setTimeout(start, drawIn(PARADE.first, Math.random));

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return walks.map((walk) => (
    <CorsicamonWalk
      key={walk.id}
      walk={walk}
      onDone={() => {
        out.current = out.current.filter(({ id }) => id !== walk.id);
        setWalks(out.current);
      }}
    />
  ));
}
