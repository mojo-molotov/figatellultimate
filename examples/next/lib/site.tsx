/**
 * React UI site composition root: binds `APPEARANCE`, MDX rendering/shortcodes, search labels, header and footer over
 * `siteCore` via `createNextSite`. Stays free of blog and section-batch client code so `splitRoutes: true` keeps every
 * route's client bundle isolated.
 */
import { MDXContent } from '@content-collections/mdx/react';
import { createNextSite } from '@figatellultimate/next16/kit';
import { BackToTop } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { lazyMdxComponents } from '#figatellultimate/mdx';
import { findPageByUrl } from '#figatellultimate/pages';
import { urlOf } from '#figatellultimate/urls';

import { CallToAction } from '../components/content/call-to-action';
import { Corsicamon } from '../components/content/corsicamon';
import { StylingReference } from '../components/content/styling-reference';
import { TailwindDemo } from '../components/content/tailwind-demo';
import { GitHubIcon } from '../components/layout/github-icon';
import { APPEARANCE, REPOSITORY_URL } from '../site';
import { siteCore } from './routes';

async function FooterBackToTop(): Promise<ReactNode> {
  const t = await getTranslations('ui.footer');

  return <BackToTop variant="inline" inlineVisibility="reveal" className="footer-back-to-top" label={t('backToTop')} />;
}

/** Bound React site kit shared by every page and layout route of the example app. */
export const siteKit = createNextSite(siteCore, {
  appearance: APPEARANCE,
  toc: { maxDepth: 4 },
  mdx: {
    render: (code, components) => <MDXContent code={code} components={components} />,
    components: { CallToAction, Corsicamon, StylingReference, TailwindDemo },
    lazyComponents: lazyMdxComponents,
  },
  search: {
    collections: (t) => ({ pages: t('ui.collections.pages'), blog: t('ui.collections.blog') }),
  },
  header: {
    end: (
      <a data-slot="navbar-link" href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
        <GitHubIcon size={18} />
        <span>GitHub</span>
      </a>
    ),
  },
  footer: {
    end: (
      <>
        <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <GitHubIcon size={20} />
        </a>
        <FooterBackToTop />
      </>
    ),
    extraLinks: async (locale) => {
      const archive = await findPageByUrl(urlOf(locale, ['archive']));

      return archive === undefined ? [] : [{ url: archive.url, label: archive.data.title }];
    },
  },
});
