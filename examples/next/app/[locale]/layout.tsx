/** The root layout of each locale: styles, theme/appearance scripts, effects, footer, and Vercel telemetry. */
import { NextLocaleDocument } from '@figatellultimate/next16-kit';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { localeInfo, locales } from '#figatellultimate/locales';
import { urlOf } from '#figatellultimate/urls';

import { SiteFooter } from '../../components/layout/site-footer';
import { routing } from '../../i18n/routing';
import { APPEARANCE } from '../../site';

// The minimal design system, the effects' mechanics, the themes' shared layout, the default theme and the Tailwind v4
// token bridge; non-default themes (`/themes/<name>.css`) load lazily on hover/click or before first paint (`APPEARANCE`).
import '../globals.css';

// One root layout per declared locale, prerendered. Unknown params are let through so unknown URLs reach their
// locale's 404 (`not-found.tsx`); an undeclared locale is still a 404, below.
export const dynamicParams = true;

export function generateStaticParams(): { locale: string }[] {
  return locales.map((locale) => ({ locale }));
}

/** Root layout wrapping each locale's prerendered routes in `NextLocaleDocument`. */
export default async function LocaleLayout(props: LayoutProps<'/[locale]'>): Promise<ReactNode> {
  const { locale } = await props.params;

  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale });

  return (
    <NextLocaleDocument
      locale={locale}
      dir={localeInfo[locale].dir}
      appearance={APPEARANCE}
      skipLabel={t('ui.skip')}
      feedUrl={urlOf(locale, ['feed.xml'])}
      ardUrl="/.well-known/ard.json"
      footer={<SiteFooter locale={locale} />}
      bodyEnd={
        <>
          <SpeedInsights />
          <Analytics />
        </>
      }
    >
      {props.children}
    </NextLocaleDocument>
  );
}
