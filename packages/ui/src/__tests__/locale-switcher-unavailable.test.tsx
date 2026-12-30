// @vitest-environment happy-dom
// A menu whose chunk fails to load, at the network's edge: its module rejects its import, as a deploy that replaced
// it would.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LocaleSwitcher } from '../index.js';

vi.mock('../locale-switcher-menu.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

afterEach(() => {
  cleanup();
});

function mount() {
  render(
    <div
      onClick={(event) => {
        event.preventDefault();
      }}
    >
      <LocaleSwitcher
        links={[
          { locale: 'fr', url: '/docs', kind: 'entry', current: true },
          { locale: 'en', url: '/en/docs', kind: 'entry', current: false },
        ]}
        names={(locale) => `«${locale}»`}
        labels={{ language: '«Langue»' }}
      />
      <button type="button">Outside</button>
    </div>,
  );
  const trigger = screen.getByRole('button', { name: '«Langue» «fr»' });

  return trigger;
}

describe('LocaleSwitcher whose menu fails to load', () => {
  it.each([
    ['ArrowDown', false],
    ['Enter', true],
    [' ', true],
  ] as const)('keeps an opening pending on %s', (key, repeat) => {
    const trigger = mount();

    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(trigger, { key, repeat });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it.each(['blur', 'press'])('cancels the pending opening on an outside %s', (action) => {
    const trigger = mount();
    const outside = screen.getByRole('button', { name: 'Outside' });

    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    if (action === 'blur') fireEvent.blur(trigger, { relatedTarget: outside });
    else fireEvent.pointerDown(outside);

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('returns from a plain link to the trigger on Escape', async () => {
    const user = userEvent.setup();
    const trigger = mount();

    await user.click(trigger);
    await screen.findAllByRole('link');
    trigger.focus();
    await user.tab();
    expect(document.activeElement).toBe(screen.getAllByRole('link')[0]);
    await user.keyboard('{Escape}');
    expect(screen.queryAllByRole('link')).toEqual([]);
    expect(document.activeElement).toBe(trigger);
  });

  it.each(['outside', 'selection'])('dismisses the list on %s', async (action) => {
    const user = userEvent.setup();
    const trigger = mount();

    await user.click(trigger);
    const links = await screen.findAllByRole('link');

    expect(links).toHaveLength(2);

    if (action === 'outside') fireEvent.pointerDown(document.body);
    else await user.click(screen.getByRole('link', { name: '«en»' }));

    expect(screen.queryAllByRole('link')).toEqual([]);
  });

  it('still gives every language, as plain links, closed by Escape and opened again', async () => {
    const user = userEvent.setup();

    const trigger = mount();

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
