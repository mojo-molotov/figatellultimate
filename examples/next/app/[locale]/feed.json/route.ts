/** Static JSON Feed 1.1 per locale (`/feed.json`, `/en/feed.json`). */
import { blogRoutes } from '../../../lib/routes';

export const { generateStaticParams, GET } = blogRoutes.jsonFeedRoute;
