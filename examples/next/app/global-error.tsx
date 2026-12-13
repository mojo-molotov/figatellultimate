'use client';

/**
 * Root error boundary catching failures in `app/[locale]/layout.tsx` itself: renders a self-contained HTML shell
 * with retry and home recovery links.
 */
import { NextGlobalError } from '@figatellultimate/next16/kit';
import type { ReactNode } from 'react';

const LABELS = {
  title: 'Une erreur est survenue',
  text: 'Impossible d’afficher le site pour le moment.',
  retry: 'Réessayer',
  home: 'Retour à l’accueil',
} as const;

/**
 * Root runtime error boundary.
 *
 * @param props - The thrown error and Next.js's reset callback.
 * @returns A self-contained HTML recovery document.
 */
export default function GlobalError({
  error,
  reset,
}: {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}): ReactNode {
  return <NextGlobalError lang="fr" error={error} reset={reset} labels={LABELS} />;
}
