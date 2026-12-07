'use client';

/**
 * The effects, loaded where they can show: the cursor glow with a mouse, the sparkles with a mouse and
 * room for margins. Neither is rendered on the server nor fetched on a phone; a theme's stylesheet still decides
 * where they show (e.g. the dark theme only).
 *
 * Key design decision: a chunk that fails to load (a deploy that replaced it, a network gone) renders nothing, as
 * the effect would on a phone: a decoration never takes the page down with it, which a rejected `React.lazy` would
 * through the nearest error boundary (the whole page, in an app without one).
 *
 * Invariants (`effects.test.tsx`): nothing rendered without a mouse; the glow with one; the sparkles only when the
 * screen is wide too; each follows the media query's changes. `effects-unavailable.test.tsx`: a chunk that fails
 * renders nothing, the other effect and the page kept.
 */
import { lazy, Suspense, useCallback, useSyncExternalStore, type ReactNode } from 'react';

import { DESKTOP_MEDIA } from './media.js';

/** What a decoration whose chunk failed renders: nothing. */
const Nothing = (): null => null;

/** A chunk of its own (`React.lazy`), fetched only on a device that shows it; nothing when it fails to load. */
const decoration = <P extends object>(load: () => Promise<(props: P) => ReactNode>) =>
  lazy(async (): Promise<{ default: (props: P) => ReactNode }> => ({ default: await load().catch(() => Nothing) }));

const CursorGlow = decoration(async () => (await import('./cursor-glow.js')).CursorGlow);
const Sparkles = decoration(async () => (await import('./sparkles.js')).Sparkles);

/** A mouse and room for margins beside the 48rem column: the sparkles' place. */
const WIDE = `${DESKTOP_MEDIA} and (min-width: 64rem)`;

/** Whether a media query holds, following its changes (a window resized, a mouse plugged in); `false` on the server. */
function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);

      media.addEventListener('change', onChange);

      return () => {
        media.removeEventListener('change', onChange);
      };
    },
    [query],
  );
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/**
 * The decorative effects: put once in the layout that client-side navigations keep.
 *
 * @returns The cursor glow on a device with a mouse, the sparkles on one with room for margins too, each loaded on
 *   demand; nothing on the server or on a phone.
 *
 * @example
 * <body>{children}<Effects /></body>
 */
export function Effects(): ReactNode {
  const pointer = useMedia(DESKTOP_MEDIA);
  const wide = useMedia(WIDE);

  return (
    <Suspense fallback={null}>
      {pointer ? <CursorGlow /> : null}
      {wide ? <Sparkles /> : null}
    </Suspense>
  );
}
