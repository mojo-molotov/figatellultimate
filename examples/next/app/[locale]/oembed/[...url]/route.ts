/** Static oEmbed JSON responses per blog post (`/oembed/...`). */
import { blogRoutes } from '../../../../lib/routes';

export const { GET, generateStaticParams } = blogRoutes.oembedRoute;
