/**
 * Pure state helpers for the home page's AI-ready rotating verb headline (`home-ai-ready.tsx`).
 *
 *     current index, verb count ──> nextVerbIndex ──> next index wrapping to 0
 *     viewport, motion, visibility ──> shouldRotateVerbs ──> whether the interval timer runs
 *
 * Key design decision: rotation gating and slot states stay pure so tests can exercise every pause condition
 * (mobile width, reduced motion, scrolled out of view, hidden tab) without browser timers.
 */

/** Delay between verb swaps on desktop, in milliseconds. */
export const AI_READY_INTERVAL_MS = 2600;

/** Conditions that control whether the rotating verb timer runs. */
export interface VerbRotationGate {
  readonly desktop: boolean;
  readonly reducedMotion: boolean;
  readonly inView: boolean;
  readonly visible: boolean;
  readonly count: number;
}

/** Visual transition state of one verb inside the fixed-width inline slot. */
export type VerbSlotState = 'active' | 'exiting' | 'idle';

/**
 * Advances to the next verb index, wrapping back to zero after the last entry.
 *
 * @param current - Current zero-based verb index.
 * @param count - Total number of verbs.
 * @returns The next index in `[0, count - 1]`, or `0` when the list has fewer than two verbs.
 *
 * @example
 * nextVerbIndex(2, 3); // 0
 */
export function nextVerbIndex(current: number, count: number): number {
  if (count <= 1) return 0;

  const normalized = ((Math.trunc(current) % count) + count) % count;

  return (normalized + 1) % count;
}

/**
 * Whether the desktop rotating headline should run its interval timer now.
 *
 * @param gate - Current viewport, motion preference, intersection, tab visibility and verb count.
 * @returns `true` only on desktop with motion enabled, section in view, tab visible and at least two verbs.
 *
 * @example
 * shouldRotateVerbs({ desktop: true, reducedMotion: false, inView: true, visible: true, count: 3 }); // true
 */
export function shouldRotateVerbs({ desktop, reducedMotion, inView, visible, count }: VerbRotationGate): boolean {
  return desktop && !reducedMotion && inView && visible && count > 1;
}

/**
 * Computes the visual slot state for a verb at `index` given the active and previously active indices.
 *
 * @param index - Verb position in the list.
 * @param activeIndex - Currently displayed verb position.
 * @param previousIndex - Verb position that just exited, or `null` before the first swap.
 * @returns `'active'`, `'exiting'`, or `'idle'`.
 *
 * @example
 * verbSlotState(1, 1, 0); // 'active'
 */
export function verbSlotState(index: number, activeIndex: number, previousIndex: number | null): VerbSlotState {
  if (index === activeIndex) return 'active';

  if (previousIndex !== null && index === previousIndex) return 'exiting';

  return 'idle';
}
