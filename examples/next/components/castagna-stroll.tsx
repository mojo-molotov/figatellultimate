'use client';

/**
 * Castagna strolling across a page now and then: one crossing (`corsicamon-walk.tsx`) from one edge of the screen to
 * the other, then, a few seconds later, back the other way. Loaded on demand (`castagna-stroll-lazy.tsx`).
 *
 *     arrival ──2 to 4 s──> a crossing (6 s) ──4 to 8 s──> back the other way ──4 to 8 s──> …
 *
 * Key design decisions:
 *     - The same motion preference as the home page's parade. A reduced-motion request unmounts the crossing and
 *       timers.
 *     - Back and forth: the first crossing's way is drawn, then each one goes back the way the previous one came, so
 *       that a reader who saw Castagna leave by an edge sees it come back from it.
 *     - Anywhere in the screen's height when it appears, its whole body and its hops inside it.
 *     - Nothing drawn before the first crossing: the timers alone draw, after hydration.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { CorsicamonWalk, walkerHeight, type Walk } from './corsicamon-walk';
import { useRestingBars } from './resting-bars';
import { drawIn, walkerTop } from './strollers';
import { useReducedMotion } from '@figatellultimate/ui';

/** Milliseconds of a crossing, from one edge to the other. */
const CROSSING = 6000;
/** Milliseconds before its first appearance, then between two: a draw in each range. */
const FIRST = [2000, 4000] as const;
const BETWEEN = [4000, 8000] as const;

/**
 * Castagna strolling across the page now and then, for as long as the page is open.
 *
 * @returns Its container in `<body>`, with a crossing while motion is allowed.
 *
 * @example
 * <CastagnaStroll />
 */
export default function CastagnaStroll(): ReactNode {
  useRestingBars();

  const reduced = useReducedMotion();

  return createPortal(
    <div data-slot="castagna-stroll" data-motion={reduced ? 'reduce' : 'no-preference'}>
      {reduced ? null : <CastagnaWalker />}
    </div>,
    document.body,
  );
}

function CastagnaWalker(): ReactNode {
  const [walk, setWalk] = useState<Walk | null>(null);
  /** The way of its last crossing, the next one going back; `undefined` before the first, drawn. */
  const lastRightward = useRef<boolean | undefined>(undefined);

  // Schedules the next appearance once the previous one is over (or on arrival).
  useEffect(() => {
    if (walk !== null) return undefined;

    const timer = setTimeout(
      () => {
        const rightward = lastRightward.current === undefined ? Math.random() < 0.5 : !lastRightward.current;

        const view = {
          scrollY: window.scrollY,
          screen: document.documentElement.clientHeight,
          height: walkerHeight(document.documentElement.clientWidth),
        };

        lastRightward.current = rightward;
        setWalk({ who: 'castagna', rightward, top: walkerTop([], view, Math.random), duration: CROSSING });
      },
      drawIn(lastRightward.current === undefined ? FIRST : BETWEEN, Math.random),
    );

    return () => {
      clearTimeout(timer);
    };
  }, [walk]);

  if (walk === null) return null;

  return (
    <CorsicamonWalk
      walk={walk}
      onDone={() => {
        setWalk(null);
      }}
    />
  );
}
