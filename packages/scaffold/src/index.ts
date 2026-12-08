/**
 * `@figatellultimate/scaffold`: the engine behind `npm create figatellultimate` and `figatellultimate add`.
 *
 *     features/  the bricks, declared as data              (pure)
 *     catalog/   the bricks offered, with their templates  (pure)
 *     plan/      a user's choice resolved into a plan      (pure)
 *     apply/     a plan carried out on a folder, ts-morph  (I/O through a file port)
 *
 * Key design decisions:
 *     - The features and the plan do no I/O and import neither Node nor ts-morph, so every combination is tested in
 *       memory; writing a plan is the job of the code that applies it (checked by `purity.test.ts`).
 *     - The user's mistakes are diagnostics, the engine's own mistakes throw: a command line shows the former and a
 *       test catches the latter.
 */
export {
  defineFeature,
  defineFeatures,
  InvalidFeatureError,
  type Feature,
  type FeatureContext,
  type FeatureKind,
  type FeatureRegistry,
  type FeatureSpec,
  type PlannedFile,
  type Selection,
} from './features/define.js';
export { catalog, type CatalogFeature } from './catalog/registry.js';
export { TAILWIND_CSS } from './catalog/tailwind.js';
export { describeConflict, describeDiagnostic } from './describe.js';
export { MissingVersionsError, readVersions } from './versions.js';
export { applyPlan, type ApplyOptions, type ApplyReport, type PlanChanges } from './apply/apply.js';
export { addLocale, readLocales, type ProjectLocales } from './apply/locale.js';
export type {
  ApplyConflict,
  EntryDiffersConflict,
  FileExistsConflict,
  ImportClashConflict,
  MissingFileConflict,
  MissingRootConflict,
  ScriptDiffersConflict,
  UnexpectedShapeConflict,
  UnreadableLocalesConflict,
  UnreadablePackageJsonConflict,
} from './apply/conflicts.js';
export { createNodeFiles, type FilePort } from './apply/files.js';
export { readInstalled, type Installed } from './apply/installed.js';
export {
  describeRoot,
  type EditRoot,
  type EntryEdit,
  type ImportEdit,
  type ItemEdit,
  type Probe,
  type SourceEdit,
  type StatementEdit,
} from './features/edits.js';
export type {
  ConflictingFeaturesDiagnostic,
  ExistingLocaleDiagnostic,
  InvalidLocaleDiagnostic,
  InvalidOriginDiagnostic,
  InvalidProjectNameDiagnostic,
  NoLocaleDiagnostic,
  NoSectionDiagnostic,
  ScaffoldDiagnostic,
  UnknownDefaultLocaleDiagnostic,
  UnknownFeatureDiagnostic,
  UnknownNotationDiagnostic,
  UnknownPaletteDiagnostic,
  UnknownThemeDiagnostic,
} from './plan/diagnostics.js';
export { InvalidPlanError, resolve, type Plan, type PlanEdit, type PlanFile, type PlanScript } from './plan/resolve.js';
export {
  OWN_PALETTE,
  PALETTES,
  PLACEHOLDER_ORIGIN,
  readSelection,
  THEMES,
  type SelectionInput,
} from './plan/selection.js';
