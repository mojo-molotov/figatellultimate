/**
 * The viewer of the images a reports' page shows as figures: a dialog as large as the window, to enlarge one, move in it
 * and go to the next.
 *
 *     a click on a figure ──> <dialog> ──┬── a generated graph ──> SVG in a shadow root for links and hover rules
 *                                        └── other images ──> <img>
 *
 * Key design decisions:
 *     - A computer only: on a small or a touch screen the figure's link opens the image itself, which the browser
 *       already lets the reader zoom and move with two fingers.
 *     - The platform's parts, no library: `<dialog>` holds the focus and closes on Escape, the scrolling area moves the
 *       image. Rejected: a lightbox from npm, made for photographs, which shows an SVG as a plain image whose links
 *       and hover rules are dead.
 *     - Only the graph report's generated assets are inlined. The browser decodes all other figures as images.
 *     - A function of this module, written in the page as text: typed and linted as the rest, with nothing to build. It
 *       may therefore use nothing from outside its own body.
 *
 * Invariants, checked by `__tests__/image-viewer.test.ts`:
 *     - A modified click, which opens a tab, and a small or a touch screen keep the figure's link.
 *     - The arrows go from one figure to the next, through all those of the page, and round.
 */
/// <reference lib="dom" />
/// <reference lib="dom.iterable" />

/**
 * What the page runs: opens its figures in the dialog.
 *
 * @param root - The page.
 * @returns Nothing. Registers the viewer's event handlers on the page.
 *
 * @example
 * viewImages(document);
 */
export function viewImages(root: Document): void {
  const links = [...root.querySelectorAll<HTMLAnchorElement>('figure > a')];
  const dialog = root.querySelector<HTMLDialogElement>('.viewer');
  const stage = dialog?.querySelector<HTMLElement>('.viewer-stage');
  const title = dialog?.querySelector<HTMLElement>('.viewer-title');

  if (!dialog || !stage || !title) return;

  const computer = window.matchMedia('(min-width: 48rem) and (hover: hover) and (pointer: fine)');
  let current = 0;
  let request = 0;
  let scale = 1;

  let image:
    { readonly element: HTMLElement | SVGElement; readonly width: number; readonly height: number } | undefined;

  /** Resizes the image, the point of the stage given (its middle by default) staying where it is. */
  const zoom = (next: number, x = stage.clientWidth / 2, y = stage.clientHeight / 2): void => {
    if (image === undefined) return;

    const before = scale;

    scale = Math.min(4, Math.max(0.01, next));

    const left = ((stage.scrollLeft + x) * scale) / before - x;
    const top = ((stage.scrollTop + y) * scale) / before - y;

    image.element.style.width = `${String(image.width * scale)}px`;
    image.element.style.height = `${String(image.height * scale)}px`;
    stage.scrollTo(left, top);
  };

  const fit = (): number =>
    image === undefined ? 1 : Math.min(stage.clientWidth / image.width, stage.clientHeight / image.height, 1.5);

  /** The image and its own size; an SVG inlined, so that it stays alive. */
  const load = async (link: HTMLAnchorElement, alt: string): Promise<NonNullable<typeof image>> => {
    const href = link.href;

    if (link.hasAttribute('data-interactive-graph')) {
      const response = await fetch(href, { mode: 'same-origin', redirect: 'error' });

      if (!response.ok) throw new Error(`${href}: ${String(response.status)}`);

      const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;

      if (!(svg instanceof SVGSVGElement)) throw new Error(`${href}: not an SVG`);

      const { width, height } = svg.viewBox.baseVal;

      if (width <= 0 || height <= 0) throw new Error(`${href}: missing viewBox`);

      svg.setAttribute('role', 'group');
      svg.setAttribute('aria-label', alt);
      svg.style.display = 'block';

      return { element: svg, width, height };
    }

    const img = new Image();

    img.src = href;
    img.alt = alt;
    img.style.display = 'block';
    await img.decode();

    return { element: img, width: img.naturalWidth, height: img.naturalHeight };
  };

  const show = (index: number): void => {
    current = (index + links.length) % links.length;

    const link = links[current];

    if (link === undefined) return;

    const asked = ++request;
    const active = (): boolean => asked === request && dialog.open;
    const alt = link.querySelector('img')?.alt ?? '';

    image = undefined;
    stage.replaceChildren();
    title.textContent = `${String(current + 1)} / ${String(links.length)} · ${alt}`;

    load(link, alt).then(
      (loaded) => {
        if (!active()) return;

        const holder = root.createElement('div');

        holder.className = 'viewer-image';
        // Its stylesheet reaches nothing of the page.
        holder.attachShadow({ mode: 'open' }).append(loaded.element);
        stage.replaceChildren(holder);
        image = loaded;
        scale = 1;
        // Whole when it stays readable, larger than the window otherwise.
        zoom(Math.max(0.6, fit()));
        stage.scrollTo((stage.scrollWidth - stage.clientWidth) / 2, (stage.scrollHeight - stage.clientHeight) / 2);
      },
      () => {
        if (!active()) return;

        const fallback = root.createElement('a');

        fallback.className = 'viewer-image';
        fallback.href = link.href;
        fallback.textContent = 'Open the image directly';
        stage.replaceChildren(fallback);
      },
    );
  };

  for (const [index, link] of links.entries())
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !computer.matches)
        return;

      event.preventDefault();
      dialog.showModal();
      show(index);
    });

  const actions: Readonly<Record<string, () => void>> = {
    previous: () => {
      show(current - 1);
    },
    next: () => {
      show(current + 1);
    },
    in: () => {
      zoom(scale * 1.25);
    },
    out: () => {
      zoom(scale / 1.25);
    },
    fit: () => {
      zoom(fit());
    },
    close: () => {
      dialog.close();
    },
  };

  for (const button of dialog.querySelectorAll('button'))
    button.addEventListener('click', () => actions[button.value]?.());

  const keys: Readonly<Record<string, string>> = {
    ArrowLeft: 'previous',
    ArrowRight: 'next',
    '+': 'in',
    '=': 'in',
    '-': 'out',
    '0': 'fit',
  };

  dialog.addEventListener('keydown', (event) => {
    const action = event.metaKey || event.ctrlKey || event.altKey ? undefined : actions[keys[event.key] ?? ''];

    if (action === undefined) return;

    event.preventDefault();
    action();
  });

  // Two fingers apart on a trackpad, or the wheel with Control: the image, not the page.
  stage.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey) return;

      const box = stage.getBoundingClientRect();

      event.preventDefault();
      zoom(scale * Math.exp(-event.deltaY / 200), event.clientX - box.left, event.clientY - box.top);
    },
    { passive: false },
  );

  // Dragged, the image follows the mouse; released, it is no click on a box's link.
  let dragged = false;

  stage.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;

    const from = { x: event.clientX + stage.scrollLeft, y: event.clientY + stage.scrollTop };
    const start = { x: event.clientX, y: event.clientY };

    dragged = false;
    event.preventDefault();

    const move = (at: MouseEvent): void => {
      dragged ||= Math.hypot(at.clientX - start.x, at.clientY - start.y) > 4;
      stage.scrollTo(from.x - at.clientX, from.y - at.clientY);
    };

    const release = (): void => {
      window.removeEventListener('mousemove', move);
    };

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', release, { once: true });
  });

  stage.addEventListener(
    'click',
    (event) => {
      if (dragged && event.detail > 0) event.preventDefault();
    },
    { capture: true },
  );
}

const button = (action: string, label: string, sign: string): string =>
  `<button type="button" value="${action}" aria-label="${label}" title="${label}">${sign}</button>`;

/** The dialog and its script, to write at the end of a page that shows figures. */
export const IMAGE_VIEWER_HTML: string = `<dialog class="viewer" aria-label="Image viewer">
<div class="viewer-bar"><strong class="viewer-title" aria-live="polite"></strong>${[
  button('out', 'Zoom out (-)', '−'),
  button('in', 'Zoom in (+)', '+'),
  button('fit', 'Whole image (0)', 'Fit'),
  button('previous', 'Previous (←)', '←'),
  button('next', 'Next (→)', '→'),
  button('close', 'Close (Esc)', '✕'),
].join('')}</div>
<div class="viewer-stage"></div>
</dialog>
<script>(${viewImages.toString()})(document);</script>`;

/** The dialog's look, in the colors of the reports' pages. */
export const IMAGE_VIEWER_STYLE = `
.viewer { width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: var(--surface); color: inherit; }
.viewer[open] { display: flex; flex-direction: column; }
.viewer-bar { display: flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1rem; border-bottom: 1px solid var(--border-soft); }
.viewer-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.viewer button { min-width: 2.4rem; height: 2.2rem; padding: 0 0.6rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-alt); color: inherit; font: inherit; cursor: pointer; }
.viewer button:hover { border-color: var(--link); }
.viewer button:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
.viewer-stage { flex: 1; display: flex; min-height: 0; overflow: auto; cursor: grab; }
.viewer-stage:active { cursor: grabbing; }
.viewer-image { flex: none; margin: auto; }
`;
