'use client';

/**
 * Example-only desktop home background music toggle:
 * - Enabled strictly on fine-pointer desktop devices (`(hover: hover) and (pointer: fine)`), so music keeps playing on
 *   PC even when the browser window is resized narrow, while downloading zero audio bytes on touch/mobile devices.
 * - Starts on the earliest desktop interaction the browser allows (first click/key press, or wheel/scroll when
 *   autoplay is permitted), or at once when the visitor comes back from another page of the site, unless the visitor
 *   explicitly muted it (`'off'` in `localStorage`, with a quiet fallback).
 * - While it plays, the home page's logo dances on its beat: same tempo, set to the same instant. It stops with it.
 * - Once the reader goes to another page of the site, its last beat is repeated as it fades out, over that page.
 *   Back before the end, the reader hears a scratch, and the same music starts again.
 * - The music clears near the CTA sections and gets muffled away from them.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

import type { HomeBgmPlayer } from './home-bgm-engine';
import {
  BEAT_SEC,
  ctaProximity,
  readSoundPreference,
  safeSoundStorage,
  shouldAutoStartSound,
  writeSoundPreference,
} from './home-bgm-state';
import { useHomeSound } from './home-sound-context';

/** Beats after which every animation of the logo is back to its start. */
const LOGO_BEATS = 8;
/** How far the logo may be from the beat, in milliseconds, before it is brought back: less is not seen. */
const MAX_DRIFT_MS = 25;
/** Between two looks at the beat, in milliseconds. */
const ALIGN_MS = 500;
/** How long a dance takes to die down: the transition of `--dance` in `globals.css`, and a little more. */
const DANCE_END_MS = 650;

/** Localized toggle labels for `<HomeBgmToggle>`. */
export interface HomeBgmCopy {
  readonly label: string;
  readonly enable: string;
  readonly mute: string;
}

function browserStorage() {
  return safeSoundStorage(() => window.localStorage);
}

/**
 * Desktop-only sound toggle of the step bar, and the music it drives.
 *
 * @param props - Desktop flag, localized labels, CTA section ref map and enabled-state updater.
 * @returns A single `<button type="button">` on desktop, or `null` on mobile.
 */
export function HomeBgmToggle({
  desktop,
  copy,
  ctaTargetsRef,
  onEnabledChange,
}: {
  readonly desktop: boolean;
  readonly copy: HomeBgmCopy;
  readonly ctaTargetsRef: RefObject<Map<string, HTMLElement>>;
  readonly onEnabledChange: (next: boolean) => void;
}): ReactNode {
  const { enabled, introPlaying } = useHomeSound();
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const [track, setTrack] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const playerRef = useRef<HomeBgmPlayer | null>(null);
  const wantedRef = useRef(false);
  const awaitsGestureRef = useRef(false);
  const autoStartRef = useRef(false);
  const scrollProbedRef = useRef(false);

  const followScroll = useCallback((): void => {
    const centers: number[] = [];

    for (const section of ctaTargetsRef.current.values()) {
      for (const cta of section.querySelectorAll('[data-slot="call-to-action"]')) {
        const rect = cta.getBoundingClientRect();

        centers.push(rect.top + rect.height / 2);
      }
    }

    playerRef.current?.setProximity(ctaProximity(window.innerHeight, centers));
  }, [ctaTargetsRef]);

  const prepare = useCallback(async () => {
    const { createHomeBgmPlayer } = await import('./home-bgm-engine');

    if (!wantedRef.current || document.hidden) return null;

    return (playerRef.current ??= createHomeBgmPlayer(setTrack));
  }, []);

  const play = useCallback(
    async (probe = false): Promise<boolean> => {
      wantedRef.current = true;

      try {
        const player = await prepare();

        if (player === null) return false;

        followScroll();

        return await player.play(probe);
      } catch {
        // Quiet fallback when Web Audio is blocked or unsupported.
        return false;
      }
    },
    [followScroll, prepare],
  );

  const pause = useCallback((): void => {
    wantedRef.current = false;
    playerRef.current?.pause();
  }, []);

  // Hydrate persisted preference on desktop and arm earliest-interaction start unless explicitly muted.
  useEffect(() => {
    const storage = browserStorage();

    if (!shouldAutoStartSound(storage)) {
      autoStartRef.current = false;
      onEnabledChange(false);

      return undefined;
    }

    if (!desktop) return undefined;

    autoStartRef.current = true;

    if (readSoundPreference(storage)) {
      awaitsGestureRef.current = true;
      onEnabledChange(true);
    }

    wantedRef.current = true;
    void prepare().catch(() => undefined);

    const stopWaiting = (): void => {
      window.removeEventListener('pointerdown', startOnGesture);
      window.removeEventListener('keydown', startOnGesture);
      window.removeEventListener('wheel', startOnScroll);
      window.removeEventListener('scroll', startOnScroll);
    };

    const startOnGesture = (event: Event): void => {
      if (event.target instanceof Node && buttonRef.current?.contains(event.target)) return;

      stopWaiting();

      if (!autoStartRef.current) return;

      autoStartRef.current = false;
      awaitsGestureRef.current = false;
      onEnabledChange(true);
      void play(false);
    };

    const start = (probe: boolean): void => {
      void play(probe).then((started) => {
        if (!started || !autoStartRef.current) return;

        autoStartRef.current = false;
        awaitsGestureRef.current = false;
        stopWaiting();
        onEnabledChange(true);
      });
    };

    const startOnScroll = (): void => {
      if (!autoStartRef.current || scrollProbedRef.current) return;

      scrollProbedRef.current = true;
      window.removeEventListener('wheel', startOnScroll);
      window.removeEventListener('scroll', startOnScroll);
      start(true);
    };

    window.addEventListener('pointerdown', startOnGesture, { passive: true });
    window.addEventListener('keydown', startOnGesture);
    window.addEventListener('wheel', startOnScroll, { passive: true });
    window.addEventListener('scroll', startOnScroll, { passive: true });

    // Come from another page of the site, the visitor has already acted: the browser allows the sound at once.
    if (navigator.userActivation?.hasBeenActive) start(false);

    return stopWaiting;
  }, [desktop, onEnabledChange, play, prepare]);

  useEffect(() => {
    if (!desktop || !enabled) return undefined;

    let frame = 0;

    const onScroll = (): void => {
      if (frame !== 0) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        followScroll();
      });
    };

    const onVisibility = (): void => {
      if (document.hidden) pause();
      else if (!awaitsGestureRef.current) void play();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [desktop, enabled, followScroll, pause, play]);

  // The first TV click can also start the initial music download.
  useEffect(() => {
    playerRef.current?.setIntroPlaying(introPlaying);
  }, [introPlaying, track]);

  // The logo and Prisuttu share the music clock. Leave the other hero animations on their own timelines.
  const playing = desktop && enabled && track !== null;

  useEffect(() => {
    if (!playing || reducedMotion) return undefined;

    const dancers = (): HTMLElement[] => [
      ...(ctaTargetsRef.current
        .get('intro')
        ?.querySelectorAll<HTMLElement>('[data-slot="home-logo"], [data-slot="home-cta-mascot"]') ?? []),
    ];

    let timer = 0;

    const align = (): void => {
      const beat = playerRef.current?.beat() ?? null;

      // The sound takes a moment to come back: the dance starts with it.
      timer = window.setTimeout(align, beat === null ? 50 : ALIGN_MS);

      if (beat === null) return;

      const loop = LOGO_BEATS * BEAT_SEC * 1000;
      const heard = (((beat % LOGO_BEATS) + LOGO_BEATS) % LOGO_BEATS) * BEAT_SEC * 1000;

      for (const dancer of dancers()) {
        const starts = dancer.dataset['dancing'] === undefined;

        dancer.dataset['dancing'] = 'on';

        for (const animation of dancer.getAnimations({ subtree: true })) {
          if (!(animation instanceof CSSAnimation) || !animation.animationName.startsWith('home-logo-')) continue;

          const ahead = (((heard - Number(animation.currentTime)) % loop) + loop) % loop;
          const late = ahead > loop / 2 ? ahead - loop : ahead;

          // Still at rest, or too far to catch up: set at once. Otherwise its speed brings it back, unseen.
          if (starts || Math.abs(late) > ALIGN_MS / 2) {
            animation.currentTime = heard;
            animation.playbackRate = 1;
          } else {
            animation.playbackRate = Math.abs(late) > MAX_DRIFT_MS ? 1 + late / ALIGN_MS : 1;
          }
        }
      }
    };

    align();

    return () => {
      window.clearTimeout(timer);

      const leaving = dancers().filter(({ dataset }) => dataset['dancing'] !== undefined);

      // It goes on dancing while its moves shrink to nothing (`--dance` in `globals.css`).
      for (const { dataset } of leaving) dataset['dancing'] = 'off';

      window.setTimeout(() => {
        for (const { dataset } of leaving) if (dataset['dancing'] === 'off') delete dataset['dancing'];
      }, DANCE_END_MS);
    };
  }, [ctaTargetsRef, playing, reducedMotion]);

  // The music says goodbye when the device is no longer a desktop, or the visitor leaves the page.
  useEffect(() => {
    if (!desktop) return undefined;

    return () => {
      wantedRef.current = false;
      playerRef.current?.leave();
      playerRef.current = null;
    };
  }, [desktop]);

  if (!desktop) return null;

  const actionTitle = enabled ? copy.mute : copy.enable;

  const handleToggle = (): void => {
    awaitsGestureRef.current = false;
    autoStartRef.current = false;

    const next = !enabled;

    writeSoundPreference(browserStorage(), next);
    onEnabledChange(next);

    if (next) void play();
    else pause();
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      data-slot="home-bgm-toggle"
      data-track={track ?? undefined}
      data-audio-loaded={track === null ? 'false' : 'true'}
      aria-label={copy.label}
      aria-pressed={enabled}
      title={actionTitle}
      onClick={handleToggle}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        {enabled ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 5a10 10 0 0 1 0 14" />
          </>
        ) : (
          <path d="m22 9-6 6m0-6 6 6" />
        )}
      </svg>
    </button>
  );
}
