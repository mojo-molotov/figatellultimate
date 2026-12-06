/** Static blog listing indexes, card chunks and folder batches (`/listing/...`). */
import { blogRoutes } from '../../../../lib/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = blogRoutes.blogListingRoute;
