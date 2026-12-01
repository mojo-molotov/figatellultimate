// @vitest-environment happy-dom
// A list whose chunk fails to load, at the network's edge: its module rejects its import, as a deploy that replaced
// it would.
import { defineFacetedCollection } from '@figatellultimate/facets';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FacetOptions } from '../components/facet-options.js';
import { useFacetedCollection } from '../use-faceted-collection.js';

vi.mock('../components/facet-options-parts.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

const engine = defineFacetedCollection<{ readonly url: string; readonly tags: readonly string[] }>({
  items: [{ url: '/a', tags: ['guide'] }],
  key: (post) => post.url,
  facets: { tags: { values: (post) => post.tags } },
  sorts: { url: (a, b) => (a.url < b.url ? -1 : 1) },
  perPage: 2,
});

function Listing(): ReactNode {
  const binding = useFacetedCollection(engine, { search: '', navigate: () => undefined });

  return (
    <FacetOptions
      binding={binding}
      facet="tags"
      locale="fr"
      labels={{
        trigger: () => '«Tags»',
        filter: '«filtrer»',
        list: '«liste»',
        empty: '«aucun»',
        term: (term) => term,
        clear: '«effacer»',
        unavailable: '«indisponible»',
      }}
    />
  );
}

afterEach(() => {
  cleanup();
});

describe('FacetOptions whose list fails to load', () => {
  it('says so in the popover, and tries again on the next opening, never a rejection left unhandled', async () => {
    const user = userEvent.setup();

    render(<Listing />);
    const trigger = screen.getByRole('button', { name: '«Tags»' });

    // The hover's fetch ahead fails first, silently.
    await user.hover(trigger);
    await user.click(trigger);

    expect((await screen.findByRole('alert')).textContent).toBe('«indisponible»');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alert')).toBeNull();
    await user.click(trigger);
    expect((await screen.findByRole('alert')).textContent).toBe('«indisponible»');
  });
});
