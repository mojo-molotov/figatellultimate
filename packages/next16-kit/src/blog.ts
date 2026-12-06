/**
 * `@figatellultimate/next16-kit/blog`: turnkey Next.js 16 blog composition factory (`createNextBlog`), interactive
 * listings, server folder/author/series pages and post chrome.
 */
export {
  BLOG_CARD_PRIORITY,
  NextAuthorPage,
  NextBlogFolderPage,
  NextSeriesPage,
  renderBlogCards,
  type NextAuthorPageProps,
  type NextBlogFolderPageProps,
  type NextSeriesPageProps,
  type NextSeriesPartItem,
} from './blog-pages.js';
export {
  NextPostFooter,
  NextPostMeta,
  NextPostSeries,
  NextPostSeriesPager,
  type NextPostFooterProps,
  type NextPostMetaProps,
  type NextPostSeriesPagerProps,
  type NextPostSeriesProps,
} from './blog-post.js';
export {
  NextBlogFolderSections,
  NextBlogPosts,
  type NextBlogFolderSectionsProps,
  type NextBlogPostsProps,
} from './blog-views.js';
export {
  createNextBlog,
  type BlogStaticLabelKey,
  type BlogTranslator,
  type NextAuthorTermPage,
  type NextBlogFolder,
  type NextBlogKit,
  type NextBlogPost,
  type NextSeriesTermPage,
} from './create-blog.js';
