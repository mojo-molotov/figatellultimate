/**
 * Conflicts: why a plan cannot be applied to a project, each with the code a person would add by hand.
 *
 * Key design decision: a conflict is a value, never an exception, and applying a plan gathers them all before
 * writing anything, so a user sees every place to fix at once and finds the project as it was.
 */

/** A file the plan creates exists already, with another content. */
export interface FileExistsConflict {
  readonly code: 'file-exists';
  readonly data: { readonly feature: string; readonly file: string };
  /** The file's planned content. */
  readonly fragment: string;
}

/** A file an edit changes does not exist. */
export interface MissingFileConflict {
  readonly code: 'missing-file';
  readonly data: { readonly feature: string; readonly file: string };
  readonly fragment: string;
}

/** The object an edit starts from (`export default`, a constant) is not in its file. */
export interface MissingRootConflict {
  readonly code: 'missing-root';
  readonly data: { readonly feature: string; readonly file: string; readonly root: string };
  readonly fragment: string;
}

/** A property on an edit's path is not the object or array the edit expects. */
export interface UnexpectedShapeConflict {
  readonly code: 'unexpected-shape';
  readonly data: {
    readonly feature: string;
    readonly file: string;
    readonly root: string;
    readonly path: readonly string[];
    readonly expected: 'object' | 'array';
  };
  readonly fragment: string;
}

/** The property an edit adds is there with another value. */
export interface EntryDiffersConflict {
  readonly code: 'entry-differs';
  readonly data: {
    readonly feature: string;
    readonly file: string;
    readonly root: string;
    readonly path: readonly string[];
    readonly key: string;
    /** The property as written in the file. */
    readonly found: string;
  };
  readonly fragment: string;
}

/** A name an edit imports is imported already, from another module. */
export interface ImportClashConflict {
  readonly code: 'import-clash';
  readonly data: { readonly feature: string; readonly file: string; readonly name: string; readonly from: string };
  readonly fragment: string;
}

/** A script the plan adds is in `package.json` with another command. */
export interface ScriptDiffersConflict {
  readonly code: 'script-differs';
  readonly data: { readonly feature: string; readonly script: string; readonly found: string };
  readonly fragment: string;
}

/** The project's `package.json` is missing or is not a JSON object. */
export interface UnreadablePackageJsonConflict {
  readonly code: 'unreadable-package-json';
  readonly data: { readonly file: 'package.json' };
  readonly fragment: '';
}

/** The configuration does not list its locales as `defineLocales({ list, default })`, the shape the base writes. */
export interface UnreadableLocalesConflict {
  readonly code: 'unreadable-locales';
  readonly data: { readonly file: string };
  readonly fragment: '';
}

/** Why a plan cannot be applied to a project. */
export type ApplyConflict =
  | FileExistsConflict
  | MissingFileConflict
  | MissingRootConflict
  | UnexpectedShapeConflict
  | EntryDiffersConflict
  | ImportClashConflict
  | ScriptDiffersConflict
  | UnreadablePackageJsonConflict
  | UnreadableLocalesConflict;
