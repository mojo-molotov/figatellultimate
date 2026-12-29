'use client';

/**
 * A pretend chat with an AI assistant (`<HomeAiChat>`): someone types, hesitates, erases and sends; the assistant
 * thinks, builds, finds an error and corrects itself. Nobody can write in it, and nothing is asked to anyone.
 *
 * Key design decisions:
 *     - It is one picture to assistive technology, with a name: letters announced one by one would be noise.
 *     - It plays in view only, and waits while the pointer is in the box, so that a word can be hovered in peace. The
 *       effects are CSS alone (`globals.css`).
 *     - Before hydration, without scripts and with reduced motion, it shows the first prompt and its whole answer.
 *     - The effects under the pointer are always there, invisible: they come and go by transitions. Mounted or animated
 *       on hover alone, they were cut short the moment the pointer left.
 *     - The conversation glides up as it grows, and an exchange is only taken out once it has left the window. Without
 *       that, each new line threw all the others up at once, and the oldest ones vanished in plain sight.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { CHAT_PROMPTS, framesOf, partsOf, type ChatLine, type WordEffect } from './home-ai-chat-state';

/** Localized copy rendered by `<HomeAiChat>`. */
export interface HomeAiChatCopy {
  /** The picture's name. */
  readonly label: string;
  readonly placeholder: string;
}

interface CritterStyle extends CSSProperties {
  readonly '--i': number;
}

/** How many of each come to a word. */
const CRITTERS: Readonly<Record<WordEffect, number>> = { cook: 6, swarm: 9, zerg: 6 };

function Critter({ effect }: { readonly effect: WordEffect }): ReactNode {
  if (effect === 'cook') return null;

  if (effect === 'swarm') {
    return (
      <svg viewBox="0 0 16 16">
        <path d="M3 1.5v11l3-2.7 1.9 4.4 2-.9L8 9l4.2-.3z" fill="#fff" stroke="#111" strokeLinejoin="round" />
      </svg>
    );
  }

  // Seen from above, heading right: legs, two scythes, wings, body, head.
  return (
    <svg viewBox="0 0 32 24">
      <g fill="none" stroke="#4a1d2f" strokeWidth="2" strokeLinecap="round">
        <path data-legs="a" d="M10 9 6 3M16 15l-2 7" />
        <path data-legs="b" d="M16 9l-2-7M10 15l-4 6" />
        <path d="M21 8c3-5 6-5 9-3M21 16c3 5 6 5 9 3" stroke="#e8d5a3" />
      </g>
      <path d="M2 12c4-6 13-7 19-3v6c-6 4-15 3-19-3z" fill="#8a4b2a" stroke="#3b1620" />
      <path d="M8 9.500c4-1 8-1 11 .5M8 14.500c4 1 8 1 11-.5" fill="none" stroke="#c98a4b" />
      <circle cx="23" cy="12" r="4" fill="#6b2d3c" stroke="#3b1620" />
      <path d="M24.5 10.300h1.500M24.5 13.700h1.5" stroke="#ff5a36" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** How long the conversation takes to make room for what comes, in milliseconds. */
const GLIDE_MS = 700;

/** A text whose loud words come alive under the pointer. */
function ChatText({ text }: { readonly text: string }): ReactNode {
  return partsOf(text).map(({ text: part, effect }, index) =>
    effect === null ? (
      <span key={index}>{part}</span>
    ) : (
      <span key={index} data-slot="ai-word" data-effect={effect}>
        <span data-slot="ai-word-text">{part}</span>
        <span data-slot="ai-word-effect">
          {Array.from({ length: CRITTERS[effect] }, (_, critter) => {
            const style: CritterStyle = { '--i': critter };

            return (
              <span key={critter} data-slot="ai-critter" style={style}>
                <Critter effect={effect} />
              </span>
            );
          })}
        </span>
      </span>
    ),
  );
}

/** A line of the answer. What goes on turns; what is done is ticked. */
function ReplyLine({ line, live }: { readonly line: ChatLine; readonly live: boolean }): ReactNode {
  return (
    <p data-slot="ai-chat-line" data-kind={line.kind} data-live={live}>
      {line.kind === 'say' ? null : (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {line.kind === 'error' ? (
            <path d="m4.500 4.500 7 7m0-7-7 7" />
          ) : live ? (
            <path d="M8 2a6 6 0 1 1-6 6" />
          ) : (
            <path d="m3.500 8.500 3 3 6-7" strokeLinejoin="round" />
          )}
        </svg>
      )}
      <span>{line.text}</span>
    </p>
  );
}

/**
 * The chat window, playing its prompts in a loop.
 *
 * @param props - The picture's name and the box's placeholder.
 * @returns The window (`data-slot="home-ai-chat"`).
 *
 * @example
 * <HomeAiChat copy={{ label: 'A chat: “Okay, Claude, MEGACOOK my blog”', placeholder: 'Ask anything' }} />
 */
export function HomeAiChat({ copy }: { readonly copy: HomeAiChatCopy }): ReactNode {
  const windowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  /** The newest exchange, and how far above the conversation's end it began, when last drawn. */
  const placeRef = useRef<{ readonly exchange: HTMLElement | null; readonly height: number }>({
    exchange: null,
    height: 0,
  });

  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);

  /** Prompts begun since the page opened, and the frame of the last one; `null`, its last frame. */
  const [scene, setScene] = useState<{ readonly count: number; readonly frame: number | null }>({
    count: 0,
    frame: null,
  });

  const promptAt = (count: number) => CHAT_PROMPTS[count % CHAT_PROMPTS.length] ?? CHAT_PROMPTS[0];
  const prompt = promptAt(scene.count);
  const frames = useMemo(() => framesOf(prompt), [prompt]);
  const index = scene.frame ?? frames.length - 1;
  const { typed, sent, replied, wait } = frames[index] ?? { typed: '', sent: true, replied: 0, wait: 900 };
  const answering = sent && replied < prompt.reply.length;

  useEffect(() => {
    const node = windowRef.current;

    if (node === null) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.3 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  const playing = inView && !hovered && !reducedMotion;

  useEffect(() => {
    if (!playing) return undefined;

    const timer = window.setTimeout(() => {
      setScene(
        index + 1 < frames.length ? { count: scene.count, frame: index + 1 } : { count: scene.count + 1, frame: 0 },
      );
    }, wait);

    return () => {
      window.clearTimeout(timer);
    };
  }, [frames.length, index, playing, scene.count, wait]);

  // The last exchange, and those on their way out: three before it are always taller than the window.
  const last = sent ? scene.count : scene.count - 1;
  const messages = [last - 3, last - 2, last - 1, last].filter((count) => count >= 0);

  // What was there stays where it was, then glides to its new place. Added to a glide not over yet, it bends its course.
  useLayoutEffect(() => {
    const list = listRef.current;

    if (list === null) return;

    const { exchange, height } = placeRef.current;

    if (exchange !== null && list.contains(exchange) && !reducedMotion) {
      const grown = list.offsetHeight - exchange.offsetTop - height;

      if (grown > 0)
        list.animate([{ translate: `0 ${String(grown)}px` }, { translate: '0 0' }], {
          duration: GLIDE_MS,
          easing: 'cubic-bezier(0.3, 0, 0.2, 1)',
          composite: 'add',
        });
    }

    const newest = list.lastElementChild;

    placeRef.current =
      newest instanceof HTMLElement
        ? { exchange: newest, height: list.offsetHeight - newest.offsetTop }
        : { exchange: null, height: 0 };
  }, [last, reducedMotion, replied]);

  return (
    <div ref={windowRef} data-slot="home-ai-chat" role="img" aria-label={copy.label} lang="en">
      <div data-slot="ai-chat-thread">
        <div ref={listRef} data-slot="ai-chat-list">
          {messages.map((count) => {
            const { text, reply } = promptAt(count);
            const lines = count === scene.count ? reply.slice(0, replied) : reply;

            return (
              <div key={count} data-slot="ai-chat-exchange" data-last={count === last}>
                <p data-slot="ai-chat-message" data-flies={!reducedMotion && count > 0}>
                  <ChatText text={text} />
                </p>
                {lines.map((line, place) => (
                  <ReplyLine key={line.text} line={line} live={answering && place === lines.length - 1} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
      <div
        data-slot="ai-chat-box"
        data-sent={sent && replied === 0}
        onPointerEnter={() => {
          setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
        }}
      >
        <p data-slot="ai-chat-input">
          {typed === '' ? null : <ChatText text={typed} />}
          <span data-slot="ai-chat-caret" data-busy={playing && typed !== '' && wait < 300} />
          {typed === '' ? <span data-slot="ai-chat-placeholder">{copy.placeholder}</span> : null}
        </p>
        <div data-slot="ai-chat-tools">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span data-slot="ai-chat-send" data-ready={typed !== ''} data-loading={answering}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              {answering ? (
                <rect x="8" y="8" width="8" height="8" rx="1.5" fill="currentColor" />
              ) : (
                <path d="M12 19V5m-6 6 6-6 6 6" strokeLinejoin="round" />
              )}
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
