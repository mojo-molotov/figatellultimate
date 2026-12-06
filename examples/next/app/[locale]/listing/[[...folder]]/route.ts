/** Static blog listings and the section previews of folders that have subfolders. */
import { batchItems } from '@figatellultimate/facets';
import { blogListingRoute } from '@figatellultimate/next16/listing-index';
import { subfolderKey } from '@figatellultimate/site/blog';
import { blogFolderBatches, blogListingIndexes } from '#figatellultimate/blog';
import { blogListing, sectionDataOf } from '../../../../lib/blog/data';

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
