'use client';

/**
 * The home page's sections and the bar that names the one being read. It takes the site navbar's place at the top of
 * the screen once the navbar has scrolled away with the page: the two never show together.
 *
 * Native fragment links work before hydration and without an observer.
 */
import { useMedia } from '@figatellultimate/facets/react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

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
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const [active, setActive] = useState<number | null>(null);
  const [docked, setDocked] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const soundValue = useMemo(() => ({ enabled: desktop && soundEnabled }), [desktop, soundEnabled]);

  // The first section reaching the top of the screen: the navbar above it is gone.
  useEffect(() => {
    const first = sections.current.get(steps[0]?.id ?? '');

    if (first === undefined || !window.IntersectionObserver) return;

    const observer = new IntersectionObserver(
      () => {
        const gone = first.getBoundingClientRect().top < 1;

        setDocked(gone);

        if (!gone && disclosure.current) disclosure.current.open = false;
      },
      // All that is above the screen counts, however far: a jump back from the last section must be noticed too.
      { rootMargin: '100000px 0px -100% 0px' },
    );

    observer.observe(first);

    return () => {
      observer.disconnect();
    };
  }, [steps]);

  useEffect(() => {
    if (!window.IntersectionObserver) return;

    const desktop = window.matchMedia('(min-width: 1024px)');
    let observer: IntersectionObserver | undefined;

    const observe = (): void => {
      observer?.disconnect();

      if (!desktop.matches || !bar.current) return;

      const line = Math.min(window.innerHeight - 1, bar.current.offsetHeight + 32);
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

  // A press outside closes the menu. Watching the focus alone closed it too early: Safari gives none to a clicked link.
  useEffect(() => {
    const close = (event: PointerEvent): void => {
      const menu = disclosure.current;

      if (menu?.open === true && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    };

    document.addEventListener('pointerdown', close);

    return () => {
      document.removeEventListener('pointerdown', close);
    };
  }, []);

  const handleMenuKeys = (event: KeyboardEvent<HTMLDetailsElement>): void => {
    const details = event.currentTarget;

    if (event.key === 'Escape' && details.open) {
      details.open = false;
      summary.current?.focus({ preventScroll: true });

      return;
    }

    const current = links.current.findIndex((link) => link === event.target);

    const next = {
      ArrowDown: current === -1 ? (active ?? 0) : (current + 1) % steps.length,
      ArrowUp: current === -1 ? (active ?? 0) : (current - 1 + steps.length) % steps.length,
      Home: 0,
      End: steps.length - 1,
    }[event.key];

    if (next === undefined || (current === -1 && !event.key.startsWith('Arrow'))) return;

    event.preventDefault();
    details.open = true;
    links.current[next]?.focus();
  };

  return (
    <HomeSoundContext value={soundValue}>
      <nav ref={bar} data-slot="journey-bar" data-docked={docked} aria-label={menu}>
        <a href="#intro" aria-label="figatellultimate" />
        <details
          ref={disclosure}
          onKeyDown={handleMenuKeys}
          onBlur={(event) => {
            const { currentTarget, relatedTarget } = event;

            if (relatedTarget !== null && !currentTarget.contains(relatedTarget)) currentTarget.open = false;
          }}
        >
          <summary ref={summary}>
            {active === null ? (
              menu
            ) : (
              <>
                <span className="sr-only">{menu}, </span>
                <b>{numberOf(active)}</b> <span>{steps[active]?.label}</span>
              </>
            )}
          </summary>
          <ol data-slot="journey-steps">
            {steps.map(({ id, label }, index) => (
              <li key={id} data-slot="journey-steps-item">
                <a
                  ref={(link) => {
                    links.current[index] = link;
                  }}
                  href={'#' + id}
                  aria-current={active === index ? 'step' : undefined}
                  onClick={() => {
                    if (disclosure.current) disclosure.current.open = false;
                  }}
                >
                  <b>{numberOf(index)}</b> <span>{label}</span>
                </a>
              </li>
            ))}
          </ol>
        </details>
        <a href={href} data-hidden={active === null || active === 0}>
          {action}
        </a>
        <HomeBgmToggle desktop={desktop} copy={music} ctaTargetsRef={sections} onEnabledChange={setSoundEnabled} />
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
