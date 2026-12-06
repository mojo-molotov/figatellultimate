/** The site's `llms-full.txt`, one per locale: every exposed page's Markdown in one file, an extra to llms.txt. */
import { llmsFullRoute } from '@figatellultimate/next16/routes';
import { getTranslations } from 'next-intl/server';

import { locales } from '#figatellultimate/locales';

import { exposedPagesOf } from '../../../lib/llms';
import { site } from '../../../site';

// One per locale, prerendered, beside its `llms.txt`: `/llms-full.txt` and `/en/llms-full.txt`.
export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = llmsFullRoute({
  locales,
  pagesOf: exposedPagesOf,
  site,
  forLocale: async (locale) => {
    const t = await getTranslations({ locale });

    return { summary: t('ui.llms.summary') };
  },
});
