// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { IMAGE_VIEWER_HTML, viewImages } from '../image-viewer.ts';
import { ASYNC_TIMEOUT } from '../timeouts.ts';

const figure = (name: string): string =>
  `<figure><a href="https://example.org/${name}.svg"><img alt="${name}"></a></figure>`;

/** The page of three figures, on a computer or not: what its title says, and a click on one of its figures. */
function page(computer: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: computer }));
  document.body.innerHTML = ['first', 'second', 'third'].map(figure).join('') + IMAGE_VIEWER_HTML;
  viewImages(document);

  const dialog = document.querySelector('dialog');

  if (dialog === null) throw new Error('a dialog expected');

  return {
    dialog,
    title: () => dialog.querySelector('.viewer-title')?.textContent,
    press: (key: string) =>
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })),
    click: (index: number, init: MouseEventInit = {}) => {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });

      // Never followed: a link left alone would leave the test's page.
      document.body.addEventListener(
        'click',
        (at) => {
          kept = !at.defaultPrevented;
          at.preventDefault();
        },
        { once: true },
      );

      let kept = false;

      document.querySelectorAll('figure > a')[index]?.dispatchEvent(event);

      return { kept };
    },
  };
}

let decode: MockInstance<HTMLImageElement['decode']>;

beforeEach(() => {
  decode = vi.spyOn(HTMLImageElement.prototype, 'decode').mockImplementation(() => new Promise<void>(() => undefined));

  return () => {
    decode.mockRestore();
    vi.unstubAllGlobals();
  };
});

describe('the image viewer', () => {
  it('opens the figure clicked, then goes through them all with the arrows, and round', async () => {
    const rejectLoad: ((reason: Error) => void)[] = [];

    decode.mockImplementation(
      () =>
        new Promise<void>((_, reject) => {
          rejectLoad.push(reject);
        }),
    );

    const { dialog, click, press, title } = page(true);

    expect(click(1)).toEqual({ kept: false });
    expect(dialog.open).toBe(true);
    expect(title()).toBe('2 / 3 · second');

    press('ArrowRight');
    expect(title()).toBe('3 / 3 · third');
    press('ArrowRight');
    expect(title()).toBe('1 / 3 · first');
    press('ArrowLeft');
    expect(title()).toBe('3 / 3 · third');

    expect(rejectLoad).toHaveLength(4);
    rejectLoad[3]?.(new Error('The current request failed'));
    rejectLoad[2]?.(new Error('The previous request failed'));
    await vi.waitFor(
      () => {
        expect(dialog.querySelector('.viewer-stage a')?.getAttribute('href')).toBe('https://example.org/third.svg');
      },
      { timeout: ASYNC_TIMEOUT },
    );
    expect(dialog.open).toBe(true);
  });

  it.each([
    ['a click that opens a tab', true, { metaKey: true }],
    ['a small or a touch screen', false, {}],
  ])('leaves the link to %s', (_, computer, init) => {
    const { dialog, click } = page(computer);

    expect(click(0, init)).toEqual({ kept: true });
    expect(dialog.open).toBe(false);
  });

  it('needs nothing from outside the function written in the page', () => {
    const [, script = ''] = /<script>([\s\S]*)<\/script>/.exec(IMAGE_VIEWER_HTML) ?? [];
    const { title } = page(true);

    // Run as the page does, where no module's scope is in reach.
    expect(() => {
      // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- the page's own script
      new Function('document', script)(document);
    }).not.toThrow();
    expect(title()).toBe('');
  });
});
