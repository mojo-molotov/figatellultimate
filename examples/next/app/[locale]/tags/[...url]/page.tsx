/** The tags' route: each tag's page and its paginated slices, prerendered. */
import { blog } from '../../../../lib/blog';

export const { generateStaticParams, generateMetadata } = blog.tagsRoute;
export default blog.tagsRoute.Page;
