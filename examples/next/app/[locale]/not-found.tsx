/**
 * The 404 of each locale: an unknown URL gets a page of the site, in its language, with the navigation, the theme and
 * the footer, titled like every page (`Page introuvable · Figatellultimate`), and a link to the locale's home, over
 * a faint, vignetted cover faded in, in the dark theme only (`SiteBackdrop`).
 */
import { SiteBackdrop } from '@figatellultimate/next16/images';
import { NextSiteShell } from '@figatellultimate/next16-kit';
import { formatTitle } from '@figatellultimate/site';
import { hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { defaultLocale } from '#figatellultimate/locales';
import { urlOf } from '#figatellultimate/urls';

import { SiteHeader } from '../../components/layout/site-header';
import { routing } from '../../i18n/routing';
import { site } from '../../site';

/** The page an unknown URL of a locale gets. */
export default async function NotFound(): Promise<ReactNode> {
  const requested = await getLocale();
  const locale = hasLocale(routing.locales, requested) ? requested : defaultLocale;
  const t = await getTranslations({ locale });
  const home = urlOf(locale, []);
  const title = t('ui.notFound.title');

  return (
    <NextSiteShell
      site={site}
      url=""
      header={<SiteHeader locale={locale} url="" translates={home} breadcrumb={false} />}
      head={<title>{formatTitle(title, site)}</title>}
      main={{ 'data-page': 'not-found' }}
    >
      <h1>{title}</h1>
      <p>{t('ui.notFound.text')}</p>
      <p>
        <NextLink href={home}>{t('ui.notFound.home')}</NextLink>
      </p>
      <SiteBackdrop src="/covers/placeholder-151.jpeg" />
    </NextSiteShell>
  );
}
