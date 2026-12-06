/** The site's identity and appearance (`@figatellultimate/themes`), declared once. */
import type { Site } from '@figatellultimate/site';
import { THEME_APPEARANCE, type SitePalette, type SiteTheme } from '@figatellultimate/themes';
import type { SiteAppearance } from '@figatellultimate/ui/scripts';

import { defaultLocale } from '#figatellultimate/locales';

import { SITE_ORIGIN } from './site-origin.ts';

/** The published site, declared once. */
export const site: Site = {
  origin: SITE_ORIGIN,
  name: 'Figatellultimate',
  defaultLocale,
};

/** The project's GitHub repository, linked from the navbar and the footer. */
export const REPOSITORY_URL = 'https://github.com/mojo-molotov/figatellultimate';

/** The site's appearance, shared by `siteAppearanceScript`, `AppearancePicker` and `/themes/[name]`. */
export const APPEARANCE = {
  ...THEME_APPEARANCE,
  stylesheetBase: '/themes/',
} as const satisfies SiteAppearance<SiteTheme, SitePalette>;
