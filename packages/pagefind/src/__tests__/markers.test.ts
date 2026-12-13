import { describe, expect, it } from 'vitest';

import { withMarkers } from '../markers.js';

describe('withMarkers', () => {
  // The sort key as written, escaped; a backtick is a diacritic (the grave accent), left out as every accent.
  it.each([
    ['$$', '$$'],
    ['$&', '$&amp;'],
    ['$`', '$'],
    ["$'", "$'"],
  ])('keeps %s in a title as written: a replacement string reads it as a pattern', (pattern, key) => {
    const html = withMarkers({
      url: '/prix',
      locale: 'fr',
      collection: 'blog',
      html: '<html><body><main data-pagefind-body>Prix</main></body></html>',
      sort: { title: `Prix ${pattern} fin` },
    });

    expect(html).toContain(`data-pagefind-sort="title:prix ${key} fin"`);
    // The markers once, before the body's end, the rest of the page untouched.
    expect(html.match(/<\/body>/g)).toHaveLength(1);
    expect(html.endsWith('</span></body></html>')).toBe(true);
  });

  it('inserts markers cleanly before </body> even when HTML contains Unicode İ (U+0130)', () => {
    const html = withMarkers({
      url: '/istanbul',
      locale: 'tr',
      collection: 'blog',
      html: '<html><body><main data-pagefind-body>İstanbul — İzmir</main></body></html>',
      sort: { title: 'İstanbul' },
    });

    expect(html.match(/<\/body>/g)).toHaveLength(1);
    expect(html.endsWith('</span></body></html>')).toBe(true);
  });

  it('emits data-pagefind-filter="scope:<name>" markers for each declared search scope', () => {
    const html = withMarkers({
      url: '/docs/search',
      locale: 'fr',
      collection: 'pages',
      scopes: ['docs', 'guides'],
      html: '<html><body><main data-pagefind-body>Recherche</main></body></html>',
    });

    expect(html).toContain('data-pagefind-filter="collection:pages"');
    expect(html).toContain('data-pagefind-filter="scope:docs"');
    expect(html).toContain('data-pagefind-filter="scope:guides"');
  });
});
