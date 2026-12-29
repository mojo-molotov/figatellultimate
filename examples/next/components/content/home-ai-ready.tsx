'use client';

/**
 * Example-only AI-ready band on the home page: a headline, then a pretend chat with the streamer's face in its
 * corner, round, which opens into the whole picture. The opening action verb rotates on its own line on desktop,
 * while mobile, reduced-motion and assistive-technology views keep it completely static with zero layout shift.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { HomeAiChat, type HomeAiChatCopy } from './home-ai-chat';
import { AI_READY_INTERVAL_MS, nextVerbIndex, shouldRotateVerbs, verbSlotState } from './home-ai-ready-state';

/** Localized copy rendered by `<HomeAiReady>`. */
export interface HomeAiReadyCopy {
  readonly eyebrow: string;
  readonly verbs: readonly [string, ...string[]];
  readonly suffix: string;
  /** What the animated picture shows, for who does not see it. */
  readonly picture: string;
  readonly chat: HomeAiChatCopy;
}

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';

/**
 * AI-ready section with a desktop-only rotating verb slot and a single static accessible heading.
 *
 * @param props - Localized heading verbs, suffix, picture description and chat texts.
 * @returns The section band (`data-slot="home-ai-ready"`).
 *
 * @example
 * <HomeAiReady copy={copy} />
 */
export function HomeAiReady({ copy }: { readonly copy: HomeAiReadyCopy }): ReactNode {
  const sectionRef = useRef<HTMLElement>(null);
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [state, setState] = useState<{ readonly active: number; readonly previous: number | null }>({
    active: 0,
    previous: null,
  });

  const animated = desktop && !reducedMotion && copy.verbs.length > 1;

  const rotating = shouldRotateVerbs({
    desktop,
    reducedMotion,
    inView,
    visible,
    count: copy.verbs.length,
  });

  useEffect(() => {
    if (!animated) return undefined;

    const node = sectionRef.current;

    if (node === null) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.1 },
    );

    observer.observe(node);

    const onVisibility = (): void => {
      setVisible(!document.hidden);
    };

    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [animated]);

  useEffect(() => {
    if (!rotating) return undefined;

    const timer = window.setInterval(() => {
      setState((current) => ({
        active: nextVerbIndex(current.active, copy.verbs.length),
        previous: current.active,
      }));
    }, AI_READY_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [copy.verbs.length, rotating]);

  const staticHeadline = `${copy.verbs[0]} ${copy.suffix}`;

  return (
    <section ref={sectionRef} data-slot="home-ai-ready" aria-labelledby="ai-ready-title">
      <p data-slot="ai-ready-eyebrow">{copy.eyebrow}</p>
      <h3 data-slot="mdx-h3" id="ai-ready-title">
        {animated ? (
          <>
            <span className="sr-only">{staticHeadline}</span>
            <span aria-hidden="true" data-slot="ai-ready-slot">
              {copy.verbs.map((verb, index) => (
                <span
                  key={verb}
                  data-slot="ai-ready-verb"
                  data-state={verbSlotState(index, state.active, state.previous)}
                >
                  {verb}
                </span>
              ))}
            </span>
            <span aria-hidden="true" data-slot="ai-ready-suffix">
              {copy.suffix}
            </span>
          </>
        ) : (
          <>
            <span data-slot="ai-ready-static">{copy.verbs[0]}</span>{' '}
            <span data-slot="ai-ready-suffix">{copy.suffix}</span>
          </>
        )}
      </h3>
      <div data-slot="ai-ready-scene">
        <HomeAiChat copy={copy.chat} />
        {/* A hover shows it whole, and so does the keyboard's focus. A finger has neither: it presses, and presses again. */}
        <button
          type="button"
          data-slot="ai-ready-camera"
          aria-expanded={cameraOpen}
          onClick={() => setCameraOpen((open) => !open)}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') setCameraOpen(false);
          }}
          onBlur={() => setCameraOpen(false)}
        >
          {/* Already compressed, and animated: the image optimizer would only spend a conversion on it. */}
          <Image
            data-slot="ai-ready-picture"
            src={reducedMotion ? '/pictures/let-claude-cook-still.webp' : '/pictures/let-claude-cook.webp'}
            alt={copy.picture}
            width={544}
            height={428}
            unoptimized
          />
        </button>
      </div>
    </section>
  );
}
