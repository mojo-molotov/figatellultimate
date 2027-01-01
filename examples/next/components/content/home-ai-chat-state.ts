/**
 * What the home page's pretend chat types and answers, and when (`home-ai-chat.tsx`).
 *
 *     prompt ──> framesOf ──> a draft typed, erased, the prompt typed, sent, answered line by line ──> one wait per
 *     frame
 *     text ──> partsOf ──> plain words, and those a hover sets on fire
 *
 * Key design decisions:
 *     - A prompt is a list of frames, so that the component only shows one and waits: it can stop on any of them, and a
 *       test reads the whole scene without a timer.
 *     - The rhythm is uneven as a person's, yet the same at each run: it is computed from the place in the text.
 */

/** What a hover does to a word. */
export type WordEffect = 'cook' | 'swarm' | 'zerg';

/** The words with an effect, as the prompts write them. */
export const EFFECT_WORDS: Readonly<Record<string, WordEffect>> = {
  MEGACOOK: 'cook',
  'SWARM IT': 'swarm',
  'ZERG IT': 'zerg',
};

/**
 * A line of the assistant's answer: it thinks, works on something, finds an error, or talks. The first two show that they
 * go on until the next line comes.
 */
export interface ChatLine {
  readonly kind: 'think' | 'work' | 'error' | 'say';
  readonly text: string;
}

/** One thing the visitor at the keyboard asks, and what comes back. */
export interface ChatPrompt {
  /** What they start to type, then erase. */
  readonly draft?: string;
  readonly text: string;
  readonly reply: readonly [ChatLine, ...ChatLine[]];
}

/** The exchanges, in order, again and again. English in both languages, as such prompts are. */
export const CHAT_PROMPTS: readonly [ChatPrompt, ...ChatPrompt[]] = [
  {
    draft: 'Okay, Claude, could you please',
    text: 'Okay, Claude, MEGACOOK my blog',
    reply: [
      { kind: 'think', text: 'Preheating' },
      { kind: 'work', text: 'Building 214 pages' },
      { kind: 'error', text: 'Broken link in /blog/first-post' },
      { kind: 'say', text: 'I’ll deploy, but that link gets fixed first.' },
      { kind: 'work', text: 'Fixing the link' },
      { kind: 'say', text: 'Fixed. Your blog is cooked.' },
    ],
  },
  {
    draft: 'Hey, Chat, fix my CSS',
    text: 'Hey, Chat, SWARM IT. All of it.',
    reply: [
      { kind: 'think', text: 'Releasing the cursors' },
      { kind: 'work', text: 'Editing 40 pages at once' },
      { kind: 'say', text: 'Wait, I was wrong: 39 cursors are on the same title.' },
      { kind: 'work', text: 'Correcting myself' },
      { kind: 'say', text: 'One title left. It’s a good one.' },
    ],
  },
  {
    draft: 'Translate it, but gently',
    text: 'ZERG IT in 4 languages before lunch',
    reply: [
      { kind: 'think', text: 'Hatching' },
      { kind: 'work', text: 'Checking the 4 languages' },
      { kind: 'error', text: 'The Corsican page has no title' },
      { kind: 'say', text: 'I’m blocked: nothing ships until that title is in.' },
      { kind: 'work', text: 'Writing the title' },
      { kind: 'say', text: 'Unblocked. It’s 11:58.' },
    ],
  },
  {
    text: 'Okay, Chat, MEGACOOK the docs, and ZERG IT if they resist',
    reply: [
      { kind: 'think', text: 'Turning up the heat' },
      { kind: 'say', text: 'They resisted.' },
      { kind: 'error', text: '3 pages show a picture that is gone' },
      { kind: 'work', text: 'Bringing the picture back' },
      { kind: 'say', text: 'Docs well done, crispy outside.' },
    ],
  },
  {
    draft: 'Is it okay if',
    text: 'SWARM IT like it owes you money',
    reply: [
      { kind: 'think', text: 'Sharpening the pointers' },
      { kind: 'work', text: 'Running the build' },
      { kind: 'error', text: 'Build failed: 1 missing translation' },
      { kind: 'say', text: 'My mistake, I skipped the English title.' },
      { kind: 'work', text: 'Building again' },
      { kind: 'say', text: 'Green. It paid in full.' },
    ],
  },
  {
    draft: 'Okay, Chat, now it’s all green, we’re done',
    text: 'Okay, Chat, the build is green. MEGACOOK harder.',
    reply: [
      { kind: 'think', text: 'Adding chili' },
      { kind: 'work', text: 'Reading 1,204 links again' },
      { kind: 'say', text: 'Nothing left to fix. I can deploy when you say so.' },
    ],
  },
];

/** How long a line stays the last one, in milliseconds. */
const LINE_MS: Readonly<Record<ChatLine['kind'], number>> = { think: 1300, work: 1150, error: 1050, say: 1450 };

/** One moment of the scene. */
export interface ChatFrame {
  /** What the box holds. */
  readonly typed: string;
  /** Whether the prompt has left the box for the conversation. */
  readonly sent: boolean;
  /** How many lines of the answer are there. */
  readonly replied: number;
  /** How long it stays, in milliseconds. */
  readonly wait: number;
}

/** A pause of uneven length after a character, slightly longer after a word or punctuation, snappy at the end. */
function pauseAfter(text: string, index: number): number {
  if (index === text.length - 1) return 75;

  const uneven = (index * 37 + text.charCodeAt(index) * 13) % 52;

  if (',.?'.includes(text.charAt(index))) return 170 + uneven * 2;

  return (text.charAt(index) === ' ' ? 75 : 38) + uneven;
}

function typing(text: string, from: number): ChatFrame[] {
  return [...text.slice(from)].map((_, offset) => ({
    typed: text.slice(0, from + offset + 1),
    sent: false,
    replied: 0,
    wait: pauseAfter(text, from + offset),
  }));
}

/**
 * The scene of one prompt.
 *
 * @param prompt - The prompt, with the draft it starts from.
 * @returns Its frames: the empty box first, the whole answer last.
 *
 * @example
 * framesOf({ text: 'Hi', reply: [{ kind: 'say', text: 'Yes?' }] }).map(({ typed }) => typed); // ['', 'H', 'Hi', 'Hi', '', '']
 */
export function framesOf({ draft = '', text, reply }: ChatPrompt): readonly ChatFrame[] {
  let kept = 0;

  while (kept < draft.length && draft[kept] === text[kept]) kept += 1;

  const still = { sent: false, replied: 0 } as const;

  const hesitation: ChatFrame[] =
    draft === ''
      ? []
      : [
          ...typing(draft, 0),
          { ...still, typed: draft, wait: 420 },
          ...Array.from({ length: draft.length - kept }, (_, erased) => ({
            ...still,
            typed: draft.slice(0, draft.length - erased - 1),
            wait: erased < 3 ? 95 : 30,
          })),
          { ...still, typed: draft.slice(0, kept), wait: 180 },
        ];

  return [
    { ...still, typed: '', wait: 450 },
    ...hesitation,
    ...typing(text, draft === '' ? 0 : kept),
    { ...still, typed: text, wait: 180 },
    { typed: '', sent: true, replied: 0, wait: 180 },
    ...reply.map(({ kind }, index) => ({
      typed: '',
      sent: true,
      replied: index + 1,
      wait: LINE_MS[kind] + (index === reply.length - 1 ? 850 : 0),
    })),
  ];
}

/**
 * Splits a text around the words that have an effect.
 *
 * @param text - A prompt, whole or being typed.
 * @returns Its parts, in order.
 *
 * @example
 * partsOf('ZERG IT now'); // [{ text: 'ZERG IT', effect: 'zerg' }, { text: ' now', effect: null }]
 */
export function partsOf(text: string): { readonly text: string; readonly effect: WordEffect | null }[] {
  return text
    .split(/(MEGACOOK|SWARM IT|ZERG IT)/)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, effect: EFFECT_WORDS[part] ?? null }));
}
