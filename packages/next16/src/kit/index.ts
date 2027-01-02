/**
 * `@figatellultimate/next16/kit`: opinionated Next.js 16 turnkey blocks and composition roots (`createNextSite`)
 * composing the design system, themes, effects, Next.js adapters, entry pages and layout shells.
 */
export {
  createNextSite,
  type BoundEntryPageProps,
  type BoundLocaleLayoutProps,
  type BoundSiteHeaderProps,
  type CreateNextSiteOptions,
  type CustomPalette,
  type NextSiteAppearance,
  type NextSiteEntry,
  type NextSiteFoundEntry,
  type NextSiteKit,
  type NextSiteLookupResult,
  type NextSiteSearchFilter,
  type OwnFeed,
  type SiteLocaleMeta,
  type SitePaletteEntry,
  type SiteStaticLabelKey,
  type SiteTranslator,
} from './create-site.js';
export type { FeedTerms } from '../feed-posts.js';
export { NextEntryPage, type NextEntryHeaderContext, type NextEntryPageProps } from './entry-page.js';
export {
  NextErrorPage,
  type NextErrorContextValue,
  type NextErrorLabels,
  type NextErrorPageProps,
} from './error-page.js';
export { NextGlobalError, type NextGlobalErrorLabels, type NextGlobalErrorProps } from './global-error.js';
export { NextLocaleDocument, type NextLocaleDocumentProps } from './locale-document.js';
export { NextPostCard, type NextPostCardProps } from './post-card.js';
export { NextSectionList, type NextSectionListProps } from './section-list.js';
export { NextSectionPages, type NextSectionPagesProps } from './section-pages.js';
export { NextSiteFooter, type NextSiteFooterLink, type NextSiteFooterProps } from './site-footer.js';
export {
  NextSiteShell,
  type MainAttributes,
  type NextSiteShellArticle,
  type NextSiteShellProps,
} from './site-shell.js';
export { NextUiProvider, type NextUiProviderProps } from './ui-provider.js';
