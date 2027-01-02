/** The site's identity and appearance (`@figatellultimate/themes`), declared once. */
import type { Site } from '@figatellultimate/site';
import { THEME_APPEARANCE, type SitePalette, type SiteTheme } from '@figatellultimate/themes';
import type { AppearanceSwatch } from '@figatellultimate/ui';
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

/** The site's shipped appearance, served by `/themes/[name]` and extended with `BAVELLA_PALETTE` in `lib/site.tsx`. */
export const APPEARANCE = {
  ...THEME_APPEARANCE,
  stylesheetBase: '/themes/',
} as const satisfies SiteAppearance<SiteTheme, SitePalette>;

/** The example's custom palette metadata, shared by `lib/site.tsx` and the swatch-vs-CSS check in `scripts/verify.ts`. */
export const BAVELLA_PALETTE = {
  name: 'bavella',
  swatches: {
    light: '#f4f7f2',
    dark: '#101913',
    accent: '#1b6637',
    nightAccent: '#72d694',
    bar: '#f4f7f2',
  },
  stylesheet: '/palettes/bavella.css',
} as const satisfies {
  readonly name: 'bavella';
  readonly swatches: AppearanceSwatch;
  readonly stylesheet: string;
};
