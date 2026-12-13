'use client';

/**
 * The reset button: every facet cleared at once, the sort kept.
 *
 * The button disappears after clearing the selection. It hands focus to a preceding control, or to the next control
 * when it is first, so that keyboard navigation continues within the group.
 *
 * Invariants, checked by `components.test.tsx`:
 *     - Hidden without a selection, clears every facet and keeps the sort, focus handed back, Enter and Space, no text
 *       of its own.
 */
import type { ComponentProps, ReactNode } from 'react';

import type { FacetedCollectionBinding } from '../use-faceted-collection.js';

/** Every text of the reset button: no default, no English. */
export interface FacetsResetLabels {
  /** The button's text, e.g. "Reset filters". */
  readonly reset: string;
}

/** The reset's props: a button's, plus the binding and the labels. */
export interface FacetsResetProps extends Omit<ComponentProps<'button'>, 'onClick' | 'disabled' | 'type'> {
  readonly binding: FacetedCollectionBinding;
  readonly labels: FacetsResetLabels;
}

function focusIn(root: Element, forward: boolean): boolean {
  if (root instanceof HTMLElement) {
    if (root.hidden || root.inert || root.getAttribute('aria-hidden') === 'true') return false;

    if (root.tabIndex >= 0 && !('disabled' in root && root.disabled === true)) {
      root.focus();

      if (root.ownerDocument.activeElement === root) return true;
    }
  }

  const sibling = forward ? 'nextElementSibling' : 'previousElementSibling';

  for (let child = forward ? root.firstElementChild : root.lastElementChild; child !== null; child = child[sibling]) {
    if (focusIn(child, forward)) return true;
  }

  return false;
}

function focusBeside(element: Element, forward: boolean): boolean {
  const sibling = forward ? 'nextElementSibling' : 'previousElementSibling';

  for (let candidate = element[sibling]; candidate !== null; candidate = candidate[sibling]) {
    if (focusIn(candidate, forward)) return true;
  }

  return false;
}

/**
 * Clears every facet's selection at once: the sort is kept, and the listing returns directly to page 1.
 *
 * @param props - The binding, the labels, and a button's props; `children` replace the label.
 * @returns A button rendered only while something is selected. Activating it hands focus to a nearby control.
 *
 * @example
 * <FacetsReset binding={binding} labels={{ reset: 'Reset filters' }} />
 */
export function FacetsReset({ binding, labels, children, ...props }: FacetsResetProps): ReactNode {
  const selected = Object.values(binding.state.facets).some((values) => values.length > 0);

  if (!selected) return null;

  return (
    <button
      type="button"
      data-slot="facets-reset"
      onClick={(event) => {
        if (!focusBeside(event.currentTarget, false)) focusBeside(event.currentTarget, true);

        binding.dispatch({ type: 'clear' });
      }}
      {...props}
    >
      {children ?? labels.reset}
    </button>
  );
}
