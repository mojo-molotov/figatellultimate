/**
 * Turnkey site footer revealed from under the page (`<Reveal>`), building its top-level navigation links from the
 * generated navigation tree, with the home page first, plus optional extra links (e.g. an archive page).
 */
import { BackToTop } from '@figatellultimate/ui';
import { Hearts, Reveal } from '@figatellultimate/visual-effects';
import type { NavigationNode } from '@figatellultimate/site';
import type { ReactNode } from 'react';

import { NextLink } from './next-interop.js';

/** DOM id of the revealed site footer, shared with floating `<BackToTop footerId={SITE_FOOTER_ID} />`. */
export const SITE_FOOTER_ID = 'figatellultimate-site-footer';

/** Extra link appended to the footer's navigation list. */
export interface NextSiteFooterLink {
  readonly url: string;
  readonly label: string;
}

/** Props of `NextSiteFooter`. */
export interface NextSiteFooterProps<K extends string = string> {
  /** Locale's navigation tree (`navigationOf(locale)`). */
  readonly navigation: readonly NavigationNode<K>[];
  /** Translates section label message keys in `navigation`. */
  readonly translate: (key: K) => string;
  /** Accessible label for the footer `<nav>` landmark. */
  readonly navLabel: string;
  /** Site name printed in the footer signature (e.g. `site.name`). */
  readonly siteName?: string | undefined;
  /** Translated "Made with" text preceding `<Hearts />`. */
  readonly madeLabel: string;
  /** Accessible label for `<Hearts />`. */
  readonly loveLabel: string;
  /** Optional extra links appended after the navigation's top-level entries (e.g. an archive link). */
  readonly extraLinks?: readonly NextSiteFooterLink[] | undefined;
  /** Optional trailing content (e.g. a repository icon link). */
  readonly end?: ReactNode;
  /** Optional localized label for an inline reveal `<BackToTop>` button placed beside `end`. */
  readonly backToTopLabel?: string | undefined;
}

/**
 * Renders the revealed site footer with top-level navigation links, signature and optional trailing slot.
 *
 * @param props - Navigation tree, translator, localized footer labels, optional extra links and trailing slot.
 * @returns The `<Reveal>`-wrapped `<footer>`.
 *
 * @example
 * <NextSiteFooter
 *   navigation={navigationOf(locale)}
 *   translate={t}
 *   navLabel={t('ui.footer.nav')}
 *   siteName="Demo"
 *   madeLabel={t('ui.footer.made')}
 *   loveLabel={t('ui.footer.love')}
 * />
 */
export function NextSiteFooter<K extends string = string>({
  navigation,
  translate,
  navLabel,
  siteName,
  madeLabel,
  loveLabel,
  extraLinks = [],
  end,
  backToTopLabel,
}: NextSiteFooterProps<K>): ReactNode {
  const home = navigation.find((node) => node.kind === 'entry' && node.key === '');

  const links: readonly NextSiteFooterLink[] = [
    ...(home?.kind === 'entry' ? [{ url: home.url, label: home.title }] : []),
    ...navigation.flatMap((node) =>
      node.kind === 'section' && node.url !== undefined ? [{ url: node.url, label: translate(node.label) }] : [],
    ),
    ...navigation.flatMap((node) =>
      node.kind === 'entry' && node !== home ? [{ url: node.url, label: node.title }] : [],
    ),
    ...extraLinks,
  ];

  return (
    <Reveal id={SITE_FOOTER_ID}>
      <footer data-slot="site-footer" data-pagefind-ignore="all">
        <nav aria-label={navLabel}>
          <ul data-slot="site-footer-links">
            {links.map((link) => (
              <li key={link.url}>
                <NextLink href={link.url}>{link.label}</NextLink>
              </li>
            ))}
          </ul>
        </nav>
        <p data-slot="site-footer-signature">
          {siteName === undefined ? null : `${siteName} · `}
          {madeLabel} <Hearts label={loveLabel} />
        </p>
        {end === undefined && backToTopLabel === undefined ? null : (
          <div data-slot="site-footer-repo">
            {end}
            {backToTopLabel === undefined ? null : (
              <BackToTop variant="inline" inlineVisibility="reveal" label={backToTopLabel} />
            )}
          </div>
        )}
      </footer>
    </Reveal>
  );
}
