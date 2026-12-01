/** The site's `llms.txt`, one per locale (https://llmstxt.org): its exposed pages, linked by their Markdown. */
import { CONTENT_TYPES, localeTextRoute } from '@figatellultimate/next16/routes';
import { llmsTxtOf, markdownUrlOf } from '@figatellultimate/site';
import { getTranslations } from 'next-intl/server';

import { locales } from '#figatellultimate/locales';

import { exposedPagesOf } from '../../../lib/llms';
import { site } from '../../../site';

// One per locale, prerendered: `/llms.txt` (the proxy serves the default locale's) and `/en/llms.txt`.
export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = localeTextRoute({
  locales,
  contentType: CONTENT_TYPES.text,
  build: async (locale) => {
    const t = await getTranslations({ locale });
    const pages = await exposedPagesOf(locale);

    return llmsTxtOf({
      title: site.name ?? site.origin,
      summary: t('ui.llms.summary'),
      sections: [
        {
          title: t('ui.llms.docs'),
          links: pages.map((page) => ({ title: page.title, url: markdownUrlOf(page.url), notes: page.description })),
        },
      ],
      site,
    });
  },
});
