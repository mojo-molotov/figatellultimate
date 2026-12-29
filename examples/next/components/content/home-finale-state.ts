/**
 * Pure state helpers and asset metadata for the home page's closing finale band (`home-finale.tsx`).
 *
 *     current date ──> finaleYear ──> year displayed in the closing line and copyright
 *     viewport, motion, intersection, fired ──> shouldTriggerFinaleBurst ──> one-shot confetti gate
 *
 * Key design decision: keeping the year calculation and one-shot burst gate pure makes them deterministic in unit
 * tests without browser observers or timers.
 */

/** Portrait asset metadata for Napoleon's closing band close-up (`examples/next/public/pictures/`). */
export const NAPOLEON_PORTRAIT = {
  src: '/pictures/napoleon-portrait.webp',
  width: 1265,
  height: 1490,
} as const;

/** Conditions governing the closing finale's one-shot celebratory confetti burst. */
export interface FinaleBurstGate {
  readonly desktop: boolean;
  readonly reducedMotion: boolean;
  readonly intersecting: boolean;
  readonly hasFired: boolean;
}

/** Fallback calendar year when no build-time year environment value is provided. */
export const DEFAULT_FINALE_YEAR = 2026;

/**
 * Computes the year displayed in the closing finale headline and footer notice.
 *
 * @param now - Reference date (defaults to the current date).
 * @returns The four-digit calendar year.
 *
 * @example
 * finaleYear(new Date('2026-12-28T00:00:00Z')); // 2026
 */
export function finaleYear(now: Date = new Date()): number {
  return now.getUTCFullYear();
}

/**
 * Resolves the prerender-safe build year without calling `new Date()` during server rendering
 * (required under Next.js Cache Components).
 *
 * @param raw - Build-time year string (for example `process.env.NEXT_PUBLIC_BUILD_YEAR`).
 * @param fallback - Static fallback year when `raw` is absent or not a four-digit year.
 * @returns The four-digit calendar year.
 *
 * @example
 * resolveFinaleYear('2027'); // 2027
 */
export function resolveFinaleYear(raw: string | undefined, fallback = DEFAULT_FINALE_YEAR): number {
  if (raw === undefined || !/^\d{4}$/.test(raw.trim())) return fallback;

  return Number.parseInt(raw.trim(), 10);
}

/**
 * Formats a localized template containing `{year}` with the computed year.
 *
 * @param template - Localized string with `{year}` placeholder.
 * @param year - Four-digit calendar year.
 * @returns The formatted string.
 *
 * @example
 * formatFinaleLine('Your {year} site starts tonight.', 2026); // 'Your 2026 site starts tonight.'
 */
export function formatFinaleLine(template: string, year: number): string {
  return template.replaceAll('{year}', String(year));
}

/**
 * Whether the closing finale should fire its one-shot confetti burst now.
 *
 * @param gate - Viewport width, reduced-motion preference, intersection state and prior-fire flag.
 * @returns `true` only once, on desktop with motion allowed when the band enters view.
 *
 * @example
 * shouldTriggerFinaleBurst({ desktop: true, reducedMotion: false, intersecting: true, hasFired: false }); // true
 */
export function shouldTriggerFinaleBurst({ desktop, reducedMotion, intersecting, hasFired }: FinaleBurstGate): boolean {
  return desktop && !reducedMotion && intersecting && !hasFired;
}
