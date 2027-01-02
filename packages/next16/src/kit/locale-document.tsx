/**
 * Turnkey root locale document for Next.js 16 (`app/[locale]/layout.tsx`): encapsulates `<html lang dir>`, first-paint
 * TOC, archive view and appearance scripts, RSS/ARD discovery links, `<SkipLink>`, `@wrksz/themes`'s `ThemeProvider`,
 * `<NextUiProvider>`, desktop `<Effects>`, and `<BatchPaginationPreload>`.
 */
import { Effects } from '@figatellultimate/visual-effects';
import { BatchPaginationPreload } from '@figatellultimate/facets/react';
import { POSTS_SELECTION } from '@figatellultimate/site/blog';
import type { SitePalette, SiteTheme } from '@figatellultimate/themes';
import { SkipLink } from '@figatellultimate/ui';
import {
  archiveViewScript,
  filteredListingScript,
  siteAppearanceScript,
  THEME_STORAGE_KEY,
  tocScript,
  type SiteAppearance,
} from '@figatellultimate/ui/scripts';
import { ThemeProvider } from '@wrksz/themes/next';
import type { ReactNode } from 'react';

import type { NextErrorContextValue } from './error-page.js';
import { NextUiProvider } from './ui-provider.js';

/** Props of `NextLocaleDocument`. */
export interface NextLocaleDocumentProps<P extends string = SitePalette> {
  /** Active locale code for `<html lang>`. */
  readonly locale: string;
  /** Writing direction for `<html dir>`. */
  readonly dir: 'ltr' | 'rtl';
  /** Appearance configuration injected before first paint by `siteAppearanceScript`. */
  readonly appearance: SiteAppearance<SiteTheme, P>;
  /** Accessible label for the keyboard `<SkipLink>`. */
  readonly skipLabel: string;
  /** Optional RSS feed URL emitted as `<link rel="alternate" type="application/rss+xml">`. */
  readonly feedUrl?: string | undefined;
  /** Optional ARD manifest URL emitted as `<link rel="ard">`. */
  readonly ardUrl?: string | undefined;
  /** Optional extra elements appended inside `<head>`. */
  readonly head?: ReactNode;
  /** Optional site footer rendered below the app content inside `ThemeProvider`. */
  readonly footer?: ReactNode;
  /** Mount desktop cursor/sparkle `<Effects />` (defaults to `true`). */
  readonly effects?: boolean | undefined;
  /** Mount `<BatchPaginationPreload />` on desktop idle (defaults to `true`). */
  readonly preloadBatchPagination?: boolean | undefined;
  /** Optional trailing elements inside `<body>` (e.g. analytics scripts). */
  readonly bodyEnd?: ReactNode;
  /**
   * The server-translated error labels and home URL `<NextErrorPage>` reads: required, since an error page renders
   * only when an error happens, where no build would have seen them missing.
   */
  readonly error: NextErrorContextValue;
  readonly children: ReactNode;
}

/**
 * Complete `<html lang dir>` document shell for a localized Next.js 16 root layout.
 *
 * @param props - Locale, direction, appearance config, skip label, discovery links, footer and children.
 * @returns The full `<html>` document tree.
 *
 * @example
 * <NextLocaleDocument locale={locale} dir={dir} appearance={APPEARANCE} skipLabel={t('ui.skip')}>
 *   {children}
 * </NextLocaleDocument>
 */
export function NextLocaleDocument<P extends string = SitePalette>({
  locale,
  dir,
  appearance,
  skipLabel,
  feedUrl,
  ardUrl,
  head,
  footer,
  effects = true,
  preloadBatchPagination = true,
  bodyEnd,
  error,
  children,
}: NextLocaleDocumentProps<P>): ReactNode {
  const defaultPalette = appearance.palettes[0];

  const rawDefaultSheet =
    defaultPalette !== undefined &&
    appearance.paletteStylesheets !== undefined &&
    Object.hasOwn(appearance.paletteStylesheets, defaultPalette)
      ? appearance.paletteStylesheets[defaultPalette]
      : undefined;

  const defaultPaletteSheet =
    typeof rawDefaultSheet === 'string' && rawDefaultSheet !== '' ? rawDefaultSheet : undefined;

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: tocScript() }} />
        <script dangerouslySetInnerHTML={{ __html: archiveViewScript() }} />
        <script dangerouslySetInnerHTML={{ __html: filteredListingScript(undefined, POSTS_SELECTION) }} />
        {defaultPalette === undefined || defaultPaletteSheet === undefined ? null : (
          <link rel="stylesheet" href={defaultPaletteSheet} data-site-theme-sheet={`palette-${defaultPalette}`} />
        )}
        {/* nosemgrep: react-dangerouslysetinnerhtml -- the script escapes what it is given (`scripts.test.ts`) */}
        <script dangerouslySetInnerHTML={{ __html: siteAppearanceScript(appearance) }} />
        {feedUrl === undefined ? null : <link rel="alternate" type="application/rss+xml" href={feedUrl} />}
        {ardUrl === undefined ? null : <link rel="ard" href={ardUrl} />}
        {head}
      </head>
      <body>
        <SkipLink label={skipLabel} />
        <ThemeProvider attribute="data-theme" storageKey={THEME_STORAGE_KEY} enableSystem disableTransitionOnChange>
          <NextUiProvider error={error}>{children}</NextUiProvider>
          {footer}
          {effects ? <Effects /> : null}
          {preloadBatchPagination ? <BatchPaginationPreload /> : null}
        </ThemeProvider>
        {bodyEnd}
      </body>
    </html>
  );
}
