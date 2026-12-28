/**
 * Pure configuration, meter, randomization and starter-snippet helpers for the home page's live site-config playground
 * (`home-playground.tsx`).
 *
 *     PlaygroundConfig ──> playgroundMeters       ──> Speed / Personality / Peace percentages
 *     PlaygroundConfig ──> renderPlaygroundStarter ──> copyable CLI + figatellultimate.config.ts snippet
 *     current + random ──> randomizePlaygroundConfig ──> fresh valid PlaygroundConfig
 *
 * Key design decision: keeping slug sanitization, snippet formatting, meter math and randomization pure guarantees
 * deterministic tests and prevents unescaped user input from breaking generated code.
 */
import { STROLLERS, type CorsicamonName } from '../strollers.ts';

/** Built-in `@figatellultimate/themes` palettes offered in the live playground. */
export const PLAYGROUND_PALETTES = ['maquis', 'calanque', 'scandola'] as const;

/** One palette key matching `@figatellultimate/themes`'s `SitePalette`. */
export type PlaygroundPalette = (typeof PLAYGROUND_PALETTES)[number];

/** Supported content shapes in the interactive playground. */
export const PLAYGROUND_SHAPES = ['docs', 'blog', 'both'] as const;

/** One content shape selection. */
export type PlaygroundShape = (typeof PLAYGROUND_SHAPES)[number];

/** Supported locale configurations in the interactive playground. */
export const PLAYGROUND_LOCALES = ['fr', 'en', 'both'] as const;

/** One locale configuration selection. */
export type PlaygroundLocales = (typeof PLAYGROUND_LOCALES)[number];

/** Optional Corsicamon companions selectable in the playground. */
export const PLAYGROUND_MASCOTS = ['none', 'castagna', 'figatellu', 'pietra', 'coppa'] as const;

/** One mascot companion selection. */
export type PlaygroundMascot = (typeof PLAYGROUND_MASCOTS)[number];

/** Complete interactive playground configuration. */
export interface PlaygroundConfig {
  readonly siteName: string;
  readonly palette: PlaygroundPalette;
  readonly shape: PlaygroundShape;
  readonly locales: PlaygroundLocales;
  readonly mascot: PlaygroundMascot;
}

/** Playful percentage meters rendered beneath the live preview card. */
export interface PlaygroundMeters {
  readonly speed: number;
  readonly personality: number;
  readonly peace: number;
}

/** Curated presets exposed on mobile chips and as defaults. */
export const PLAYGROUND_PRESETS: readonly {
  readonly id: 'blog' | 'docs' | 'full';
  readonly config: PlaygroundConfig;
}[] = [
  {
    id: 'blog',
    config: { siteName: 'Maquis Notes', palette: 'maquis', shape: 'blog', locales: 'fr', mascot: 'figatellu' },
  },
  {
    id: 'docs',
    config: { siteName: 'Calanque Docs', palette: 'calanque', shape: 'docs', locales: 'both', mascot: 'castagna' },
  },
  {
    id: 'full',
    config: { siteName: 'Scandola Studio', palette: 'scandola', shape: 'both', locales: 'both', mascot: 'coppa' },
  },
] as const;

/**
 * Builds localized playground presets using the active locale's sample site names and language defaults.
 *
 * @param locale - Active page locale (`'fr'` or `'en'`).
 * @param sampleNames - Localized sample site names (`[blog, docs, full, ...]`).
 * @returns Localized preset list.
 */
export function localizedPlaygroundPresets(
  locale: 'en' | 'fr',
  sampleNames: readonly [string, ...string[]],
): readonly { readonly id: 'blog' | 'docs' | 'full'; readonly config: PlaygroundConfig }[] {
  return PLAYGROUND_PRESETS.map((preset, index) => ({
    id: preset.id,
    config: {
      ...preset.config,
      siteName: sampleNames[index] ?? preset.config.siteName,
      locales: preset.id === 'blog' ? locale : preset.config.locales,
    },
  }));
}

/**
 * Looks up the trimmed sprite frame for a selected playground mascot.
 *
 * @param mascot - Selected mascot key or `'none'`.
 * @returns `[width, height]` frame or `null` when `'none'`.
 */
export function playgroundMascotFrame(mascot: PlaygroundMascot): readonly [number, number] | null {
  if (mascot === 'none') return null;

  const who: CorsicamonName = mascot;

  return STROLLERS[who].frame;
}

/**
 * Sanitizes a user-typed site name into a safe kebab-case project directory slug.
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
 * Computes the three playful percentage meters for a playground configuration.
 *
 * @param config - Active playground configuration.
 * @returns Bounded integer percentages in `[0, 100]`.
 */
export function playgroundMeters(config: PlaygroundConfig): PlaygroundMeters {
  const speed = config.shape === 'both' ? 95 : 99;

  const personality =
    (config.mascot === 'none' ? 68 : 94) + (config.palette === 'scandola' ? 6 : config.palette === 'calanque' ? 4 : 2);

  const peace = (config.locales === 'both' ? 98 : 94) + (config.shape === 'both' ? 2 : 0);

  return {
    speed: Math.min(100, speed),
    personality: Math.min(100, personality),
    peace: Math.min(100, peace),
  };
}

/**
 * Picks a valid randomized playground configuration distinct from `current` whenever possible.
 *
 * @param current - Current configuration.
 * @param sampleNames - Non-empty localized site names pool.
 * @param random - Random draw generator in `[0, 1)`.
 * @returns Fresh valid `PlaygroundConfig`.
 */
export function randomizePlaygroundConfig(
  current: PlaygroundConfig,
  sampleNames: readonly [string, ...string[]],
  random: () => number,
): PlaygroundConfig {
  const pick = <T>(items: readonly T[], fallback: T): T =>
    items[Math.min(items.length - 1, Math.floor(random() * items.length))] ?? fallback;

  const otherNames = sampleNames.filter((name) => name !== current.siteName);
  const siteName = otherNames.length > 0 ? pick(otherNames, sampleNames[0]) : sampleNames[0];
  const otherPalettes = PLAYGROUND_PALETTES.filter((palette) => palette !== current.palette);
  const palette = otherPalettes.length > 0 ? pick(otherPalettes, PLAYGROUND_PALETTES[0]) : PLAYGROUND_PALETTES[0];
  const shape = pick(PLAYGROUND_SHAPES, PLAYGROUND_SHAPES[0]);
  const locales = pick(PLAYGROUND_LOCALES, PLAYGROUND_LOCALES[0]);
  const mascot = pick(PLAYGROUND_MASCOTS, PLAYGROUND_MASCOTS[0]);

  return { siteName, palette, shape, locales, mascot };
}

/**
 * Generates the ready-to-copy starter command and minimal `figatellultimate.config.ts` snippet matching `config`.
 *
 * @param config - Active playground configuration.
 * @returns Plain-text snippet safe against untrusted site-name characters.
 */
export function renderPlaygroundStarter(config: PlaygroundConfig): string {
  const cleanName = config.siteName.trim().slice(0, 48) || 'My Site';
  const safeCommentName = JSON.stringify(cleanName).replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
  const slug = slugifySiteName(cleanName);
  const defaultLocale = config.locales === 'en' ? 'en' : 'fr';

  const localeList =
    config.locales === 'both'
      ? "{ fr: { label: 'Français' }, en: { label: 'English' } }"
      : config.locales === 'en'
        ? "{ en: { label: 'English' } }"
        : "{ fr: { label: 'Français' } }";

  const imports = ['defineConfig', 'defineLocales'];
  const collectionLines: string[] = [];

  if (config.shape === 'docs' || config.shape === 'both') {
    imports.push('pagesCollection');
    collectionLines.push('    pages: pagesCollection(),');
  }

  if (config.shape === 'blog' || config.shape === 'both') {
    imports.push('blogPreset');
    collectionLines.push('    ...blogPreset().collections,');
  }

  return [
    `pnpm create figatellultimate ${slug}`,
    '',
    `// figatellultimate.config.ts (${safeCommentName}, palette: ${config.palette})`,
    "import { join } from 'node:path';",
    "import { createContentCollectionsSource } from '@figatellultimate/content-collections';",
    `import { ${imports.join(', ')} } from '@figatellultimate/core';`,
    '',
    'export default defineConfig({',
    `  locales: defineLocales({ list: ${localeList}, default: ${JSON.stringify(defaultLocale)} }),`,
    '  splitRoutes: true,',
    '  collections: {',
    ...collectionLines,
    '  },',
    '  source: createContentCollectionsSource({',
    "    configPath: join(import.meta.dirname, 'content-collections.ts'),",
    '    projectRoot: import.meta.dirname,',
    '  }),',
    '});',
  ].join('\n');
}
