'use client';

/**
 * Example-only closing finale band on the home page: a full-viewport split on a desktop, with Napoleon's close-up
 * portrait on plain black, as high as the band and whole in width. On the right, the localized closing line, a one-shot
 * confetti burst, the primary CTA and small print, the signature slogan last. The band, the step bar above it and the
 * site's footer below fill the window exactly; the footer's height differs between themes, so it is measured. Mobile
 * renders a compact stacked block with zero confetti.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { Fragment, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

import { CallToAction } from './call-to-action';
import { formatFinaleLine, NAPOLEON_PORTRAIT, shouldTriggerFinaleBurst } from './home-finale-state';

const Confetti = lazy(async () => ({ default: (await import('@figatellultimate/visual-effects')).Confetti }));

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
const BURST_DURATION_MS = 650;

/** Localized copy rendered by `<HomeFinale>`. */
export interface HomeFinaleCopy {
  readonly label: string;
  readonly lead: string;
  readonly slogan: string;
  readonly copyright: string;
}

function FinaleConfettiBurst(): ReactNode {
  const [active, setActive] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActive(false);
    }, BURST_DURATION_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return <Confetti active={active} sunburst={false} />;
}

/**
 * Closing finale band with Napoleon's portrait, signature slogan, one-shot desktop confetti and the primary CTA.
 *
 * @param props - Step number, copy, primary CTA label and destination and precomputed calendar year.
 * @returns The closing finale layout (`data-slot="home-finale"`).
 *
 * @example
 * <HomeFinale stepNumber="07" copy={copy} action="Create my website" href="/en/docs/installation" year={2026} />
 */
export function HomeFinale({
  stepNumber,
  copy,
  action,
  href,
  year,
  launchYear = year,
}: {
  readonly stepNumber: string;
  readonly copy: HomeFinaleCopy;
  readonly action: string;
  readonly href: string;
  readonly year: number;
  readonly launchYear?: number;
}): ReactNode {
  const bandRef = useRef<HTMLDivElement>(null);
  const firedRef = useRef(false);
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const [fired, setFired] = useState(false);

  useEffect(() => {
    const footer = document.querySelector('[data-slot="site-footer"]');

    if (!desktop || footer === null) return undefined;

    const observer = new ResizeObserver(() => {
      const height = footer.getBoundingClientRect().height;

      bandRef.current?.style.setProperty('--footer-height', `${String(height)}px`);
    });

    observer.observe(footer);

    return () => {
      observer.disconnect();
    };
  }, [desktop]);

  useEffect(() => {
    if (!desktop || reducedMotion || firedRef.current) return undefined;

    const node = bandRef.current;

    if (node === null) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.some((entry) => entry.isIntersecting);

        if (
          !shouldTriggerFinaleBurst({
            desktop,
            reducedMotion,
            intersecting,
            hasFired: firedRef.current,
          })
        )
          return;

        firedRef.current = true;
        setFired(true);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [desktop, reducedMotion]);

  return (
    <div ref={bandRef} data-slot="home-finale" data-confetti-fired={fired ? 'true' : 'false'}>
      <div data-slot="home-finale-portrait" aria-hidden="true">
        <Image
          src={NAPOLEON_PORTRAIT.src}
          draggable={false}
          alt=""
          width={NAPOLEON_PORTRAIT.width}
          height={NAPOLEON_PORTRAIT.height}
          sizes="(min-width: 1024px) 52rem, 14rem"
        />
      </div>
      <div data-slot="home-finale-content">
        <div data-slot="home-finale-step">
          <b>{stepNumber}</b> {copy.label}
        </div>
        <h2 data-slot="mdx-h2">{formatFinaleLine(copy.lead, launchYear)}</h2>
        <div data-slot="home-finale-action">
          <CallToAction href={href} sunburst={false}>
            {action}
          </CallToAction>
          {fired && desktop && !reducedMotion ? (
            <Suspense fallback={null}>
              <FinaleConfettiBurst />
            </Suspense>
          ) : null}
        </div>
        <div data-slot="home-finale-footer">
          <p data-slot="home-finale-meta">
            {formatFinaleLine(copy.copyright, year)
              .split(' · ')
              .map((part, index) => (
                <Fragment key={part}>
                  {index === 0 ? null : <span data-slot="home-finale-dot"> </span>}
                  <span data-slot="home-finale-part">{part}</span>
                </Fragment>
              ))}
          </p>
          <p data-slot="home-finale-slogan">{copy.slogan}</p>
        </div>
      </div>
    </div>
  );
}
