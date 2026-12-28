import type { AcceptanceSuite } from './acceptance.ts';

/** Records the address and settled position after following a table-of-contents link. */
export function checkAnchorPosition(
  check: AcceptanceSuite['check'],
  url: string,
  hash: string | null,
  scrollY: number,
): void {
  check(
    hash?.startsWith('#') === true && decodeURIComponent(new URL(url).hash) === hash,
    'A table-of-contents link did not reach its anchor',
  );
  check(scrollY > 0, `${url} expected scrollY > 0, received ${String(scrollY)}`);
}
