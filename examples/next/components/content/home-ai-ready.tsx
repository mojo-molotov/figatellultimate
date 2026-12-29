'use client';

/**
 * Example-only AI-ready band on the home page: the opening action verb rotates on its own line on desktop, while
 * keeping mobile, reduced-motion and assistive-technology views completely static with zero layout shift.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { AI_READY_INTERVAL_MS, nextVerbIndex, shouldRotateVerbs, verbSlotState } from './home-ai-ready-state';

/** Localized copy rendered by `<HomeAiReady>`. */
export interface HomeAiReadyCopy {
  readonly eyebrow: string;
  readonly verbs: readonly [string, ...string[]];
  readonly suffix: string;
  readonly lead: string;
  readonly points: readonly string[];
}

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';

/**
 * AI-ready section with a desktop-only rotating verb slot and a single static accessible heading.
 *
 * @param props - Localized heading verbs, suffix, lead text and bullet points.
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
      <p data-slot="mdx-p">{copy.lead}</p>
      <ul data-slot="mdx-ul">
        {copy.points.map((point) => (
          <li data-slot="mdx-li" key={point}>
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}
