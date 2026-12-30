// @vitest-environment happy-dom
// A menu whose chunk fails to load, at the network's edge: its module rejects its import, as a deploy that replaced
// it would.
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LocaleSwitcher } from '../index.js';

vi.mock('../locale-switcher-menu.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

afterEach(() => {
  cleanup();
});

describe('LocaleSwitcher whose menu fails to load', () => {
  it('still gives every language, as plain links, closed by Escape and opened again', async () => {
    const user = userEvent.setup();

    render(
      <LocaleSwitcher
        links={[
          { locale: 'fr', url: '/docs', kind: 'entry', current: true },
          { locale: 'en', url: '/en/docs', kind: 'entry', current: false },
        ]}
        names={(locale) => `«${locale}»`}
        labels={{ language: '«Langue»' }}
      />,
    );
    const trigger = screen.getByRole('button', { name: '«Langue» «fr»' });

    // The hover's fetch ahead fails first, silently.
    await user.hover(trigger);
    await user.click(trigger);

    expect((await screen.findAllByRole('link')).map((link) => link.getAttribute('href'))).toEqual([
      '/docs',
      '/en/docs',
    ]);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    trigger.focus();
    await user.keyboard('{Escape}');
    expect(screen.queryAllByRole('link')).toEqual([]);
    await user.keyboard('{Enter}');
    expect(await screen.findAllByRole('link')).toHaveLength(2);
  });
});
