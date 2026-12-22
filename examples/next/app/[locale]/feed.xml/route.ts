/** RSS 2.0 feed per locale (`/feed.xml`, `/en/feed.xml`), narrowed by the listing's query (`?tags=…&authors=…`). */
import { blogRoutes } from '../../../lib/routes';

export const { generateStaticParams, GET } = blogRoutes.feedRoute;
