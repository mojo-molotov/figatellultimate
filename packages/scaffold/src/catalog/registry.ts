/**
 * The catalog: every feature `npm create figatellultimate` and `figatellultimate add` offer, in the order a user
 * sees them.
 *
 * Key design decision: one module per feature, gathered here and checked together (`defineFeatures`): adding a
 * brick is adding a module and a line. Their order is the one their edits apply in: the search before the blog, which
 * adds its name to the search's collections.
 */
import { defineFeatures, type FeatureRegistry } from '../features/define.js';

import { base } from './base.js';
import { blog } from './blog.js';
import { landing } from './landing.js';
import { llms } from './llms.js';
import { pages } from './pages.js';
import { search } from './search.js';
import { tailwind } from './tailwind.js';

/** A feature of the catalog. */
export type CatalogFeature = 'base' | 'pages' | 'blog' | 'landing' | 'search' | 'llms' | 'tailwind';

/** The features offered. */
export const catalog: FeatureRegistry<CatalogFeature> = defineFeatures([
  base,
  pages,
  search,
  blog,
  landing,
  llms,
  tailwind,
]);
