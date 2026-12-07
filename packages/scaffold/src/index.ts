/**
 * `@figatellultimate/scaffold`: the engine behind `npm create figatellultimate` and `figatellultimate add`.
 *
 *     features/  the bricks, declared as data          (pure)
 *     plan/      a user's choice resolved into a plan  (pure)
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
export type {
  ConflictingFeaturesDiagnostic,
  InvalidLocaleDiagnostic,
  InvalidProjectNameDiagnostic,
  NoLocaleDiagnostic,
  NoSectionDiagnostic,
  ScaffoldDiagnostic,
  UnknownDefaultLocaleDiagnostic,
  UnknownFeatureDiagnostic,
} from './plan/diagnostics.js';
export { InvalidPlanError, resolve, type Plan } from './plan/resolve.js';
export { readSelection, type SelectionInput } from './plan/selection.js';
