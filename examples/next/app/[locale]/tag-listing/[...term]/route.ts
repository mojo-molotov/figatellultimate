/** Static tag listing indexes, card chunks and batches (`/tag-listing/...`). */
import { blogRoutes } from '../../../../lib/routes';

export const { GET, generateStaticParams } = blogRoutes.tagListingRoute;
