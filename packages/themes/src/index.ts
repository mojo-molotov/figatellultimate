/**
 * Metadata for `@figatellultimate/themes`: the shipped layouts, palettes, swatch colors, declarative layout preview
 * wireframes, and image `sizes`/breakpoint constants that stay in lockstep with the stylesheets.
 *
 * Pure and framework-free: structurally compatible with `SiteAppearance` and `AppearanceSwatch` of
 * `@figatellultimate/ui`, with zero dependency on React or any other adapter.
 */

/** The layouts shipped by `@figatellultimate/themes`, default first. */
export const SITE_THEMES = ['maquis', 'scandola'] as const;

/** A layout shipped by `@figatellultimate/themes`. */
export type SiteTheme = (typeof SITE_THEMES)[number];

/** The palettes shipped by `@figatellultimate/themes`, default first. */
export const SITE_PALETTES = ['maquis', 'calanque', 'scandola'] as const;

/** A palette shipped by `@figatellultimate/themes`. */
export type SitePalette = (typeof SITE_PALETTES)[number];

/** Each layout's own default palette before the visitor chooses one explicitly. */
export const THEME_OWN_PALETTE: Readonly<Record<SiteTheme, SitePalette>> = {
  maquis: 'maquis',
  scandola: 'scandola',
};

/**
 * Legacy theme migrations: `calanque` became the `maquis` layout paired with the `calanque` palette, so returning
 * visitors keep their colors before first paint.
 */
export const THEME_MOVED: Readonly<Record<string, { readonly layout: SiteTheme; readonly palette: SitePalette }>> = {
  calanque: { layout: 'maquis', palette: 'calanque' },
};

/** Default appearance descriptor for all built-in layouts and palettes (extend with `stylesheetBase` for lazy CSS). */
export const THEME_APPEARANCE: {
  readonly layouts: readonly SiteTheme[];
  readonly palettes: readonly SitePalette[];
  readonly ownPalette: Readonly<Record<SiteTheme, SitePalette>>;
  readonly moved: Readonly<Record<string, { readonly layout: SiteTheme; readonly palette: SitePalette }>>;
} = {
  layouts: SITE_THEMES,
  palettes: SITE_PALETTES,
  ownPalette: THEME_OWN_PALETTE,
  moved: THEME_MOVED,
};

/** One palette's swatch colors, structurally compatible with `AppearanceSwatch` of `@figatellultimate/ui`. */
export interface ThemeSwatch {
  readonly light: string;
  readonly dark: string;
  readonly accent: string;
  readonly nightAccent: string;
  readonly bar: string;
}

/**
 * Each built-in palette's swatch colors: its light and dark page backgrounds, accents, and daytime navbar color, kept
 * in sync with the stylesheets (`themes.test.ts`).
 */
export const THEME_SWATCHES: Readonly<Record<SitePalette, ThemeSwatch>> = {
  maquis: { light: '#ffffff', dark: '#121212', accent: '#1d4ed8', nightAccent: '#7aa2ff', bar: '#ffffff' },
  calanque: { light: '#eef1f4', dark: '#002538', accent: '#00609e', nightAccent: '#52b2e8', bar: '#002538' },
  scandola: { light: '#f7f7f6', dark: '#131110', accent: '#b33814', nightAccent: '#f08c54', bar: '#f7f7f6' },
};

/** One rectangle of a declarative layout wireframe preview. */
export interface LayoutPreviewRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rx: number;
  readonly opacity?: number | undefined;
}

/** Declarative SVG wireframe describing a layout's shapes (drawn in `currentColor`). */
export interface LayoutPreviewSpec {
  readonly viewBox: string;
  readonly rects: readonly LayoutPreviewRect[];
}

const PREVIEW_BAR: LayoutPreviewRect = { x: 8, y: 8, width: 144, height: 10, rx: 2, opacity: 0.55 };

/** Declarative 160 × 100 wireframe specs for each built-in layout (`maquis` centered prose, `scandola` full-width grid). */
export const LAYOUT_PREVIEW_SPECS: Readonly<Record<SiteTheme, LayoutPreviewSpec>> = {
  maquis: {
    viewBox: '0 0 160 100',
    rects: [
      PREVIEW_BAR,
      { x: 46, y: 28, width: 52, height: 6, rx: 2 },
      { x: 46, y: 42, width: 68, height: 4, rx: 2, opacity: 0.4 },
      { x: 46, y: 52, width: 68, height: 4, rx: 2, opacity: 0.4 },
      { x: 46, y: 62, width: 68, height: 4, rx: 2, opacity: 0.4 },
      { x: 46, y: 72, width: 68, height: 4, rx: 2, opacity: 0.4 },
      { x: 46, y: 82, width: 40, height: 4, rx: 2, opacity: 0.4 },
    ],
  },
  scandola: {
    viewBox: '0 0 160 100',
    rects: [
      PREVIEW_BAR,
      { x: 8, y: 26, width: 70, height: 8, rx: 2 },
      { x: 8, y: 42, width: 44, height: 22, rx: 3, opacity: 0.4 },
      { x: 8, y: 70, width: 44, height: 22, rx: 3, opacity: 0.4 },
      { x: 58, y: 42, width: 44, height: 22, rx: 3, opacity: 0.4 },
      { x: 58, y: 70, width: 44, height: 22, rx: 3, opacity: 0.4 },
      { x: 108, y: 42, width: 44, height: 22, rx: 3, opacity: 0.4 },
      { x: 108, y: 70, width: 44, height: 22, rx: 3, opacity: 0.4 },
    ],
  },
};

/** `sizes` for a root category card thumbnail, matching `base.css` (`8rem` desktop, `5.5rem` phone `<= 36rem`). */
export const CATEGORY_CARD_IMAGE_SIZES = '(max-width: 36rem) 5.5rem, 8rem';

/** `sizes` for an inline prose image, matching `base.css`'s `48rem` reading column. */
export const PROSE_IMAGE_SIZES = '(max-width: 48rem) 100vw, 48rem';

/** Media query at which Scandola's search dialog expands into a multi-column cover gallery (`scandola.css`). */
export const SCANDOLA_SEARCH_COVER_MEDIA = '(min-width: 64rem)';

/** `sizes` for a Scandola search result cover thumbnail, matching `scandola.css` (`>= 78rem` 3-col, else 2-col). */
export const SCANDOLA_SEARCH_COVER_SIZES = '(min-width: 78rem) 380px, 420px';
