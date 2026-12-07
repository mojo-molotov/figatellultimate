// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Whirl } from '../index.js';

afterEach(() => {
  cleanup();
});

/** The button holding a whirling icon, and the icon's box. */
function renderButton() {
  render(
    <button type="button">
      {/* A component's own wrapper around the icon: the button still starts it. */}
      <span data-slot="icon">
        <Whirl>
          <svg aria-hidden />
        </Whirl>
      </span>
      «Filtres»
    </button>,
  );
  const button = screen.getByRole('button', { name: '«Filtres»' });
  const whirl = button.querySelector('[data-slot="whirl"]');

  if (!(whirl instanceof HTMLElement)) throw new Error('no whirl');

  return { button, whirl };
}

/** The pointer entering or leaving the button, as a mouse or a finger. */
const pointer = (target: HTMLElement, type: 'pointerenter' | 'pointerleave', pointerType: string): void => {
  act(() => {
    target.dispatchEvent(new PointerEvent(type, { pointerType }));
  });
};

describe('Whirl', () => {
  it('whirls as its button is hovered with a mouse, to the end of its turn, once the pointer has left too', () => {
    const { button, whirl } = renderButton();

    // Precondition: still before any hover.
    expect(whirl.hasAttribute('data-whirling')).toBe(false);
    pointer(button, 'pointerenter', 'mouse');
    expect(whirl.hasAttribute('data-whirling')).toBe(true);
    pointer(button, 'pointerleave', 'mouse');
    // Left half-way: it turns on.
    expect(whirl.hasAttribute('data-whirling')).toBe(true);
    fireEvent.animationEnd(whirl);
    expect(whirl.hasAttribute('data-whirling')).toBe(false);
    pointer(button, 'pointerenter', 'mouse');
    expect(whirl.hasAttribute('data-whirling')).toBe(true);
  });

  it('never whirls for a touch, which has no hover', () => {
    const { button, whirl } = renderButton();

    pointer(button, 'pointerenter', 'touch');

    expect(whirl.hasAttribute('data-whirling')).toBe(false);
  });
});
