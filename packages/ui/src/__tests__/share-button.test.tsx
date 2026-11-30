// @vitest-environment happy-dom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShareButton } from '../index.js';

const LABELS = { share: '«Partager»', copy: '«Copier le lien»', copied: '«Lien copié»' };
const URL = 'https://example.com/blog/news/launch';

const status = (): Element | null => document.querySelector('[data-slot="share-button-status"]');

/** The Web Share API, as a phone's browser offers it. */
function offerShare(share: (data: ShareData) => Promise<void>): void {
  Object.defineProperty(navigator, 'share', { configurable: true, value: share });
}

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, 'share');
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('ShareButton', () => {
  it('copies the link without the Web Share API, confirmed and announced, then idle; and passes axe', async () => {
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });

    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<ShareButton url={URL} title="«Lancement»" labels={LABELS} />);
    const button = screen.getByRole('button', { name: '«Copier le lien»' });

    await user.click(button);
    expect(await navigator.clipboard.readText()).toBe(URL);
    expect(button.getAttribute('data-state')).toBe('copied');
    expect(status()?.textContent).toBe('«Lien copié»');

    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });

    expect(results.violations).toEqual([]);
    vi.advanceTimersByTime(2000);
    await waitFor(() => {
      expect(button.getAttribute('data-state')).toBe('idle');
    });
    expect(status()?.textContent).toBe('');
  });

  it('opens the share sheet with the Web Share API, with the page’s title and URL', async () => {
    const share = vi.fn(() => Promise.resolve());
    const user = userEvent.setup();

    offerShare(share);
    render(<ShareButton url={URL} title="«Lancement»" labels={LABELS} />);
    await user.click(await screen.findByRole('button', { name: '«Partager»' }));

    expect(share).toHaveBeenCalledWith({ title: '«Lancement»', url: URL });
    expect(status()?.textContent).toBe('');
  });

  it('does nothing when the reader dismisses the sheet, and copies the link when the browser refuses it', async () => {
    const user = userEvent.setup();

    offerShare(() => Promise.reject(new DOMException('dismissed', 'AbortError')));
    const { unmount } = render(<ShareButton url={URL} title="«Lancement»" labels={LABELS} />);

    await navigator.clipboard.writeText('before');
    await user.click(await screen.findByRole('button', { name: '«Partager»' }));
    expect(await navigator.clipboard.readText()).toBe('before');
    unmount();

    offerShare(() => Promise.reject(new DOMException('not allowed', 'NotAllowedError')));
    render(<ShareButton url={URL} title="«Lancement»" labels={LABELS} />);
    await user.click(await screen.findByRole('button', { name: '«Partager»' }));
    await waitFor(async () => {
      expect(await navigator.clipboard.readText()).toBe(URL);
    });
    expect(status()?.textContent).toBe('«Lien copié»');
  });

  it('renders no text of its own: only its labels', () => {
    render(<ShareButton url={URL} title="«Lancement»" labels={LABELS} />);

    expect(document.body.textContent).toBe('«Copier le lien»');
  });
});
