import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { NextGlobalError } from '../global-error.js';

describe('NextGlobalError', () => {
  it('renders a self-contained root HTML recovery document with retry button and home link', () => {
    const html = renderToStaticMarkup(
      <NextGlobalError
        lang="fr"
        dir="ltr"
        homeHref="/fr"
        reset={() => undefined}
        labels={{
          title: 'Une erreur est survenue',
          text: 'Impossible d’afficher le site.',
          retry: 'Réessayer',
          home: 'Retour à l’accueil',
        }}
      />,
    );

    expect(html).toContain('<html lang="fr" dir="ltr">');
    expect(html).toContain('<main id="content" data-page="error">');
    expect(html).toContain('<h1>Une erreur est survenue</h1>');
    expect(html).toContain('<button type="button">Réessayer</button>');
    expect(html).toContain('<a href="/fr">Retour à l’accueil</a>');
  });
});
