/**
 * Pure keyboard-shortcut, channel-selection and intercom-presenter helpers for the home page's desktop showcase
 * switcher and intercom-style FAQ (`home-showcase.tsx`, `home-intercom-faq.tsx`).
 *
 *     KeyboardEvent-like ──> channelIndexForKeyEvent ──> 0..8 or null (never hijacks inputs or Cmd/Ctrl shortcuts)
 *     INTERCOM_PRESENTERS ──> trimmed Corsicamon frame & emotion sprite per FAQ row
 *
 * Key design decision: isolating keyboard guard logic and sprite lookups keeps every shortcut safety rule
 * (modifier keys, inputs, textareas, selects, contenteditable) exhaustively unit-tested.
 */
import { STROLLERS, type CorsicamonName } from '../strollers.ts';

/** Total number of channels in the 3x3 showcase grid. */
export const SHOWCASE_CHANNEL_COUNT = 9;

/** Duration of the desktop retro-screen static burst, in milliseconds. */
export const STATIC_BURST_MS = 150;

/** Subset of `KeyboardEvent` needed to evaluate channel shortcuts safely. */
export interface ShortcutKeyInput {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly editableTarget: boolean;
}

/** Presenter sprite metadata for one intercom FAQ row. */
export interface IntercomPresenter {
  readonly who: CorsicamonName;
  readonly mood: string;
  readonly frame: readonly [number, number];
}

/** Six intercom FAQ reaction sprites reusing existing `examples/next/public/corsicamojis/` sets. */
export const INTERCOM_PRESENTERS: readonly IntercomPresenter[] = [
  { who: 'pietra', mood: 'thinking', frame: STROLLERS.pietra.frame },
  { who: 'castagna', mood: 'winking', frame: STROLLERS.castagna.frame },
  { who: 'coppa', mood: 'smug', frame: STROLLERS.coppa.frame },
  { who: 'figatellu', mood: 'surprised', frame: STROLLERS.figatellu.frame },
  { who: 'casu-martzu', mood: 'facepalm', frame: STROLLERS['casu-martzu'].frame },
  { who: 'fiadone', mood: 'grinning', frame: STROLLERS.fiadone.frame },
] as const;

/**
 * Checks whether an event target is an interactive text-entry control that must keep digit keys for typing.
 *
 * @param tagName - Uppercase or lowercase element tag name.
 * @param isContentEditable - Whether the element or an ancestor is `contenteditable`.
 * @returns `true` if digit shortcuts must be ignored.
 */
export function isEditableElement(tagName: string | undefined, isContentEditable: boolean): boolean {
  if (isContentEditable) return true;

  const upper = (tagName ?? '').toUpperCase();

  return upper === 'INPUT' || upper === 'TEXTAREA' || upper === 'SELECT';
}

/**
 * Maps an unmodified `'1'`–`'9'` keypress outside form controls to a zero-based showcase channel index.
 *
 * @param input - Key and modifier flags plus whether focus is inside an editable element.
 * @param count - Total number of channels (defaults to `9`).
 * @returns Channel index in `[0, count - 1]`, or `null` when ignored.
 *
 * @example
 * channelIndexForKeyEvent({ key: '3', ctrlKey: false, metaKey: false, altKey: false, editableTarget: false }); // 2
 */
export function channelIndexForKeyEvent(
  input: ShortcutKeyInput,
  count: number = SHOWCASE_CHANNEL_COUNT,
): number | null {
  if (input.ctrlKey || input.metaKey || input.altKey || input.editableTarget) return null;

  if (!/^[1-9]$/.test(input.key)) return null;

  const index = Number.parseInt(input.key, 10) - 1;

  return index < count ? index : null;
}

/**
 * Formats a zero-based channel index as a two-digit indicator (`01`–`09`).
 *
 * @param index - Zero-based channel index.
 * @returns Two-digit string.
 */
export function formatChannelNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}
