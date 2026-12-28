'use client';

/**
 * Example-only closing finale band on the home page: full-viewport desktop two-column split with Napoleon's close-up
 * portrait fading into near-black on the left and the localized closing line, signature slogan, one-shot confetti
 * burst, primary CTA and compact links on the right. Mobile renders a compact stacked block with zero confetti.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import Link from 'next/link';
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

import { REPOSITORY_URL } from '../../site';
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
  readonly docsLink: string;
  readonly blogLink: string;
  readonly sourceLink: string;
  readonly copyright: string;
  readonly disclaimer: string;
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
 * Closing finale band with Napoleon's portrait, signature slogan, one-shot desktop confetti and compact links.
 *
 * @param props - Step number, copy, localized URLs, primary CTA label and precomputed calendar year.
 * @returns The closing finale layout (`data-slot="home-finale"`).
 *
 * @example
 * <HomeFinale stepNumber="08" copy={copy} action="Create my first site" href="/en/docs/installation" docsHref="/en/docs" blogHref="/en/blog" year={2026} />
 */
export function HomeFinale({
  stepNumber,
  copy,
  action,
  href,
  docsHref,
  blogHref,
  year,
}: {
  readonly stepNumber: string;
  readonly copy: HomeFinaleCopy;
  readonly action: string;
  readonly href: string;
  readonly docsHref: string;
  readonly blogHref: string;
  readonly year: number;
}): ReactNode {
  const bandRef = useRef<HTMLDivElement>(null);
  const firedRef = useRef(false);
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const [fired, setFired] = useState(false);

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
          alt=""
          width={NAPOLEON_PORTRAIT.width}
          height={NAPOLEON_PORTRAIT.height}
          sizes="(min-width: 1024px) 30rem, 14rem"
        />
      </div>
      <div data-slot="home-finale-content">
        <div data-slot="home-finale-step">
          <b>{stepNumber}</b> {copy.label}
        </div>
        <h2 data-slot="mdx-h2">{formatFinaleLine(copy.lead, year)}</h2>
        <p data-slot="home-finale-slogan">{copy.slogan}</p>
        <div data-slot="home-finale-action">
          <CallToAction href={href}>{action}</CallToAction>
          {fired && desktop && !reducedMotion ? (
            <Suspense fallback={null}>
              <FinaleConfettiBurst />
            </Suspense>
          ) : null}
        </div>
        <div data-slot="home-finale-links">
          <Link href={docsHref}>{copy.docsLink}</Link>
          <Link href={blogHref}>{copy.blogLink}</Link>
          <a href={REPOSITORY_URL}>{copy.sourceLink}</a>
        </div>
        <p data-slot="home-finale-meta">
          <span>{formatFinaleLine(copy.copyright, year)}</span> · <span>{copy.disclaimer}</span>
        </p>
      </div>
    </div>
  );
}
