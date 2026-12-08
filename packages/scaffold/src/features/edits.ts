/**
 * Edits and probes: how a feature changes files that already exist, and how it is recognized in a project, as data.
 *
 *     Feature ──> edits(context) ──> SourceEdit[] ──> apply (ts-morph) ──> new contents, or conflicts
 *     Feature ──> detect         ──> Probe[]      ──> readInstalled    ──> installed, when no trace says it
 *
 * Key design decisions:
 *     - An edit names a place (a file, a root, a path of keys) and the code to put there, never a text position: the
 *       same edit applies to the scaffolded file and to the same file once its user has rewritten it.
 *     - Edits are idempotent: one whose code is already there is a no-op, so `figatellultimate add` can replay the
 *       edits of a feature into a project that has part of it.
 *     - A root is the object a module is built around: `export default defineConfig({...})` (its first argument) or
 *       `const nav = {...} as const satisfies ...`; calls, `as` and `satisfies` around it are seen through.
 *     - Probes are data too, so the pure part of the engine says how a feature is recognized and the code that reads
 *       the disk evaluates it.
 *
 * Limitation: a value is compared as code with its whitespace removed; the same value written differently (other
 * quotes, other order) is a different value and its edit a conflict.
 */

/** The object a module is built around. */
export type EditRoot = { readonly kind: 'default-export' } | { readonly kind: 'const'; readonly name: string };

/** Named imports added to a module, merged into an import of the same module when there is one. */
export interface ImportEdit {
  readonly kind: 'import';
  readonly file: string;
  readonly from: string;
  readonly names: readonly string[];
  readonly typeOnly?: boolean | undefined;
}

/** A property added to an object, `path` naming the objects from the root, created when missing. */
export interface EntryEdit {
  readonly kind: 'entry';
  readonly file: string;
  readonly root: EditRoot;
  readonly path: readonly string[];
  readonly key: string;
  /** The value, as code. */
  readonly value: string;
}

/** An element added to an array, `path` naming it from the root; the array is created when missing. */
export interface ItemEdit {
  readonly kind: 'item';
  readonly file: string;
  readonly root: EditRoot;
  readonly path: readonly string[];
  /** The element, as code (`...blog.navigation` included). */
  readonly value: string;
}

/**
 * A statement inserted before a module's default export, or at its end without one: after the declarations it may
 * read, before the export that reads it.
 */
export interface StatementEdit {
  readonly kind: 'statement';
  readonly file: string;
  readonly code: string;
}

/** A change to a file that exists already. */
export type SourceEdit = ImportEdit | EntryEdit | ItemEdit | StatementEdit;

/** A sign that a feature is in a project. */
export type Probe =
  | { readonly kind: 'file'; readonly path: string }
  | {
      readonly kind: 'key';
      readonly file: string;
      readonly root: EditRoot;
      readonly path: readonly string[];
      readonly key: string;
    }
  | { readonly kind: 'import'; readonly file: string; readonly name: string };

/**
 * Describes a root for a person: `export default` or the name of the constant.
 *
 * @param root - The root.
 * @returns Its description, as code.
 *
 * @example
 * describeRoot({ kind: 'const', name: 'nav' }); // 'const nav'
 */
export function describeRoot(root: EditRoot): string {
  return root.kind === 'default-export' ? 'export default' : `const ${root.name}`;
}
