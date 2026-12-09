'use client';

/**
 * Castagnu strolling across a page now and then: he hops from one edge of the screen to the other and back the next
 * time, changing mood now and then, his shadow shrinking and fading as he rises. Loaded on demand
 * (`castagnu-stroll-lazy.tsx`).
 *
 *     ┌ page ──────────────────────────────────────────────┐
 *     │                     ╭─╮                            │   he enters by an edge, at a height the reader sees
 *     │  ◀── ── ── ── ──    ╰─╯    (a hop every 500 ms)    │   when he appears, leaves by the other one, and comes
 *     │                                                    │   back from it the next time
 *     │                     ═══    the shadow, smaller and │
 *     │                            paler the higher he is  │
 *     └────────────────────────────────────────────────────┘
 *
 * Key design decisions:
 *     - Placed in the page, not in the screen: `position: absolute` from the document's top, at a height inside the
 *       screen when he appears, so that he scrolls away with the page and a reader scrolling on lets him go out of
 *       view. Never `fixed` nor `sticky`.
 *     - Above the page's content, code blocks included, and under the table of contents (`z-index: 40`): portaled to
 *       `<body>`, out of any stacking context of the article, at `z-index: 39`.
 *     - A strip as wide as the page, clipping him, so that entering and leaving by an edge never widens the page.
 *     - His moods are stacked in one box and only the current one is shown, so that a change never flashes an empty
 *       frame; they load with him, and `next/image` serves them at his size, not at the sprites' 360 px.
 *     - Shown to every reader, on every device, reduced motion included; decorative, hidden from assistive
 *       technologies, and letting every click through.
 *     - Back and forth: the first crossing's way is drawn, then each one goes back the way the previous one came, so
 *       that a reader who saw him leave by an edge sees him come back from it.
 *     - A mood held for a few hops, not one per hop: changing at every hop reads as a flicker, not as a mood.
 *     - Anywhere in the screen's height when he appears, his whole body and his hops inside it.
 *     - Facing where he goes: the sprites face the reader, their headband's knot on the right; walking right, he is
 *       mirrored, so that the knot trails behind him.
 */
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * The moods he goes through: only sprites drawn on the same frame (about 361 × 331, his body's center at
 * x ≈ 161). Others are drawn elsewhere on a wider or taller canvas (tears of joy, mocking, scared, furious, thinking,
 * confused, angry, crying) and would make him jump sideways or shrink as his mood changes.
 */
const MOODS = [
  'grinning',
  'smiling',
  'winking',
  'surprised',
  'in-love',
  'smug',
  'scheming',
  'shy',
  'suspicious',
  'evil',
  'sleepy',
  'neutral',
] as const;

type Mood = (typeof MOODS)[number];

/** Milliseconds of one hop. */
const HOP = 500;
/** Milliseconds of a crossing, from one edge to the other. */
const CROSSING = 6000;
/** Milliseconds before his first appearance, then between two: a random draw in each range. */
const FIRST = [2000, 4000] as const;
const BETWEEN = [4000, 8000] as const;
/** Hops he holds a mood for: a random draw in the range. */
const MOOD_HOPS = [4, 9] as const;

const randomIn = ([min, max]: readonly [number, number]): number => min + Math.random() * (max - min);

/** Another mood than the current one. */
const nextMood = (mood: Mood): Mood => {
  const others = MOODS.filter((other) => other !== mood);

  return others[Math.floor(Math.random() * others.length)] ?? mood;
};

/** One appearance: the strip's top in the document, and the way he goes. */
interface Stroll {
  readonly top: number;
  readonly rightward: boolean;
}

/**
 * Castagnu strolling across the page now and then, for as long as the page is open.
 *
 * @returns The strip he walks in, portaled to `<body>` while he is out; nothing between two strolls.
 *
 * @example
 * <CastagnuStroll />
 */
export default function CastagnuStroll(): ReactNode {
  const [stroll, setStroll] = useState<Stroll | null>(null);
  const [mood, setMood] = useState<Mood>('grinning');
  const walker = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  /** The way of his last crossing, the next one going back; `undefined` before the first, drawn. */
  const lastRightward = useRef<boolean | undefined>(undefined);

  // Schedules the next appearance once the previous one is over (or on arrival).
  useEffect(() => {
    if (stroll !== null) return undefined;

    const timer = setTimeout(
      () => {
        const height = walker.current?.offsetHeight ?? 160;
        const band = Math.max(0, window.innerHeight - height);

        const rightward = lastRightward.current === undefined ? Math.random() < 0.5 : !lastRightward.current;

        setStroll({ top: window.scrollY + band * Math.random(), rightward });
      },
      randomIn(lastRightward.current === undefined ? FIRST : BETWEEN),
    );

    return () => {
      clearTimeout(timer);
    };
  }, [stroll]);

  // Walks him across, hops him and changes his mood every few hops; ends the stroll when he is out.
  useEffect(() => {
    const element = walker.current;

    if (stroll === null || element === null) return undefined;

    lastRightward.current = stroll.rightward;

    const width = element.offsetWidth;
    const from = stroll.rightward ? -width : document.documentElement.clientWidth;
    const to = stroll.rightward ? document.documentElement.clientWidth : -width;
    const mirror = stroll.rightward ? -1 : 1;
    const crossing = element.animate([{ translate: `${String(from)}px 0` }, { translate: `${String(to)}px 0` }], {
      duration: CROSSING,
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
    let held = 0;
    let hold = Math.round(randomIn(MOOD_HOPS));
    const moods = setInterval(() => {
      held += 1;

      if (held < hold) return;

      held = 0;
      hold = Math.round(randomIn(MOOD_HOPS));
      setMood(nextMood);
    }, HOP);

    void crossing.finished.then(
      () => {
        setStroll(null);
      },
      () => undefined,
    );

    return () => {
      clearInterval(moods);
      crossing.cancel();
      hops?.cancel();
      shade?.cancel();
    };
  }, [stroll]);

  const strip = (
    <div
      aria-hidden="true"
      data-slot="castagnu-stroll"
      className="pointer-events-none absolute left-0 z-[39] w-full overflow-hidden"
      style={{ top: stroll?.top ?? 0, visibility: stroll === null ? 'hidden' : 'visible' }}
    >
      <div ref={walker} className="relative w-[clamp(64px,14vw,120px)]">
        {/* Room above him for his hops: 60 % of his width. */}
        <div className="aspect-[5/3] w-full" />
        <div
          ref={shadow}
          className="absolute bottom-0 left-[15%] h-[10%] w-[70%] rounded-[50%] bg-black opacity-35 blur-[2px]"
        />
        <div ref={body} className="relative aspect-[361/333] w-full origin-bottom">
          {MOODS.map((name) => (
            <Image
              key={name}
              src={`/corsicamojis/castagnu/big/${name}.png`}
              alt=""
              fill
              sizes="(max-width: 640px) 64px, 120px"
              loading="eager"
              className="object-contain"
              style={{ opacity: name === mood ? 1 : 0 }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  // The strip stays mounted between strolls (hidden), so that the next one measures him and his moods stay loaded.
  return typeof document === 'undefined' ? null : createPortal(strip, document.body);
}
