/**
 * A post with a page of its own: Next serves this route before the blog's catch-all one, so the post keeps its content,
 * its metadata and its place everywhere (listings, sitemap, language switcher, search), and the page adds Castagnu
 * strolling across it now and then. The generated getter types the post: a misspelled segment, or a language it is not
 * written in, does not compile.
 */
import { getBlogPost } from '#figatellultimate/blog';

import { LazyCastagnuStroll } from '../../../../../../components/castagnu-stroll-lazy';
import { blog } from '../../../../../../lib/blog';

const own = blog.own(
  (locale) =>
    getBlogPost({
      locale,
      category: 'maquis',
      subcategory: 'corsicamon',
      slug: 'evolving-castagnu-without-spilling-your-kvass',
    }),
  <LazyCastagnuStroll />,
);

export const { generateMetadata } = own;
export default own.Page;
