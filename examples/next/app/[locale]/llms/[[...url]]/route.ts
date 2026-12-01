/**
 * Each exposed page's Markdown, prerendered: what llms.txt links. The proxy serves it at the page's URL with `.md`
 * appended (`/docs/cli.md`, `/en/docs/cli.md`); this route's own path is never linked.
 */
import { llmsMarkdownRoute } from '@figatellultimate/next16/routes';

import { locales } from '#figatellultimate/locales';
import { mountedUrls, segmentsOf, urlOf } from '#figatellultimate/urls';

import { exposedMarkdownOf } from '../../../../lib/llms';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = llmsMarkdownRoute({
  locales,
  urls: mountedUrls,
  segmentsOf,
  urlOf,
  read: exposedMarkdownOf,
});
