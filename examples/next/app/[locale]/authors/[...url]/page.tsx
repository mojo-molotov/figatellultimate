/** The authors' route: each author's page and its paginated slices, prerendered. */
import { blog } from '../../../../lib/blog';

export const dynamicParams = true;

export const { generateStaticParams, generateMetadata } = blog.authorsRoute;
export default blog.authorsRoute.Page;
