'use client';

/**
 * Ready texts on the home page that have an AI assistant create the site, one per situation, with the reader's own site
 * name in them.
 *
 * Key design decisions:
 *     - One tree for every width, laid out by the stylesheet: a phone gets the same prompts.
 *     - The text to copy is the site's own code block, shown whole and wrapped, its title saying where to paste it.
 *     - Beside the choices, the block is centered in the room of the tallest text, reserved by unseen copies: a choice
 *       moves neither the buttons nor the page below. Under them, no room is kept, and the page follows.
 *     - From one text to the next, the block changes height smoothly, and the page cannot scroll meanwhile: the two
 *       movements together were unpleasant. The scroll is given back as soon as the block is still.
 *     - No other choice than the name: the scaffolder and the documentation offer the rest.
 */
import { CodeBlock } from '@figatellultimate/ui';
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { renderPromptParts } from './home-prompts-state';

const RESIZE_MS = 700;

/**
 * Keeps the page where it is: no wheel, key, finger nor scrollbar moves it.
 *
 * @returns What gives the scroll back.
 */
function holdScroll(): () => void {
  // As the theme's own lock: on the body, since a clipping root would take the overflow a dialog sets there.
  const { style: page, clientWidth } = document.documentElement;
  const { style: body } = document.body;
  const { overflow } = body;
  const { scrollbarGutter } = page;
  const { scrollX: left, scrollY: top } = window;

  const refuse = (event: TouchEvent): void => {
    if (event.cancelable) event.preventDefault();
  };

  // Safari still obeys a wheel turned just before the lock: the page goes back to its place.
  const stay = (): void => {
    if (window.scrollY !== top) window.scrollTo({ left, top, behavior: 'instant' });
  };

  // A scrollbar that takes room keeps it, or the page would widen for a moment.
  if (window.innerWidth > clientWidth) page.scrollbarGutter = 'stable';

  body.overflow = 'hidden';
  // Older iPhones scroll the page all the same.
  document.addEventListener('touchmove', refuse, { passive: false });
  window.addEventListener('scroll', stay);

  return () => {
    body.overflow = overflow;
    page.scrollbarGutter = scrollbarGutter;
    document.removeEventListener('touchmove', refuse);
    window.removeEventListener('scroll', stay);
  };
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
  const sectionRef = useRef<HTMLElement>(null);
  const heightRef = useRef<number | null>(null);
  const prompt = copy.items[promptIndex] ?? copy.items[0];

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

  const blockOf = () => sectionRef.current?.querySelector(':scope > [data-slot="code-block"]');

  const choose = (index: number): void => {
    // Mid-animation, this is the height on screen: a quick second choice starts from there.
    heightRef.current = blockOf()?.getBoundingClientRect().height ?? null;
    setPromptIndex(index);
  };

  useLayoutEffect(() => {
    const block = blockOf();
    const from = heightRef.current;

    if (block === null || block === undefined || from === null || reducedMotion) return undefined;

    const frame = { boxSizing: 'border-box', overflow: 'clip' };
    const to = block.getBoundingClientRect().height;

    const animation = block.animate(
      [
        { ...frame, height: `${String(from)}px` },
        { ...frame, height: `${String(to)}px` },
      ],
      { duration: RESIZE_MS, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
    );

    const release = holdScroll();

    animation.onfinish = release;

    return () => {
      release();
      animation.cancel();
    };
  }, [promptIndex, reducedMotion]);

  return (
    <section ref={sectionRef} data-slot="home-prompts" aria-labelledby="home-prompts-title">
      <div data-slot="prompts-choice">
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
      <CodeBlock filename={prompt.hint} labels={{ copy: copy.copy, copied: copy.copied }}>
        {textOf(prompt)}
      </CodeBlock>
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
