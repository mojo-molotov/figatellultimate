/// <reference lib="dom" />
/**
 * What `record.ts` adds to each page: it notes what moves the page, and sends it to the Mac.
 *
 * Key design decisions:
 *     - One function that uses nothing outside itself: its text is what the phone runs.
 *     - The frames say where the page is, the calls say who moved it. A move that follows no call comes from the browser:
 *       it is how Brave's toolbar was found to put an old scroll back.
 *     - What is typed is never read, nor the text of a page but the first words of a link or a button that was tapped.
 */

/** Notes the page's scroll, its size, the touches and the changes of address, and sends them every 400 ms. */
export function recordPage(): void {
  const start = performance.now();
  const id = Math.random().toString(36).slice(2, 8);
  let queue: object[] = [];

  const note = (kind: string, detail = ''): void => {
    queue.push({
      at: Math.round(performance.now() - start),
      kind,
      detail: detail.slice(0, 200),
      y: Math.round(window.scrollY),
      height: window.innerHeight,
      page: document.documentElement.scrollHeight,
      path: window.location.pathname + window.location.search,
    });
  };

  const send = (): void => {
    if (queue.length === 0) return;

    const body = JSON.stringify({ id, events: queue });

    queue = [];
    // A page that closes keeps its last request, up to 64 KB.
    fetch('/__recorder', { method: 'POST', body, keepalive: body.length < 60_000 }).catch(() => undefined);
  };

  note('load', navigator.userAgent);

  const scrollTo = window.scrollTo.bind(window);

  window.scrollTo = (first?: ScrollToOptions | number, second?: number) => {
    note('scrollTo', JSON.stringify([first, second]));

    if (typeof first === 'number') scrollTo(first, second ?? 0);
    else scrollTo(first);
  };

  const scrollTop = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');

  if (scrollTop !== undefined)
    Object.defineProperty(Element.prototype, 'scrollTop', {
      ...scrollTop,
      set(this: Element, value: number) {
        if (this === document.documentElement) note('scrollTop', String(value));

        scrollTop.set?.call(this, value);
      },
    });

  for (const name of ['pushState', 'replaceState'] as const) {
    const change = window.history[name].bind(window.history);

    window.history[name] = (data, unused, url) => {
      change(data, unused, url);
      note(name, String(url ?? ''));
    };
  }

  for (const type of ['popstate', 'touchstart', 'touchend', 'click', 'scrollend', 'resize', 'pageshow', 'pagehide'])
    window.addEventListener(
      type,
      ({ target }) => {
        const tapped = type === 'click' && target instanceof Element ? target.closest('a, button') : null;

        note(type, tapped?.textContent.slice(0, 40) ?? '');
      },
      { capture: true, passive: true },
    );

  let last = '';

  const frame = (): void => {
    const now = [Math.round(window.scrollY), window.innerHeight, document.documentElement.scrollHeight].join(' ');

    if (now !== last) note('frame');

    last = now;
    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
  setInterval(send, 400);
  window.addEventListener('pagehide', send);
}
