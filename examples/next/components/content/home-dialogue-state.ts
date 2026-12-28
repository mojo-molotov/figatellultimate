/**
 * Pure state, sprite-frame lookup, collectible counter and visitor-reply helpers for the home page's interactive
 * Corsicamon dialogue strip (`home-dialogue.tsx`).
 *
 *     click panel ──> selectOrAdvanceDialogue ──> active character, mood line index & discovered line set
 *     visitor name ──> formatVisitorGreeting  ──> deterministic localized Corsican greeting / roast
 *
 * Key design decision: keeping line cycling, discovery counters, frame lookup and greeting selection pure lets unit
 * tests exercise every interaction path deterministically without browser timers or audio playback.
 */
import { STROLLERS, type CorsicamonName } from '../strollers.ts';

/** Speech-bubble open sound effect asset (`examples/next/public/audio/se/bubble.ogg`). */
export const BUBBLE_SFX_SRC = '/audio/se/bubble.ogg';

/** Panel identifiers in strip order: 5 Corsicamons plus the mystery visitor slot. */
export const DIALOGUE_IDS = ['figatellu', 'castagna', 'casu-martzu', 'pietra', 'coppa', 'visitor'] as const;

/** Identifier of one dialogue strip panel. */
export type DialogueId = (typeof DIALOGUE_IDS)[number];

/** Visual metadata for one dialogue panel, referencing existing Corsicamon frames. */
export interface DialoguePanelSpec {
  readonly id: DialogueId;
  readonly sprite: CorsicamonName;
  readonly accent: string;
  readonly frame: readonly [number, number];
}

/** Ordered panel definitions reusing `STROLLERS` trimmed frame dimensions so emotion swaps never jump. */
export const DIALOGUE_PANELS: readonly DialoguePanelSpec[] = [
  { id: 'figatellu', sprite: 'figatellu', accent: '#c2410c', frame: STROLLERS.figatellu.frame },
  { id: 'castagna', sprite: 'castagna', accent: '#b45309', frame: STROLLERS.castagna.frame },
  { id: 'casu-martzu', sprite: 'casu-martzu', accent: '#15803d', frame: STROLLERS['casu-martzu'].frame },
  { id: 'pietra', sprite: 'pietra', accent: '#1d4ed8', frame: STROLLERS.pietra.frame },
  { id: 'coppa', sprite: 'coppa', accent: '#9f1239', frame: STROLLERS.coppa.frame },
  { id: 'visitor', sprite: 'fiadone', accent: '#7c3aed', frame: STROLLERS.fiadone.frame },
] as const;

/** One localized dialogue beat paired with a sprite mood. */
export interface DialogueBeat {
  readonly mood: string;
  readonly text: string;
}

/** Current selection, per-character line indices and discovered line keys (`"<id>:<index>"`). */
export interface DialogueState {
  readonly activeId: DialogueId;
  readonly lineIndex: Readonly<Record<DialogueId, number>>;
  readonly discovered: readonly string[];
}

/** Progress counters for the active character and overall collection. */
export interface DialogueProgress {
  readonly charSeen: number;
  readonly charTotal: number;
  readonly totalSeen: number;
  readonly totalLines: number;
}

const discoveryKey = (id: DialogueId, index: number): string => `${id}:${String(index)}`;

/**
 * Builds the initial dialogue state with the first character active and its opening line discovered.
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
    visitor: 0,
  };

  return {
    activeId: 'figatellu',
    lineIndex,
    discovered: [discoveryKey('figatellu', 0)],
  };
}

/**
 * Selects an inactive panel or advances the active panel to its next localized line, updating discovered keys.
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
  const key = discoveryKey(targetId, nextIndex);
  const discovered = state.discovered.includes(key) ? state.discovered : [...state.discovered, key];

  return {
    activeId: targetId,
    lineIndex: {
      ...state.lineIndex,
      [targetId]: nextIndex,
    },
    discovered,
  };
}

/**
 * Computes discovered-line counters for the active character and across the entire cast.
 *
 * @param state - Current dialogue state.
 * @param lineCounts - Line count per panel ID.
 * @returns Active character and total collectible counts.
 */
export function dialogueProgress(
  state: DialogueState,
  lineCounts: Readonly<Record<DialogueId, number>>,
): DialogueProgress {
  const prefix = `${state.activeId}:`;
  const charSeen = state.discovered.filter((key) => key.startsWith(prefix)).length;
  const charTotal = Math.max(1, lineCounts[state.activeId]);
  const totalLines = DIALOGUE_IDS.reduce((sum, id) => sum + Math.max(1, lineCounts[id]), 0);

  return {
    charSeen,
    charTotal,
    totalSeen: state.discovered.length,
    totalLines,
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

/**
 * Produces a deterministic playful Corsican greeting/roast for a visitor's submitted name.
 *
 * @param rawName - Raw input text.
 * @param templates - Non-empty localized reply templates containing `{name}`.
 * @param emptyFallback - Localized prompt when the input is blank.
 * @returns Formatted reply string.
 */
export function formatVisitorGreeting(
  rawName: string,
  templates: readonly [string, ...string[]],
  emptyFallback: string,
): string {
  const cleaned = rawName.trim().replace(/\s+/g, ' ').slice(0, 32);

  if (cleaned === '') return emptyFallback;

  let hash = 0;

  for (let index = 0; index < cleaned.length; index += 1) {
    hash = (hash * 31 + cleaned.charCodeAt(index)) % 1_000_003;
  }

  const template = templates[hash % templates.length] ?? templates[0];

  return template.replaceAll('{name}', () => cleaned);
}
