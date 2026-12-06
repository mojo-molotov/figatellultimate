/**
 * `@figatellultimate/next16-kit/sections`: turnkey Next.js 16 paged-section factory (`createNextSections`) and
 * section grid components (`NextSectionPages`, `NextSectionList`).
 */
export { NextArchiveList, type ArchiveToggleLabels, type NextArchiveListProps } from './archive-list.js';
export { NextArchivePages, type NextArchivePagesProps } from './archive-pages.js';
export {
  createNextSections,
  type CreateNextSectionsOptions,
  type NextSectionsKit,
  type SectionsStaticLabelKey,
  type SectionsTranslator,
} from './create-sections.js';
export { NextSectionList, type NextSectionListProps } from './section-list.js';
export { NextSectionPages, type NextSectionPagesProps } from './section-pages.js';
