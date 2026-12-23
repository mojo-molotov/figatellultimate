/** The list of the tags: every one a post carries, with its number of posts. */
import { blog } from '../../../lib/blog';

export const { generateMetadata } = blog.tagListRoute;
export default blog.tagListRoute.Page;
