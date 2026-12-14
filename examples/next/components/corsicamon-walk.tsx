'use client';

/**
 * One Corsicamon crossing the page once (`<CorsicamonWalk>`): it hops from one edge of the screen to the other,
 * changing mood now and then, its shadow shrinking and fading as it rises, then tells its parent it is out. Castagna's
 * stroll (`castagna-stroll.tsx`) and the home page's parade (`corsicamon-parade.tsx`) decide who walks, when, which
 * way and at which height.
 *
 *     ┌ page ──────────────────────────────────────────────┐
 *     │                     ╭─╮                            │   enters by an edge, at a height the reader sees
 *     │  ◀── ── ── ── ──    ╰─╯    (a hop every 500 ms)    │   when it appears, leaves by the other one
 *     │                                                    │
 *     │                     ═══    the shadow, smaller and │
 *     │                            paler the higher it is  │
 *     └────────────────────────────────────────────────────┘
 *
 * Key design decisions:
 *     - Placed in the page, not in the screen: `position: absolute` from the document's top, so that it scrolls away
 *       with the page and a reader scrolling on lets it go out of view. Never `fixed` nor `sticky`.
 *     - Above the page's content, code blocks included, and under the table of contents (`z-index: 40`): its parent
 *       portals it to `<body>`, out of any stacking context of the article, at `z-index: 39`.
 *     - A strip as wide as the page, clipping it, so that entering and leaving by an edge never widens the page.
 *     - Its crossing runs between CSS lengths, its own width and the strip's (`100cqw`), never pixels read when it
 *       starts: a zoom or a resize during a crossing would otherwise leave it stopping in view or starting inside it.
 *       Its keyframes are given again at each change of width: Chromium's compositor keeps the lengths it resolved when
 *       the animation started, and draws the walker where it would be in the old window, out of a narrower one.
 *     - A window resized while it walks keeps it in view: the page's text wraps anew and the browser moves the scroll,
 *       so a height fixed in the page would leave it above or below the screen. It keeps its place in the screen
 *       until the layout settles, then scrolls with the page again. The screen is the layout's (`clientHeight`): a
 *       phone's address bar sliding away while the reader scrolls is no resize.
 *     - Every Corsicamon is as tall as the others, its width following its frame (`strollers.ts`).
 *     - Its moods are stacked in one box and only the current one is shown, so that a change never flashes an empty
 *       frame; `next/image` serves them at its size, not at the sprites' 360 pixels.
 *     - Decorative: hidden from assistive technologies, and letting every click through.
 *     - A mood held for a few hops, not one per hop: changing at every hop reads as a flicker, not as a mood. The
 *       first mood is the first of its list, so that the first render draws nothing.
 *     - Facing where it goes: the sprites face the reader; walking right, it is mirrored.
 */
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { STROLLERS, drawIn, resizedOffset, type CorsicamonName } from './strollers';

/** Milliseconds of one hop. */
const HOP = 500;
/** Hops it holds a mood for: a draw in the range. */
const MOOD_HOPS = [4, 9] as const;
/** Milliseconds after a resize during which a scroll is the layout settling, not the reader. */
const SETTLING = 250;
/** Its body's height: the same for every Corsicamon. */
const HEIGHT = 'clamp(60px, 13vw, 110px)';

/**
 * A walker's height in the page, room for its hops included: what a parent needs to place it inside the screen.
 *
 * @param screenWidth - The screen's width, in pixels.
 * @returns Its height, in pixels.
 */
export function walkerHeight(screenWidth: number): number {
  return Math.min(110, Math.max(60, screenWidth * 0.13)) * 1.6;
}

/** One crossing: who, the way it goes, its top in the document and how long it takes. */
export interface Walk {
  readonly who: CorsicamonName;
  readonly rightward: boolean;
  /** Pixels from the document's top. */
  readonly top: number;
  /** Milliseconds from one edge to the other. */
  readonly duration: number;
}

/** What a `<CorsicamonWalk>` receives. */
export interface CorsicamonWalkProps {
  readonly walk: Walk;
  /** Called once it has left the screen. */
  readonly onDone: () => void;
}

/**
 * A Corsicamon crossing the page once.
 *
 * @param props - The crossing, and what to call once it is over.
 * @returns The strip it walks in, for its parent to portal to `<body>`.
 *
 * @example
 * <CorsicamonWalk walk={{ who: 'pietra', rightward: true, top: 300, duration: 9000 }} onDone={remove} />
 */
export function CorsicamonWalk({ walk, onDone }: CorsicamonWalkProps): ReactNode {
  const { moods, frame } = STROLLERS[walk.who];
  const [mood, setMood] = useState<string>(moods[0]);
  const strip = useRef<HTMLDivElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  const width = `calc(${HEIGHT} * ${String(frame[0] / frame[1])})`;

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  // Keeps it in view while the window changes size. React leaves the `top` written here alone: the walk's never changes.
  useEffect(() => {
    const element = strip.current;

    if (element === null) return undefined;

    const measure = (): { offset: number; width: number; screen: number } => ({
      offset: element.getBoundingClientRect().top,
      width: document.documentElement.clientWidth,
      screen: document.documentElement.clientHeight,
    });

    let { top } = walk;
    let seen = measure();
    let resizedAt = -Infinity;

    const follow = (): void => {
      const now = measure();

      if (now.width !== seen.width || now.screen !== seen.screen) resizedAt = performance.now();

      const offset =
        performance.now() - resizedAt > SETTLING
          ? undefined
          : resizedOffset(seen.offset, element.offsetHeight, seen.screen, now.screen);

      if (offset === undefined) {
        seen = now;

        return;
      }

      top += offset - now.offset;
      element.style.top = `${String(top)}px`;
      seen = { ...now, offset };
    };

    window.addEventListener('resize', follow);
    window.addEventListener('scroll', follow, { passive: true });

    return () => {
      window.removeEventListener('resize', follow);
      window.removeEventListener('scroll', follow);
    };
  }, [walk]);

  // Walks it across, hops it and changes its mood every few hops; tells the parent once it is out.
  useEffect(() => {
    const element = walker.current;

    if (element === null) return undefined;

    // Off the left edge by its own width, off the right one at the strip's width: CSS lengths, kept true while the
    // screen changes width under it.
    const left = `calc(-1 * ${width})`;
    const right = '100cqw';
    const from = walk.rightward ? left : right;
    const to = walk.rightward ? right : left;
    const mirror = walk.rightward ? -1 : 1;

    const path = [{ translate: `${from} 0` }, { translate: `${to} 0` }];

    const crossing = element.animate(path, {
      duration: walk.duration,
      easing: 'linear',
      fill: 'forwards',
    });

    const hops = body.current?.animate(
      [
        { translate: '0 0', scale: `${String(mirror * 1.06)} 0.94`, easing: 'cubic-bezier(0.3, 0.7, 0.5, 1)' },
        { translate: '0 -45%', scale: `${String(mirror * 0.96)} 1.04`, easing: 'cubic-bezier(0.5, 0, 0.7, 0.3)' },
        { translate: '0 0', scale: `${String(mirror * 1.06)} 0.94` },
      ],
      { duration: HOP, iterations: Infinity },
    );

    const shade = shadow.current?.animate(
      [
        { scale: '1', opacity: 0.35, easing: 'cubic-bezier(0.3, 0.7, 0.5, 1)' },
        { scale: '0.55', opacity: 0.15, easing: 'cubic-bezier(0.5, 0, 0.7, 0.3)' },
        { scale: '1', opacity: 0.35 },
      ],
      { duration: HOP, iterations: Infinity },
    );

    const resized = new ResizeObserver(() => {
      if (crossing.effect instanceof KeyframeEffect) crossing.effect.setKeyframes(path);
    });

    if (strip.current !== null) resized.observe(strip.current);

    let held = 0;
    let hold = Math.round(drawIn(MOOD_HOPS, Math.random));

    const changes = setInterval(() => {
      held += 1;

      if (held < hold) return;

      held = 0;
      hold = Math.round(drawIn(MOOD_HOPS, Math.random));
      setMood((current) => {
        const others = moods.filter((other) => other !== current);

        return others[Math.floor(Math.random() * others.length)] ?? current;
      });
    }, HOP);

    void crossing.finished.then(
      () => {
        done.current();
      },
      () => undefined,
    );

    return () => {
      clearInterval(changes);
      resized.disconnect();
      crossing.cancel();
      hops?.cancel();
      shade?.cancel();
    };
  }, [walk, moods, width]);

  return (
    <div
      ref={strip}
      aria-hidden="true"
      data-slot="corsicamon-walk"
      data-who={walk.who}
      className="pointer-events-none absolute left-0 z-39 w-full overflow-hidden @container"
      style={{ top: walk.top }}
    >
      <div ref={walker} className="relative" style={{ width, translate: '-100vw 0' }}>
        {/* Room above it for its hops: 60 % of its height. */}
        <div style={{ height: `calc(${HEIGHT} * 0.6)` }} />
        <div
          ref={shadow}
          className="absolute bottom-0 left-[15%] h-[10%] w-[70%] rounded-[50%] bg-black opacity-35 blur-[2px]"
        />
        <div ref={body} className="relative w-full origin-bottom" style={{ height: HEIGHT }}>
          {moods.map((name) => (
            <Image
              key={name}
              src={`/corsicamojis/${walk.who}/big/${name}.png`}
              alt=""
              fill
              sizes="(max-width: 640px) 100px, 170px"
              loading="eager"
              className="object-contain"
              style={{ opacity: name === mood ? 1 : 0 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
