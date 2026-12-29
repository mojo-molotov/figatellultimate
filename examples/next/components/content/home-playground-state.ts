/**
 * Pure choices, command, prompts and preview pages of the home page's site configurator (`home-playground.tsx`).
 *
 *     PlaygroundConfig ──> renderCreateCommand ──> one command that asks nothing
 *     prompt template + PlaygroundConfig ──> renderPlaygroundPrompt ──> text for an AI assistant, the command in it
 *     PlaygroundConfig + wanted page ──> previewPage ──> a page the site has
 *     drawn config + step ──> spinFrame ──> what the slot machine shows, one choice settling after the other
 *
 * Key design decisions:
 *     - Every choice is a flag of `create-figatellultimate`, checked by a test that parses the command: the page offers
 *       nothing the command cannot do.
 *     - The command carries every answer and `--yes`, so that an assistant without a keyboard can run it.
 */

/** Palettes of `@figatellultimate/themes`, as `--palette` takes them. */
export const PLAYGROUND_PALETTES = ['maquis', 'calanque', 'scandola'] as const;

/** One palette. */
export type PlaygroundPalette = (typeof PLAYGROUND_PALETTES)[number];

/** Layouts, as `--theme` takes them. */
export const PLAYGROUND_LAYOUTS = ['centered', 'full'] as const;

/** One layout. */
export type PlaygroundLayout = (typeof PLAYGROUND_LAYOUTS)[number];

/** Sections besides the pages and the documentation, as `--sections` takes them. */
export const PLAYGROUND_SECTIONS = ['blog', 'landing'] as const;

/** One optional section. */
export type PlaygroundSection = (typeof PLAYGROUND_SECTIONS)[number];

/** Features on by default, as `--no-<feature>` removes them. */
export const PLAYGROUND_FEATURES = ['search', 'tailwind', 'llms'] as const;

/** One removable feature. */
export type PlaygroundFeature = (typeof PLAYGROUND_FEATURES)[number];

/** Languages offered here; the command takes any locale code. */
export const PLAYGROUND_LOCALES = ['fr', 'en'] as const;

/** One language. */
export type PlaygroundLocale = (typeof PLAYGROUND_LOCALES)[number];

/** What the reader chose. */
export interface PlaygroundConfig {
  readonly siteName: string;
  readonly sections: readonly PlaygroundSection[];
  readonly features: readonly PlaygroundFeature[];
  /** At least one; the first is served at the root. */
  readonly locales: readonly PlaygroundLocale[];
  readonly layout: PlaygroundLayout;
  readonly palette: PlaygroundPalette;
}

/** Pages the preview can show. */
export type PreviewPage = 'home' | 'docs' | 'blog' | 'post' | 'landing';

/** Pictures of the preview's posts, in their order. */
export const PREVIEW_COVERS = [
  '/covers/placeholder-58.jpeg',
  '/covers/placeholder-33.jpeg',
  '/covers/placeholder-80.jpeg',
] as const;

/** Text of the previewed site, in the language it is shown in rather than in the page's. */
export const PREVIEW_TEXT = {
  fr: {
    docs: 'Guide',
    blog: 'Blog',
    landing: 'Newsletter',
    search: 'Rechercher',
    noResult: 'Aucun résultat',
    hero: 'Le grand froid, à petits pas.',
    intro: 'Carnets de route, conseils et photos pour voyager dans la neige sans se presser.',
    read: 'Préparer mon voyage',
    latest: 'Derniers récits',
    next: 'Page suivante',
    chapters: [
      {
        title: 'Faire son sac',
        text: 'Trois couches, deux paires de gants et rien d’autre. Le reste se loue sur place.',
      },
      { title: 'Lire la météo', text: 'Regarde le vent avant la température. C’est lui qui décide de ta journée.' },
      { title: 'Dormir au chaud', text: 'Réserve tôt et demande une chambre près du poêle. Personne ne te jugera.' },
    ],
    posts: [
      {
        title: 'Trois jours en train sous la neige',
        date: '12 décembre',
        text: 'Le départ était prévu à huit heures. À neuf heures, le quai avait disparu et le chef de gare servait du café.',
      },
      {
        title: 'Apprendre à skier à trente ans',
        date: '28 novembre',
        text: 'La première descente a duré quarante minutes. La deuxième aussi, mais debout.',
      },
      {
        title: 'Une nuit dans un igloo',
        date: '9 novembre',
        text: 'Dedans, il fait zéro degré. Dehors, moins vingt. On appelle ça du confort.',
      },
    ],
    back: 'Tous les récits',
    landingTitle: 'Une lettre par mois, un voyage par lettre.',
    landingText: 'Une adresse à retenir, une photo et une bonne raison de partir.',
    landingAction: 'Je m’abonne',
    landingDone: 'C’est noté. À bientôt\u00a0!',
  },
  en: {
    docs: 'Guide',
    blog: 'Blog',
    landing: 'Newsletter',
    search: 'Search',
    noResult: 'No result',
    hero: 'The far north, one step at a time.',
    intro: 'Travel notes, advice and photos for crossing the snow without rushing.',
    read: 'Plan my trip',
    latest: 'Latest stories',
    next: 'Next page',
    chapters: [
      {
        title: 'Packing your bag',
        text: 'Three layers, two pairs of gloves and nothing else. You can rent the rest there.',
      },
      {
        title: 'Reading the weather',
        text: 'Look at the wind before the temperature. The wind decides how your day goes.',
      },
      { title: 'Sleeping warm', text: 'Book early and ask for a room near the stove. Nobody will judge you.' },
    ],
    posts: [
      {
        title: 'Three days on a snowbound train',
        date: 'December 12',
        text: 'We were due to leave at eight. By nine the platform was gone and the stationmaster was serving coffee.',
      },
      {
        title: 'Learning to ski at thirty',
        date: 'November 28',
        text: 'The first run took forty minutes. So did the second, but standing up.',
      },
      {
        title: 'A night in an igloo',
        date: 'November 9',
        text: 'Inside it is freezing point. Outside, twenty below. They call that comfort.',
      },
    ],
    back: 'All stories',
    landingTitle: 'One letter a month, one trip per letter.',
    landingText: 'One address to remember, one photo and one good reason to go.',
    landingAction: 'Subscribe',
    landingDone: 'Got it. See you soon!',
  },
} as const;

/**
 * The choices shown first.
 *
 * @param locale - The page's language.
 * @param siteName - A sample name.
 * @returns A site with a blog, in the reader's language.
 */
export function initialPlaygroundConfig(locale: 'en' | 'fr', siteName: string): PlaygroundConfig {
  return {
    siteName,
    sections: ['blog'],
    features: PLAYGROUND_FEATURES,
    locales: [locale],
    layout: 'centered',
    palette: 'maquis',
  };
}

/**
 * Adds a choice to those made, or removes it.
 *
 * @param chosen - The choices made.
 * @param option - The one pressed.
 * @returns The choices, a new one last.
 *
 * @example
 * toggle(['blog'], 'landing'); // ['blog', 'landing']
 */
export function toggle<T>(chosen: readonly T[], option: T): readonly T[] {
  return chosen.includes(option) ? chosen.filter((item) => item !== option) : [...chosen, option];
}

/**
 * The page the preview shows: a page of a section just removed gives way to the home page.
 *
 * @param wanted - The page the reader last opened.
 * @param sections - The sections chosen.
 * @returns A page the site has.
 */
export function previewPage(wanted: PreviewPage, sections: readonly PlaygroundSection[]): PreviewPage {
  const section = wanted === 'post' ? 'blog' : wanted;

  return section === 'home' || section === 'docs' || sections.includes(section) ? wanted : 'home';
}

/**
 * Sanitizes a user-typed site name into a safe kebab-case folder name.
 *
 * @param name - Raw site name input.
 * @returns Lowercase ASCII slug, falling back to `'my-site'`.
 *
 * @example
 * slugifySiteName('L’Empire d’Igor!'); // 'l-empire-d-igor'
 */
export function slugifySiteName(name: string): string {
  const slug = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
    .replace(/-+$/, '');

  return slug === '' ? 'my-site' : slug;
}

/**
 * The command that creates the chosen site and asks nothing: `-y` answers npm, the options and `--yes` answer the rest.
 *
 * @param config - The reader's choices.
 * @returns One line for a terminal.
 */
export function renderCreateCommand(config: PlaygroundConfig): string {
  return [
    `npm create -y figatellultimate@latest ${slugifySiteName(config.siteName)} --`,
    `--sections=${config.sections.join(',')}`,
    `--locales ${config.locales.join(',')}`,
    `--theme ${config.layout}`,
    `--palette ${config.palette}`,
    ...PLAYGROUND_FEATURES.filter((feature) => !config.features.includes(feature)).map((feature) => `--no-${feature}`),
    '--yes',
  ].join(' ');
}

/**
 * Fills a prompt with the reader's choices.
 *
 * @param template - Text holding `{command}`, `{folder}` and `{name}`.
 * @param config - The reader's choices.
 * @param fallbackName - The name used when none is typed.
 * @returns The prompt, the typed name kept on one line.
 */
export function renderPlaygroundPrompt(template: string, config: PlaygroundConfig, fallbackName: string): string {
  const values: Readonly<Record<string, string>> = {
    command: renderCreateCommand(config),
    folder: slugifySiteName(config.siteName),
    name: config.siteName.replace(/\s+/g, ' ').trim() || fallbackName,
  };

  return template.replace(/\{(command|folder|name)\}/g, (_, key: string) => values[key] ?? '');
}

/**
 * Draws another set of choices.
 *
 * @param current - The current choices.
 * @param sampleNames - Names to draw from.
 * @param random - Draw in `[0, 1)`.
 * @returns Choices whose name and palette differ from the current ones.
 */
export function randomizePlaygroundConfig(
  current: PlaygroundConfig,
  sampleNames: readonly [string, ...string[]],
  random: () => number,
): PlaygroundConfig {
  const pick = <T>(items: readonly T[], fallback: T): T => items[Math.floor(random() * items.length)] ?? fallback;

  return {
    siteName: pick(
      sampleNames.filter((name) => name !== current.siteName),
      sampleNames[0],
    ),
    sections: PLAYGROUND_SECTIONS.filter(() => random() < 0.6),
    features: PLAYGROUND_FEATURES.filter(() => random() < 0.7),
    locales: pick([['fr'], ['en'], ['fr', 'en']] as const, ['fr', 'en']),
    layout: pick(PLAYGROUND_LAYOUTS, 'centered'),
    palette: pick(
      PLAYGROUND_PALETTES.filter((palette) => palette !== current.palette),
      'maquis',
    ),
  };
}

/** Steps of a spin; the last one shows the draw. */
export const SPIN_STEPS = 17;

/** The step at which each choice stops turning. */
const SETTLES_AT = { siteName: 6, sections: 9, features: 9, locales: 12, layout: 14, palette: SPIN_STEPS } as const;

/**
 * What a spin shows: the choices settle one after the other, like a slot machine's reels.
 *
 * @param drawn - The choices the spin ends on.
 * @param step - From 1 to `SPIN_STEPS`.
 * @param sampleNames - Names to turn through.
 * @param random - Draw in `[0, 1)`.
 * @returns The choices of this step.
 */
export function spinFrame(
  drawn: PlaygroundConfig,
  step: number,
  sampleNames: readonly [string, ...string[]],
  random: () => number,
): PlaygroundConfig {
  const turning = randomizePlaygroundConfig(drawn, sampleNames, random);
  const settled = (choice: keyof typeof SETTLES_AT): boolean => step >= SETTLES_AT[choice];

  return {
    siteName: (settled('siteName') ? drawn : turning).siteName,
    sections: (settled('sections') ? drawn : turning).sections,
    features: (settled('features') ? drawn : turning).features,
    locales: (settled('locales') ? drawn : turning).locales,
    layout: (settled('layout') ? drawn : turning).layout,
    palette: (settled('palette') ? drawn : turning).palette,
  };
}

/**
 * How long a step stays, in milliseconds: the reels slow down.
 *
 * @param step - From 1 to `SPIN_STEPS`.
 * @returns The delay before the next step.
 */
export function spinDelay(step: number): number {
  return 45 + step * step * 0.9;
}
