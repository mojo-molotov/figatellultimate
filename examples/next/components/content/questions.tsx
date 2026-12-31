'use client';

/**
 * The home page's questions (`<Questions>` and `<Question>` in the MDX), as cards that turn over: a Corsicamon asks on
 * the front; on the back the same one, whole and relieved, gives the answer.
 *
 *     press ──> the other side takes the card's place ──> half a turn, the sides changing when the card is edge-on
 *
 * Key design decisions:
 *     - One card at a time shows its answer: turning one turns back the one before. The page follows the card
 *       pressed, whole in the window at the end, though a tall one above it shrinks.
 *     - Each answer is laid out for its own Corsicamon, since one shows at a time: a wide one stands under its bubble,
 *       the others beside it, all with about the same area. One drawn without feet rises from the card's edge.
 *     - Both sides are in the HTML, for search engines, a page without scripts and paper. The hidden one cannot be
 *       reached (`visibility`), and the focus goes to the button that turns the card back.
 *     - Both buttons have the question as their name, one collapsed, the other expanded and described by the answer: no
 *       text of its own to translate.
 *     - For this page only: elsewhere, `@figatellultimate/ui`'s `<Accordion>` keeps the question in sight.
 *
 * Which questions, in which order, and how they are answered is an editorial rule
 * (`docs-writing`, `references/home-copywriting.md`).
 */
import Image from 'next/image';
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

import { STROLLERS } from '../strollers';
import { CorsicamonAsks, CorsicamonBubble, type CorsicamonName } from './corsicamon';
import { Gelatine } from './gelatine';

/** How a Corsicamon feels once answered, by the mood it asked in. Any other mood gives way to a smile. */
const RELIEVED: Readonly<Record<string, string>> = {
  confused: 'grinning',
  facepalm: 'winking',
  surprised: 'in-love',
  suspicious: 'smug',
};

/** From how many times wider than high a Corsicamon leaves its bubble no room beside it. */
const WIDE = 1.25;

/** Those whose picture stops at the chest. */
const BUSTS: ReadonlySet<CorsicamonName> = new Set(['donkey-sausage']);

type AnswerStyle = CSSProperties & { readonly '--ratio': number };

/** How long the card takes to turn over, in milliseconds. */
const TURN_MS = 800;

/** The card, standing edge-on at half its turn: `side` is `-1` for the side that leaves, `1` for the one that comes. */
const edgeOn = (side: 1 | -1): string => `perspective(1100px) rotateX(${String(side * 90)}deg) scale(0.86)`;

/** The card whose answer shows, shared by the cards of a list. */
const OpenCard = createContext<{ readonly openId: string | null; readonly setOpenId: (id: string | null) => void }>({
  openId: null,
  setOpenId: () => undefined,
});

/** The room left between a card and the edges of the window, in pixels. */
const MARGIN = 16;

/** From how many pixels scrolled during a turn the page is the reader's. Less is a trackpad still slowing down. */
const TAKEN_OVER_PX = 120;

/** Ends the move under way, when another card is pressed. */
let scrollFrame: number | undefined;

function settle(): void {
  if (scrollFrame === undefined) return;

  cancelAnimationFrame(scrollFrame);
  scrollFrame = undefined;
  document.documentElement.style.removeProperty('overflow-anchor');
}

/** Bottom edge of any sticky or fixed top navigation chrome currently visible in the viewport, in pixels. */
function topChromeHeight(): number {
  let bottom = 0;

  for (const selector of ['[data-slot="navbar"]', '[data-slot="journey-bar"]']) {
    const bar = document.querySelector(selector);

    if (bar === null) continue;

    const { position } = getComputedStyle(bar);

    if (position !== 'fixed' && position !== 'sticky') continue;

    const rect = bar.getBoundingClientRect();

    if (rect.height > 0 && rect.bottom > bottom) bottom = rect.bottom;
  }

  return Math.max(0, bottom);
}

/**
 * Brings a card into view while it turns, whatever the cards above it do meanwhile. On desktop, opening a card centers
 * its expanded container vertically in the viewport space below the navigation bar; closing or narrow viewports keep
 * the card gently within the viewport bounds.
 *
 * The card has a place at each frame, and the page scrolls so that it is there. Once the reader scrolls for good, that
 * place moves with them: the card folding above is still made up for. Giving up at the first wheel event, as before, left
 * the page on the card that folds, since a trackpad sends some long after a press.
 *
 * @param element - The card.
 * @param from - Its place when pressed, from the top of the window.
 * @param height - Its height once turned.
 * @param opening - Whether the card is opening (`true`) or closing (`false`).
 */
function bringIntoView(element: HTMLElement, from: number, height: number, opening: boolean): void {
  const chromeTop = topChromeHeight();
  const minTop = chromeTop + MARGIN;
  const maxTop = window.innerHeight - MARGIN - height;
  const desktop = window.matchMedia('(min-width: 1024px)').matches;
  const centered = chromeTop + (window.innerHeight - chromeTop - height) / 2;
  const target = opening && desktop ? Math.max(minTop, centered) : Math.max(minTop, Math.min(from, maxTop));
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : TURN_MS;
  const startedAt = performance.now();
  let scrolled = window.scrollY;
  let byReader = 0;
  /** The card's place once the reader has taken over. */
  let theirs: number | null = null;

  const follow = (now: number): void => {
    const part = duration === 0 ? 1 : Math.min(1, Math.max(0, now - startedAt) / duration);
    const planned = target + (from - target) * (1 - part) ** 3;
    const moved = window.scrollY - scrolled;

    byReader += moved;

    if (theirs !== null) theirs -= moved;
    else if (Math.abs(byReader) > TAKEN_OVER_PX) theirs = planned - byReader;

    window.scrollBy({ top: placeOf(element) - (theirs ?? planned), behavior: 'instant' });
    scrolled = window.scrollY;

    if (part < 1) scrollFrame = requestAnimationFrame(follow);
    else settle();
  };

  scrollFrame = requestAnimationFrame(follow);
}

/** The top of an element in the window, whatever transform plays on it. */
function placeOf(element: HTMLElement): number {
  const parent = element.offsetParent;

  return parent === null ? 0 : parent.getBoundingClientRect().top + parent.clientTop + element.offsetTop;
}

/** What a `<Questions>` receives. */
export interface QuestionsProps {
  /** Its `<Question>`s, in the order a reader's questions come. */
  readonly children: ReactNode;
}

/**
 * A list of frequently asked questions, each turning over on its answer.
 *
 * @param props - The questions.
 * @returns The cards, every answer hidden and kept in the HTML for search engines.
 *
 * @example
 * <Questions><Question who="figatellu" mood="surprised" question="Is it free?">Yes, under the MIT license.</Question></Questions>
 */
export function Questions({ children }: QuestionsProps): ReactNode {
  const [openId, setOpenId] = useState<string | null>(null);

  useLayoutEffect(() => settle, []);

  const shared = useMemo(() => ({ openId, setOpenId }), [openId]);

  return (
    <OpenCard value={shared}>
      <div data-slot="questions">{children}</div>
    </OpenCard>
  );
}

/** What a `<Question>` receives. */
export interface QuestionProps {
  /** The Corsicamon asking, by its role (the docs-writing skill's `references/mascots.md`). */
  readonly who: CorsicamonName;
  /** Its mini sprite's mood. */
  readonly mood: string;
  /** The reader's question, one sentence ending with "?". */
  readonly question: string;
  /** The answer, opening on « Oui », « Non » or their nuances. */
  readonly children: ReactNode;
}

/** The site's chevron, as `<AccordionItem>` draws it. */
function Chevron(): ReactNode {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" data-slot="question-chevron">
      <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * One question of a `<Questions>`, asked by a Corsicamon, its answer on the back.
 *
 * @param props - Who asks, its mood, the question and the answer.
 * @returns The card: a heading holding the question's button, then the answer and the button that turns it back.
 *
 * @example
 * <Question who="pietra" mood="thinking" question="Will visitors be able to search the site?">Yes.</Question>
 */
export function Question({ who, mood, question, children }: QuestionProps): ReactNode {
  const [width, height] = STROLLERS[who].frame;
  const under = width / height > WIDE;
  const style: AnswerStyle = { '--ratio': width / height };
  const id = useId();
  const { openId, setOpenId } = use(OpenCard);
  const open = openId === id;
  const card = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  /** Its height, and its place when pressed: `null` when another card turns this one back. */
  const lastHeight = useRef(0);
  const pressedAt = useRef<number | null>(null);
  const shown = useRef(open);

  const turn = (): void => {
    if (card.current !== null) {
      settle();
      // The browser's own correction, while the page changes height, would come on top of `bringIntoView`.
      document.documentElement.style.setProperty('overflow-anchor', 'none');
      pressedAt.current = placeOf(card.current);
    }

    setOpenId(open ? null : id);
  };

  useLayoutEffect(() => {
    const element = card.current;
    const from = lastHeight.current;

    if (element === null) return;

    // During the turn both sides are visible. Leave the static HTML readable without scripts.
    for (const [index, side] of [...element.children].entries()) {
      if (side instanceof HTMLElement) side.inert = (index === 0) === open;
    }

    lastHeight.current = element.offsetHeight;

    if (shown.current === open) return;

    shown.current = open;

    if (pressedAt.current !== null) {
      (open ? back : front).current?.focus({ preventScroll: true });
      bringIntoView(element, pressedAt.current, element.offsetHeight, open);
      pressedAt.current = null;
    }

    const sides = [...element.children];

    for (const animated of [element, ...sides]) for (const animation of animated.getAnimations()) animation.cancel();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const to = element.offsetHeight;

    element.animate(
      [
        { height: `${String(from)}px`, transform: 'perspective(1100px)', easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
        { height: `${String((from + to) / 2)}px`, transform: edgeOn(open ? -1 : 1), offset: 0.42 },
        {
          height: `${String((from + to) / 2)}px`,
          transform: edgeOn(open ? 1 : -1),
          offset: 0.42,
          easing: 'cubic-bezier(0.2, 0.7, 0.3, 1.25)',
        },
        { height: `${String(to)}px`, transform: 'perspective(1100px)' },
      ],
      { duration: TURN_MS },
    );

    for (const [index, side] of sides.entries()) {
      const comes = (index === 1) === open;

      side.animate(
        [
          { visibility: 'visible', opacity: comes ? 0 : 1 },
          { visibility: 'visible', opacity: comes ? 0 : 1, offset: 0.42 },
          { visibility: 'visible', opacity: comes ? 1 : 0, offset: 0.42 },
          { visibility: 'visible', opacity: comes ? 1 : 0 },
        ],
        { duration: TURN_MS },
      );
    }
  }, [open]);

  return (
    <div ref={card} data-slot="question" data-open={open}>
      <h3 data-slot="question-front">
        <button
          ref={front}
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-back`}
          aria-labelledby={`${id}-question`}
          onClick={turn}
        >
          <CorsicamonAsks who={who} mood={mood} as="span" stretch>
            <span id={`${id}-question`}>{question}</span>
          </CorsicamonAsks>
          <Chevron />
        </button>
      </h3>
      <div id={`${id}-back`} data-slot="question-back" data-layout={under ? 'under' : 'beside'} style={style}>
        <div data-corsicamon="big" data-bust={BUSTS.has(who)} aria-hidden="true">
          <Gelatine className="block h-(--height) w-fit">
            <Image
              data-slot="corsicamon-sprite"
              src={`/corsicamojis/${who}/big/${RELIEVED[mood] ?? 'smiling'}.png`}
              alt=""
              width={width}
              height={height}
              sizes="(min-width: 40rem) 22rem, 16rem"
              className="block h-full w-auto max-w-none"
            />
          </Gelatine>
        </div>
        <div id={`${id}-answer`} data-slot="question-words">
          <CorsicamonBubble tail={under ? 'bottom' : 'answer'}>{children}</CorsicamonBubble>
        </div>
        <button
          ref={back}
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-back`}
          aria-labelledby={`${id}-question`}
          aria-describedby={`${id}-answer`}
          onClick={turn}
        >
          <Chevron />
        </button>
      </div>
    </div>
  );
}
