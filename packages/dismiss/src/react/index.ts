'use client';

/**
 * `@figatellultimate/dismiss/react`: a select whose list opens below its trigger, closed by a tap on that trigger and
 * kept closed. React's side of `tapToClose` (`../index.ts`, which says why and how), shared by the page select of
 * `@figatellultimate/facets/react` and the search's sort of `@figatellultimate/search/react`. Beside it, the open
 * state of every popup, forgotten once its page is left (`use-popup-state.ts`), and the ref of an element its caller
 * reads too (`use-shared-ref.ts`).
 *
 * Key design decisions:
 *     - An entry of its own beside the pure model, React an optional peer: the model's entry still knows no DOM nor
 *       framework (its `tsconfig.json` has no DOM library and leaves this folder out; this one's adds it).
 *     - Radix's outside `pointerdown` read by its position on the trigger: its target is the document.
 *
 * Invariant (`components.test.tsx` in `facets`, `search-box-sort.test.tsx` in `search`): a tap on the trigger of
 * an open list closes it, and it stays closed.
 */
import { useMemo, useRef, type MouseEvent, type RefObject } from 'react';

import { tapToClose, within } from '../index.js';

export { useSharedRef } from './use-shared-ref.js';
export { usePopupState, type PopupState, type PopupStateProps } from './use-popup-state.js';

/** The pointer event Radix hands an outside `pointerdown`, the part read here. */
export interface OutsideEvent {
  readonly detail: { readonly originalEvent: PointerEvent };
}

/**
 * Closing a select by a tap on its trigger, without its click opening it again.
 *
 * @returns The trigger's ref, the list's `onPointerDownOutside`, and the trigger's `onClick`.
 *
 * @example
 * const { trigger, closesOnTrigger, swallowsReopen } = useTapToClose();
 * <Select.Trigger ref={trigger} onClick={swallowsReopen} />
 * <Select.Content position="popper" onPointerDownOutside={closesOnTrigger} />
 */
export function useTapToClose(): {
  readonly trigger: RefObject<HTMLButtonElement | null>;
  readonly closesOnTrigger: (event: OutsideEvent) => void;
  readonly swallowsReopen: (event: MouseEvent<HTMLButtonElement>) => void;
} {
  const trigger = useRef<HTMLButtonElement>(null);
  const dismissalRef = useRef<ReturnType<typeof tapToClose> | null>(null);

  const dismissal = (): ReturnType<typeof tapToClose> => {
    dismissalRef.current ??= tapToClose();

    return dismissalRef.current;
  };

  return useMemo(
    () => ({
      trigger,
      closesOnTrigger: (event: OutsideEvent) => {
        const button = trigger.current;
        const { target, clientX, clientY } = event.detail.originalEvent;

        if (button === null) return;

        // Its target is the document (the page under an open list takes no pointer): its position tells.
        const onTrigger =
          (target instanceof Node && button.contains(target)) ||
          within({ x: clientX, y: clientY }, button.getBoundingClientRect());

        dismissal().pressedOutside(onTrigger, performance.now());
      },
      swallowsReopen: (event: MouseEvent<HTMLButtonElement>) => {
        if (dismissal().click(performance.now()) && event.detail !== 0) event.preventDefault();
      },
    }),
    [],
  );
}
