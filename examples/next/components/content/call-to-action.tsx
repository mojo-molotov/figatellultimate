'use client';

/**
 * A page's call to action (`<CallToAction>` in the MDX): one button, centered, toward where a reader starts.
 *
 *     ( Créer mon site  💡 )   a filled pill with a luminous outline
 *
 * Key design decisions:
 *     - One button and nothing beside it: a page gives one way in.
 *     - CSS moves the accent light around the outline, one second per side. Readers who prefer reduced motion
 *       get a static outline.
 *     - The label and bulb are white in dark mode, with a deeper accent fill for contrast. In that mode, a halo
 *       brightens on hover and keyboard focus. The bulb is off until a pointer hovers or the keyboard focuses the
 *       button, then lights up and shakes once. The badge appears on wide screens with a fine pointer. With reduced
 *       motion, the bulb lights up and stays still.
 *     - At rest, the button swells after a random pause, one time in two with a glint across it. It keeps still under
 *       the pointer, with the keyboard's focus, and for readers who prefer reduced motion.
 *     - Next's `<Link>`, so that the destination is prefetched and reached without reloading the page.
 *     - Confetti loads only on the first hover or keyboard focus. Every CTA shares one scheduler; particles finish
 *       after the pointer leaves, with reduced motion and touch screens never loading it. The theme provider only
 *       creates the sunburst when it resolves to dark; confetti plays in both brightnesses.
 *     - Scrolled under a still pointer, the button is entered but not hovered on purpose: it waits for the pointer to
 *       move. Its full-screen confetti would start in the middle of the scroll, and make it stutter.
 *     - Prettier puts the button's words on their own line in the MDX, which MDX then wraps in a paragraph, kept
 *       without margins.
 *
 * Where a page holds one, and what it says, is an editorial rule (`docs-writing`, `references/home-copywriting.md`).
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { LightBulbIcon } from '@heroicons/react/24/outline';
import { useTheme } from '@wrksz/themes/client';
import Link from 'next/link';
import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

import { CTA_GLINT, CTA_PULSE, ctaGlints, ctaPulseDelay } from './home-cta-pulse-state';

const Confetti = lazy(async () => ({ default: (await import('@figatellultimate/visual-effects')).Confetti }));

/** How long after a scroll a pointer that has not moved is taken for one the page slid under, in milliseconds. */
const SCROLLED_MS = 150;

/** What a `<CallToAction>` receives. */
export interface CallToActionProps {
  /** Where the button leads: a URL of the site, in the page's language. */
  readonly href: string;
  /** The button's words, in the reader's voice: what happens there (« Créer mon site »). */
  readonly children: ReactNode;
  /** Whether rays turn behind the button on hover, in dark mode. Off where a picture stands beside it. */
  readonly sunburst?: boolean;
  /** Whether Napoleon's silhouette masks this CTA's sunburst on wide desktop screens. */
  readonly silhouette?: boolean;
}

/**
 * A call to action: a centered button whose outline carries a light moving from side to side.
 *
 * @param props - The button's destination, its words, whether rays turn behind it, and optional silhouette mask.
 * @returns The block, `data-slot="call-to-action"`.
 *
 * @example
 * <CallToAction href="/docs/installation">Créer mon site</CallToAction>
 */
export function CallToAction({ href, children, sunburst = true, silhouette = false }: CallToActionProps): ReactNode {
  const { resolvedTheme } = useTheme();
  const [loaded, setLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const scrolledAt = useRef(-Infinity);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const active = hovered || keyboardFocused;

  useEffect(() => {
    const onScroll = (): void => {
      scrolledAt.current = performance.now();
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;

    let timer = 0;

    const rest = (): void => {
      timer = window.setTimeout(() => {
        const button = buttonRef.current;

        if (button !== null && !button.matches(':hover, :focus, :active')) {
          button.animate([...CTA_PULSE.keyframes], { duration: CTA_PULSE.duration, easing: 'ease-in-out' });

          if (ctaGlints(Math.random())) {
            button
              .querySelector('[data-slot="call-to-action-glint"]')
              ?.animate([...CTA_GLINT.keyframes], { duration: CTA_GLINT.duration, easing: 'ease-in-out' });
          }
        }

        rest();
      }, ctaPulseDelay(Math.random()));
    };

    rest();

    return () => {
      window.clearTimeout(timer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!active || !sunburst) return;

    if (silhouette) document.body.dataset['sunburstSilhouette'] = 'napoleon';
    else delete document.body.dataset['sunburstSilhouette'];
  }, [active, silhouette, sunburst]);

  useEffect(() => {
    if (!silhouette) return undefined;

    return () => {
      delete document.body.dataset['sunburstSilhouette'];
    };
  }, [silhouette]);

  const celebrate = (activate: (next: boolean) => void): void => {
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (desktop && !reduced) {
      setLoaded(true);
      activate(true);
    }
  };

  const onPointer = (event: PointerEvent): void => {
    const moved = event.movementX !== 0 || event.movementY !== 0;

    if (event.pointerType !== 'mouse' || hovered) return;

    if (moved || performance.now() - scrolledAt.current > SCROLLED_MS) celebrate(setHovered);
  };

  return (
    <div data-slot="call-to-action" className="relative mx-auto my-10 flex w-fit max-w-full justify-center">
      <Link
        ref={buttonRef}
        href={href}
        data-slot="call-to-action-button"
        className="relative inline-flex max-w-full overflow-hidden rounded-full p-[3px] no-underline"
        onPointerEnter={onPointer}
        onPointerMove={onPointer}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) celebrate(setKeyboardFocused);
        }}
        onBlur={() => setKeyboardFocused(false)}
      >
        <div data-slot="call-to-action-face" className="relative min-w-0 rounded-[inherit] text-center [&_p]:m-0">
          <div data-slot="call-to-action-label" className="min-w-0">
            {children}
          </div>
          <span
            aria-hidden="true"
            data-slot="call-to-action-badge"
            className="size-9 shrink-0 place-items-center rounded-full bg-current/15"
          >
            <LightBulbIcon data-slot="call-to-action-bulb" className="size-5" />
          </span>
        </div>
        <span aria-hidden="true" data-slot="call-to-action-glint" />
      </Link>
      {loaded ? (
        <Suspense fallback={null}>
          <Confetti active={active} sunburst={sunburst && resolvedTheme === 'dark'} />
        </Suspense>
      ) : null}
    </div>
  );
}
