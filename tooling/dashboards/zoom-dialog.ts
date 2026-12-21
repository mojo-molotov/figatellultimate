/**
 * A dashboard's zoom dialog: one chart enlarged in a modal, widened by buttons or the wheel so that close points
 * part, each readable one after the other.
 *
 *     a button ──> <dialog> ──┬── head: title, −, level, +, 1×, close
 *                             ├── stage (scrolls) ──> canvas, as wide as the zoom: what `build` draws
 *                             └── readout: what the pointer or the focus is on
 *
 * Key design decisions:
 *     - The platform's `<dialog>`, no library: `showModal` puts the rest of the page out of reach; the dialog keeps
 *       Tab and Shift+Tab inside itself, closes on Escape or its close button, and gives the focus back to its opener.
 *     - Zoom widens the canvas instead of scaling it: points move apart while they and the text keep their size, and
 *       the stage scrolls along. From 1× to 8×, by quarter steps.
 *     - The wheel zooms only when it turns mostly vertically, so a trackpad's sideways swipe still scrolls the stage.
 *     - A readout line, announced politely, says what a point holds: a tooltip would sit under the dialog's top layer.
 *     - Self-contained, without imports or module constants: it is shipped to the page as its source, like every
 *       client helper of the dashboards.
 *
 * Invariants, checked by `zoom-dialog.test.ts`:
 *     - The focus never leaves an open dialog by Tab, and returns to its opener once it closes.
 *     - The zoom never goes below 1× nor above 8×, whether by buttons or the wheel, and a zoom button at its bound
 *       keeps the focus.
 */

/** What a zoom dialog shows. */
export interface ZoomDialogOptions {
  /** The dialog's title, also its accessible name. */
  readonly title: string;
  /** The control that opens it: it gets the focus back once the dialog closes. */
  readonly opener: HTMLElement;
  /** Draws the chart into `canvas`, whose width follows the zoom; `readout` is the line to write a point's value in. */
  readonly build: (canvas: HTMLElement, readout: HTMLElement) => void;
}

/**
 * Opens a modal dialog showing a chart enlarged, zoomable in and out.
 *
 * @param options - Its title, its opener and what it draws.
 * @returns The open dialog; it removes itself from the page once closed.
 * @example
 * button.addEventListener('click', () => {
 *   openZoomDialog({ title: 'build', opener: button, build: (canvas) => canvas.append(drawGauge()) });
 * });
 */
export function openZoomDialog(options: ZoomDialogOptions): HTMLDialogElement {
  const doc = options.opener.ownerDocument;
  const dialog = doc.createElement('dialog');
  const head = doc.createElement('div');
  const title = doc.createElement('h2');
  const level = doc.createElement('span');
  const stage = doc.createElement('div');
  const canvas = doc.createElement('div');
  const readout = doc.createElement('p');

  const button = (label: string, text: string): HTMLButtonElement => {
    const b = doc.createElement('button');

    b.type = 'button';
    b.className = 'ctl-btn';
    b.setAttribute('aria-label', label);
    b.textContent = text;

    return b;
  };

  const zoomOut = button('Zoom out', '−');
  const zoomIn = button('Zoom in', '+');
  const reset = button('Reset the zoom', '1×');
  const close = button('Close', '×');
  let zoom = 1;

  dialog.className = 'zoom-dialog';
  dialog.setAttribute('aria-label', options.title);
  head.className = 'zoom-head';
  title.textContent = options.title;
  level.className = 'zoom-level mono';
  level.setAttribute('aria-live', 'polite');
  stage.className = 'zoom-stage';
  stage.tabIndex = 0;
  stage.setAttribute('aria-label', `${options.title}, zoomable`);
  canvas.className = 'zoom-canvas';
  readout.className = 'zoom-readout muted';
  readout.setAttribute('aria-live', 'polite');
  head.append(title, zoomOut, level, zoomIn, reset, close);
  stage.append(canvas);
  dialog.append(head, stage, readout);

  const setZoom = (next: number): void => {
    zoom = Math.min(8, Math.max(1, Math.round(next * 4) / 4));
    canvas.style.width = `${String(zoom * 100)}%`;
    level.textContent = `${String(zoom)}×`;
    // Marked, never disabled: a disabled button would drop the focus out of the dialog.
    zoomOut.setAttribute('aria-disabled', String(zoom <= 1));
    zoomIn.setAttribute('aria-disabled', String(zoom >= 8));
  };

  const finish = (): void => {
    if (dialog.open) dialog.close();

    dialog.remove();
    options.opener.focus();
  };

  zoomOut.addEventListener('click', () => {
    setZoom(zoom / 1.5);
  });
  zoomIn.addEventListener('click', () => {
    setZoom(zoom * 1.5);
  });
  reset.addEventListener('click', () => {
    setZoom(1);
  });
  close.addEventListener('click', finish);
  stage.addEventListener(
    'wheel',
    (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      event.preventDefault();
      setZoom(zoom * (event.deltaY < 0 ? 1.25 : 0.8));
    },
    { passive: false },
  );
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    finish();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      finish();

      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = [...dialog.querySelectorAll<HTMLElement>('button, [tabindex="0"]')];

    const first = focusable[0];
    const last = focusable.at(-1);
    const active = doc.activeElement;

    if (first === undefined || last === undefined) return;

    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  });

  options.build(canvas, readout);
  setZoom(1);
  doc.body.append(dialog);
  dialog.showModal();
  stage.focus();

  return dialog;
}
