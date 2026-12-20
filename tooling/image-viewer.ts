/**
 * The viewer for figures on a report page: a full-viewport dialog to fit, zoom, pan and browse images.
 *
 *     a click on a figure ──> <dialog> ──┬── a generated graph ──> SVG in a shadow root for links and hover rules
 *                                        └── other images ──> <img>
 *
 * Key design decisions:
 *     - On a computer, any figure opens in the dialog. On a small or touch screen, generated graphs open in the dialog
 *       with touch pan and pinch-zoom, while ordinary figures keep their link to the browser's own image view. A tap
 *       on a graph's box toggles its arrow highlight instead of opening its link; a tap outside clears it.
 *     - The platform's parts, no library: `<dialog>` holds the focus and closes on Escape, and the scrolling stage
 *       moves the image. Rejected: a lightbox from npm, made for photographs, which renders an SVG as a plain image
 *       whose links and hover rules are dead.
 *     - Only the graph report's generated assets are inlined. The browser decodes all other figures as images.
 *     - Opening, switching images and pressing Fit all run the same fit calculation. Document scrolling is locked while
 *       the dialog is open and overscroll is contained inside the stage so wheeling or panning never moves the page.
 *     - A function of this module, serialized into the page as text: typed and linted with the rest, with nothing to
 *       build. It may therefore reference nothing outside its own body.
 *
 * Invariants, checked by `__tests__/image-viewer.test.ts`:
 *     - A modified click keeps the figure's link everywhere; on a small or touch screen, ordinary figures keep their
 *       link while generated graphs open in the dialog.
 *     - Opening or changing an image fits it inside the stage, locks document scrolling while open and restores it on
 *       close.
 *     - Zooming anchors the requested stage point, accounting for centered margins when the image is smaller than the
 *       stage.
 *     - The arrows go from one figure to the next, through all eligible figures of the page, and round.
 */
/// <reference lib="dom" />
/// <reference lib="dom.iterable" />

/**
 * Registers the viewer's event handlers so clicking eligible figures opens them in the dialog.
 *
 * @param root - The document containing the figures and the `.viewer` dialog.
 * @returns Nothing.
 *
 * @example
 * viewImages(document);
 */
export function viewImages(root: Document): void {
  const links = [...root.querySelectorAll<HTMLAnchorElement>('figure > a')];
  const dialog = root.querySelector<HTMLDialogElement>('.viewer');
  const stage = dialog?.querySelector<HTMLElement>('.viewer-stage');
  const title = dialog?.querySelector<HTMLElement>('.viewer-title');
  const source = dialog?.querySelector<HTMLAnchorElement>('.viewer-source');

  if (!dialog || !stage || !title) return;

  const computer = window.matchMedia('(min-width: 48rem) and (hover: hover) and (pointer: fine)');

  const eligible = (link: HTMLAnchorElement): boolean =>
    computer.matches || link.hasAttribute('data-interactive-graph');

  let current = 0;
  let request = 0;
  let scale = 1;
  let locked = false;
  let htmlOverflow = '';
  let bodyOverflow = '';

  let image:
    { readonly element: HTMLElement | SVGElement; readonly width: number; readonly height: number } | undefined;

  const lockScroll = (): void => {
    if (locked) return;

    locked = true;
    htmlOverflow = root.documentElement.style.overflow;
    bodyOverflow = root.body.style.overflow;
    root.documentElement.style.overflow = 'hidden';
    root.body.style.overflow = 'hidden';
  };

  const unlockScroll = (): void => {
    if (!locked) return;

    locked = false;
    root.documentElement.style.overflow = htmlOverflow;
    root.body.style.overflow = bodyOverflow;
  };

  const fit = (): number => {
    if (image === undefined || stage.clientWidth <= 0 || stage.clientHeight <= 0) return 1;

    return Math.min(stage.clientWidth / image.width, stage.clientHeight / image.height, 1.5);
  };

  const clamp = (next: number): number => Math.min(4, Math.max(Math.min(0.01, fit()), next));

  /** Resizes the image, keeping stage point `(x, y)` (center by default) fixed over the same image point. */
  const zoom = (next: number, x = stage.clientWidth / 2, y = stage.clientHeight / 2): void => {
    if (image === undefined) return;

    const before = scale;

    scale = clamp(next);

    // Account for `margin: auto` centering when the image is smaller than the stage along an axis.
    const beforeOriginX = Math.max(0, (stage.clientWidth - image.width * before) / 2);
    const beforeOriginY = Math.max(0, (stage.clientHeight - image.height * before) / 2);
    const afterWidth = image.width * scale;
    const afterHeight = image.height * scale;
    const afterOriginX = Math.max(0, (stage.clientWidth - afterWidth) / 2);
    const afterOriginY = Math.max(0, (stage.clientHeight - afterHeight) / 2);
    const left = afterOriginX + ((stage.scrollLeft + x - beforeOriginX) * scale) / before - x;
    const top = afterOriginY + ((stage.scrollTop + y - beforeOriginY) * scale) / before - y;

    image.element.style.width = `${String(afterWidth)}px`;
    image.element.style.height = `${String(afterHeight)}px`;
    stage.scrollTo(left, top);
  };

  const fitImage = (): void => {
    if (image === undefined) return;

    // Collapse first so any active scrollbars disappear before reading the stage's un-scrolled inner size.
    image.element.style.width = '0px';
    image.element.style.height = '0px';
    scale = clamp(fit());
    image.element.style.width = `${String(image.width * scale)}px`;
    image.element.style.height = `${String(image.height * scale)}px`;
    stage.scrollTo((stage.scrollWidth - stage.clientWidth) / 2, (stage.scrollHeight - stage.clientHeight) / 2);
  };

  /** Loads the figure and its intrinsic size; generated graphs are inlined so links and hover rules stay live. */
  const load = async (link: HTMLAnchorElement, alt: string): Promise<NonNullable<typeof image>> => {
    const href = link.href;

    if (link.hasAttribute('data-interactive-graph')) {
      const response = await fetch(href, { mode: 'same-origin', redirect: 'error' });

      if (!response.ok) throw new Error(`${href}: ${String(response.status)}`);

      const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;

      if (!(svg instanceof SVGSVGElement)) throw new Error(`${href}: not an SVG`);

      // Preserve Graphviz links and styles while stripping active content before mounting the graph.
      for (const element of [svg, ...svg.querySelectorAll('*')]) {
        if (
          ['script', 'foreignobject', 'animate', 'animatemotion', 'animatetransform', 'set'].includes(
            element.localName.toLowerCase(),
          )
        ) {
          element.remove();
          continue;
        }

        for (const attribute of Array.from(element.attributes)) {
          const name = attribute.localName.toLowerCase();

          if (
            name.startsWith('on') ||
            (name === 'href' && !/^https?:$/.test(new URL(attribute.value, href).protocol))
          ) {
            element.removeAttributeNode(attribute);
          }
        }
      }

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
    stage.scrollTo(0, 0);
    title.textContent = `${String(current + 1)} / ${String(links.length)} · ${alt}`;

    if (source !== null && source !== undefined) source.href = link.href;

    load(link, alt).then(
      (loaded) => {
        if (!active()) return;

        const holder = root.createElement('div');

        holder.className = 'viewer-image';
        // Its stylesheet reaches nothing of the page.
        holder.attachShadow({ mode: 'open' }).append(loaded.element);
        stage.replaceChildren(holder);
        image = loaded;
        fitImage();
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

  const step = (delta: 1 | -1): void => {
    for (let tried = 0; tried < links.length; tried++) {
      const next = (current + delta * (tried + 1) + links.length) % links.length;
      const candidate = links[next];

      if (candidate !== undefined && eligible(candidate)) {
        show(next);

        return;
      }
    }
  };

  for (const [index, link] of links.entries())
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !eligible(link))
        return;

      event.preventDefault();
      lockScroll();
      dialog.showModal();
      show(index);
    });

  const actions: Readonly<Record<string, () => void>> = {
    previous: () => {
      step(-1);
    },
    next: () => {
      step(1);
    },
    in: () => {
      zoom(scale * 1.25);
    },
    out: () => {
      zoom(scale / 1.25);
    },
    fit: () => {
      fitImage();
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

  // Two fingers apart on a trackpad, or the wheel with Control: zoom the image around the pointer.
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

  // Stop two-finger touches from triggering Safari's page pinch-zoom while keeping single taps live for SVG boxes.
  stage.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length > 1) event.preventDefault();
    },
    { passive: false },
  );

  // Single-pointer dragging pans; two-finger touch gestures pan and pinch-zoom; taps highlight SVG boxes on touch screens.
  const pointers = new Map<number, { readonly x: number; readonly y: number }>();
  let dragged = false;
  let panOrigin = { x: 0, y: 0 };
  let panAnchor = { x: 0, y: 0 };

  const anchorSinglePointer = (): void => {
    const [remaining] = pointers.values();

    if (remaining === undefined) return;

    panOrigin = { x: remaining.x, y: remaining.y };
    panAnchor = { x: remaining.x + stage.scrollLeft, y: remaining.y + stage.scrollTop };
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!pointers.has(event.pointerId)) return;

    if (pointers.size === 1) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      dragged ||= Math.hypot(event.clientX - panOrigin.x, event.clientY - panOrigin.y) > 4;
      stage.scrollTo(panAnchor.x - event.clientX, panAnchor.y - event.clientY);

      return;
    }

    if (pointers.size !== 2) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      return;
    }

    const [firstBefore, secondBefore] = [...pointers.values()];

    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    const [firstAfter, secondAfter] = [...pointers.values()];

    if (
      firstBefore === undefined ||
      secondBefore === undefined ||
      firstAfter === undefined ||
      secondAfter === undefined
    )
      return;

    const distanceBefore = Math.hypot(firstBefore.x - secondBefore.x, firstBefore.y - secondBefore.y);
    const distanceAfter = Math.hypot(firstAfter.x - secondAfter.x, firstAfter.y - secondAfter.y);
    const midBeforeX = (firstBefore.x + secondBefore.x) / 2;
    const midBeforeY = (firstBefore.y + secondBefore.y) / 2;
    const midAfterX = (firstAfter.x + secondAfter.x) / 2;
    const midAfterY = (firstAfter.y + secondAfter.y) / 2;

    stage.scrollTo(stage.scrollLeft - (midAfterX - midBeforeX), stage.scrollTop - (midAfterY - midBeforeY));

    if (distanceBefore > 0 && distanceAfter > 0) {
      const box = stage.getBoundingClientRect();

      zoom((scale * distanceAfter) / distanceBefore, midAfterX - box.left, midAfterY - box.top);
    }
  };

  const onPointerEnd = (event: PointerEvent): void => {
    if (!pointers.delete(event.pointerId)) return;

    if (pointers.size === 1) anchorSinglePointer();
    else if (pointers.size === 0) {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
    }
  };

  const stopPointers = (): void => {
    pointers.clear();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerEnd);
    window.removeEventListener('pointercancel', onPointerEnd);
  };

  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') {
      if (event.button !== 0) return;

      const box = stage.getBoundingClientRect();

      // Leave clicks on the stage's native scrollbars to the browser.
      if (event.clientX - box.left >= stage.clientWidth || event.clientY - box.top >= stage.clientHeight) return;

      event.preventDefault();
    }

    const hadPointers = pointers.size > 0;

    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size === 1) {
      dragged = false;
      anchorSinglePointer();
    } else {
      dragged = true;
    }

    if (!hadPointers) {
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerEnd);
      window.addEventListener('pointercancel', onPointerEnd);
    }
  });

  stage.addEventListener(
    'click',
    (event) => {
      if (event.detail === 0) return;

      if (dragged) {
        dragged = false;
        event.preventDefault();

        return;
      }

      if (computer.matches) return;

      const node = event
        .composedPath()
        .find((target): target is Element => target instanceof Element && target.classList.contains('node'));

      const highlighted = node?.classList.contains('highlighted') ?? false;

      for (const other of image?.element.querySelectorAll('.node.highlighted') ?? [])
        other.classList.remove('highlighted');

      if (node === undefined) return;

      event.preventDefault();

      if (!highlighted) node.classList.add('highlighted');
    },
    { capture: true },
  );

  dialog.addEventListener('close', () => {
    stopPointers();
    unlockScroll();
  });
}

const button = (action: string, label: string, sign: string): string =>
  `<button type="button" value="${action}" aria-label="${label}" title="${label}">${sign}</button>`;

/** The dialog and its script, to write at the end of a page that shows figures. */
export const IMAGE_VIEWER_HTML: string = `<dialog class="viewer" aria-label="Image viewer">
<div class="viewer-bar"><strong class="viewer-title" aria-live="polite"></strong><div class="viewer-controls">${[
  button('out', 'Zoom out (-)', '−'),
  button('in', 'Zoom in (+)', '+'),
  button('fit', 'Whole image (0)', 'Fit'),
  button('previous', 'Previous (←)', '←'),
  button('next', 'Next (→)', '→'),
  '<a class="viewer-source" target="_blank" rel="noopener" aria-label="Open source file" title="Open source file">↗</a>',
  button('close', 'Close (Esc)', '✕'),
].join('')}</div></div>
<div class="viewer-stage"></div>
</dialog>
<script>(${viewImages.toString()})(document);</script>`;

/** The dialog's look, in the colors of the reports' pages. */
export const IMAGE_VIEWER_STYLE = `
html:has(.viewer[open]), html:has(.viewer[open]) body { overflow: hidden; overscroll-behavior: none; }
.viewer { width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overscroll-behavior: contain; background: var(--surface); color: inherit; }
.viewer[open] { display: flex; flex-direction: column; }
.viewer-bar { display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1rem; border-bottom: 1px solid var(--border-soft); touch-action: manipulation; }
.viewer-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.viewer-controls { display: flex; align-items: center; gap: 0.4rem; flex: none; }
.viewer-controls button, .viewer-controls a { display: inline-flex; align-items: center; justify-content: center; min-width: 2.4rem; height: 2.2rem; padding: 0 0.6rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-alt); color: inherit; font: inherit; text-decoration: none; cursor: pointer; }
.viewer-controls button:hover, .viewer-controls a:hover { border-color: var(--link); text-decoration: none; }
.viewer-controls button:focus-visible, .viewer-controls a:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
.viewer-stage { flex: 1; display: flex; min-height: 0; overflow: auto; overscroll-behavior: contain; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; }
.viewer-stage:active { cursor: grabbing; }
.viewer-image { flex: none; margin: auto; }
@media (max-width: 48rem) {
  .viewer-bar { flex-wrap: wrap; gap: 0.35rem; padding: 0.45rem 0.6rem; }
  .viewer-title { flex: 1 0 100%; font-size: 0.85rem; }
  .viewer-controls { width: 100%; justify-content: space-between; gap: 0.3rem; }
  .viewer-controls button, .viewer-controls a { flex: 1; min-width: 0; height: 2.25rem; padding: 0 0.35rem; font-size: 0.9rem; }
}
`;
