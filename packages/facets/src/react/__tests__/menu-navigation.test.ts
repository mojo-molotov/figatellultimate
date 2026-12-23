// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

import { menuItemsOf, revealNextMenuItem, type MenuKeyboardEvent } from '../menu-navigation.js';

const keyboard = (list: HTMLElement, key: string, target: EventTarget = list): MenuKeyboardEvent => ({
  altKey: false,
  ctrlKey: false,
  currentTarget: list,
  key,
  metaKey: false,
  shiftKey: false,
  target,
});

describe('menu navigation', () => {
  it('finds nested enabled items and reveals the next target within the menu @allure.label.tag:accessibility', () => {
    document.body.innerHTML = `
      <div id="menu">
        <a role="menuitem" id="first">First</a>
        <a role="menuitem" data-disabled id="disabled">Disabled</a>
        <span><a role="menuitem" id="last">Last</a></span>
      </div>`;
    const list = document.querySelector<HTMLElement>('#menu');

    if (list === null) throw new Error('Missing menu fixture');

    const first = document.querySelector<HTMLElement>('#first');
    const last = document.querySelector<HTMLElement>('#last');

    if (first === null || last === null) throw new Error('Missing item fixture');

    expect(menuItemsOf(list)).toEqual([first, last]);

    list.getBoundingClientRect = () => new DOMRect(0, 0, 200, 100);
    first.getBoundingClientRect = () => new DOMRect(0, 10, 200, 20);
    last.getBoundingClientRect = () => new DOMRect(0, 120, 200, 20);

    revealNextMenuItem(keyboard(list, 'ArrowDown'));
    expect(list.scrollTop).toBe(0);

    revealNextMenuItem(keyboard(list, 'PageDown'));
    expect(list.scrollTop).toBe(40);

    first.getBoundingClientRect = () => new DOMRect(0, -30, 200, 20);
    revealNextMenuItem(keyboard(list, 'Home', first));
    expect(list.scrollTop).toBe(10);

    revealNextMenuItem(keyboard(list, 'ArrowDown', first));
    expect(list.scrollTop).toBe(50);

    revealNextMenuItem(keyboard(list, 'ArrowUp', last));
    expect(list.scrollTop).toBe(20);

    // A shortcut of the browser's or of the system's: the menu's place is not its business.
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'])
      revealNextMenuItem({ ...keyboard(list, 'PageDown'), [modifier]: true });

    expect(list.scrollTop).toBe(20);
  });
});
