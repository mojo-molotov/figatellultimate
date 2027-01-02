/**
 * React UI site composition root: binds `APPEARANCE`, MDX rendering/shortcodes, search labels, header and footer over
 * `siteCore` via `createNextSite`. Stays free of blog and section-batch client code so `splitRoutes: true` keeps every
 * route's client bundle isolated.
 */
import { MDXContent } from '@content-collections/mdx/react';
import { createNextSite } from '@figatellultimate/next16/kit';

import { lazyMdxComponents } from '#figatellultimate/mdx';
import { findPageByUrl } from '#figatellultimate/pages';
import { urlOf } from '#figatellultimate/urls';

import { CallToAction } from '../components/content/call-to-action';
import { Corsicamon } from '../components/content/corsicamon';
import { HomeJourney } from '../components/content/home-journey';
import { StylingReference } from '../components/content/styling-reference';
import { TailwindDemo } from '../components/content/tailwind-demo';
import { GitHubIcon } from '../components/layout/github-icon';
import { APPEARANCE, REPOSITORY_URL } from '../site';
import { siteCore } from './routes';

/** Bound React site kit shared by every page and layout route of the example app. */
export const siteKit = createNextSite(siteCore, {
  appearance: {
    ...APPEARANCE,
    palettes: [
      ...APPEARANCE.palettes,
      {
        name: 'bavella',
        label: (t) => t('ui.appearance.bavella'),
        swatches: {
          light: '#f4f7f2',
          dark: '#101913',
          accent: '#1b6637',
          nightAccent: '#72d694',
          bar: '#f4f7f2',
        },
        stylesheet: '/palettes/bavella.css',
      },
    ],
  },
  toc: { maxDepth: 4 },
  backToTop: {
    label: (t) => t('ui.backToTop'),
    footerLabel: (t) => t('ui.footer.backToTop'),
  },
  mdx: {
    render: (code, components) => <MDXContent code={code} components={components} />,
    components: { CallToAction, Corsicamon, HomeJourney, StylingReference, TailwindDemo },
    lazyComponents: lazyMdxComponents,
  },
  search: {
    collections: (t) => ({ pages: t('ui.collections.pages'), blog: t('ui.collections.blog') }),
    filter: {
      label: (t) => t('ui.search.filter'),
      scopes: (t) => [
        { value: 'docs', label: t('ui.llms.docs') },
        { value: 'blog', label: t('ui.collections.blog') },
      ],
    },
    initial: { filter: ['docs'] },
  },
  head: { feedSegment: 'feed.xml', feedCollection: 'blog' },
  header: {
    // The home page's step bar takes the navbar's place once it has scrolled away.
    navbar: ({ locale, url }) => (url === urlOf(locale, []) ? 'page' : undefined),
    end: (
      <a data-slot="navbar-link" href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
        <GitHubIcon size={18} />
        <span>GitHub</span>
      </a>
    ),
  },
  footer: {
    end: (
      <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
        <GitHubIcon size={20} />
      </a>
    ),
    extraLinks: async (locale) => {
      const archive = await findPageByUrl(urlOf(locale, ['archive']));

      return archive === undefined ? [] : [{ url: archive.url, label: archive.data.title }];
    },
  },
});
