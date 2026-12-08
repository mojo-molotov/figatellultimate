/**
 * The scaffolder's diagnostics: every problem a user's choice can have, as data, discriminated by `code`.
 *
 * Key design decisions:
 *     - Data only, no message text: each code's English wording (where, why, how to fix) is one template in
 *       `describe.ts`, shared by the command lines, and tests compare data.
 *     - Only the user's mistakes are diagnostics; a mistake in the features themselves throws (`InvalidFeatureError`,
 *       `InvalidPlanError`), since no user can fix it.
 *     - "Did you mean" suggestions travel with the diagnostic, possibly empty.
 */

interface DiagnosticOf<C extends string, D> {
  readonly code: C;
  readonly data: D;
  /** Fix suggestions ("did you mean", a sanitized name…), possibly empty. */
  readonly suggestions: readonly string[];
}

/** A project name npm refuses (uppercase, spaces, a leading dot or underscore, over 214 characters). */
export type InvalidProjectNameDiagnostic = DiagnosticOf<'invalid-project-name', { readonly name: string }>;
/** A feature the scaffolder does not offer. */
export type UnknownFeatureDiagnostic = DiagnosticOf<
  'unknown-feature',
  { readonly feature: string; readonly known: readonly string[] }
>;
/** No section among the features: the site would have no page. */
export type NoSectionDiagnostic = DiagnosticOf<'no-section', { readonly sections: readonly string[] }>;
/** Two features of the plan that cannot live together, either asked for or required by one. */
export type ConflictingFeaturesDiagnostic = DiagnosticOf<
  'conflicting-features',
  { readonly feature: string; readonly other: string }
>;
/** No locale chosen. */
export type NoLocaleDiagnostic = DiagnosticOf<'no-locale', Readonly<Record<string, never>>>;
/** A locale code figatellultimate refuses (lowercase codes such as `fr` or `pt-br`). */
export type InvalidLocaleDiagnostic = DiagnosticOf<'invalid-locale', { readonly locale: string }>;
/** A default locale outside the chosen locales. */
export type UnknownDefaultLocaleDiagnostic = DiagnosticOf<
  'unknown-default-locale',
  { readonly locale: string; readonly locales: readonly string[] }
>;

/** Every problem a user's choice can have. */
export type ScaffoldDiagnostic =
  | InvalidProjectNameDiagnostic
  | UnknownFeatureDiagnostic
  | NoSectionDiagnostic
  | ConflictingFeaturesDiagnostic
  | NoLocaleDiagnostic
  | InvalidLocaleDiagnostic
  | UnknownDefaultLocaleDiagnostic
  | InvalidOriginDiagnostic
  | UnknownThemeDiagnostic
  | UnknownPaletteDiagnostic
  | ExistingLocaleDiagnostic
  | UnknownNotationDiagnostic;

/** A site origin that is not a bare `http` or `https` origin (no path, query or fragment). */
export type InvalidOriginDiagnostic = DiagnosticOf<'invalid-origin', { readonly origin: string }>;

/** A theme `@figatellultimate/themes` does not ship. */
export type UnknownThemeDiagnostic = DiagnosticOf<
  'unknown-theme',
  { readonly theme: string; readonly known: readonly string[] }
>;

/** A palette `@figatellultimate/themes` does not ship. */
export type UnknownPaletteDiagnostic = DiagnosticOf<
  'unknown-palette',
  { readonly palette: string; readonly known: readonly string[] }
>;

/** A locale the project already has, asked for again. */
export type ExistingLocaleDiagnostic = DiagnosticOf<
  'existing-locale',
  { readonly locale: string; readonly locales: readonly string[] }
>;

/** A locale notation other than `implicit` or `explicit`. */
export type UnknownNotationDiagnostic = DiagnosticOf<
  'unknown-notation',
  { readonly notation: string; readonly known: readonly string[] }
>;
