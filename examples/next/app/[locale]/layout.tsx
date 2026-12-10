/** The root layout of each locale: styles, theme/appearance scripts, effects, footer, and Vercel telemetry. */
import { BackToTop } from '@figatellultimate/ui';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { siteKit } from '../../lib/site';

// The minimal design system, the effects' mechanics, the themes' shared layout, the default theme and the Tailwind v4
// token bridge; non-default themes (`/themes/<name>.css`) load lazily on hover/click or before first paint.
import '../globals.css';

export const dynamicParams = true;

export const generateStaticParams = siteKit.generateLocaleStaticParams;

/** Root layout delegating `<html lang dir>`, first-paint scripts, `ThemeProvider`, `NextUiProvider` and footer to `siteKit`. */
export default async function LocaleLayout(props: LayoutProps<'/[locale]'>): Promise<ReactNode> {
  const t = await getTranslations('ui');

  return siteKit.LocaleLayout({
    params: props.params,
    bodyEnd: (
      <>
        <BackToTop label={t('backToTop')} footerId="figatellultimate-site-footer" />
        <SpeedInsights />
        <Analytics />
      </>
    ),
    children: props.children,
  });
}
