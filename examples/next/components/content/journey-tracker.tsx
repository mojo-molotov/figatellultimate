'use client';

/** Native fragment links work before hydration and without an observer. */
import { useMedia } from '@figatellultimate/facets/react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { HomeBgmToggle, type HomeBgmCopy } from './home-bgm';
import { HomeSoundContext } from './home-sound-context';

interface Step {
  readonly id: string;
  readonly label: string;
  readonly title?: string;
  readonly body: ReactNode;
}

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
const numberOf = (index: number): string => String(index + 1).padStart(2, '0');

/**
 * Track the section crossing the reading line just below the desktop navigation.
 *
 * @param props - Ordered sections, translated navigation and desktop background-music copy.
 * @returns A sticky disclosure, shared sound context and the sections it links to.
 *
 * @example
 * <JourneyTracker steps={steps} menu="Jump to a step" action="Start" href="/en/docs/installation" music={{ enable: 'Enable music', mute: 'Mute music' }} />
 */
export function JourneyTracker({
  steps,
  menu,
  action,
  href,
  music,
}: {
  readonly steps: readonly Step[];
  readonly menu: string;
  readonly action: string;
  readonly href: string;
  readonly music: HomeBgmCopy;
}): ReactNode {
  const sections = useRef(new Map<string, HTMLElement>());
  const bar = useRef<HTMLElement>(null);
  const disclosure = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const [active, setActive] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const soundValue = useMemo(() => ({ enabled: desktop && soundEnabled }), [desktop, soundEnabled]);

  useEffect(() => {
    if (!window.IntersectionObserver) return;

    const desktop = window.matchMedia('(min-width: 1024px)');
    let observer: IntersectionObserver | undefined;

    const observe = (): void => {
      observer?.disconnect();

      if (!desktop.matches || !bar.current) return;

      const line = Math.min(window.innerHeight - 1, Math.ceil(bar.current.getBoundingClientRect().bottom) + 32);
      const elements = steps.map(({ id }) => sections.current.get(id));

      observer = new IntersectionObserver(
        () => {
          const index = elements.findLastIndex((element) => element && element.getBoundingClientRect().top <= line);

          setActive(Math.max(0, index));
        },
        { rootMargin: '-' + String(line) + 'px 0px ' + String(line + 1 - window.innerHeight) + 'px 0px' },
      );

      for (const element of elements) {
        if (element) observer.observe(element);
      }
    };

    observe();
    window.addEventListener('resize', observe);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [steps]);

  return (
    <HomeSoundContext value={soundValue}>
      <nav ref={bar} data-slot="journey-bar" aria-label={menu}>
        <a href="#intro" aria-label="figatellultimate" />
        <details
          ref={disclosure}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && event.currentTarget.open) {
              event.currentTarget.open = false;
              summary.current?.focus({ preventScroll: true });
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}
        >
          <summary ref={summary}>
            {active === null ? (
              menu
            ) : (
              <>
                <b>{numberOf(active)}</b> {steps[active]?.label}
              </>
            )}
          </summary>
          <div>
            {steps.map(({ id, label }, index) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={active === index ? 'step' : undefined}
                onClick={() => {
                  if (disclosure.current) disclosure.current.open = false;
                }}
              >
                <b>{numberOf(index)}</b> {label}
              </a>
            ))}
          </div>
        </details>
        <HomeBgmToggle desktop={desktop} copy={music} ctaTargetsRef={sections} onEnabledChange={setSoundEnabled} />
        <a href={href} data-hidden={active === null || active === 0}>
          {action}
        </a>
      </nav>
      {steps.map(({ id, label, title, body }, index) => (
        <section
          key={id}
          id={id}
          data-slot="journey-step"
          aria-label={label}
          tabIndex={-1}
          ref={(element) => {
            if (element) sections.current.set(id, element);
            else sections.current.delete(id);
          }}
        >
          {title ? (
            <>
              <div>
                <b>{numberOf(index)}</b> {label}
              </div>
              <h2 data-slot="mdx-h2">{title}</h2>
            </>
          ) : null}
          {body}
        </section>
      ))}
    </HomeSoundContext>
  );
}
