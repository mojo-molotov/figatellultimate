/** Static blog listing indexes, card chunks and folder batches (`/listing/...`). */
import { blogRoutes } from '../../../../lib/routes';

export const { GET, generateStaticParams } = blogRoutes.blogListingRoute;
