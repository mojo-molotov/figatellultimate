/** A named group of code tabs: its fence markers and whether the reader's choice is remembered. */
export interface MdxCodeGroup {
  readonly tabs: readonly [string, ...string[]];
  readonly remembered?: boolean | undefined;
}

/** Package-manager tabs available without a declaration. */
export const DEFAULT_CODE_GROUPS: Readonly<Record<string, MdxCodeGroup>> = {
  'package-manager': { tabs: ['npm', 'pnpm', 'yarn', 'bun'], remembered: true },
};
