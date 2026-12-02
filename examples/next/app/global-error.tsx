'use client';

/**
 * Root error boundary catching failures in `app/[locale]/layout.tsx` itself: renders a self-contained HTML shell
 * with retry and home recovery links.
 */
import type { ReactNode } from 'react';

/**
 * Root runtime error boundary.
 *
 * @param props - The thrown error and Next.js's reset callback.
 * @returns A self-contained HTML recovery document.
 */
export default function GlobalError({
  reset,
}: {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}): ReactNode {
  return (
    <html lang="fr">
      <body>
        <main id="content" data-page="error">
          <h1>Une erreur est survenue</h1>
          <p>Impossible d’afficher le site pour le moment.</p>
          <p>
            <button type="button" onClick={reset}>
              Réessayer
            </button>{' '}
            <a href="/">Retour à l’accueil</a>
          </p>
        </main>
      </body>
    </html>
  );
}
