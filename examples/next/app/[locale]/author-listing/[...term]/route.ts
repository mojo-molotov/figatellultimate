/** Static author listing indexes, card chunks and batches (`/author-listing/...`). */
import { blogRoutes } from '../../../../lib/routes';

export const { GET, generateStaticParams } = blogRoutes.authorListingRoute;
