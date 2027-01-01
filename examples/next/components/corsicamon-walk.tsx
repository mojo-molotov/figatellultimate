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
 *       portals it to `<body>`, out of any stacking context of the article, at `z-index: 39`. In front of the bars at
 *       the page's top, and behind them once they follow the scroll (`resting-bars.ts`).
 *     - A strip as wide as the page, clipping its sides only (a start goes above it), so that entering and leaving by
 *       an edge never widens the page.
 *     - Its crossing runs between CSS lengths, its own width and the strip's (`100cqw`), never pixels read when it
 *       starts: a zoom or a resize during a crossing would otherwise leave it stopping in view or starting inside it.
 *       Its keyframes are given again at each change of width: Chromium's compositor keeps the lengths it resolved when
 *       the animation started, and draws the walker where it would be in the old window, out of a narrower one.
 *     - A window resized while it walks keeps it in view: the page's text wraps anew and the browser moves the scroll,
 *       so a height fixed in the page would leave it above or below the screen. It keeps its place in the screen
 *       until the layout settles, then scrolls with the page again. The screen is the layout's (`clientHeight`): a
 *       phone's address bar sliding away while the reader scrolls is no resize.
 *     - It walks on a section of the page, and follows it when what stands above opens or closes: a question that
 *       unfolded once pushed the band away and left its walkers behind. Dropped elsewhere, it follows that section.
 *     - Every Corsicamon is as tall as the others, its width following its frame (`strollers.ts`).
 *     - Its moods are stacked in one box and only the current one is shown, so that a change never flashes an empty
 *       frame; `next/image` serves them at its size, not at the sprites' 360 pixels.
 *     - Decorative: hidden from assistive technologies, and letting every click through. One that can be caught
 *       (`catchable`) takes the pointer, but hands a plain click to the link or button it walks over.
 *     - Caught, it starts, as the home page's characters act a line, then trembles under the pointer while its shadow
 *       stays on the ground below: the gap says where it will land. Dropped, it falls onto its shadow, then goes on
 *       its way from there.
 *     - Carried to the top or the bottom of the screen, it scrolls the page, so that it can be dropped anywhere on it:
 *       only once the pointer has moved, since one caught near an edge must not carry the page away.
 *     - Held, it is heard (`held-sound.ts`), unless the reader turned the home page's sound off.
 *     - A mood held for a few hops, not one per hop: changing at every hop reads as a flicker, not as a mood. The
 *       first mood is the first of its list, so that the first render draws nothing.
 *     - Facing where it goes: the sprites face the reader; walking right, it is mirrored.
 */
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { ACT_MS, DIALOGUE_ACTS } from './content/home-dialogue-state';
import { playHeldSound, prepareHeldSound } from './held-sound';
import {
  STROLLERS,
  crossingShare,
  drawIn,
  edgeScrollSpeed,
  frightsOf,
  resizedOffset,
  type CorsicamonName,
} from './strollers';

/** Milliseconds of one hop. */
const HOP = 500;
/** Hops it holds a mood for: a draw in the range. */
const MOOD_HOPS = [4, 9] as const;
/** Milliseconds after a resize during which a scroll is the layout settling, not the reader. */
const SETTLING = 250;
/** How high it is held above its shadow, as a share of its height: the top of a hop. */
const LIFT = 0.45;
/** Its shadow at the top of a hop, and while it is held as high. */
const HIGH_SHADOW = { scale: '0.55', opacity: 0.15 };
/** Pixels the pointer may move and still be a click. */
const CLICK_SLACK = 6;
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

/** The section of the page under a walker's feet: the innermost one, or `null` between two. */
function groundUnder(strip: HTMLElement): Element | null {
  const feet = strip.getBoundingClientRect().bottom - 1;

  return (
    [...document.querySelectorAll('main > *, main [data-slot="journey-step"]')].findLast((section) => {
      const { top, bottom } = section.getBoundingClientRect();

      return top <= feet && feet < bottom;
    }) ?? null
  );
}

/** Where a section starts, in pixels from the document's top. */
const startOf = (section: Element): number => section.getBoundingClientRect().top + window.scrollY;

/** One crossing: who, the way it goes, its top in the document and how long it takes. */
export interface Walk {
  readonly who: CorsicamonName;
  readonly rightward: boolean;
  /** Pixels from the document's top. */
  readonly top: number;
  /** Milliseconds from one edge to the other. */
  readonly duration: number;
}

/** The pointer holding a walker. */
interface Grip {
  readonly id: number;
  /** Where the pointer is, in pixels from the screen's corner. */
  x: number;
  y: number;
  readonly from: readonly [number, number];
  /** Where it holds the walker, in pixels from its strip's top and its own left edge. */
  readonly dx: number;
  readonly dy: number;
  /** The page's height when it was caught: carried down, it must not lengthen the page. */
  readonly pageHeight: number;
  moved: boolean;
}

/** What a `<CorsicamonWalk>` receives. */
export interface CorsicamonWalkProps {
  readonly walk: Walk;
  /** Called once it has left the screen. */
  readonly onDone: () => void;
  /** Lets the reader catch it, carry it and drop it elsewhere. */
  readonly catchable?: boolean;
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
export function CorsicamonWalk({ walk, onDone, catchable = false }: CorsicamonWalkProps): ReactNode {
  const { moods, frame } = STROLLERS[walk.who];
  const [mood, setMood] = useState<string>(moods[0]);
  const strip = useRef<HTMLDivElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  /** Its top in the document, moved by a resize or by the reader's hand. */
  const topRef = useRef(walk.top);
  /** The section it walks on, and where that one was last seen; `null` while the reader holds it. */
  const groundRef = useRef<{ readonly section: Element; readonly start: number } | null>(null);
  const faces = [...new Set<string>([...moods, ...(catchable ? frightsOf(walk.who) : [])])];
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

      topRef.current += offset - now.offset;
      element.style.top = `${String(topRef.current)}px`;
      seen = { ...now, offset };
    };

    const under = groundUnder(element);

    groundRef.current = under === null ? null : { section: under, start: startOf(under) };

    // Called after the layout and before the paint: it never shows a frame behind its section.
    const moved = new ResizeObserver(() => {
      const ground = groundRef.current;

      if (ground?.section.isConnected !== true) return;

      const start = startOf(ground.section);

      groundRef.current = { section: ground.section, start };

      // A window changing size has its own rule, above.
      if (start === ground.start || performance.now() - resizedAt <= SETTLING) return;

      topRef.current += start - ground.start;
      element.style.top = `${String(topRef.current)}px`;
      seen = measure();
    });

    moved.observe(document.body);
    window.addEventListener('resize', follow);
    window.addEventListener('scroll', follow, { passive: true });

    return () => {
      moved.disconnect();
      window.removeEventListener('resize', follow);
      window.removeEventListener('scroll', follow);
    };
  }, [walk]);

  // Walks it across, hops it and changes its mood every few hops; tells the parent once it is out.
  useEffect(() => {
    const element = walker.current;
    const ground = strip.current;
    const figure = body.current;

    if (element === null || ground === null || figure === null) return undefined;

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

    const hops = figure.animate(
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
        { ...HIGH_SHADOW, easing: 'cubic-bezier(0.5, 0, 0.7, 0.3)' },
        { scale: '1', opacity: 0.35 },
      ],
      { duration: HOP, iterations: Infinity },
    );

    const resized = new ResizeObserver(() => {
      if (crossing.effect instanceof KeyframeEffect) crossing.effect.setKeyframes(path);
    });

    resized.observe(ground);

    let held = 0;
    let hold = Math.round(drawIn(MOOD_HOPS, Math.random));

    let grip: Grip | null = null;
    let motions: (Animation | undefined)[] = [];
    let hush: (() => void) | undefined;
    let scrolling = 0;

    /** Replaces what the body and its shadow do over their hops: held, then falling. */
    const act = (...next: (Animation | undefined)[]): void => {
      for (const motion of motions) motion?.cancel();

      motions = next;
    };

    const carry = (): void => {
      if (grip === null) return;

      const { width: size } = element.getBoundingClientRect();
      const screen = ground.clientWidth;
      const { top, height } = ground.getBoundingClientRect();
      const inPage = grip.y - grip.dy + window.scrollY;
      const wanted = Math.min(grip.pageHeight - height, Math.max(0, inPage)) - window.scrollY;

      crossing.currentTime = walk.duration * crossingShare(grip.x - grip.dx, { width: size, screen }, walk.rightward);
      topRef.current += wanted - top;
      ground.style.top = `${String(topRef.current)}px`;
    };

    /** Scrolls the page while the walker is held near the top or the bottom of the screen; `carry` follows. */
    const scrollAtEdges = (): void => {
      let last = performance.now();
      // A scroll is a whole number of pixels in some browsers: what is left waits for the next frame.
      let owed = 0;

      const step = (now: number): void => {
        scrolling = requestAnimationFrame(step);

        const elapsed = Math.min(50, Math.max(0, now - last));

        last = now;

        if (grip?.moved !== true) return;

        const speed = edgeScrollSpeed(grip.y, document.documentElement.clientHeight);

        owed = speed === 0 ? 0 : owed + (speed * elapsed) / 1000;

        const pixels = Math.trunc(owed);

        if (pixels === 0) return;

        owed -= pixels;
        window.scrollBy({ top: pixels, behavior: 'instant' });
      };

      scrolling = requestAnimationFrame(step);
    };

    const letGo = (): void => {
      cancelAnimationFrame(scrolling);
      hush?.();
      hush = undefined;
    };

    const onDown = (event: PointerEvent): void => {
      if (grip !== null || event.button !== 0) return;

      const box = ground.getBoundingClientRect();
      // It stays under the pointer: the ground goes down, by what is left of the lift.
      const drop = figure.offsetHeight * LIFT - (box.bottom - figure.getBoundingClientRect().bottom);

      figure.setPointerCapture(event.pointerId);
      groundRef.current = null;
      crossing.pause();
      hops.pause();
      shade?.pause();
      grip = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: [event.clientX, event.clientY],
        dx: event.clientX - element.getBoundingClientRect().left,
        dy: event.clientY - box.top - drop,
        pageHeight: document.documentElement.scrollHeight,
        moved: false,
      };
      act(
        figure.animate(
          [
            { translate: `0 ${String(-LIFT * 100)}%`, scale: `${String(mirror)} 1`, rotate: '-4deg' },
            { translate: `0 ${String(-LIFT * 100)}%`, scale: `${String(mirror)} 1`, rotate: '4deg' },
          ],
          { duration: 110, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
        ),
        // Over the trembling, which has no `transform`.
        figure.animate([...DIALOGUE_ACTS.jump], { duration: ACT_MS.jump, easing: 'ease-out' }),
        shadow.current?.animate([{ translate: `0 ${String(-drop)}px` }, { translate: '0 0' }], {
          duration: 140,
          easing: 'ease-out',
        }),
        shadow.current?.animate([HIGH_SHADOW], { duration: 1, fill: 'both' }),
      );
      const frights = frightsOf(walk.who);

      setMood(frights[Math.floor(Math.random() * frights.length)] ?? moods[0]);
      carry();
      scrollAtEdges();

      hush = playHeldSound();
    };

    /** The browser would drag the link or the image left behind, once the walker has moved, and cancel the pointer. */
    const onPress = (event: MouseEvent): void => {
      event.preventDefault();
    };

    const onMove = (event: PointerEvent): void => {
      if (grip === null || event.pointerId !== grip.id) return;

      grip.x = event.clientX;
      grip.y = event.clientY;
      grip.moved ||= Math.hypot(grip.x - grip.from[0], grip.y - grip.from[1]) > CLICK_SLACK;
      carry();
    };

    const onRelease = (event: PointerEvent): void => {
      if (grip === null || event.pointerId !== grip.id) return;

      const { moved } = grip;

      const section = groundUnder(ground);

      grip = null;
      groundRef.current = section === null ? null : { section, start: startOf(section) };
      letGo();

      const landing = figure.animate(
        [
          {
            translate: `0 ${String(-LIFT * 100)}%`,
            scale: `${String(mirror)} 1`,
            easing: 'cubic-bezier(0.5, 0, 0.8, 0.4)',
          },
          { translate: '0 0', scale: `${String(mirror * 1.18)} 0.8`, offset: 0.55, easing: 'ease-out' },
          { translate: '0 0', scale: `${String(mirror * 1.06)} 0.94` },
        ],
        { duration: 420 },
      );

      act(
        landing,
        shadow.current?.animate(
          [HIGH_SHADOW, { scale: '1', opacity: 0.35, offset: 0.55 }, { scale: '1', opacity: 0.35 }],
          { duration: 420 },
        ),
      );

      landing.onfinish = () => {
        held = 0;
        setMood(moods[0]);

        for (const hop of [hops, shade]) {
          if (hop === undefined) continue;

          hop.currentTime = 0;
          hop.play();
        }

        crossing.play();
      };

      if (moved || event.type !== 'pointerup') return;

      // It walked over something the reader meant to press.
      const under = document
        .elementsFromPoint(event.clientX, event.clientY)
        .filter((candidate) => !ground.contains(candidate))[0]
        ?.closest<HTMLElement>('a[href], button');

      under?.click();
    };

    if (catchable) {
      prepareHeldSound();
      figure.addEventListener('pointerdown', onDown);
      figure.addEventListener('mousedown', onPress);
      figure.addEventListener('pointermove', onMove);
      figure.addEventListener('pointerup', onRelease);
      figure.addEventListener('pointercancel', onRelease);
      window.addEventListener('scroll', carry, { passive: true });
    }

    const changes = setInterval(() => {
      if (crossing.playState !== 'running') return;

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
      figure.removeEventListener('pointerdown', onDown);
      figure.removeEventListener('mousedown', onPress);
      figure.removeEventListener('pointermove', onMove);
      figure.removeEventListener('pointerup', onRelease);
      figure.removeEventListener('pointercancel', onRelease);
      window.removeEventListener('scroll', carry);
      letGo();
      act();
      crossing.cancel();
      hops.cancel();
      shade?.cancel();
    };
  }, [walk, moods, width, catchable]);

  return (
    <div
      ref={strip}
      aria-hidden="true"
      data-slot="corsicamon-walk"
      data-who={walk.who}
      className="pointer-events-none absolute left-0 z-39 w-full overflow-x-clip @container"
      style={{ top: walk.top }}
    >
      <div ref={walker} className="relative" style={{ width, translate: '-100vw 0' }}>
        {/* Room above it for its hops: 60 % of its height. */}
        <div style={{ height: `calc(${HEIGHT} * 0.6)` }} />
        <div
          ref={shadow}
          className="absolute bottom-0 left-[15%] h-[10%] w-[70%] rounded-[50%] bg-black opacity-35 blur-[2px]"
        />
        <div
          ref={body}
          data-slot="corsicamon-walk-body"
          className={`relative w-full origin-bottom ${catchable ? 'pointer-events-auto cursor-grab touch-none select-none active:cursor-grabbing' : ''}`}
          style={{ height: HEIGHT }}
        >
          {faces.map((name) => (
            <Image
              key={name}
              src={`/corsicamojis/${walk.who}/big/${name}.png`}
              alt=""
              fill
              sizes="(max-width: 640px) 100px, 170px"
              loading="eager"
              className="pointer-events-none object-contain"
              data-shown={name === mood}
              style={{ opacity: name === mood ? 1 : 0 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
