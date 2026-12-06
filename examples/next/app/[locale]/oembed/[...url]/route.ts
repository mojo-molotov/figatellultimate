/** Static oEmbed responses for blog posts (`/oembed/blog/<…>`), served via `oembedRoute` of `@figatellultimate/next16`. */
import { oembedRoute } from '@figatellultimate/next16/routes';

import { findBlogPostByUrl } from '#figatellultimate/blog';
import { locales } from '#figatellultimate/locales';
import { mountedUrls, segmentsOf, urlOf } from '#figatellultimate/urls';

import { authorsOf } from '../../../../lib/blog/authors';
import { site } from '../../../../site';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = oembedRoute({
  locales,
  urls: mountedUrls,
  collection: 'blog',
  segmentsOf,
  urlOf,
  find: findBlogPostByUrl,
  titleOf: (entry) => entry.data.title,
  authorsOf: (entry) => authorsOf(entry.terms.authors, entry.locale),
  site,
});
