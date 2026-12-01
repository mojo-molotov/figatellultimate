// @vitest-environment happy-dom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { IBrowserSettings, IFetchInterceptor } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SiteThemePicker } from '../index.js';
import { SITE_THEME_STORAGE_KEY, siteThemeScript } from '../scripts.js';

const THEMES = ['maquis', 'calanque'] as const;
const NAMES = { maquis: '«Maquis»', calanque: '«Calanque»' };
/** Each option's spoken names: the theme shown, the one a press gives, and before the theme is known. */
const SPOKEN = {
  maquis: { on: '«thème Maquis, actuel»', choose: '«passer au thème Maquis»', unknown: '«thème Maquis»' },
  calanque: { on: '«thème Calanque, actuel»', choose: '«passer au thème Calanque»', unknown: '«thème Calanque»' },
};
/** happy-dom runs `react-dom/server`; the browser family's pages do not. */
const inBrowser = !navigator.userAgent.includes('HappyDOM');
const root = document.documentElement;

/** happy-dom's API on its window, where it runs: its settings, changed at run time. */
function isHappyDom(api: unknown): api is { readonly settings: IBrowserSettings } {
  return typeof api === 'object' && api !== null && 'settings' in api;
}

/**
 * The network, at the browser's edge: every stylesheet request held until the test answers it, as a slow server
 * would, so that "still loading" is the test's to end. happy-dom loads no stylesheet by default and reports each one
 * as a failure; a real browser is left to its own network.
 */
const sheets = (() => {
  const answers = new Map<string, (ok: boolean) => void>();
  const early = new Map<string, boolean>();
  const api: unknown = Reflect.get(window, 'happyDOM');
  const settings = isHappyDom(api) ? api.settings : undefined;
  const loading = settings?.enableCSSFileLoading;
  const interceptor = settings?.fetch.interceptor;

  // happy-dom's own `Response`, from the window it hands the interceptor.
  type Page = Parameters<NonNullable<IFetchInterceptor['beforeAsyncRequest']>>[0]['window'];
  const respond = (page: Page, ok: boolean) =>
    ok ? new page.Response('', { headers: { 'content-type': 'text/css' } }) : new page.Response('', { status: 503 });

  return {
    hold: () => {
      if (settings === undefined) return;

      settings.enableCSSFileLoading = true;
      settings.fetch.interceptor = {
        beforeAsyncRequest: async ({ request, window: page }) => {
          const path = new URL(request.url).pathname;
          const known = early.get(path);

          if (known !== undefined) return respond(page, known);

          return new Promise((resolve) => {
            answers.set(path, (ok) => {
              resolve(respond(page, ok));
            });
          });
        },
      };
    },
    /** Answers a stylesheet's request, now or as soon as it is made: loaded, or failed. */
    answer: async (path: string, ok = true) => {
      await act(async () => {
        const answer = answers.get(path);

        if (answer === undefined) early.set(path, ok);
        else answer(ok);

        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    },
    release: () => {
      answers.clear();
      early.clear();

      if (settings === undefined) return;

      settings.enableCSSFileLoading = loading ?? false;
      settings.fetch.interceptor = interceptor ?? null;
    },
  };
})();

beforeEach(() => {
  sheets.hold();
});

afterEach(() => {
  sheets.release();
  cleanup();
  delete root.dataset['siteTheme'];
  localStorage.clear();

  for (const link of document.head.querySelectorAll('link[data-site-theme-sheet]')) link.remove();

  vi.restoreAllMocks();
});

describe('siteThemeScript', () => {
  /** The script as the browser runs it in <head>. */
  const run = (script: string): void => {
    // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- the inline script's own text, run as the page would (happy-dom runs no inline script).
    new Function(script)();
  };

  it('applies a remembered theme the site offers, before the first paint; anything else leaves the default', () => {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'unknown');
    run(siteThemeScript(THEMES));
    expect(root.dataset['siteTheme']).toBeUndefined();
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'calanque');
    run(siteThemeScript(THEMES));
    expect(root.dataset['siteTheme']).toBe('calanque');
  });

  it('marks a remembered non-default lazy theme stylesheet as render-blocking to prevent a reload flash', async () => {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'calanque');
    run(siteThemeScript(THEMES, undefined, '/themes/'));
    const link = document.head.querySelector('link[data-site-theme-sheet="calanque"]');

    expect(link?.getAttribute('href')).toBe('/themes/calanque.css');
    expect(link?.getAttribute('blocking')).toBe('render');
    await sheets.answer('/themes/calanque.css');
  });

  it('never throws without storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(() => {
      run(siteThemeScript(THEMES));
    }).not.toThrow();
  });
});

describe('SiteThemePicker', () => {
  const picker = (transition?: (apply: () => void) => void) =>
    render(
      <SiteThemePicker
        themes={THEMES}
        names={NAMES}
        label="«Thème»"
        {...(transition === undefined ? {} : { transition })}
      />,
    );

  it('holds its options in one group after its label, so that they wrap together, never one by one', () => {
    picker();
    const group = screen.getByRole('group', { name: '«Thème»' });
    const parts = [...group.children].map((child) => child.getAttribute('data-slot'));
    const options = group.querySelector('[data-slot="site-theme-options"]');

    expect(parts).toEqual(['site-theme-label', 'site-theme-options']);
    expect([...(options?.children ?? [])].map((child) => child.getAttribute('value'))).toEqual([...THEMES]);
  });
  it('names its group and shows the page’s theme pressed once mounted', async () => {
    root.dataset['siteTheme'] = 'calanque';
    picker();

    expect(screen.getByRole('group', { name: '«Thème»' })).toBeDefined();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '«Calanque»' }).getAttribute('aria-pressed')).toBe('true');
    });
    expect(screen.getByRole('button', { name: '«Maquis»' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('applies a theme through the transition it is given, and remembers it', async () => {
    const transition = vi.fn((apply: () => void) => {
      // Precondition: nothing applied before the transition runs it.
      expect(root.dataset['siteTheme']).toBeUndefined();
      apply();
    });

    picker(transition);
    await userEvent.click(screen.getByRole('button', { name: '«Calanque»' }));

    expect(transition).toHaveBeenCalledTimes(1);
    expect(root.dataset['siteTheme']).toBe('calanque');
    expect(localStorage.getItem(SITE_THEME_STORAGE_KEY)).toBe('calanque');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '«Calanque»' }).getAttribute('aria-pressed')).toBe('true');
    });
  });

  it('ignores the theme already shown, and works without storage', async () => {
    const transition = vi.fn((apply: () => void) => {
      apply();
    });

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    picker(transition);
    await userEvent.click(screen.getByRole('button', { name: '«Maquis»' }));
    expect(transition).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: '«Calanque»' }));
    expect(root.dataset['siteTheme']).toBe('calanque');
  });

  it('names each option by what it is or does when given spoken names, nothing pressed to announce', async () => {
    root.dataset['siteTheme'] = 'maquis';
    render(<SiteThemePicker themes={THEMES} names={NAMES} label="«Thème»" spoken={SPOKEN} />);

    const shown = await screen.findByRole('button', { name: '«thème Maquis, actuel»' });
    const other = screen.getByRole('button', { name: '«passer au thème Calanque»' });

    // Seen: the short names; the current one marked for the stylesheet, not announced as pressed.
    expect([shown.textContent, other.textContent]).toEqual(['«Maquis»', '«Calanque»']);
    expect(shown.hasAttribute('data-current')).toBe(true);
    expect(other.hasAttribute('data-current')).toBe(false);
    expect([shown.hasAttribute('aria-pressed'), other.hasAttribute('aria-pressed')]).toEqual([false, false]);
    await userEvent.click(other);
    expect(await screen.findByRole('button', { name: '«thème Calanque, actuel»' })).toBe(other);
    expect(screen.getByRole('button', { name: '«passer au thème Maquis»' })).toBe(shown);
  });

  // The stylesheet's request held (`sheets`), then answered; a real browser requests it at once, the test server
  // answering before the click, so that "still loading" cannot be held there.
  it.skipIf(inBrowser)(
    'preloads a non-default theme stylesheet on hover and awaits its load before the transition',
    async () => {
      const transition = vi.fn((apply: () => void) => {
        apply();
      });

      render(
        <SiteThemePicker
          themes={THEMES}
          names={NAMES}
          label="«Thème»"
          transition={transition}
          stylesheetBase="/themes/"
        />,
      );
      const button = screen.getByRole('button', { name: '«Calanque»' });

      await userEvent.hover(button);
      const link = document.head.querySelector('link[data-site-theme-sheet="calanque"]');

      expect(link?.getAttribute('href')).toBe('/themes/calanque.css');
      // Pinning the default theme on `<html data-site-theme>` prevents the prefetched stylesheet's `:not([data-site-theme])`
      // standalone gate from hijacking the page on hover before any click.
      expect(root.dataset['siteTheme']).toBe('maquis');
      await userEvent.click(button);
      // Still loading: the transition waits for the stylesheet's `load` event.
      expect(transition).not.toHaveBeenCalled();
      await sheets.answer('/themes/calanque.css');
      await waitFor(() => {
        expect(transition).toHaveBeenCalledTimes(1);
      });
      expect(root.dataset['siteTheme']).toBe('calanque');
    },
  );

  it.skipIf(inBrowser)('applies the theme all the same when its stylesheet fails to load, never stuck', async () => {
    // The browser reports the failed request in the console: expected here.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(<SiteThemePicker themes={THEMES} names={NAMES} label="«Thème»" stylesheetBase="/themes/" />);
    await userEvent.click(screen.getByRole('button', { name: '«Calanque»' }));
    expect(root.dataset['siteTheme']).not.toBe('calanque');
    await sheets.answer('/themes/calanque.css', false);
    await waitFor(() => {
      expect(root.dataset['siteTheme']).toBe('calanque');
    });
  });

  it('never injects a lazy stylesheet for the default theme', async () => {
    root.dataset['siteTheme'] = 'calanque';
    render(<SiteThemePicker themes={THEMES} names={NAMES} label="«Thème»" stylesheetBase="/themes/" />);
    const defaultButton = screen.getByRole('button', { name: '«Maquis»' });

    await userEvent.hover(defaultButton);
    await userEvent.click(defaultButton);
    expect(document.head.querySelector('link[data-site-theme-sheet="maquis"]')).toBeNull();
    expect(root.dataset['siteTheme']).toBe('maquis');
  });

  it('restores the remembered theme on remount if `<html data-site-theme>` was reset to default', async () => {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'calanque');
    root.dataset['siteTheme'] = 'maquis';
    render(<SiteThemePicker themes={THEMES} names={NAMES} label="«Thème»" stylesheetBase="/themes/" />);
    await sheets.answer('/themes/calanque.css');

    await waitFor(() => {
      expect(root.dataset['siteTheme']).toBe('calanque');
    });
    expect(document.head.querySelector('link[data-site-theme-sheet="calanque"]')).not.toBeNull();
  });

  it.skipIf(inBrowser)(
    'names each option by its theme alone before the theme is known, the prerendered page',
    async () => {
      const { renderToString } = await import('react-dom/server');
      const html = renderToString(<SiteThemePicker themes={THEMES} names={NAMES} label="«Thème»" spoken={SPOKEN} />);

      expect(html).toContain('aria-label="«thème Maquis»"');
      expect(html).toContain('aria-label="«thème Calanque»"');
      expect(html).not.toContain('data-current');
    },
  );
});
