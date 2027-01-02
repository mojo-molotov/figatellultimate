'use client';

/**
 * The home page's deck of cards, set side by side in a row: two per Corsicamon, face down until the reader has
 * talked to their character, then a preview of what a site can do.
 *
 *     `pending` card ──> the deck brings it to the front ──> it turns over ──> `onTurned`
 *
 * Key design decisions:
 *     - A character gives its card with its last line but one and a bonus with the last, whether the reader pressed for
 *       them or let it talk. Given at the first press, the cards were all turned before anyone had read a word.
 *     - A card turns over the moment its line starts, in view or not, while the deck brings it to the front: a wait
 *       looked like a card that was not given. A newer card takes over at once, and the one before it is found turned.
 *     - Every card has the same size: the page below never moves.
 *     - A secret card says who holds it, in a button that opens that character: a keyboard or a screen reader needs
 *       nothing else than the deck. Only the front card can be reached.
 *     - The previews are loaded with the first unlocked card (`home-card-scenes.tsx`): the page does not carry them.
 *     - Poses are written on the elements at each frame, and not kept in the state: that of the pile and that of the
 *       row, between which the stylesheet chooses by the site's layout, before any script runs.
 *     - Without scripts and on paper, a list of the cards takes the deck's place.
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

import {
  CARD_STEP,
  DEAL_MS,
  dealMs,
  HOME_CARDS,
  landingOf,
  offsetOf,
  PILE_DEAL_MS,
  PILE_STEP,
  pileAt,
  poseAt,
  type CardId,
  type HomeCard,
} from './home-cards-state';
import type { DialogueId, DialoguePanelSpec } from './home-dialogue-state';

const COUNT = HOME_CARDS.length;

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
  /** Names a card still face down. */
  readonly secret: string;
  /** Names a bonus card still face down. */
  readonly bonus: string;
  /** The button of a secret card, with `{name}`. */
  readonly listen: string;
  readonly previous: string;
  readonly next: string;
  /** Read out as the front card changes, with `{rank}`, `{count}` and `{title}`. */
  readonly position: string;
  /** Read out as a card is unlocked, with `{name}` and `{title}`. */
  readonly unlocked: string;
  /** The same for a bonus card. */
  readonly unlockedBonus: string;
  readonly items: Readonly<Record<CardId, { readonly title: string; readonly text: string }>>;
}

interface InkStyle extends CSSProperties {
  readonly '--character-accent': string;
  readonly '--character-ink': string;
}

/** A card's place in the row and in the pile, as `globals.css` reads them. */
type PoseStyle = Readonly<
  Record<`--${'row' | 'pile'}-${'at' | 'opacity' | 'seen' | 'shade'}` | '--pile-order', string>
>;

type CardStyle = InkStyle & PoseStyle;

const mod = (place: number): number => ((Math.round(place) % COUNT) + COUNT) % COUNT;

/** Fast at once, then settling: a card let go by a finger never stops before it leaves. */
const ease = (share: number): number => 1 - (1 - share) ** 3;

function poseStyle(offset: number): PoseStyle {
  const row = poseAt(offset);
  const pile = pileAt(offset);

  return {
    '--row-at': `translateX(${String(row.x * 100)}%) scale(${String(row.scale)})`,
    '--row-opacity': String(row.opacity),
    '--row-seen': row.opacity === 0 ? 'hidden' : 'visible',
    '--row-shade': String(row.shade),
    '--pile-at': `translate(${String(pile.x * 100)}%, ${String(pile.y * 100)}%) rotate(${String(pile.tilt)}deg) scale(${String(pile.scale)})`,
    '--pile-opacity': String(pile.opacity),
    '--pile-seen': pile.opacity === 0 ? 'hidden' : 'visible',
    '--pile-shade': String(pile.shade),
    '--pile-order': String(pile.order),
  };
}

/** Whether the site's layout shows the cards as a pile: the stylesheet's choice, read when it is needed. */
const isPile = (card: HTMLElement | null | undefined): boolean =>
  card !== null && card !== undefined && getComputedStyle(card).getPropertyValue('--cards').trim() === 'pile';

interface ShadowStyle extends CSSProperties {
  readonly '--shadow-x': number;
  readonly '--shadow-y': number;
  readonly '--shadow-scale': number;
}

/** Where the big render sits behind the `?`, for a card whose render is not centered on its body. */
const shadowStyle = ({ shadowShift, shadowScale = 1 }: DialoguePanelSpec, bonus: boolean): ShadowStyle => {
  const [x, y] = shadowShift?.[bonus ? 1 : 0] ?? [0, 0];

  return { '--shadow-x': x, '--shadow-y': y, '--shadow-scale': shadowScale };
};

const inkOf = ({ accent, accentInk = '#ffffff' }: DialoguePanelSpec): InkStyle => ({
  '--character-accent': accent,
  '--character-ink': accentInk,
});

/** As rendered, once and for all: the deck writes over them. */
const FIRST_STYLES: readonly CardStyle[] = HOME_CARDS.map(({ spec }, index) => ({
  ...poseStyle(offsetOf(index, 0, COUNT)),
  ...inkOf(spec),
}));

const noSubscription = (): (() => void) => () => undefined;

/**
 * One card, on the side it shows. The server sends it blank: its place has a fixed size, it is far down the page, and
 * without JavaScript a list takes the deck's place. So many pictures and buttons less in the HTML.
 */
function DeckCard({
  card: { id, spec, bonus },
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
  readonly card: HomeCard;
  readonly rank: number;
  readonly copy: HomeCardsCopy;
  readonly name: string;
  readonly locale: 'en' | 'fr';
  readonly faceUp: boolean;
  /** Whether it is turning over, before and after it changes sides. */
  readonly turning: boolean;
  readonly onTurned: (id: CardId) => void;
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
  const { title, text } = copy.items[id];

  useLayoutEffect(() => {
    const card = cardRef.current;

    if (!turning || card === null) return undefined;

    const { frames, timing } = faceUp ? TURN_BACK : TURN_AWAY;
    const motion = card.animate([...frames], timing);

    motion.onfinish = () => {
      if (faceUp) onSettled();
      else onTurned(id);
    };

    return () => {
      motion.cancel();
    };
  }, [faceUp, id, onSettled, onTurned, turning]);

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
            <CardScene id={id} locale={locale} />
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
          <span data-slot="card-shadow" aria-hidden="true" style={shadowStyle(spec, bonus)}>
            <Image
              src={`/corsicamojis/${spec.sprite}/big/${Object.keys(spec.faces)[bonus ? 1 : 0] ?? 'smiling'}.png`}
              alt=""
              width={width}
              height={height}
              sizes="(min-width: 1024px) 22rem, 12rem"
              draggable={false}
            />
            <b>?</b>
          </span>
          <h4>{bonus ? copy.bonus : copy.secret}</h4>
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
  readonly unlocked: readonly CardId[];
  /** The card just unlocked, until it has turned over. */
  readonly pending: CardId | null;
  readonly onTurned: (id: CardId) => void;
  readonly onListen: (id: DialogueId) => void;
}): ReactNode {
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  /** The rank at the front, between two while the deck moves. It goes on past the last card. */
  const placeRef = useRef(0);
  const targetRef = useRef(0);
  const frameRef = useRef(0);
  const dragRef = useRef<Drag | null>(null);
  const swipedRef = useRef(false);
  const [front, setFront] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [turning, setTurning] = useState<CardId | null>(null);
  const [status, setStatus] = useState('');

  const isFaceUp = (id: CardId): boolean => unlocked.includes(id) && id !== pending;

  const paint = useCallback((place: number): void => {
    placeRef.current = place;

    for (const [index, card] of cardRefs.current.entries()) {
      if (card === null) continue;

      for (const [name, value] of Object.entries(poseStyle(offsetOf(index, place, COUNT))))
        card.style.setProperty(name, value);
    }
  }, []);

  const moveTo = useCallback(
    (target: number, atOnce = false): void => {
      window.cancelAnimationFrame(frameRef.current);
      targetRef.current = target;
      setFront(mod(target));

      const from = placeRef.current;

      if (reducedMotion || from === target) {
        paint(target);

        return;
      }

      const pace = isPile(cardRefs.current[0]) ? PILE_DEAL_MS : DEAL_MS;
      const duration = atOnce ? pace : dealMs(target - from, pace);
      let start: number | null = null;

      const step = (now: number): void => {
        start ??= now;
        const share = Math.min(1, (now - start) / duration);

        paint(share === 1 ? target : from + (target - from) * ease(share));

        if (share < 1) frameRef.current = window.requestAnimationFrame(step);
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

  const newest = HOME_CARDS.find(({ id }) => id === pending);

  const unlockedText =
    newest === undefined
      ? null
      : (newest.bonus ? copy.unlockedBonus : copy.unlocked)
          .replace('{name}', cast[newest.spec.id].name)
          .replace('{title}', copy.items[newest.id].title);

  useEffect(() => {
    if (pending === null || dragging) return undefined;

    let replaced = false;

    const timer = window.setTimeout(() => {
      const rank = HOME_CARDS.findIndex(({ id }) => id === pending);

      moveTo(targetRef.current + offsetOf(rank, targetRef.current, COUNT), true);
      // Said already: the same words are not read twice.
      setStatus(unlockedText ?? '');

      if (reducedMotion) onTurned(pending);
      else
        // With its preview at hand: a card would else show an empty window as it turns.
        void loadScenes()
          .catch(() => undefined)
          .then(() => {
            if (!replaced) setTurning(pending);
          });
    }, 0);

    return () => {
      replaced = true;
      window.clearTimeout(timer);
    };
  }, [dragging, moveTo, onTurned, pending, reducedMotion, unlockedText]);

  const settle = useCallback((): void => {
    setTurning(null);
  }, []);

  const step = (delta: 1 | -1): void => {
    const target = targetRef.current + delta;
    const card = HOME_CARDS[mod(target)];

    // The new position must be announced even if the earned preview is still loading.
    if (pending !== null) onTurned(pending);

    moveTo(target);

    if (card)
      setStatus(
        copy.position
          .replace('{rank}', String(mod(target) + 1))
          .replace('{count}', String(COUNT))
          .replace('{title}', isFaceUp(card.id) ? copy.items[card.id].title : card.bonus ? copy.bonus : copy.secret),
      );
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

      // The reader takes over. A late preview must not bring the earned card back.
      if (pending !== null) onTurned(pending);

      setDragging(true);
      dragRef.current = { ...drag, x: clientX, from: placeRef.current, swiping: true, lastX: clientX };

      return;
    }

    const span = cardWidth() * (isPile(cardRefs.current[0]) ? PILE_STEP : CARD_STEP);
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

  // The cards beside are inert: a press on one reaches the deck itself, on one side of the front card.
  const onDeckClick = ({ target, currentTarget, clientX }: MouseEvent): void => {
    if (target !== currentTarget) return;

    const box = currentTarget.getBoundingClientRect();
    const aside = clientX - (box.left + box.width / 2);

    // Nothing stands on the left of the pile.
    if (aside < 0 && isPile(cardRefs.current[0])) return;

    if (Math.abs(aside) > cardWidth() / 2) step(aside > 0 ? 1 : -1);
  };

  return (
    <section data-slot="home-cards" aria-labelledby="home-cards-title">
      <div data-slot="cards-intro">
        <h3 data-slot="mdx-h3" id="home-cards-title">
          {copy.title}
        </h3>
      </div>

      <div data-slot="cards-interactive">
        <ul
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
          {HOME_CARDS.map((card, index) => (
            <li
              key={card.id}
              ref={(node) => {
                cardRefs.current[index] = node;
              }}
              data-slot="cards-item"
              style={FIRST_STYLES[index]}
              inert={index !== front}
            >
              <DeckCard
                card={card}
                rank={index + 1}
                copy={copy}
                name={cast[card.spec.id].name}
                locale={locale}
                faceUp={isFaceUp(card.id)}
                turning={turning === card.id}
                onTurned={onTurned}
                onSettled={settle}
                onListen={onListen}
              />
            </li>
          ))}
        </ul>
        <div data-slot="cards-controls">
          <button type="button" data-slot="cards-arrow" aria-label={copy.previous} onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
              <path
                d="m15 5-7 7 7 7"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div data-slot="cards-pips" aria-hidden="true">
            {HOME_CARDS.map(({ id, spec: { accent } }, index) => (
              <span
                key={id}
                data-front={index === front ? '' : undefined}
                data-unlocked={isFaceUp(id) ? '' : undefined}
                style={{ '--character-accent': accent } as CSSProperties}
              />
            ))}
          </div>
          <button type="button" data-slot="cards-arrow" aria-label={copy.next} onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
              <path
                d="m9 5 7 7-7 7"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <div className="sr-only" role="status">
          {unlockedText ?? status}
        </div>
      </div>

      <ul data-slot="cards-static-list">
        {HOME_CARDS.map(({ id }) => (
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
