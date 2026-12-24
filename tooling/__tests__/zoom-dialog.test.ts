// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';

import { graphZoom } from '../dashboards/graphs.ts';
import { openZoomDialog } from '../dashboards/zoom-dialog.ts';

const press = (target: EventTarget, key: string, shiftKey = false): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });

  target.dispatchEvent(event);

  return event;
};

const open = (): { readonly opener: HTMLButtonElement; readonly dialog: HTMLDialogElement } => {
  const opener = document.createElement('button');

  opener.textContent = 'Enlarge';
  document.body.append(opener);
  opener.focus();

  const dialog = openZoomDialog({
    title: 'build',
    opener,
    build: (canvas, readout) => {
      const dot = document.createElement('button');

      dot.textContent = 'Run #1';
      dot.addEventListener('focus', () => {
        readout.textContent = 'Run #1: 1.20 s';
      });
      canvas.append(dot);
    },
  });

  return { opener, dialog };
};

const zoomOf = (dialog: HTMLDialogElement): string =>
  dialog.querySelector<HTMLElement>('.zoom-canvas')?.style.width ?? '';

const control = (dialog: HTMLDialogElement, label: string): HTMLButtonElement => {
  const found = dialog.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

  if (found === null) throw new Error(`no ${label} button`);

  return found;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('the zoom dialog', () => {
  it('opens modal on what it draws, and closes by Escape or its button, giving the focus back to its opener', () => {
    const first = open();

    expect(first.dialog.open).toBe(true);
    expect(first.dialog.getAttribute('aria-label')).toBe('build');
    expect(first.dialog.contains(document.activeElement)).toBe(true);
    expect(first.dialog.querySelector('.zoom-canvas')?.textContent).toBe('Run #1');
    expect(press(first.dialog, 'Escape').defaultPrevented).toBe(true);
    expect(first.dialog.isConnected).toBe(false);
    expect(document.activeElement).toBe(first.opener);

    const second = open();

    control(second.dialog, 'Close').click();
    expect(second.dialog.isConnected).toBe(false);
    expect(document.activeElement).toBe(second.opener);
  });

  it('keeps Tab and Shift+Tab inside, and writes the focused point in its readout', () => {
    const { dialog } = open();

    const focusable = [...dialog.querySelectorAll<HTMLElement>('button, [tabindex="0"]')];

    const first = focusable[0];
    const last = focusable.at(-1);

    expect(focusable.length).toBeGreaterThan(2);

    last?.focus();
    expect(press(last ?? dialog, 'Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);
    expect(press(first ?? dialog, 'Tab', true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(last);

    dialog.querySelector<HTMLButtonElement>('.zoom-canvas button')?.focus();
    expect(dialog.querySelector('.zoom-readout')?.textContent).toBe('Run #1: 1.20 s');
  });

  it('zooms between 1× and 8× by its buttons and a vertical wheel, never by a sideways one', () => {
    const { dialog } = open();
    const stage = dialog.querySelector('.zoom-stage');

    const wheel = (deltaX: number, deltaY: number): WheelEvent => {
      const event = new WheelEvent('wheel', { deltaX, deltaY, cancelable: true });

      stage?.dispatchEvent(event);

      return event;
    };

    expect(zoomOf(dialog)).toBe('100%');
    expect(control(dialog, 'Zoom out').getAttribute('aria-disabled')).toBe('true');

    // Pressed by keyboard to its bound, a zoom button keeps the focus: disabled, it would drop it out of the dialog.
    control(dialog, 'Zoom in').focus();

    for (let i = 0; i < 10; i += 1) control(dialog, 'Zoom in').click();

    expect(zoomOf(dialog)).toBe('800%');
    expect(control(dialog, 'Zoom in').getAttribute('aria-disabled')).toBe('true');
    expect(control(dialog, 'Zoom in').disabled).toBe(false);
    expect(document.activeElement).toBe(control(dialog, 'Zoom in'));

    control(dialog, 'Reset the zoom').click();
    expect(zoomOf(dialog)).toBe('100%');
    expect(wheel(0, -100).defaultPrevented).toBe(true);
    expect(zoomOf(dialog)).toBe('125%');
    expect(wheel(100, 10).defaultPrevented).toBe(false);
    expect(zoomOf(dialog)).toBe('125%');

    for (let i = 0; i < 20; i += 1) wheel(0, 100);

    expect(zoomOf(dialog)).toBe('100%');
  });
});

describe("a graph's zoom buttons", () => {
  it.each([
    ['fitted to a wide screen, past the bound', 1290, 'Zoom in', 1290],
    ['fitted to a narrow one, under the bound', 100, 'Zoom out', 100],
    ['fitted between the bounds', 500, 'Zoom in', 575],
  ])('never take a drawing the other way: %s', (_case, room, name, expected) => {
    const canvas = document.createElement('div');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    Object.defineProperty(canvas, 'clientWidth', { value: room });
    Object.defineProperty(svg, 'viewBox', { value: { baseVal: { width: 500 } } });
    canvas.style.padding = '0px';
    canvas.append(svg);
    document.body.append(canvas);

    const { buttons } = graphZoom(
      {
        el: (tag, cls, text) =>
          Object.assign(document.createElement(tag), { className: cls ?? '', textContent: text ?? '' }),
      },
      canvas,
    );

    buttons.find(({ textContent }) => textContent === 'Fit to width')?.click();
    expect(svg.style.width).toBe(`${String(room)}px`);
    buttons.find((button) => button.getAttribute('aria-label') === name)?.click();

    expect(svg.style.width).toBe(`${String(expected)}px`);
  });
});
