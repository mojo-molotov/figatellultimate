'use client';

/**
 * The home page's deck of cards, held like a hand of cards: one per Corsicamon, face down until the reader has talked
 * to its character, then a preview of what a site can do.
 *
 *     `pending` card ──> the deck brings it to the front ──> it turns over ──> `onTurned`
 *
 * Key design decisions:
 *     - Opening a character is enough to unlock its card. The line that names the subject would leave a reader who
 *       opens the eight once with a deck that stays shut.
 *     - A card turns over only once the deck is in view, so that nobody misses it. Until then, the counter beside the
 *       title says that it is there and leads to it: under the open character, a laptop shows the title and little of
 *       the deck. Several cards unlocked meanwhile turn together, the last one shown.
 *     - Every card has the same size: the page below never moves.
 *     - A secret card says who holds it, in a button that opens that character: a keyboard or a screen reader needs
 *       nothing else than the deck. Only the front card can be reached.
 *     - The previews are loaded with the first unlocked card (`home-card-scenes.tsx`): the page does not carry them.
 *     - Poses are written on the elements at each frame, and not kept in the state.
 *     - Without scripts and on paper, a list of the eight cards takes the deck's place.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import { DEAL_MS, DRAG_SPAN, landingOf, offsetOf, poseAt, UNLOCK_DELAY_MS } from './home-cards-state';
import { DIALOGUE_PANELS, type DialogueId, type DialoguePanelSpec } from './home-dialogue-state';

const COUNT = DIALOGUE_PANELS.length;

/** Pixels a pointer moves before a press becomes a swipe. */
const SLOP = 8;

/** Each half of a card turning over: it leaves on its edge, then comes back past its place and settles. */
const TURN_AWAY = {
  frames: [{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.03) rotateY(90deg)' }],
  timing: { duration: 240, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)', fill: 'forwards' },
} as const;

const TURN_BACK = {
  frames: [
    { transform: 'translateY(-4%) scale(1.03) rotateY(-90deg)', easing: 'cubic-bezier(0.1, 0.5, 0.4, 1)' },
    { transform: 'translateY(-1%) scale(1.02) rotateY(10deg)', offset: 0.6, easing: 'ease-in-out' },
    { transform: 'none' },
  ],
  timing: { duration: 560 },
} as const;

const loadScenes = async (): Promise<typeof import('./home-card-scenes')> => import('./home-card-scenes');

const CardScene = dynamic(loadScenes, { ssr: false });

/** Starts loading the previews, before the first card turns over. */
export function preloadCardScenes(): void {
  void loadScenes().catch(() => undefined);
}

/** Localized texts rendered by `<HomeCards>`. */
export interface HomeCardsCopy {
  readonly title: string;
  readonly lead: string;
  /** Names a card still face down. */
  readonly secret: string;
  /** The button of a secret card, with `{name}`. */
  readonly listen: string;
  readonly previous: string;
  readonly next: string;
  /** Counts the unlocked cards, with `{unlocked}` and `{count}`. */
  readonly progress: string;
  /** The button that leads to a card about to turn over, with `{title}`. */
  readonly fresh: string;
  /** Read out as the front card changes, with `{rank}`, `{count}` and `{title}`. */
  readonly position: string;
  /** Read out as a card is unlocked, with `{name}` and `{title}`. */
  readonly unlocked: string;
  readonly items: Readonly<Record<DialogueId, { readonly title: string; readonly text: string }>>;
}

interface InkStyle extends CSSProperties {
  readonly '--character-accent': string;
  readonly '--character-ink': string;
}

interface CardStyle extends InkStyle {
  readonly '--shade': number;
}

const mod = (place: number): number => ((Math.round(place) % COUNT) + COUNT) % COUNT;

const ease = (share: number): number => (share < 0.5 ? 4 * share ** 3 : 1 - (2 - 2 * share) ** 3 / 2);

function poseStyle(offset: number): Pick<CSSProperties, 'transform' | 'opacity' | 'visibility' | 'zIndex'> & {
  readonly '--shade': number;
} {
  const { x, y, tilt, scale, opacity, shade, order } = poseAt(offset);

  return {
    transform: `translate(${String(x * 100)}%, ${String(y * 100)}%) rotate(${String(tilt)}deg) scale(${String(scale)})`,
    opacity,
    visibility: opacity === 0 ? 'hidden' : 'visible',
    zIndex: order,
    '--shade': shade,
  };
}

const inkOf = ({ accent, accentInk = '#ffffff' }: DialoguePanelSpec): InkStyle => ({
  '--character-accent': accent,
  '--character-ink': accentInk,
});

/** As rendered, once and for all: the deck writes over them. */
const FIRST_STYLES: readonly CardStyle[] = DIALOGUE_PANELS.map((spec, index) => ({
  ...poseStyle(offsetOf(index, 0, COUNT)),
  ...inkOf(spec),
}));

const noSubscription = (): (() => void) => () => undefined;

/**
 * One card, on the side it shows. The server sends it blank: its place has a fixed size, it is far down the page, and
 * without JavaScript a list takes the deck's place. Eight pictures and buttons less in the HTML.
 */
function DeckCard({
  spec,
  rank,
  copy,
  name,
  locale,
  faceUp,
  turning,
  onTurned,
  onSettled,
  onListen,
}: {
  readonly spec: DialoguePanelSpec;
  readonly rank: number;
  readonly copy: HomeCardsCopy;
  readonly name: string;
  readonly locale: 'en' | 'fr';
  readonly faceUp: boolean;
  /** Whether it is turning over, before and after it changes sides. */
  readonly turning: boolean;
  readonly onTurned: () => void;
  readonly onSettled: () => void;
  readonly onListen: (id: DialogueId) => void;
}): ReactNode {
  const isBlank = useSyncExternalStore(
    noSubscription,
    () => false,
    () => true,
  );

  const cardRef = useRef<HTMLDivElement>(null);
  const [width, height] = spec.frame;
  const { title, text } = copy.items[spec.id];

  useLayoutEffect(() => {
    const card = cardRef.current;

    if (!turning || card === null) return undefined;

    const { frames, timing } = faceUp ? TURN_BACK : TURN_AWAY;
    const motion = card.animate([...frames], timing);

    motion.onfinish = faceUp ? onSettled : onTurned;

    return () => {
      motion.cancel();
    };
  }, [faceUp, onSettled, onTurned, turning]);

  return (
    <div ref={cardRef} data-slot="card" data-face={faceUp ? 'front' : 'back'} data-turning={turning ? '' : undefined}>
      {isBlank ? null : faceUp ? (
        <>
          <div data-slot="card-head">
            <h4>{title}</h4>
            <span aria-hidden="true">
              {rank}/{COUNT}
            </span>
          </div>
          <div data-slot="card-scene">
            <CardScene id={spec.id} locale={locale} />
          </div>
          <div data-slot="card-foot">
            <Image
              src={`/corsicamojis/${spec.sprite}/mini/grinning.png`}
              alt=""
              width={56}
              height={56}
              draggable={false}
            />
            <p>{text}</p>
          </div>
        </>
      ) : (
        <div data-slot="card-back">
          <span data-slot="card-shadow" aria-hidden="true">
            <Image
              src={`/corsicamojis/${spec.sprite}/big/${Object.keys(spec.faces)[0] ?? 'smiling'}.png`}
              alt=""
              width={width}
              height={height}
              sizes="(min-width: 1024px) 22rem, 12rem"
              draggable={false}
            />
            <b>?</b>
          </span>
          <h4>{copy.secret}</h4>
          <button type="button" data-slot="card-listen" onClick={() => onListen(spec.id)}>
            {copy.listen.replace('{name}', name)}
          </button>
        </div>
      )}
    </div>
  );
}

/** What a pointer on the deck is doing. */
interface Drag {
  readonly pointer: number;
  readonly x: number;
  readonly y: number;
  /** The whole place the deck was at, or going to. */
  readonly rest: number;
  /** The place seen as the swipe began. */
  readonly from: number;
  readonly swiping: boolean;
  readonly lastX: number;
  readonly lastTime: number;
  /** In cards per second. */
  readonly speed: number;
}

/**
 * The deck of cards and its two arrows.
 *
 * @param props - Localized texts, the characters' names, and which cards are unlocked or about to turn over.
 * @returns The section (`data-slot="home-cards"`).
 */
export function HomeCards({
  copy,
  cast,
  locale,
  unlocked,
  pending,
  onTurned,
  onListen,
}: {
  readonly copy: HomeCardsCopy;
  readonly cast: Readonly<Record<DialogueId, { readonly name: string }>>;
  readonly locale: 'en' | 'fr';
  readonly unlocked: readonly DialogueId[];
  /** Unlocked cards the reader has not seen turn over yet, oldest first. */
  readonly pending: readonly DialogueId[];
  readonly onTurned: () => void;
  readonly onListen: (id: DialogueId) => void;
}): ReactNode {
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const deckRef = useRef<HTMLUListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  /** The rank at the front, between two while the deck moves. It goes on past the last card. */
  const placeRef = useRef(0);
  const targetRef = useRef(0);
  const frameRef = useRef(0);
  const dragRef = useRef<Drag | null>(null);
  const swipedRef = useRef(false);
  const [front, setFront] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [turning, setTurning] = useState<DialogueId | null>(null);
  const [status, setStatus] = useState('');

  const isFaceUp = (id: DialogueId): boolean => unlocked.includes(id) && !pending.includes(id);

  const paint = useCallback((place: number): void => {
    placeRef.current = place;

    for (const [index, card] of cardRefs.current.entries()) {
      if (card === null) continue;

      const { transform, opacity, visibility, zIndex, '--shade': shade } = poseStyle(offsetOf(index, place, COUNT));

      card.style.setProperty('transform', String(transform));
      card.style.setProperty('opacity', String(opacity));
      card.style.setProperty('visibility', String(visibility));
      card.style.setProperty('z-index', String(zIndex));
      card.style.setProperty('--shade', String(shade));
    }
  }, []);

  const moveTo = useCallback(
    (target: number, then?: () => void): void => {
      window.cancelAnimationFrame(frameRef.current);
      targetRef.current = target;
      setFront(mod(target));

      const from = placeRef.current;

      if (reducedMotion || from === target) {
        paint(target);
        then?.();

        return;
      }

      const duration = DEAL_MS * Math.max(0.6, Math.sqrt(Math.abs(target - from)));
      let start: number | null = null;

      const step = (now: number): void => {
        start ??= now;
        const share = Math.min(1, (now - start) / duration);

        paint(share === 1 ? target : from + (target - from) * ease(share));

        if (share < 1) frameRef.current = window.requestAnimationFrame(step);
        else then?.();
      };

      frameRef.current = window.requestAnimationFrame(step);
    },
    [paint, reducedMotion],
  );

  useEffect(
    () => () => {
      window.cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  useEffect(() => {
    const deck = deckRef.current;

    if (deck === null) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry?.isIntersecting === true);
      },
      { threshold: 0.4 },
    );

    observer.observe(deck);

    return () => {
      observer.disconnect();
    };
  }, []);

  const waiting = pending.at(-1);
  const waitingSpec = DIALOGUE_PANELS.find(({ id }) => id === waiting);

  const unlockedText =
    waiting === undefined
      ? null
      : copy.unlocked.replace('{name}', cast[waiting].name).replace('{title}', copy.items[waiting].title);

  useEffect(() => {
    if (waiting === undefined || !inView || dragging) return undefined;

    const timer = window.setTimeout(() => {
      const rank = DIALOGUE_PANELS.findIndex(({ id }) => id === waiting);

      moveTo(targetRef.current + offsetOf(rank, targetRef.current, COUNT), () => {
        if (reducedMotion) onTurned();
        else
          // With its preview at hand: a card would else show an empty window as it turns.
          void loadScenes()
            .catch(() => undefined)
            .then(() => {
              setTurning(waiting);
            });

        // Said already: the same words are not read twice.
        setStatus(unlockedText ?? '');
      });
    }, UNLOCK_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [dragging, inView, moveTo, onTurned, reducedMotion, unlockedText, waiting]);

  const settle = useCallback((): void => {
    setTurning(null);
  }, []);

  const step = (delta: 1 | -1): void => {
    const target = targetRef.current + delta;
    const spec = DIALOGUE_PANELS[mod(target)];

    moveTo(target);

    if (spec)
      setStatus(
        copy.position
          .replace('{rank}', String(mod(target) + 1))
          .replace('{count}', String(COUNT))
          .replace('{title}', isFaceUp(spec.id) ? copy.items[spec.id].title : copy.secret),
      );
  };

  const showDeck = (): void => {
    // The button goes as the card turns over: the focus goes where the reader looks.
    deckRef.current?.focus({ preventScroll: true });
    deckRef.current?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const cardWidth = (): number => cardRefs.current[0]?.offsetWidth ?? 1;

  const onPointerDown = ({ pointerId, clientX, clientY, isPrimary, button, timeStamp }: PointerEvent): void => {
    if (!isPrimary || button !== 0) return;

    swipedRef.current = false;
    dragRef.current = {
      pointer: pointerId,
      x: clientX,
      y: clientY,
      rest: targetRef.current,
      from: placeRef.current,
      swiping: false,
      lastX: clientX,
      lastTime: timeStamp,
      speed: 0,
    };
  };

  const onPointerMove = ({ pointerId, clientX, clientY, timeStamp, currentTarget }: PointerEvent): void => {
    const drag = dragRef.current;

    if (drag?.pointer !== pointerId) return;

    if (!drag.swiping) {
      const [across, down] = [Math.abs(clientX - drag.x), Math.abs(clientY - drag.y)];

      if (Math.max(across, down) < SLOP) return;

      if (down > across) {
        dragRef.current = null;

        return;
      }

      window.cancelAnimationFrame(frameRef.current);
      currentTarget.setPointerCapture(pointerId);
      swipedRef.current = true;
      setDragging(true);
      dragRef.current = { ...drag, x: clientX, from: placeRef.current, swiping: true, lastX: clientX };

      return;
    }

    const span = cardWidth() * DRAG_SPAN;
    const elapsed = Math.max(1, timeStamp - drag.lastTime);
    const speed = ((drag.lastX - clientX) / span / elapsed) * 1000;

    dragRef.current = { ...drag, lastX: clientX, lastTime: timeStamp, speed: drag.speed * 0.4 + speed * 0.6 };
    paint(drag.from + Math.max(-1, Math.min(1, (drag.x - clientX) / span)));
  };

  const onPointerEnd = ({ pointerId, timeStamp, type }: PointerEvent): void => {
    const drag = dragRef.current;

    if (drag?.pointer !== pointerId) return;

    dragRef.current = null;

    if (!drag.swiping) return;

    setDragging(false);

    // Held still before it is let go, a card has no speed left.
    const speed = timeStamp - drag.lastTime > 80 || type === 'pointercancel' ? 0 : drag.speed;
    const landing = landingOf(drag.rest, placeRef.current, speed);

    if (landing === drag.rest) moveTo(landing);
    else step(landing > drag.rest ? 1 : -1);
  };

  // The cards behind are inert: a press on one reaches the deck itself, on one side of the front card.
  const onDeckClick = ({ target, currentTarget, clientX }: MouseEvent): void => {
    if (target !== currentTarget) return;

    const box = currentTarget.getBoundingClientRect();
    const aside = clientX - (box.left + box.width / 2);

    if (Math.abs(aside) > cardWidth() / 2 && Math.abs(aside) < cardWidth() * 0.65) step(aside > 0 ? 1 : -1);
  };

  return (
    <section data-slot="home-cards" aria-labelledby="home-cards-title">
      <div data-slot="cards-intro">
        <h3 data-slot="mdx-h3" id="home-cards-title">
          {copy.title}
        </h3>
        <p data-slot="mdx-p">{copy.lead}</p>
        <div data-slot="cards-progress">
          {waitingSpec === undefined ? (
            <span>
              {copy.progress.replace('{unlocked}', String(unlocked.length)).replace('{count}', String(COUNT))}
            </span>
          ) : (
            <button key={waitingSpec.id} type="button" style={inkOf(waitingSpec)} onClick={showDeck}>
              {copy.fresh.replace('{title}', copy.items[waitingSpec.id].title)}
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div data-slot="cards-interactive">
        <ul
          ref={deckRef}
          data-slot="cards-deck"
          tabIndex={-1}
          aria-labelledby="home-cards-title"
          data-dragging={dragging ? '' : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClick={onDeckClick}
          onClickCapture={(event) => {
            if (!swipedRef.current) return;

            // The end of a swipe is not a press on what lies under it.
            swipedRef.current = false;
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          {DIALOGUE_PANELS.map((spec, index) => (
            <li
              key={spec.id}
              ref={(node) => {
                cardRefs.current[index] = node;
              }}
              data-slot="cards-item"
              style={FIRST_STYLES[index]}
              inert={index !== front}
            >
              <DeckCard
                spec={spec}
                rank={index + 1}
                copy={copy}
                name={cast[spec.id].name}
                locale={locale}
                faceUp={isFaceUp(spec.id)}
                turning={turning === spec.id}
                onTurned={onTurned}
                onSettled={settle}
                onListen={onListen}
              />
            </li>
          ))}
        </ul>
        <div data-slot="cards-controls">
          <button type="button" data-slot="cards-arrow" aria-label={copy.previous} onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
              <path d="m15 5-7 7 7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>
          <div data-slot="cards-pips" aria-hidden="true">
            {DIALOGUE_PANELS.map(({ id, accent }, index) => (
              <span
                key={id}
                data-front={index === front ? '' : undefined}
                data-unlocked={isFaceUp(id) ? '' : undefined}
                style={{ '--character-accent': accent } as CSSProperties}
              />
            ))}
          </div>
          <button type="button" data-slot="cards-arrow" aria-label={copy.next} onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
              <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="sr-only" role="status">
          {unlockedText ?? status}
        </div>
      </div>

      <ul data-slot="cards-static-list">
        {DIALOGUE_PANELS.map(({ id }) => (
          <li key={id} data-slot="mdx-li">
            <strong>{copy.items[id].title}</strong>
            <br />
            {copy.items[id].text}
          </li>
        ))}
      </ul>
    </section>
  );
}
