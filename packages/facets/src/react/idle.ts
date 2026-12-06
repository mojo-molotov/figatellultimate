/**
 * Work deferred until the page's own is done, shared by the hooks that load ahead (`use-paged-collection.ts`,
 * `use-index-chunks.ts`): `requestIdleCallback` where there is one, a short delay elsewhere (Safari has none). Not
 * exported from the package. Covered by the tests of the hooks using it.
 */

/**
 * Runs some work once the browser is idle.
 *
 * @param run - The work.
 * @returns Cancels it, if it has not run yet.
 */
export function whenIdle(run: () => void): () => void {
  if (typeof requestIdleCallback === 'function') {
    const handle = requestIdleCallback(run);

    return () => {
      cancelIdleCallback(handle);
    };
  }

  const handle = setTimeout(run, 200);

  return () => {
    clearTimeout(handle);
  };
}
