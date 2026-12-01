/**
 * The site's appearance (`@figatellultimate/themes`): its layouts (the shapes, picked by `<html data-site-theme>`) and
 * palettes (the colors, `data-site-palette`), the default ones loaded upfront, the others fetched lazily via
 * `/themes/<name>.css`, the visitor's choices remembered (`siteAppearanceScript` and `AppearancePicker` of
 * `@figatellultimate/ui`). A plain module: the layout (server) prints the script, the header (client) the picker.
 *
 * Key design decision: the calanque theme became the maquis layout with the calanque palette, the two layouts being
 * alike; a visitor who had chosen it keeps its colors (`moved`), turned before the first paint.
 */
import type { AppearanceSwatch } from '@figatellultimate/ui';
import type { SiteAppearance } from '@figatellultimate/ui/scripts';

/** The layouts the site offers, the first one by default. */
export const SITE_THEMES = ['maquis', 'scandola'] as const;

/** A layout the site offers. */
export type SiteTheme = (typeof SITE_THEMES)[number];

/** The palettes the site offers, the first one loaded upfront. */
export const SITE_PALETTES = ['maquis', 'calanque', 'scandola'] as const;

/** A palette the site offers. */
export type SitePalette = (typeof SITE_PALETTES)[number];

/** The site's appearance, for the script and the picker alike. */
export const APPEARANCE = {
  layouts: SITE_THEMES,
  palettes: SITE_PALETTES,
  ownPalette: { maquis: 'maquis', scandola: 'scandola' },
  stylesheetBase: '/themes/',
  moved: { calanque: { layout: 'maquis', palette: 'calanque' } },
} as const satisfies SiteAppearance<SiteTheme, SitePalette>;

/**
 * Each palette's swatch in the picker, a small page: its page by day and by night, each one's accent, and its navbar
 * by day (the page's own, or the calanque palette's navy bar), as its stylesheet sets them (the maquis palette's are
 * the design system's own tokens). Checked against the stylesheets by `verify.ts`.
 */
export const SWATCHES = {
  maquis: { light: '#ffffff', dark: '#121212', accent: '#1d4ed8', nightAccent: '#7aa2ff', bar: '#ffffff' },
  calanque: { light: '#eef1f4', dark: '#002538', accent: '#00609e', nightAccent: '#52b2e8', bar: '#002538' },
  scandola: { light: '#f7f7f6', dark: '#131110', accent: '#b33814', nightAccent: '#f08c54', bar: '#f7f7f6' },
} as const satisfies Readonly<Record<SitePalette, AppearanceSwatch>>;

/** The stylesheets served lazily (`/themes/<name>.css`): every layout and palette but the default ones. */
export const LAZY_STYLESHEETS = [
  ...SITE_THEMES.slice(1),
  ...SITE_PALETTES.slice(1).map((palette) => `palette-${palette}` as const),
];
