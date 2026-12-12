/** A named group of code tabs: its fence markers and whether the reader's choice is remembered. */
export interface MdxCodeGroup {
  readonly tabs: readonly [string, ...string[]];
  readonly remembered?: boolean | undefined;
}

/** Package-manager tabs available without a declaration. */
export const DEFAULT_CODE_GROUPS: Readonly<Record<string, MdxCodeGroup>> = {
  'package-manager': { tabs: ['npm', 'pnpm', 'yarn', 'bun'], remembered: true },
};

/**
 * Finds the first marker declared more than once, across every group.
 *
 * @param groups - Code groups and their fence markers.
 * @returns The conflicting marker and both group names, or `undefined` when every marker is unique.
 *
 * @example
 * codeGroupMarkerConflict({ docs: { tabs: ['npm'] }, tools: { tabs: ['npm'] } });
 */
export function codeGroupMarkerConflict(
  groups: Readonly<Record<string, { readonly tabs: readonly string[] }>>,
): { readonly marker: string; readonly first: string; readonly second: string } | undefined {
  const owners = new Map<string, string>();

  for (const [group, declaration] of Object.entries(groups)) {
    for (const marker of declaration.tabs) {
      const first = owners.get(marker);

      if (first !== undefined) return { marker, first, second: group };

      owners.set(marker, group);
    }
  }

  return undefined;
}
