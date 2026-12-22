/** Static RSS 2.0 feed per locale (`/feed.xml`, `/en/feed.xml`). */
import { blogRoutes } from '../../../lib/routes';

export const { generateStaticParams, GET } = blogRoutes.feedRoute;
