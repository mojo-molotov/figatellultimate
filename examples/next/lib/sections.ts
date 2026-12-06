/**
 * Paged-section React route (`pagesRoute` for `/[[...url]]`): kept in its own module so landing pages and blog routes
 * never pull section-batch client code.
 */
import { createNextSections } from '@figatellultimate/next16-kit/sections';

import { sectionBatches } from './routes';
import { siteKit } from './site';

/** Bound section page route for the root pages collection. */
export const sections = createNextSections(siteKit, sectionBatches, { base: '' });
