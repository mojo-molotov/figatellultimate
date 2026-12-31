'use client';

/**
 * Shared sound preference context for the home page: exposes the desktop navbar sound state so background music
 * (`home-bgm.tsx`) and interactive sound effects share one toggle without duplicating controls.
 */
import { createContext, useContext } from 'react';

/** Shared home sound state provided by `<JourneyTracker>`. */
export interface HomeSoundState {
  readonly enabled: boolean;
  readonly videoMuted: boolean;
  readonly introPlaying: boolean;
  readonly setIntroPlaying: (playing: boolean) => void;
}

/** Context holding the home page's single sound toggle state (defaults to muted). */
export const HomeSoundContext = createContext<HomeSoundState>({
  enabled: false,
  videoMuted: true,
  introPlaying: false,
  setIntroPlaying: () => undefined,
});

/**
 * Reads the home page's shared sound toggle state.
 *
 * @returns `{ enabled }` (`false` by default and on mobile).
 */
export function useHomeSound(): HomeSoundState {
  return useContext(HomeSoundContext);
}
