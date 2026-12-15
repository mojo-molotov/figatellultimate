// @vitest-environment happy-dom
// React's `<Activity>`, which Next.js uses under Cache Components: a page left is kept hidden, its state with it.
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Activity, useState, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  EntryCardAuthor,
  IMAGE_ZOOM_MEDIA,
  ImageZoom,
  LocaleSwitcher,
  TableOfContents,
  TOC_WIDE_MEDIA,
} from '../index.js';

type Mode = 'visible' | 'hidden';

/** A page whose navigation is told from outside: the open popup may take every pointer of the document. */
function renderPage(children: ReactNode): (mode: Mode) => void {
  let show: (mode: Mode) => void = () => undefined;

  function Page(): ReactNode {
    const [mode, setMode] = useState<Mode>('visible');

    show = setMode;

    return <Activity mode={mode}>{children}</Activity>;
  }

  render(<Page />);

  return (mode) => {
    act(() => {
      show(mode);
    });
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('a popup left open on a page kept hidden', () => {
  it.each<[string, string, ReactNode]>([
    [
      'the enlarged image',
      '«agrandir»',
      <ImageZoom
        key="zoom"
        labels={{ openLabel: '«agrandir»', close: '«fermer»' }}
        src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
        alt="Le navbar"
      />,
    ],
    [
      'an author’s bio',
      'Gustave',
      <EntryCardAuthor key="author" author={{ key: 'gustave', name: 'Gustave', bio: '«bio»' }} />,
    ],
    [
      'the locale switcher',
      '«langue» Français',
      <LocaleSwitcher
        key="locale"
        links={[
          { locale: 'fr', url: '/', kind: 'entry', current: true },
          { locale: 'en', url: '/en', kind: 'entry', current: false },
        ]}
        names={(locale) => (locale === 'fr' ? 'Français' : 'English')}
        labels={{ language: '«langue»' }}
      />,
    ],
    [
      'the contents drawer of a narrow screen',
      '«sommaire»',
      <TableOfContents
        key="contents"
        headings={['Un', 'Deux'].map((text) => ({ depth: 2, id: text.toLowerCase(), text }))}
        labels={{ title: '«sur cette page»', toggle: '«sommaire»' }}
      />,
    ],
  ])('is closed when the page comes back: %s', async (_, name, part) => {
    const real = window.matchMedia.bind(window);

    // The zoom only exists on a desktop, the drawer on a narrow screen, whatever this environment says it is.
    vi.spyOn(window, 'matchMedia').mockImplementation((media) =>
      real(media === IMAGE_ZOOM_MEDIA ? 'all' : media === TOC_WIDE_MEDIA ? 'not all' : media),
    );

    const show = renderPage(part);

    const trigger = screen.getByRole('button', { name });

    await userEvent.setup().click(trigger);
    await waitFor(() => {
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
    });
    show('hidden');
    show('visible');
    await waitFor(() => {
      expect(screen.getByRole('button', { name }).getAttribute('aria-expanded')).toBe('false');
    });
  });
});
