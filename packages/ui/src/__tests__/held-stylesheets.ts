/**
 * The network, at the browser's edge, for the tests of the site's appearance: every stylesheet request held until the
 * test answers it, as a slow server would, so that "still loading" is the test's to end. An empty CSS response keeps
 * each request local.
 * For a failed stylesheet, deliver an error event instead of the load. A synthetic HTTP error would also make
 * happy-dom print a DOMException directly to the page console. A real browser is left to its own network.
 */
import { act } from '@testing-library/react';
import type { IBrowserSettings, IFetchInterceptor } from 'happy-dom';

/** happy-dom's API on its window, where it runs: its settings, changed at run time. */
function isHappyDom(api: unknown): api is { readonly settings: IBrowserSettings } {
  return typeof api === 'object' && api !== null && 'settings' in api;
}

/** happy-dom's window as its interceptor receives it, whose `Response` it reads. */
type Page = Parameters<NonNullable<IFetchInterceptor['beforeAsyncRequest']>>[0]['window'];

/** The held requests' controls. */
export interface HeldStylesheets {
  /** Holds every stylesheet request from now on (call it before each test). */
  readonly hold: () => void;
  /** Answers a stylesheet's request (its path), now or as soon as it is made: loaded, or failed. */
  readonly answer: (path: string, ok?: boolean) => Promise<void>;
  /** The paths requested so far, in order. */
  readonly requested: () => readonly string[];
  /** Lets the network be again (call it after each test). */
  readonly release: () => void;
}

/**
 * Holds the stylesheets' requests, in happy-dom; does nothing in a real browser.
 *
 * @returns The controls.
 */
export function heldStylesheets(): HeldStylesheets {
  const answers = new Map<string, (ok: boolean) => void>();
  const early = new Map<string, boolean>();
  const failures = new Set<string>();
  const asked: string[] = [];
  const api: unknown = Reflect.get(window, 'happyDOM');
  const settings = isHappyDom(api) ? api.settings : undefined;
  const loading = settings?.enableCSSFileLoading;
  const interceptor = settings?.fetch.interceptor;

  const respond = (page: Page, path: string, ok: boolean) => {
    if (!ok) failures.add(path);

    return new page.Response('', { headers: { 'content-type': 'text/css' } });
  };

  const failStylesheet = (event: Event): void => {
    const link = event.target;

    if (!(link instanceof HTMLLinkElement) || link.dataset['siteThemeSheet'] === undefined) return;

    if (!failures.delete(new URL(link.href).pathname)) return;

    event.stopImmediatePropagation();
    link.dispatchEvent(new Event('error'));
  };

  return {
    hold: () => {
      if (settings === undefined) return;

      document.addEventListener('load', failStylesheet, true);
      settings.enableCSSFileLoading = true;
      settings.fetch.interceptor = {
        beforeAsyncRequest: async ({ request, window: page }) => {
          const path = new URL(request.url).pathname;
          const known = early.get(path);

          asked.push(path);

          if (known !== undefined) {
            early.delete(path);

            return respond(page, path, known);
          }

          return new Promise((resolve) => {
            answers.set(path, (ok) => {
              resolve(respond(page, path, ok));
            });
          });
        },
      };
    },
    answer: async (path, ok = true) => {
      await act(async () => {
        const answer = answers.get(path);

        if (answer === undefined) early.set(path, ok);
        else {
          answers.delete(path);
          answer(ok);
        }

        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    },
    requested: () => [...asked],
    release: () => {
      answers.clear();
      failures.clear();
      early.clear();
      asked.length = 0;

      if (settings === undefined) return;

      document.removeEventListener('load', failStylesheet, true);
      settings.enableCSSFileLoading = loading ?? false;
      settings.fetch.interceptor = interceptor ?? null;
    },
  };
}
