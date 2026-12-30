/**
 * The Corsicamons that stroll across a page (`corsicamon-walk.tsx`), and the rule that picks the next one of the home
 * page's parade (`corsicamon-parade.tsx`): pure data and functions, the randomness passed in.
 *
 *     who walks next ──> one not on screen, drawn ──> the way opposite to the last one's ──> a height clear of theirs
 *
 * Key design decisions:
 *     - Each Corsicamon walks with the moods of its sheet drawn on about the same frame (within a few pixels): the
 *       sprites are trimmed one by one, so a mood on a wider or taller frame would make it jump sideways or shrink as
 *       its mood changes. The frame is the box its moods are shown in.
 *     - Never two of the same on screen: the next one is drawn among those not walking, and none starts when all are.
 *     - Each crossing goes the way opposite to the previous one's, the first drawn: two Corsicamons on screen at once
 *       walk toward each other, and a reader who saw one leave by an edge sees the next come from it.
 *     - A height clear of the others' when there is room, with the largest available gap if random draws overlap.
 *
 * Invariants, checked by `tooling/__tests__/strollers.test.ts`:
 *     - The home page staggers one to three crossings per group and gives readers a quiet pause between groups.
 *     - The next walker is never one already walking, and there is none when every Corsicamon walks.
 *     - Each crossing goes the way opposite to the previous one's.
 *     - A walker in view stays in view when the screen changes size; one scrolled away stays away.
 *     - Each walker's moods are sprites of its sheet, drawn on its frame.
 */
/** The Corsicamons of the Corsicadex, in a fixed order. */
const CORSICAMONS = [
  'castagna',
  'casu-martzu',
  'coppa',
  'donkey-sausage',
  'fiadone',
  'figatellu',
  'pietra',
  'prisuttu',
] as const;

/** A Corsicamon's name, as its sprites' folder in `public/corsicamojis`. */
export type CorsicamonName = (typeof CORSICAMONS)[number];

/** The Corsicamons eligible for the home page's parade. */
export const WALKERS = CORSICAMONS.filter((who) => who !== 'donkey-sausage');

/** A Corsicamon's walk: the moods it goes through, the first one shown on arrival, and the frame they are drawn on. */
export interface Stroller {
  readonly moods: readonly [string, ...string[]];
  /** Width and height of the frame, in pixels of the big sprites. */
  readonly frame: readonly [number, number];
}

/** Every Corsicamon of the Corsicadex, with the moods it walks with. */
export const STROLLERS = {
  castagna: {
    moods: [
      'grinning',
      'smiling',
      'winking',
      'surprised',
      'in-love',
      'smug',
      'scheming',
      'shy',
      'suspicious',
      'evil',
      'sleepy',
      'neutral',
    ],
    frame: [361, 333],
  },
  'casu-martzu': {
    moods: ['grinning', 'smiling', 'winking', 'smug', 'scheming', 'suspicious', 'shy', 'surprised', 'neutral', 'evil'],
    frame: [396, 350],
  },
  coppa: { moods: ['smiling', 'smug', 'scheming', 'suspicious'], frame: [317, 340] },
  'donkey-sausage': { moods: ['grinning', 'smiling', 'winking', 'in-love', 'smug', 'neutral'], frame: [274, 395] },
  fiadone: {
    moods: [
      'grinning',
      'smiling',
      'winking',
      'in-love',
      'surprised',
      'smug',
      'scheming',
      'shy',
      'suspicious',
      'evil',
      'neutral',
      'tears-of-joy',
    ],
    frame: [391, 264],
  },
  figatellu: {
    moods: [
      'grinning',
      'smiling',
      'winking',
      'shy',
      'surprised',
      'tears-of-joy',
      'suspicious',
      'scheming',
      'sleepy',
      'smug',
      'neutral',
      'in-love',
      'evil',
    ],
    frame: [356, 398],
  },
  pietra: { moods: ['grinning', 'smiling', 'winking', 'smug', 'scheming'], frame: [294, 388] },
  prisuttu: { moods: ['grinning', 'surprised', 'evil'], frame: [374, 383] },
} as const satisfies Record<CorsicamonName, Stroller>;

/** The faces of a walker held by the reader: those drawn on about its walking frame. */
export const frightsOf = (who: CorsicamonName): readonly string[] => (who === 'pietra' ? ['shy'] : ['scared', 'shy']);

/** The home page's parade timings, in milliseconds, from the moment its closing band is in view. */
export const PARADE = {
  first: [1000, 2500],
  /** From a group's last start to the next group's first start. */
  between: [15000, 24000],
  /** Between successive starts in the same group. */
  stagger: [1200, 2400],
  crossing: [8000, 11000],
} as const satisfies Record<string, readonly [number, number]>;

const GROUP_SIZES = [1, 1, 1, 2, 2, 3] as const;

/** Draws a group of one to three walkers, with solo crossings the most common. */
export function paradeGroupSize(random: () => number): number {
  return GROUP_SIZES[Math.floor(random() * GROUP_SIZES.length)] ?? 1;
}

/**
 * A number drawn in a range.
 *
 * @param range - The smallest and the largest value.
 * @param random - A draw in [0, 1), `Math.random` in the page.
 * @returns A value between the two bounds.
 */
export function drawIn([min, max]: readonly [number, number], random: () => number): number {
  return min + random() * (max - min);
}

/**
 * How far along its crossing a walker is when the reader puts it down: it goes on from there, whole inside the screen.
 *
 * @param left - Its left edge, in pixels from the screen's.
 * @param size - Its width and the screen's, in pixels.
 * @param rightward - The way it goes.
 * @returns A share of the crossing, between 0 and 1.
 *
 * @example
 * crossingShare(450, { width: 100, screen: 1000 }, true); // 0.5
 */
export function crossingShare(
  left: number,
  { width, screen }: { readonly width: number; readonly screen: number },
  rightward: boolean,
): number {
  const inside = Math.min(Math.max(0, screen - width), Math.max(0, left));
  const share = (inside + width) / (screen + width);

  return rightward ? share : 1 - share;
}

/** How far from the screen's edges a held walker scrolls the page: a share of the screen's height, and a limit. */
const EDGE = { share: 0.2, most: 140 } as const;
/** The page's speed with the pointer on the edge, in pixels per second. */
const EDGE_SPEED = 1100;

/**
 * How fast the page scrolls under a walker held near the top or the bottom of the screen: gently at first, faster and
 * faster toward the edge.
 *
 * @param y - The pointer's height, in pixels from the screen's top. Past an edge, it counts as on it.
 * @param screen - The screen's height, in pixels.
 * @returns Pixels per second: negative upward, 0 away from the edges.
 *
 * @example
 * edgeScrollSpeed(450, 900); // 0
 * edgeScrollSpeed(900, 900); // 1100
 */
export function edgeScrollSpeed(y: number, screen: number): number {
  const zone = Math.min(EDGE.most, screen * EDGE.share);
  const depth = (distance: number): number => Math.min(1, Math.max(0, 1 - distance / zone)) ** 2;

  return EDGE_SPEED * (depth(screen - y) - depth(y));
}

/**
 * The next walker of the parade and its way.
 *
 * @param walking - The Corsicamons on screen.
 * @param lastRightward - The way of the previous crossing, `undefined` before the first.
 * @param random - A draw in [0, 1), `Math.random` in the page.
 * @returns A Corsicamon not on screen and the way opposite to the previous one's, or `null` when all are walking.
 *
 * @example
 * nextWalker(['pietra'], true, Math.random); // { who: 'coppa', rightward: false }, say
 */
export function nextWalker(
  walking: readonly CorsicamonName[],
  lastRightward: boolean | undefined,
  random: () => number,
): { readonly who: CorsicamonName; readonly rightward: boolean } | null {
  const free = WALKERS.filter((who) => !walking.includes(who));
  const who = free[Math.min(free.length - 1, Math.floor(random() * free.length))];

  if (who === undefined) return null;

  return { who, rightward: lastRightward === undefined ? random() < 0.5 : !lastRightward };
}

/**
 * Where a walker goes when the screen changes size: at the same share of its height, so inside it if it was.
 *
 * @param offset - Its top before the change, in pixels from the screen's top.
 * @param height - Its height, in pixels.
 * @param before - The screen's height before the change, in pixels.
 * @param after - The screen's height now, in pixels.
 * @returns Its top, in pixels from the screen's top, or `undefined` when it was out of view: the reader scrolled on.
 *
 * @example
 * resizedOffset(600, 100, 900, 500); // 300
 */
export function resizedOffset(offset: number, height: number, before: number, after: number): number | undefined {
  if (offset <= -height || offset >= before) return undefined;

  // No change of height, or no room to share out: where it is, inside the screen at least by its top.
  if (before === after || before <= height) return Math.min(offset, Math.max(0, after - height));

  return (offset / (before - height)) * Math.max(0, after - height);
}

/**
 * A walker's top in the document: inside the screen and clear of the others' when there is room.
 *
 * @param others - The tops of the walkers on screen, in pixels from the document's top.
 * @param view - The scroll offset, the screen's height and the walker's height, in pixels.
 * @param random - A draw in [0, 1), `Math.random` in the page.
 * @returns The top, in pixels from the document's top.
 *
 * @example
 * walkerTop([], { scrollY: 0, screen: 800, height: 160 }, Math.random); // between 0 and 640
 */
export function walkerTop(
  others: readonly number[],
  { scrollY, screen, height }: { readonly scrollY: number; readonly screen: number; readonly height: number },
  random: () => number,
): number {
  const band = Math.max(0, screen - height);
  const bottom = scrollY + band;
  const gap = (top: number): number => Math.min(...others.map((other) => Math.abs(other - top)));
  let top = scrollY + band * random();

  for (let tries = 0; tries < 6 && gap(top) < height; tries += 1) {
    top = scrollY + band * random();
  }

  if (gap(top) >= height) return top;

  // The widest gap is at an edge of the visible band or halfway between two neighboring walkers.
  const ordered = [...others].sort((a, b) => a - b);
  const middles = ordered.slice(1).map((other, index) => (other + (ordered[index] ?? other)) / 2);

  return [scrollY, bottom, ...middles].reduce(
    (best, candidate) => (candidate >= scrollY && candidate <= bottom && gap(candidate) > gap(best) ? candidate : best),
    top,
  );
}
