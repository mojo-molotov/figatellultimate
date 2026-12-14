'use client';

/**
 * Localized runtime error boundary page (`NextErrorPage`) and its lightweight context (`NextErrorProvider`), populated
 * server-side by `NextLocaleDocument` / `siteKit.LocaleLayout` so `app/[locale]/error.tsx` uses the app's i18n
 * messages without shipping any locale catalog or hardcoded copy to the client bundle.
 *
 * Key design decision: the page never fails on its own. An error page renders only when an error happens, so no build
 * ever renders it, and a missing label would only show in production, at the worst moment. `NextLocaleDocument`
 * requires its labels by type. Rendered without them anyway (outside that document), it hands the error it caught to
 * the next boundary up (`global-error.tsx`, which Next always has) instead of raising one of its own.
 *
 * Invariants, checked by `error-page.test.tsx`:
 *     - The page with its labels, from the document or its props.
 *     - Without them, the caught error handed on unchanged, never another one.
 */
import { createContext, useContext, type ReactNode } from 'react';

import { NextLink } from './next-interop.js';

/** Translated labels displayed by `NextErrorPage`. */
export interface NextErrorLabels {
  /** Heading shown on the error page (e.g. `"Something went wrong"`). */
  readonly title: string;
  /** Short explanatory copy below the heading. */
  readonly text: string;
  /** Label of the retry button invoking Next.js's `reset()`. */
  readonly retry: string;
  /** Label of the link returning to the locale's home page. */
  readonly home: string;
}

/** Server-provided error boundary context for the active locale. */
export interface NextErrorContextValue {
  /** Translated labels for the active locale. */
  readonly labels: NextErrorLabels;
  /** Home page URL of the active locale (e.g. `'/'` or `'/en'`). */
  readonly homeUrl: string;
}

const ErrorContext = createContext<NextErrorContextValue | null>(null);

/**
 * Provides the active locale's translated error labels and home URL to `<NextErrorPage>` inside `app/[locale]/error.tsx`.
 *
 * @param props - The locale's error context value and wrapped children.
 * @returns The children wrapped in `ErrorContext`.
 */
export function NextErrorProvider({
  value,
  children,
}: {
  readonly value: NextErrorContextValue;
  readonly children: ReactNode;
}): ReactNode {
  return <ErrorContext value={value}>{children}</ErrorContext>;
}

/** Props of `NextErrorPage` (directly compatible with Next.js App Router's `error.tsx` props). */
export interface NextErrorPageProps {
  /** The error caught by Next.js's error boundary. */
  readonly error: Error & { readonly digest?: string };
  /** Next.js callback attempting to re-render the failed route segment. */
  readonly reset: () => void;
  /** Optional explicit labels overriding `NextLocaleDocument`'s context. */
  readonly labels?: NextErrorLabels | undefined;
  /** Optional explicit home URL overriding `NextLocaleDocument`'s context. */
  readonly homeUrl?: string | undefined;
}

/**
 * Localized runtime error boundary view matching the site's 404 layout and design system controls. Reads its translated
 * labels and home URL from `NextUiProvider` / `NextLocaleDocument` unless explicitly passed as props.
 *
 * @param props - Next.js's `error` and `reset` props, plus optional explicit `labels` and `homeUrl`.
 * @returns An accessible `<main id="content" data-page="error">` recovery view with retry and home controls.
 * @throws The `error` it was given, unchanged, when no labels reach it: the next boundary up shows it instead.
 *
 * @example
 * 'use client';
 * import { NextErrorPage, type NextErrorPageProps } from '@figatellultimate/next16/kit';
 * export default function LocaleError(props: NextErrorPageProps) {
 *   return <NextErrorPage {...props} />;
 * }
 */
export function NextErrorPage({
  error,
  reset,
  labels: explicitLabels,
  homeUrl: explicitHomeUrl,
}: NextErrorPageProps): ReactNode {
  const context = useContext(ErrorContext);
  const labels = explicitLabels ?? context?.labels;
  const homeUrl = explicitHomeUrl ?? context?.homeUrl;

  // No labels: this boundary cannot speak, the next one up (`global-error.tsx`) shows the very error it caught.
  if (labels === undefined || homeUrl === undefined) throw error;

  return (
    <main id="content" data-page="error">
      <h1>{labels.title}</h1>
      <p>{labels.text}</p>
      <div data-slot="error-actions">
        <button type="button" data-slot="error-retry" onClick={reset}>
          {labels.retry}
        </button>
        <NextLink href={homeUrl} data-slot="error-home">
          {labels.home}
        </NextLink>
      </div>
    </main>
  );
}
