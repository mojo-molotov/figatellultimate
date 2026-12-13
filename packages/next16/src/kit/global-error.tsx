'use client';

/**
 * Root error boundary shell (`NextGlobalError`) for Next.js `app/global-error.tsx`: catches failures in the root
 * layout itself where no theme or `NextIntlClientProvider` is mounted, rendering a self-contained HTML recovery
 * document with retry and home links.
 */
import type { ReactNode } from 'react';

/** Plain localized texts shown by `NextGlobalError` (no i18n provider is mounted when the root layout fails). */
export interface NextGlobalErrorLabels {
  /** Heading (e.g. `'Something went wrong'`). */
  readonly title: string;
  /** Short explanation (e.g. `'The site cannot be shown right now.'`). */
  readonly text: string;
  /** Retry button label (e.g. `'Try again'`). */
  readonly retry: string;
  /** Home link label (e.g. `'Back to the home page'`). */
  readonly home: string;
}

/** Props of `NextGlobalError`. */
export interface NextGlobalErrorProps {
  /** HTML `lang` attribute of the fallback document (e.g. the site's default locale `'fr'`). */
  readonly lang: string;
  /** Optional text direction (`'ltr'` or `'rtl'`). */
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /** Home link destination (default `'/'`). */
  readonly homeHref?: string | undefined;
  /** Plain localized labels for the recovery UI. */
  readonly labels: NextGlobalErrorLabels;
  /** Error passed by Next.js `global-error.tsx`. */
  readonly error?: (Error & { readonly digest?: string }) | undefined;
  /** Reset callback passed by Next.js `global-error.tsx`. */
  readonly reset: () => void;
}

/**
 * Renders the self-contained root HTML fallback document for Next.js `app/global-error.tsx`.
 *
 * @param props - Document `lang`, localized `labels`, optional `dir`/`homeHref`, and Next.js's `reset` callback.
 * @returns A minimal `<html><body><main id="content" data-page="error">…</main></body></html>` recovery shell.
 *
 * @example
 * export default function GlobalError({ reset }: { readonly reset: () => void }) {
 *   return <NextGlobalError lang="en" reset={reset} labels={{ title: 'Error', text: 'Unavailable.', retry: 'Retry', home: 'Home' }} />;
 * }
 */
export function NextGlobalError({ lang, dir, homeHref = '/', labels, reset }: NextGlobalErrorProps): ReactNode {
  return (
    <html lang={lang} dir={dir}>
      <body>
        <main id="content" data-page="error">
          <h1>{labels.title}</h1>
          <p>{labels.text}</p>
          <p>
            <button type="button" onClick={reset}>
              {labels.retry}
            </button>{' '}
            <a href={homeHref}>{labels.home}</a>
          </p>
        </main>
      </body>
    </html>
  );
}
