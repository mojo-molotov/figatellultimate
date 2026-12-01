/** The JSON-LD of a page (`StructuredDataScript` of `@figatellultimate/ui`), and its breadcrumb's. */
import { breadcrumbListOf, breadcrumbOf, type StructuredData } from '@figatellultimate/site';
import { StructuredDataScript } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';

import type { Locale } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';

import { site } from '../site';

export { StructuredDataScript };

/** A page's `BreadcrumbList`: the same steps as its visible breadcrumb, labels translated. */
export async function breadcrumbDataOf(locale: Locale, url: string, title?: string): Promise<StructuredData> {
  const t = await getTranslations({ locale });
  const crumbs = breadcrumbOf(navigationOf(locale), url, title).map((crumb) => ({
    label: crumb.message ? t(crumb.label) : crumb.label,
    url: crumb.url,
  }));

  return breadcrumbListOf(crumbs, site);
}
