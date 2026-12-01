/**
 * The site's appearance (`@figatellultimate/themes`): delegates layouts, palettes, swatches and migrations to
 * `@figatellultimate/themes`, and lazy stylesheet enumeration to `lazyStylesheetsOf` of `@figatellultimate/ui/scripts`.
 */
import {
  SITE_PALETTES,
  SITE_THEMES,
  THEME_APPEARANCE,
  THEME_SWATCHES,
  type SitePalette,
  type SiteTheme,
} from '@figatellultimate/themes';
import type { AppearanceSwatch } from '@figatellultimate/ui';
import { lazyStylesheetsOf, type SiteAppearance } from '@figatellultimate/ui/scripts';

export { SITE_PALETTES, SITE_THEMES, type SitePalette, type SiteTheme };

/** The site's appearance, for the script and the picker alike. */
export const APPEARANCE = {
  ...THEME_APPEARANCE,
  stylesheetBase: '/themes/',
} as const satisfies SiteAppearance<SiteTheme, SitePalette>;

/** Each palette's swatch in the picker, kept in sync with the stylesheets by `@figatellultimate/themes`. */
export const SWATCHES: Readonly<Record<SitePalette, AppearanceSwatch>> = THEME_SWATCHES;

/** The stylesheets served lazily (`/themes/<name>.css`): every layout and palette but the default ones. */
export const LAZY_STYLESHEETS: readonly string[] = lazyStylesheetsOf(APPEARANCE);
