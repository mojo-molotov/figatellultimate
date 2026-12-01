// @vitest-environment happy-dom
// A box whose chunk fails to load, at the network's edge: its module rejects its import, as a deploy that replaced
// it would.
import { createSearch } from '@figatellultimate/search';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SearchDialog } from '../search-dialog.js';

vi.mock('../search-box.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

afterEach(() => {
  cleanup();
});

describe('SearchDialog whose box fails to load', () => {
  it('says so in the dialog, and tries again on the next opening, never a rejection left unhandled', async () => {
    const user = userEvent.setup();

    render(
      <SearchDialog
        search={createSearch<'pages'>({
          collections: ['pages'],
          locale: 'fr',
          load: () => Promise.reject(new Error()),
        })}
        labels={{ trigger: '«Rechercher»', title: '«Recherche»', close: '«Fermer»' }}
        boxLabels={{
          input: '«rechercher»',
          placeholder: '«tapez»',
          collection: (collection) => `«${collection}»`,
          results: '«résultats»',
          status: { tooShort: () => '«court»', searching: '«…»', unavailable: '«indisponible»', found: () => '«n»' },
          more: '«plus»',
        }}
      />,
    );
    const trigger = screen.getByRole('button', { name: '«Rechercher»' });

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
