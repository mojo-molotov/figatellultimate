/** The blog's route: its posts and its folder pages (root, category, subcategory), prerendered. */
import { blog } from '../../../../lib/blog';

export const dynamicParams = true;

export const { generateStaticParams, generateMetadata } = blog.blogRoute;
export default blog.blogRoute.Page;
