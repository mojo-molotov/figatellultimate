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

/** Panel identifiers in strip order (chronological concept flow: start -> write -> organize -> verify -> search -> style -> speed -> own). */
export const DIALOGUE_IDS = [
  'figatellu',
  'donkey-sausage',
  'castagna',
  'casu-martzu',
  'pietra',
  'coppa',
  'fiadone',
  'prisuttu',
] as const;

/** Identifier of one dialogue strip panel. */
export type DialogueId = (typeof DIALOGUE_IDS)[number];

/** Visual metadata for one dialogue panel, referencing existing Corsicamon frames. */
export interface DialoguePanelSpec {
  readonly id: DialogueId;
  readonly sprite: CorsicamonName;
  readonly accent: string;
  /** Text color over `accent` when white would be too faint, as on a pale color. */
  readonly accentInk?: string;
  readonly frame: readonly [number, number];
  /** Face center for the square card and eye line for the tall strip, measured in each pose as percentages. */
  readonly faces: Readonly<Record<string, readonly [x: number, y: number, eyes: number]>>;
  /** Minimum image height in panel heights, accounting for ears, hats and other space above the eyes. */
  readonly portraitHeight: number;
  /** Lower bound on width / height across poses so the open strip covers the panel without zooming between lines. */
  readonly portraitRatio: number;
  /**
   * How far the big render moves behind the `?` of its secret card and the bonus card's, as percentages of its own
   * width and height (right and down when positive). The render is centered on its box, which a headband, an arm or
   * a tall bone drags away from the body: this puts the body under the `?` instead. Measured per render.
   */
  readonly shadowShift?: readonly [main: readonly [number, number], bonus: readonly [number, number]];
  /** How much of its usual size the big render takes behind the `?`, for a round one that would fill the card. */
  readonly shadowScale?: number;
  /** Horizontal anchor for the narrow slice of a closed portrait. */
  readonly closedX?: number;
}

/** Ordered panel definitions. */
export const DIALOGUE_PANELS: readonly DialoguePanelSpec[] = [
  {
    id: 'figatellu',
    sprite: 'figatellu',
    accent: '#c2410c',
    frame: STROLLERS.figatellu.frame,
    portraitHeight: 1.24,
    portraitRatio: 0.89,
    faces: { grinning: [50, 36, 31], smug: [50, 36, 33], winking: [50, 36, 32], furious: [50, 37, 31] },
  },
  {
    id: 'donkey-sausage',
    sprite: 'donkey-sausage',
    accent: '#57534e',
    frame: STROLLERS['donkey-sausage'].frame,
    portraitHeight: 1.46,
    portraitRatio: 0.69,
    faces: { smiling: [50, 55, 50], thinking: [50, 55, 46], winking: [50, 55, 50], grinning: [50, 55, 48] },
    closedX: 37,
    shadowShift: [
      [0, -5],
      [0, -6],
    ],
    shadowScale: 0.92,
  },
  {
    id: 'castagna',
    sprite: 'castagna',
    accent: '#b45309',
    frame: STROLLERS.castagna.frame,
    portraitHeight: 1.19,
    portraitRatio: 1.08,
    faces: { smiling: [42.5, 53, 48], surprised: [42.5, 56, 50], winking: [42.5, 53, 48], grinning: [42.5, 55, 47] },
    closedX: 57,
    shadowShift: [
      [5.5, -3],
      [5.5, -3],
    ],
    shadowScale: 0.82,
  },
  {
    id: 'casu-martzu',
    sprite: 'casu-martzu',
    accent: '#15803d',
    frame: STROLLERS['casu-martzu'].frame,
    portraitHeight: 1.13,
    portraitRatio: 1.12,
    faces: { suspicious: [45, 48, 43], mocking: [45, 48, 41], smug: [45, 48, 43] },
    closedX: 54,
  },
  {
    id: 'pietra',
    sprite: 'pietra',
    accent: '#c77d1a',
    frame: STROLLERS.pietra.frame,
    portraitHeight: 1.13,
    portraitRatio: 0.69,
    faces: { thinking: [45, 50, 45], smiling: [50, 50, 46], winking: [50.5, 50, 47], grinning: [50, 50, 46] },
    shadowShift: [
      [4.7, -4],
      [0, -4],
    ],
  },
  {
    id: 'coppa',
    sprite: 'coppa',
    accent: '#9f1239',
    frame: STROLLERS.coppa.frame,
    portraitHeight: 1.18,
    portraitRatio: 0.92,
    faces: { smug: [46, 50, 45], smiling: [49.5, 50, 45], mocking: [59.5, 50, 42], winking: [55, 50, 45] },
    closedX: 58,
  },
  {
    id: 'fiadone',
    sprite: 'fiadone',
    accent: '#a16207',
    frame: STROLLERS.fiadone.frame,
    portraitHeight: 1.39,
    portraitRatio: 1.48,
    faces: { smiling: [50, 56, 55], winking: [50, 56, 55], surprised: [50, 56, 48], grinning: [50, 56, 48] },
    closedX: 35,
  },
  {
    id: 'prisuttu',
    sprite: 'prisuttu',
    accent: '#7f1d1d',
    frame: STROLLERS.prisuttu.frame,
    portraitHeight: 1.35,
    portraitRatio: 0.81,
    faces: { grinning: [49, 56, 53], smug: [49, 56, 55], winking: [49, 56, 53] },
    shadowShift: [
      [-1, -5],
      [-1, -6],
    ],
  },
] as const;

/** One localized dialogue beat paired with a sprite mood. */
export interface DialogueBeat {
  readonly mood: string;
  readonly text: string;
}

/** Who speaks (`null` while every panel rests closed), and which line each character is at. */
export interface DialogueState {
  readonly activeId: DialogueId | null;
  readonly lineIndex: Readonly<Record<DialogueId, number>>;
}

/** How long a line stays before the character goes on by itself, in milliseconds. */
export const LINE_MS = 10_000;

/**
 * How a character plays a line, once, by its mood. Each step zooms in enough for its move: the picture is cut at the
 * edges of its frame, and never shows them.
 */
export const DIALOGUE_ACTS = {
  shake: [
    { transform: 'none' },
    { transform: 'scale(1.12) translateX(-3%)' },
    { transform: 'scale(1.14) translateX(3%)' },
    { transform: 'scale(1.14) translateX(-3%)' },
    { transform: 'scale(1.12) translateX(2%)' },
    { transform: 'none' },
  ],
  jump: [
    { transform: 'none' },
    { transform: 'scale(1.26) translateY(-5%)', offset: 0.25 },
    { transform: 'scale(1.06)', offset: 0.6 },
    { transform: 'scale(1.12)', offset: 0.8 },
    { transform: 'none' },
  ],
  lean: [
    { transform: 'none' },
    { transform: 'scale(1.16) rotate(-3deg)', offset: 0.4 },
    { transform: 'scale(1.14) rotate(1.5deg)', offset: 0.75 },
    { transform: 'none' },
  ],
  bounce: [
    { transform: 'none' },
    { transform: 'scale(1.16) translateY(3%)', offset: 0.2 },
    { transform: 'scale(1.18) translateY(-4%)', offset: 0.45 },
    { transform: 'scale(1.08) translateY(1%)', offset: 0.75 },
    { transform: 'none' },
  ],
} as const;

/** How long each act lasts, in milliseconds. */
export const ACT_MS: Readonly<Record<keyof typeof DIALOGUE_ACTS, number>> = {
  shake: 460,
  jump: 560,
  lean: 900,
  bounce: 640,
};

/**
 * The act that suits a mood.
 *
 * @param mood - A line's mood.
 * @returns A key of `DIALOGUE_ACTS`.
 *
 * @example
 * actOf('furious'); // 'shake'
 */
export function actOf(mood: string): keyof typeof DIALOGUE_ACTS {
  if (mood === 'furious' || mood === 'angry') return 'shake';

  if (mood === 'surprised') return 'jump';

  return mood === 'suspicious' || mood === 'thinking' || mood === 'smug' ? 'lean' : 'bounce';
}

/** How a character goes on moving while a line stays: a roaring laugh rocks it, anger keeps it trembling. */
export type DialogueSway = 'rock' | 'tremble' | 'brood' | 'calm';

/**
 * The movement that suits a mood until the next line.
 *
 * @param mood - A line's mood.
 * @returns Its name, as `globals.css` animates it.
 *
 * @example
 * swayOf('mocking'); // 'rock'
 */
export function swayOf(mood: string): DialogueSway {
  if (mood === 'furious' || mood === 'angry') return 'tremble';

  if (mood === 'mocking' || mood === 'grinning') return 'rock';

  return mood === 'suspicious' || mood === 'thinking' || mood === 'smug' ? 'brood' : 'calm';
}

/**
 * Builds the initial dialogue state with every character resting closed at its opening line.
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
    fiadone: 0,
    prisuttu: 0,
    'donkey-sausage': 0,
  };

  return {
    activeId: null,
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
 * selectOrAdvanceDialogue(initialDialogueState(), 'figatellu', counts).lineIndex.figatellu; // 0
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
 * Splits a dialogue line at its ordinary spaces, for the word-by-word reveal.
 *
 * @param text - Localized dialogue line.
 * @returns Ordered word array.
 */
export function splitDialogueWords(text: string): readonly string[] {
  // Not at a no-break space: « cassé ? » keeps its mark on the line of its word.
  return text.split(/[ \n\t]+/).filter(Boolean);
}
