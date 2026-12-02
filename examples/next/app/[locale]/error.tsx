'use client';

/**
 * Localized error boundary inside `app/[locale]/layout.tsx`: catches runtime errors in any route segment of a locale
 * while keeping the site's shell, theme, and footer intact.
 */
import NextLink from 'next/link';
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';

import { defaultLocale, isLocale, type Locale } from '#figatellultimate/locales';

const COPY: Readonly<
  Record<Locale, { readonly title: string; readonly text: string; readonly retry: string; readonly home: string }>
> = {
  fr: {
    title: 'Une erreur est survenue',
    text: 'Impossible d’afficher cette page pour le moment.',
    retry: 'Réessayer',
    home: 'Retour à l’accueil',
  },
  en: {
    title: 'Something went wrong',
    text: 'This page could not be rendered right now.',
    retry: 'Try again',
    home: 'Back to the home page',
  },
};

/**
 * Locale-scoped runtime error boundary.
 *
 * @param props - The thrown error and Next.js's segment reset callback.
 * @returns An accessible recovery view with retry and home links.
 */
export default function LocaleError({
  reset,
}: {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}): ReactNode {
  const params = useParams();
  const raw = typeof params['locale'] === 'string' ? params['locale'] : defaultLocale;
  const locale: Locale = isLocale(raw) ? raw : defaultLocale;
  const copy = COPY[locale];
  // Built directly from `defaultLocale` rather than importing `#figatellultimate/urls`, which would pull the generated
  // content indexes into every route's client bundle.
  const home = locale === defaultLocale ? '/' : `/${locale}`;

  return (
    <main id="content" data-page="error">
      <h1>{copy.title}</h1>
      <p>{copy.text}</p>
      <p>
        <button type="button" onClick={reset}>
          {copy.retry}
        </button>{' '}
        <NextLink href={home}>{copy.home}</NextLink>
      </p>
    </main>
  );
}
