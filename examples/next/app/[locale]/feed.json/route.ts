/** JSON Feed 1.1 per locale (`/feed.json`, `/en/feed.json`), narrowed by the listing's query (`?tags=…&authors=…`). */
import { blogRoutes } from '../../../lib/routes';

export const { generateStaticParams, GET } = blogRoutes.jsonFeedRoute;
