/** Static oEmbed JSON responses per blog post (`/oembed/...`). */
import { blogRoutes } from '../../../../lib/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = blogRoutes.oembedRoute;
