/** Static author listings with their paginated batches and card chunks. */
import { blogListingRoute } from '@figatellultimate/next16/listing-index';
import { authorsListingIndexes } from '#figatellultimate/terms';
import { blogListing } from '../../../../blog/posts-data';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const { GET, generateStaticParams } = blogListingRoute({
  listings: authorsListingIndexes,
  listing: blogListing,
  segment: 'term',
});
