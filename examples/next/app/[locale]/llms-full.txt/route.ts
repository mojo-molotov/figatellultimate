/** The site's `llms-full.txt`, one per locale: every exposed page's Markdown in one file, an extra to llms.txt. */
import { CONTENT_TYPES, localeTextRoute } from '@figatellultimate/next16/routes';
import { llmsFullOf, markdownUrlOf } from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';

import { locales } from '#figatellultimate/locales';

import { exposedPagesOf } from '../../../lib/llms';
import { site } from '../../../site';

// One per locale, prerendered, beside its `llms.txt`: `/llms-full.txt` and `/en/llms-full.txt`.
export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = localeTextRoute({
  locales,
  contentType: CONTENT_TYPES.text,
  build: async (locale) => {
    const t = await getTranslations({ locale });
    const pages = await exposedPagesOf(locale);

    return llmsFullOf({
      title: site.name ?? site.origin,
      summary: t('ui.llms.summary'),
      pages: pages.map((page) => ({ url: markdownUrlOf(page.url), markdown: page.markdown })),
      site,
    });
  },
});
