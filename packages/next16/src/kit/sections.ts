/**
 * `@figatellultimate/next16/kit/sections`: turnkey Next.js 16 paged-section factory (`createNextSections`), section
 * and archive grid components (`NextSectionPages`, `NextSectionList`, `NextArchivePages`, `NextArchiveList`), and
 * static batch loaders (`loadSectionBatch`, `loadArchiveBatch`).
 */
export { ARCHIVE_VIEW_STORAGE_KEY } from '@figatellultimate/ui/scripts';
export { NextArchiveList, type ArchiveToggleLabels, type NextArchiveListProps } from './archive-list.js';
export { NextArchivePages, type NextArchivePagesProps } from './archive-pages.js';
export {
  createNextSections,
  type CreateNextSectionsOptions,
  type NextSectionsKit,
  type SectionsStaticLabelKey,
  type SectionsTranslator,
} from './create-sections.js';
export { loadArchiveBatch, loadSectionBatch } from './section-loaders.js';
export { NextSectionList, type NextSectionListProps } from './section-list.js';
export { NextSectionPages, type NextSectionPagesProps } from './section-pages.js';
