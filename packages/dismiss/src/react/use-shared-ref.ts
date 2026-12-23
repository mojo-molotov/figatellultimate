'use client';

/**
 * One element for two refs: the component's own, which its focus or its measures need, and its caller's.
 *
 * Key design decisions:
 *     - One callback, stable as long as both refs are: a new one at each render would detach and attach the element
 *       again, and call the caller's function each time.
 *     - A ref function may return its cleanup, which React then calls instead of the function with `null`: the other
 *       ref is emptied at that moment.
 *
 * Invariants, checked by `use-shared-ref.test.tsx` in `facets` (this package renders nothing itself):
 *     - Both refs hold the element while it is there, and neither afterwards, whatever kind each one is.
 *     - The caller's function is not called again by a render that changes nothing.
 */
import { useCallback, type Ref, type RefCallback } from 'react';

/** Gives the element to a ref; returns what takes it back. */
function attach<T>(ref: Ref<T> | undefined, element: T | null): () => void {
  if (typeof ref === 'function') {
    const cleanup = ref(element);

    return typeof cleanup === 'function'
      ? cleanup
      : () => {
          ref(null);
        };
  }

  if (ref !== undefined && ref !== null) ref.current = element;

  return () => {
    if (ref !== undefined && ref !== null) ref.current = null;
  };
}

/**
 * The ref of an element that two parties read.
 *
 * @param own - The component's ref.
 * @param given - The caller's, from its props.
 * @returns The ref to set on the element.
 *
 * @example
 * function Field({ ref, ...props }: ComponentProps<'input'>) {
 *   const field = useRef<HTMLInputElement>(null);
 *
 *   return <input ref={useSharedRef(field, ref)} {...props} />;
 * }
 */
export function useSharedRef<T>(own: Ref<T> | undefined, given: Ref<T> | undefined): RefCallback<T> {
  return useCallback(
    (element) => {
      const detachments = [attach(own, element), attach(given, element)];

      return () => {
        for (const detach of detachments) detach();
      };
    },
    [own, given],
  );
}
