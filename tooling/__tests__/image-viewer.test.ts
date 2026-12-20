// @vitest-environment happy-dom
/// <reference lib="dom" />
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { IMAGE_VIEWER_HTML, viewImages } from '../image-viewer.ts';
import { ASYNC_TIMEOUT } from '../timeouts.ts';

const figure = (name: string, interactive = false): string =>
  `<figure><a href="https://example.org/${name}.svg"${interactive ? ' data-interactive-graph' : ''}><img alt="${name}"></a></figure>`;

/** The page of three figures, on a computer or not: what its title says, and a click on one of its figures. */
function page(computer: boolean, interactive = false) {
  vi.stubGlobal('matchMedia', () => ({ matches: computer }));
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  document.body.innerHTML =
    ['first', 'second', 'third'].map((name) => figure(name, interactive)).join('') + IMAGE_VIEWER_HTML;
  viewImages(document);

  const dialog = document.querySelector('dialog');
  const stage = dialog?.querySelector<HTMLElement>('.viewer-stage');

  if (dialog === null || stage === null || stage === undefined) throw new Error('a dialog and stage expected');

  return {
    dialog,
    stage,
    title: () => dialog.querySelector('.viewer-title')?.textContent,
    sourceHref: () => dialog.querySelector<HTMLAnchorElement>('.viewer-source')?.getAttribute('href'),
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

/** Stubs stage dimensions and scroll tracking on happy-dom, which performs no layout. */
function measureStage(stage: HTMLElement, width: number, height: number): { left: number; top: number } {
  const scroll = { left: 0, top: 0 };

  Object.defineProperties(stage, {
    clientWidth: { configurable: true, get: () => width },
    clientHeight: { configurable: true, get: () => height },
    scrollWidth: { configurable: true, get: () => width },
    scrollHeight: { configurable: true, get: () => height },
    scrollLeft: { configurable: true, get: () => scroll.left },
    scrollTop: { configurable: true, get: () => scroll.top },
  });
  stage.getBoundingClientRect = () => new DOMRect(0, 0, width, height);
  vi.spyOn(stage, 'scrollTo').mockImplementation((left?: number | ScrollToOptions, top?: number) => {
    if (typeof left === 'number') {
      scroll.left = Math.max(0, left);
      scroll.top = Math.max(0, top ?? 0);
    }
  });

  return scroll;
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
  it('opens the figure clicked, locks scroll until closed, and goes through them all with the arrows', async () => {
    const rejectLoad: ((reason: Error) => void)[] = [];

    decode.mockImplementation(
      () =>
        new Promise<void>((_, reject) => {
          rejectLoad.push(reject);
        }),
    );

    const { dialog, click, press, title, sourceHref } = page(true);

    expect(click(1)).toEqual({ kept: false });
    expect(dialog.open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    expect(title()).toBe('2 / 3 · second');
    expect(sourceHref()).toBe('https://example.org/second.svg');

    press('ArrowRight');
    expect(title()).toBe('3 / 3 · third');
    expect(sourceHref()).toBe('https://example.org/third.svg');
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

    dialog.querySelector<HTMLButtonElement>('button[value="close"]')?.click();
    expect(dialog.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');
  });

  it.each([
    ['a click that opens a tab', true, false, { metaKey: true }],
    ['an ordinary figure on a small or touch screen', false, false, {}],
    ['a modified click on a generated graph', false, true, { metaKey: true }],
  ])('leaves the link to %s', (_, computer, interactive, init) => {
    const { dialog, click } = page(computer, interactive);

    expect(click(0, init)).toEqual({ kept: true });
    expect(dialog.open).toBe(false);
  });

  it('opens generated graphs on a small or touch screen, fits them on opening, and anchors zoom accurately', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 500" onload="bad()"><script>bad()</script><foreignObject/><g onclick="bad()" class="node" id="box0"><a href="/src"><text>src</text></a></g></svg>',
            {
              status: 200,
            },
          ),
        ),
      ),
    );

    const { dialog, stage, click, sourceHref } = page(false, true);
    const scroll = measureStage(stage, 1000, 600);

    expect(click(0)).toEqual({ kept: false });
    expect(dialog.open).toBe(true);
    expect(sourceHref()).toBe('https://example.org/first.svg');

    await vi.waitFor(
      () => {
        expect(stage.querySelector('.viewer-image')?.shadowRoot?.querySelector('svg')).toBeInstanceOf(SVGSVGElement);
      },
      { timeout: ASYNC_TIMEOUT },
    );

    const graphic = stage.querySelector('.viewer-image')?.shadowRoot?.querySelector('svg');

    if (graphic === null || graphic === undefined) throw new Error('an SVG expected');

    // Wide graph (2000x500 in 1000x600): fits at scale 0.5 (1000x250), never cropped by a 0.6 floor.
    expect(graphic.hasAttribute('onload')).toBe(false);
    expect(graphic.querySelector('script, foreignObject, [onclick]')).toBeNull();
    expect(graphic.style.width).toBe('1000px');
    expect(graphic.style.height).toBe('250px');

    // Zoom twice from centered 250px height to 500px, then double to 1000px around pointer y = 100 (10% down image):
    // centered margin before is 50px, so y = 100 stays at scrollTop = 0 instead of drifting to 100.
    const wheelAt = (deltaY: number, clientX: number, clientY: number): WheelEvent => {
      const event = new WheelEvent('wheel', { deltaY, cancelable: true });

      // happy-dom's WheelEvent constructor does not forward MouseEventInit fields to the event instance.
      Object.defineProperties(event, {
        ctrlKey: { value: true },
        clientX: { value: clientX },
        clientY: { value: clientY },
      });

      return event;
    };

    stage.dispatchEvent(wheelAt(-200 * Math.log(2), 500, 300));
    expect(Number.parseFloat(graphic.style.height)).toBeCloseTo(500, 5);
    stage.dispatchEvent(wheelAt(-200 * Math.log(2), 500, 100));
    expect(Number.parseFloat(graphic.style.height)).toBeCloseTo(1000, 5);
    expect(scroll.top).toBeCloseTo(0, 5);

    // Clicking Fit restores the exact same scale as opening.
    dialog.querySelector<HTMLButtonElement>('button[value="fit"]')?.click();
    expect(graphic.style.width).toBe('1000px');
    expect(graphic.style.height).toBe('250px');

    // Two-finger touch pinch scales the image and suppresses accidental clicks; a plain tap keeps clicks live.
    stage.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 1, pointerType: 'touch', clientX: 400, clientY: 300 }),
    );
    stage.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 2, pointerType: 'touch', clientX: 600, clientY: 300 }),
    );
    window.dispatchEvent(
      new PointerEvent('pointermove', { pointerId: 2, pointerType: 'touch', clientX: 800, clientY: 300 }),
    );
    window.dispatchEvent(
      new PointerEvent('pointerup', { pointerId: 1, pointerType: 'touch', clientX: 400, clientY: 300 }),
    );
    window.dispatchEvent(
      new PointerEvent('pointerup', { pointerId: 2, pointerType: 'touch', clientX: 800, clientY: 300 }),
    );
    expect(Number.parseFloat(graphic.style.width)).toBeCloseTo(2000, 5);

    const postPinchClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 });

    stage.dispatchEvent(postPinchClick);
    expect(postPinchClick.defaultPrevented).toBe(true);

    stage.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 3, pointerType: 'touch', clientX: 100, clientY: 100 }),
    );
    window.dispatchEvent(
      new PointerEvent('pointerup', { pointerId: 3, pointerType: 'touch', clientX: 100, clientY: 100 }),
    );

    const nodeLink = graphic.querySelector('.node a');

    if (nodeLink === null) throw new Error('a node link expected');

    const tapNodeClick = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1 });

    nodeLink.dispatchEvent(tapNodeClick);
    expect(tapNodeClick.defaultPrevented).toBe(true);
    expect(graphic.querySelector('.node')?.classList.contains('highlighted')).toBe(true);

    nodeLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1 }));
    expect(graphic.querySelector('.node')?.classList.contains('highlighted')).toBe(false);

    nodeLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1 }));
    expect(graphic.querySelector('.node')?.classList.contains('highlighted')).toBe(true);

    const tapClick = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 });

    stage.dispatchEvent(tapClick);
    expect(tapClick.defaultPrevented).toBe(false);
    expect(graphic.querySelector('.node')?.classList.contains('highlighted')).toBe(false);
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
