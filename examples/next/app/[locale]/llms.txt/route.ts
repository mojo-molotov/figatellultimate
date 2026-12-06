/** The site's `llms.txt`, one per locale (https://llmstxt.org): its exposed pages, linked by their Markdown. */
import { llmsTxtRoute } from '@figatellultimate/next16/routes';
import { getTranslations } from 'next-intl/server';

import { locales } from '#figatellultimate/locales';

import { exposedPagesOf } from '../../../lib/llms';
import { site } from '../../../site';

// One per locale, prerendered: `/llms.txt` (the proxy serves the default locale's) and `/en/llms.txt`.
export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = llmsTxtRoute({
  locales,
  pagesOf: exposedPagesOf,
  site,
  forLocale: async (locale) => {
    const t = await getTranslations({ locale });

    return { summary: t('ui.llms.summary'), sectionTitle: t('ui.llms.docs') };
  },
});
