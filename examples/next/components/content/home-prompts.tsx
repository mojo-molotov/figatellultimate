'use client';

/**
 * Ready texts on the home page that have an AI assistant create the site, one per situation, with the reader's own site
 * name in them.
 *
 * Key design decisions:
 *     - One tree for every width, laid out by the stylesheet: a phone gets the same prompts.
 *     - The text to copy is the site's own code block, shown whole and wrapped, its title saying where to paste it.
 *     - Beside the choices, the room of the tallest text is reserved by unseen copies: a choice moves neither the
 *       buttons nor the page below. In that room, the choices follow the scroll, and a shorter block with them,
 *       centered on their measured height. Under the choices, no room is kept, and the page follows.
 *     - From one text to the next, the block is swiped away like a card, on an arc and tilting, as the next one comes
 *       from the other side, each at its own size. Beside the choices, only transforms move: the page is never laid
 *       out again, and its scroll never touched.
 *     - The card swiped away is the very element that was read, kept until it is out: a copy of it would flicker.
 *     - No other choice than the name: the scaffolder and the documentation offer the rest.
 */
import { CodeBlock } from '@figatellultimate/ui';
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { renderPromptParts } from './home-prompts-state';

const SWIPE_MS = 600;
const SWIPE_EASING = 'cubic-bezier(0.45, 0, 0.25, 1)';
/** Between the two cards as they pass, in pixels: room for their tilted corners. */
const SWIPE_GAP = 72;
/** How far a card tilts, in degrees, and falls, in pixels, once swiped away. */
const SWIPE_TILT = 9;
const SWIPE_FALL = 56;

/** How a card is seen at one moment. */
interface CardPose {
  readonly transform: string;
  readonly opacity: string;
}

/**
 * The path of a card swiped to a side: along the arc of a thumb, more and more tilted and pale.
 *
 * @param reach - Pixels it travels, negative to the left.
 * @returns Its poses, from its place to out of view.
 */
function swipePath(reach: number): readonly [CardPose, ...CardPose[]] {
  const poseAt = (share: number): CardPose => {
    const [x, y, tilt] = [reach * share, SWIPE_FALL * share ** 2, SWIPE_TILT * Math.sign(reach) * share];

    return {
      transform: `translate(${String(x)}px, ${String(y)}px) rotate(${String(tilt)}deg)`,
      opacity: String(1 - share ** 1.4),
    };
  };

  return [poseAt(0), ...[0.25, 0.5, 0.75, 1].map(poseAt)];
}

/** One text to copy: its situation, where it goes, and its template. */
export interface HomePrompt {
  readonly label: string;
  readonly hint: string;
  readonly text: string;
}

/** Localized copy rendered by `<HomePrompts>`. */
export interface HomePromptsCopy {
  readonly title: string;
  readonly siteNameLabel: string;
  readonly siteNamePlaceholder: string;
  readonly items: readonly [HomePrompt, ...HomePrompt[]];
  readonly copy: string;
  readonly copied: string;
}

/**
 * Texts to hand to an AI assistant.
 *
 * @param props - Localized copy and page language.
 * @returns The section (`data-slot="home-prompts"`).
 */
export function HomePrompts({
  copy,
  locale,
}: {
  readonly copy: HomePromptsCopy;
  readonly locale: 'en' | 'fr';
}): ReactNode {
  const [name, setName] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const stageRef = useRef<HTMLDivElement>(null);
  const choiceRef = useRef<HTMLDivElement>(null);
  /** How each card was seen when the last choice was made: a quick second choice starts from there. */
  const seenRef = useRef<{ readonly height: number; readonly poses: ReadonlyMap<string, CardPose> } | null>(null);
  const [leaving, setLeaving] = useState<{ readonly index: number; readonly side: 1 | -1 } | null>(null);

  // In the order of the choices, whichever leaves: an element moved in the page would start again.
  const cards = copy.items
    .map((item, index) => ({ item, index }))
    .filter(({ index }) => index === promptIndex || index === leaving?.index);

  const textOf = ({ text }: HomePrompt): ReactNode =>
    renderPromptParts(text, { name, fallbackName: copy.siteNamePlaceholder, locale }).map((part, index) =>
      part.highlight ? (
        <mark key={index} data-slot="prompt-site-value">
          {part.text}
        </mark>
      ) : (
        <Fragment key={index}>{part.text}</Fragment>
      ),
    );

  const choose = (index: number): void => {
    if (index === promptIndex) return;

    const stage = stageRef.current;

    if (stage && !reducedMotion) {
      const poses = new Map<string, CardPose>();

      for (const card of stage.querySelectorAll<HTMLElement>('[data-slot="prompts-card"]')) {
        const { transform, opacity } = getComputedStyle(card);

        poses.set(card.dataset['index'] ?? '', { transform, opacity });
      }

      seenRef.current = { height: stage.getBoundingClientRect().height, poses };
      setLeaving({ index: promptIndex, side: index > promptIndex ? 1 : -1 });
    }

    setPromptIndex(index);
  };

  useLayoutEffect(() => {
    const choice = choiceRef.current;
    const stage = stageRef.current;

    if (choice === null || stage === null) return undefined;

    const observer = new ResizeObserver(() => {
      stage.style.setProperty('--choice-height', `${String(choice.offsetHeight)}px`);
    });

    observer.observe(choice);

    return () => {
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const seen = seenRef.current;

    if (stage === null || seen === null || leaving === null) return undefined;

    // Each keeps its last pose until the card that leaves is removed: back in its place, it would flash.
    const timing = { duration: SWIPE_MS, easing: SWIPE_EASING, fill: 'both' } as const;

    const reach =
      ((stage.querySelector<HTMLElement>('[data-slot="prompts-card"]')?.offsetWidth ?? 0) + SWIPE_GAP) * leaving.side;

    const motions: Animation[] = [];
    const { style: page } = document.documentElement;
    let height = seen.height;

    for (const card of stage.querySelectorAll<HTMLElement>('[data-slot="prompts-card"]')) {
      const leaves = card.dataset['index'] === String(leaving.index);
      const path = leaves ? swipePath(-reach) : [...swipePath(reach)].reverse();
      const pose = seen.poses.get(card.dataset['index'] ?? '');
      const moving = pose !== undefined && pose.transform !== 'none';

      if (!leaves) height = card.offsetHeight;

      // Caught on its way, it goes straight from there.
      motions.push(
        card.animate(moving ? [{ ...pose }, { ...path.at(-1) }] : path.map((step) => ({ ...step })), timing),
      );
    }

    // Under the choices, the page follows the block's height. Beside them, its room is kept, and nothing is laid out.
    if (getComputedStyle(stage).alignSelf !== 'stretch') {
      motions.push(stage.animate([{ height: `${String(seen.height)}px` }, { height: `${String(height)}px` }], timing));
    }

    // What is under the reader's eyes changes size and place: the browser must not scroll to make up for it.
    page.setProperty('overflow-anchor', 'none');

    const [main] = motions;

    if (main)
      main.onfinish = () => {
        setLeaving(null);
      };

    return () => {
      for (const motion of motions) motion.cancel();

      page.removeProperty('overflow-anchor');
    };
  }, [leaving]);

  return (
    <section data-slot="home-prompts" aria-labelledby="home-prompts-title">
      <div ref={choiceRef} data-slot="prompts-choice">
        <h3 data-slot="mdx-h3" id="home-prompts-title">
          {copy.title}
        </h3>
        <div data-slot="prompts-options" role="group" aria-labelledby="home-prompts-title">
          {copy.items.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              data-slot="prompts-option"
              aria-pressed={promptIndex === index}
              onClick={() => choose(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <div data-slot="prompts-name">
          <label htmlFor="prompts-site-name">{copy.siteNameLabel}</label>
          <input
            id="prompts-site-name"
            type="text"
            maxLength={48}
            autoComplete="off"
            value={name}
            placeholder={copy.siteNamePlaceholder}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
      </div>
      <div ref={stageRef} data-slot="prompts-stage">
        {cards.map(({ item, index }) => (
          <div key={index} data-slot="prompts-card" data-index={index} inert={index !== promptIndex}>
            <CodeBlock filename={item.hint} labels={{ copy: copy.copy, copied: copy.copied }}>
              {textOf(item)}
            </CodeBlock>
          </div>
        ))}
      </div>
      <div data-slot="prompts-room" aria-hidden="true" data-pagefind-ignore="all">
        {copy.items.map((item) => (
          <div key={item.label} data-slot="code-block" data-has-filename="">
            <div data-slot="code-block-header">{item.hint}</div>
            <pre data-slot="code-block-pre">{textOf(item)}</pre>
          </div>
        ))}
      </div>
    </section>
  );
}
