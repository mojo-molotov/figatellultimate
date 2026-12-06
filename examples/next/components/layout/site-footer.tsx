/** The footer of every page, delegating layout, reveal effect and navigation links to `NextSiteFooter`. */
import { NextSiteFooter } from '@figatellultimate/next16-kit';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { Locale } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';
import { findPageByUrl } from '#figatellultimate/pages';
import { urlOf } from '#figatellultimate/urls';

import { REPOSITORY_URL, site } from '../../site';
import { GitHubIcon } from './github-icon';

/** Footer with top-level navigation links, archive link, localized signature and repository link. */
export async function SiteFooter({ locale }: { readonly locale: Locale }): Promise<ReactNode> {
  const [t, archive] = await Promise.all([getTranslations({ locale }), findPageByUrl(urlOf(locale, ['archive']))]);

  return (
    <NextSiteFooter
      navigation={navigationOf(locale)}
      translate={(key) => t(key)}
      navLabel={t('ui.footer.nav')}
      siteName={site.name}
      madeLabel={t('ui.footer.made')}
      loveLabel={t('ui.footer.love')}
      extraLinks={archive === undefined ? [] : [{ url: archive.url, label: archive.data.title }]}
      end={
        <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <GitHubIcon size={20} />
        </a>
      }
    />
  );
}
