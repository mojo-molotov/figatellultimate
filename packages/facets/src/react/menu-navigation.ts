/**
 * Keyboard navigation shared by Radix dropdown menus: recursive enabled-item discovery and minimal scrolling before
 * Radix focuses the next item, avoiding Blink's native centering jumps on long menus.
 *
 * Invariants, checked by `menu-navigation.test.ts` and both menu consumers:
 *     - Nested and disabled items are handled; Home, End, arrows and page keys reveal the correct target.
 */

/** The keyboard-event properties the menu navigation reads. */
export interface MenuKeyboardEvent {
  readonly altKey: boolean;
  readonly ctrlKey: boolean;
  readonly currentTarget: HTMLElement;
  readonly key: string;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  readonly target: EventTarget | null;
}

/**
 * Finds enabled items of a Radix menu, including items nested in links or groups.
 *
 * @param root - The menu's root element.
 * @returns Enabled `menuitem` elements in document order.
 *
 * @example
 * menuItemsOf(menuElement); // [firstItem, secondItem]
 */
export function menuItemsOf(root: Element): HTMLElement[] {
  const items: HTMLElement[] = [];

  for (const child of root.children) {
    if (
      child instanceof HTMLElement &&
      child.getAttribute('role') === 'menuitem' &&
      !child.hasAttribute('data-disabled')
    )
      items.push(child);
    else items.push(...menuItemsOf(child));
  }

  return items;
}

/**
 * Reveals the next keyboard-targeted item before Radix focuses it, without Blink's native centering jump.
 *
 * @param event - The menu's keyboard event.
 * @returns Nothing; the menu's scroll position is adjusted when needed.
 *
 * @example
 * <DropdownMenu.Content onKeyDownCapture={revealNextMenuItem} />
 */
export function revealNextMenuItem(event: MenuKeyboardEvent): void {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

  const list = event.currentTarget;
  const items = menuItemsOf(list);

  if (items.length === 0) return;

  let next: HTMLElement | undefined;

  if (event.target === list) {
    if (event.key === 'ArrowDown' || event.key === 'Home' || event.key === 'PageUp') next = items[0];
    else if (event.key === 'ArrowUp' || event.key === 'End' || event.key === 'PageDown') next = items.at(-1);
  } else {
    const index = event.target instanceof HTMLElement ? items.indexOf(event.target) : -1;

    if (index === -1) return;

    if (event.key === 'ArrowDown') next = items[index + 1];
    else if (event.key === 'ArrowUp') next = items[index - 1];
    else if (event.key === 'Home' || event.key === 'PageUp') next = items[0];
    else if (event.key === 'End' || event.key === 'PageDown') next = items.at(-1);
  }

  if (next === undefined) return;

  const containerRect = list.getBoundingClientRect();
  const itemRect = next.getBoundingClientRect();
  const style = getComputedStyle(list);

  const topEdge =
    containerRect.top + (Number.parseFloat(style.borderTopWidth) || 0) + (Number.parseFloat(style.paddingTop) || 0);

  const bottomEdge =
    containerRect.bottom -
    (Number.parseFloat(style.borderBottomWidth) || 0) -
    (Number.parseFloat(style.paddingBottom) || 0);

  if (itemRect.bottom > bottomEdge) list.scrollTop += Math.ceil(itemRect.bottom - bottomEdge);
  else if (itemRect.top < topEdge) list.scrollTop -= Math.ceil(topEdge - itemRect.top);
}
