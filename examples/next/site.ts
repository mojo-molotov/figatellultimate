/** The site's identity: its origin, name and default locale. */
import { defaultLocale } from '#figatellultimate/locales';
import type { Site } from '@figatellultimate/site';

import { SITE_ORIGIN } from './site-origin.ts';

/** The published site, declared once. */
export const site: Site = {
  origin: SITE_ORIGIN,
  name: 'Figatellultimate',
  defaultLocale,
};

/** The project's GitHub repository, linked from the navbar and the footer. */
export const REPOSITORY_URL = 'https://github.com/mojo-molotov/figatellultimate';
