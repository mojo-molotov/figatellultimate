/** Static blog listings and the section previews of folders that have subfolders. */
import { batchItems } from '@figatellultimate/facets';
import { blogListingRoute } from '@figatellultimate/next16/listing-index';
import { blogFolderBatches, blogListingIndexes } from '#figatellultimate/blog';
import { blogListing, sectionDataOf, subfolderKey } from '../../../../blog/posts-data';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const { GET, generateStaticParams } = blogListingRoute({
  listings: blogListingIndexes,
  batches: blogFolderBatches,
  listing: blogListing,
  segment: 'folder',
  sections: (folder, range) => {
    if (!folder.subfolders.length) return undefined;

    const folders = batchItems(folder.subfolders, range, folder.perPage);

    return sectionDataOf(folders, folder.locale, folder.level === null).then((sections) => ({
      keys: folders.map(subfolderKey),
      sections,
    }));
  },
});
