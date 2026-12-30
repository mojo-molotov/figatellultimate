'use client';

/**
 * The home page's parade: while its closing band is in view, one to three Corsicamons cross it now and then
 * (`corsicamon-walk.tsx`). They walk nowhere else on the page, unless the reader catches one and drops it there.
 * Loaded on demand through the generated MDX component registry.
 *
 *     #launch in view ──> first group ──pause from its last start──> next group ──> out of view: no new one
 *
 * Key design decisions:
 *     - A group starts one walker at a time, a second or two apart, at a height inside the part of the band in view.
 *     - Who walks, which way and at which height follow `strollers.ts`: never the same Corsicamon twice on screen,
 *       each crossing the way opposite to the previous one's.
 *     - Still for a reader who asks for less motion (`prefers-reduced-motion: reduce`): no walker starts, and those
 *       out leave the page at once.
 *     - Nothing drawn on arrival: the state starts empty and the timers alone draw, after hydration, so that the first
 *       render is the same on the server and in the browser.
 *     - Its walkers live in one container portaled to `<body>`, which says whether the parade is still
 *       (`data-motion`), so that a check can read the decision without waiting for a walker that never comes.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { CorsicamonWalk, walkerHeight, type Walk } from './corsicamon-walk';
import { useRestingBars } from './resting-bars';
import { PARADE, drawIn, nextWalker, paradeGroupSize, walkerTop } from './strollers';

import { useReducedMotion } from '@figatellultimate/ui';

/** A walker on screen, keyed by the order it started in. */
interface Walking extends Walk {
  readonly id: number;
}

/**
 * Corsicamons crossing the home page's closing band now and then, for as long as it is in view.
 *
 * @returns The walkers' container, portaled to `<body>`; empty for a reader asking for less motion.
 *
 * @example
 * <CorsicamonParade />
 */
export default function CorsicamonParade(): ReactNode {
  useRestingBars();

  const reduced = useReducedMotion();
  const [band, setBand] = useState<Element | null>(null);

  useEffect(() => {
    const launch = document.querySelector('#launch');

    if (launch === null) return undefined;

    const observer = new IntersectionObserver((entries) => {
      setBand(entries.at(-1)?.isIntersecting === true ? launch : null);
    });

    observer.observe(launch);

    return () => {
      observer.disconnect();
    };
  }, []);

  return createPortal(
    <div data-slot="corsicamon-parade" data-motion={reduced ? 'reduce' : 'no-preference'}>
      {reduced ? null : <ParadeWalkers band={band} />}
    </div>,
    document.body,
  );
}

/** The walkers, started while the reader sees the band. Those already out finish their way. */
function ParadeWalkers({ band }: { readonly band: Element | null }): ReactNode {
  const [walks, setWalks] = useState<readonly Walking[]>([]);
  /** The walkers on screen, as the timer reads them between two renders. */
  const out = useRef<readonly Walking[]>([]);
  /** The way of the last crossing; `undefined` before the first. */
  const lastRightward = useRef<boolean | undefined>(undefined);
  const started = useRef(0);

  useEffect(() => {
    if (band === null) return undefined;

    let timer: ReturnType<typeof setTimeout>;
    let remaining = 0;

    const startWalker = (): void => {
      if (out.current.length >= 3) return;

      const { top, bottom } = band.getBoundingClientRect();
      const height = walkerHeight(document.documentElement.clientWidth);
      const seenFrom = Math.max(0, top);
      const seen = Math.min(document.documentElement.clientHeight, bottom) - seenFrom;

      // The band has only begun to show: the next one may find room.
      if (seen < height * 1.5) return;

      const next = nextWalker(
        out.current.map(({ who }) => who),
        lastRightward.current,
        Math.random,
      );

      if (next === null) return;

      const view = { scrollY: window.scrollY + seenFrom, screen: seen, height };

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
  }, [band]);

  return walks.map((walk) => (
    <CorsicamonWalk
      key={walk.id}
      walk={walk}
      catchable
      onDone={() => {
        out.current = out.current.filter(({ id }) => id !== walk.id);
        setWalks(out.current);
      }}
    />
  ));
}
