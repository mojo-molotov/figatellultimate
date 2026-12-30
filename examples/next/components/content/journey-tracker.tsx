'use client';

/**
 * The home page's sections and the bar that names the one being read. The bar sits under the site navbar at the page's
 * top; the navbar then slides away with the page, and this bar stays in its place at the top of the screen.
 * Its buttons fade in with the scroll, one after the other: the appearance, the search, then the call to action, well
 * after the hero's own is gone.
 *
 * Native fragment links work before hydration and without an observer.
 */
import { DESKTOP_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { SwatchIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { HomeBgmToggle, type HomeBgmCopy } from './home-bgm';
import { HomeSoundContext } from './home-sound-context';
import { REVEALS, revealAt, stepAt } from './home-journey-state';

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
  search,
  appearance,
  href,
  music,
}: {
  readonly steps: readonly Step[];
  readonly menu: string;
  readonly action: string;
  /** The button that opens the navbar's search once the navbar has scrolled away. */
  readonly search: string;
  /** The button that opens the navbar's appearance dialog once the navbar has scrolled away. */
  readonly appearance: string;
  readonly href: string;
  readonly music: HomeBgmCopy;
}): ReactNode {
  const sections = useRef(new Map<string, HTMLElement>());
  const bar = useRef<HTMLElement>(null);
  const disclosure = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const actionLink = useRef<HTMLAnchorElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const appearanceButton = useRef<HTMLButtonElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const wide = useMedia(DESKTOP_WIDTH_MEDIA, false);
  // PC / fine-pointer detection: music keeps playing even when a desktop window is resized narrow, and stays off on mobile.
  const finePointer = useMedia(DESKTOP_MEDIA, false);
  const [active, setActive] = useState<number | null>(null);
  // A tap on the TV can play its own audio on touch devices unless the visitor explicitly muted the site.
  const [soundEnabled, setSoundEnabled] = useState<boolean | null>(null);
  const [introPlaying, setIntroPlaying] = useState(false);

  const soundValue = useMemo(
    () => ({
      enabled: finePointer && soundEnabled === true,
      videoMuted: soundEnabled === false,
      introPlaying,
      setIntroPlaying,
    }),
    [finePointer, soundEnabled, introPlaying],
  );

  useEffect(() => {
    if (!wide) return undefined;

    let frame = 0;

    const follow = (): void => {
      frame = 0;
      const tops = steps.map(({ id }) => sections.current.get(id)?.getBoundingClientRect().top ?? 0);
      const barRect = bar.current?.getBoundingClientRect();
      const stuck = window.scrollY > 0 && (barRect?.top ?? 1) <= 0;
      const intro = sections.current.get('intro');
      const heroCta = intro?.querySelector('[data-slot="call-to-action"]');
      const heroBottom = heroCta?.getBoundingClientRect().bottom ?? intro?.getBoundingClientRect().bottom ?? 0;

      const atBottom =
        window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

      // Written on the buttons, not kept in the state: it changes at each frame of a scroll.
      const introTop = intro?.getBoundingClientRect().top ?? 0;
      const travelled = stuck ? ((barRect?.bottom ?? 0) - introTop) / Math.max(1, heroBottom - introTop) : 0;

      for (const [button, range] of [
        [appearanceButton.current, REVEALS.appearance],
        [searchButton.current, REVEALS.search],
        [actionLink.current, REVEALS.action],
      ] as const) {
        const reveal = revealAt(travelled, range);

        button?.style.setProperty('opacity', String(reveal));
        button?.setAttribute('data-hidden', String(reveal === 0));
      }

      setActive(
        atBottom ? steps.length - 1 : stepAt(tops, (bar.current?.offsetHeight ?? 0) + 32, window.innerHeight * 0.6),
      );
    };

    const schedule = (): void => {
      if (frame === 0) frame = window.requestAnimationFrame(follow);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [steps, wide]);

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

  /** Opens the navbar's own search, which has scrolled away: the same window, and the focus back here once it closes. */
  const openSearch = (): void => {
    const trigger = document.querySelector<HTMLElement>('header [data-slot="search-dialog-trigger"]');

    trigger?.addEventListener(
      'focus',
      () => {
        searchButton.current?.focus({ preventScroll: true });
      },
      { once: true },
    );
    trigger?.click();
  };

  /** Opens the navbar's appearance picker once the header has scrolled away, restoring focus here on close. */
  const openAppearance = (): void => {
    const trigger = document.querySelector<HTMLElement>('header [data-slot="appearance-trigger"]');

    trigger?.addEventListener(
      'focus',
      () => {
        appearanceButton.current?.focus({ preventScroll: true });
      },
      { once: true },
    );
    trigger?.click();
  };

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
      <nav ref={bar} data-slot="journey-bar" aria-label={menu}>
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
        {/* Without a reload, for the music to fade out over the next page. */}
        <Link ref={actionLink} href={href} data-slot="journey-action" data-hidden="true">
          {action}
        </Link>
        <button ref={searchButton} type="button" data-slot="journey-search" data-hidden="true" onClick={openSearch}>
          <span data-slot="search-dialog-icon" aria-hidden="true" />
          {search}
        </button>
        <button
          ref={appearanceButton}
          type="button"
          data-slot="journey-appearance"
          data-hidden="true"
          aria-label={appearance}
          title={appearance}
          onClick={openAppearance}
        >
          <SwatchIcon data-slot="journey-appearance-icon" aria-hidden="true" />
        </button>
        <HomeBgmToggle desktop={finePointer} copy={music} ctaTargetsRef={sections} onEnabledChange={setSoundEnabled} />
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
