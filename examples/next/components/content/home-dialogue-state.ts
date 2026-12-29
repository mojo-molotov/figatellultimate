/**
 * Pure state and sprite-frame lookup for the home page's interactive Corsicamon dialogue strip
 * (`home-dialogue.tsx`).
 *
 *     click panel ──> selectOrAdvanceDialogue ──> active character & index of its line
 *
 * Key design decision: keeping line cycling and frame lookup pure lets unit tests exercise every interaction path
 * deterministically without browser timers or audio playback.
 */
import { STROLLERS, type CorsicamonName } from '../strollers.ts';

/** Speech-bubble open sound effect asset (`examples/next/public/audio/se/bubble.ogg`). */
export const BUBBLE_SFX_SRC = '/audio/se/bubble.ogg';

/** Panel identifiers in strip order. */
export const DIALOGUE_IDS = ['figatellu', 'castagna', 'casu-martzu', 'pietra', 'coppa'] as const;

/** Identifier of one dialogue strip panel. */
export type DialogueId = (typeof DIALOGUE_IDS)[number];

/** Visual metadata for one dialogue panel, referencing existing Corsicamon frames. */
export interface DialoguePanelSpec {
  readonly id: DialogueId;
  readonly sprite: CorsicamonName;
  readonly accent: string;
  readonly frame: readonly [number, number];
  /** Where its face is across the picture, in percent: a narrow panel shows only that part. */
  readonly face: number;
}

/** Ordered panel definitions reusing `STROLLERS` trimmed frame dimensions so emotion swaps never jump. */
export const DIALOGUE_PANELS: readonly DialoguePanelSpec[] = [
  { id: 'figatellu', sprite: 'figatellu', accent: '#c2410c', frame: STROLLERS.figatellu.frame, face: 50 },
  { id: 'castagna', sprite: 'castagna', accent: '#b45309', frame: STROLLERS.castagna.frame, face: 68 },
  { id: 'casu-martzu', sprite: 'casu-martzu', accent: '#15803d', frame: STROLLERS['casu-martzu'].frame, face: 46 },
  { id: 'pietra', sprite: 'pietra', accent: '#1d4ed8', frame: STROLLERS.pietra.frame, face: 50 },
  { id: 'coppa', sprite: 'coppa', accent: '#9f1239', frame: STROLLERS.coppa.frame, face: 36 },
] as const;

/** One localized dialogue beat paired with a sprite mood. */
export interface DialogueBeat {
  readonly mood: string;
  readonly text: string;
}

/** Who speaks, and which line each character is at. */
export interface DialogueState {
  readonly activeId: DialogueId;
  readonly lineIndex: Readonly<Record<DialogueId, number>>;
}

/**
 * Builds the initial dialogue state with the first character at its opening line.
 *
 * @returns Initial `DialogueState`.
 */
export function initialDialogueState(): DialogueState {
  const lineIndex: Record<DialogueId, number> = {
    figatellu: 0,
    castagna: 0,
    'casu-martzu': 0,
    pietra: 0,
    coppa: 0,
  };

  return {
    activeId: 'figatellu',
    lineIndex,
  };
}

/**
 * Selects an inactive panel or advances the active panel to its next localized line.
 *
 * @param state - Current dialogue state.
 * @param targetId - Clicked or activated panel ID.
 * @param lineCounts - Number of lines available for each panel ID.
 * @returns Next `DialogueState`.
 *
 * @example
 * selectOrAdvanceDialogue(initialDialogueState(), 'figatellu', counts).lineIndex.figatellu; // 1
 */
export function selectOrAdvanceDialogue(
  state: DialogueState,
  targetId: DialogueId,
  lineCounts: Readonly<Record<DialogueId, number>>,
): DialogueState {
  const count = Math.max(1, lineCounts[targetId]);
  const currentIndex = state.lineIndex[targetId];
  const nextIndex = state.activeId === targetId ? (currentIndex + 1) % count : currentIndex % count;

  return {
    activeId: targetId,
    lineIndex: {
      ...state.lineIndex,
      [targetId]: nextIndex,
    },
  };
}

/**
 * Splits a dialogue line into individual non-empty word tokens for desktop word-by-word reveal.
 *
 * @param text - Localized dialogue line.
 * @returns Ordered word array.
 */
export function splitDialogueWords(text: string): readonly string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}
