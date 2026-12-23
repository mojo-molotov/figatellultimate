/**
 * Blog React page routes (`blogRoute`, `authorsRoute`, `tagListRoute`, `tagsRoute`, `seriesRoute`): kept in its
 * own module so documentation and landing pages never pull blog listing client code.
 */
import { createNextBlog } from '@figatellultimate/next16/kit/blog';

import { blogRoutes } from './routes';
import { siteKit } from './site';

/** Bound blog page routes shared by `blog/`, `authors/`, `tags/` and `series/`. */
export const blog = createNextBlog(siteKit, blogRoutes);
