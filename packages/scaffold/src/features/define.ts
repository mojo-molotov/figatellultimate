/**
 * Features: the bricks a figatellultimate project is made of (a section such as the blog, an addon such as the
 * search), each declared as data, and the registry that holds them.
 *
 *     defineFeature(spec)  ──> Feature   (checked alone, frozen)
 *     defineFeatures([…])  ──> Registry  (checked together: ids, references, cycles, impossible features)
 *
 * Key design decisions:
 *     - A feature is data, never a subclass: its kind, what it requires and conflicts with, the packages it needs and
 *       a function giving its files. Adding a brick is adding a module; the engine does not change.
 *     - Files come from typed functions of the selection (`files(context)`), not from template folders with
 *       placeholders: features combine without patching each other's files, and the compiler checks the templates.
 *     - A file another feature wrote is changed through edits (`edits(context)`, `edits.ts`), and a feature says
 *       how it is recognized in a project (`detect`), for projects that carry no trace of their features.
 *     - Requirements are resolved by the engine, so a feature names only what it needs directly.
 *     - Mistakes in the registry are programming errors and throw at definition (`InvalidFeatureError`): an unknown
 *       reference, a cycle, or a feature whose requirements conflict, which no user could ever choose. What the
 *       user chooses is checked elsewhere and answered with diagnostics (`plan/selection.ts`).
 *     - Package names only: versions come from one table at resolution, so a feature never pins its own.
 *
 * Invariants, checked by `define.test.ts`:
 *     - A feature and a registry are frozen.
 *     - Every rule above throws on its own mistake.
 */

import { FigatellultimateError } from '@figatellultimate/core';

import type { Probe, SourceEdit } from './edits.js';

/** A section gives the site pages (pages, blog, landing pages); an addon adds a capability to them. */
export type FeatureKind = 'section' | 'addon';

/** A file a feature writes: its POSIX path relative to the project's root, and its content. */
export interface PlannedFile {
  readonly path: string;
  readonly content: string | { readonly cover: '1' | '2' | '77' };
}

/** What the user chose, once checked: the project's name, the features asked for, and the locales. */
export interface Selection<Id extends string = string> {
  /** The npm package name, also the folder's. */
  readonly name: string;
  /** The features asked for, in the registry's order; those they require are added by the plan. */
  readonly features: readonly Id[];
  readonly locales: readonly string[];
  readonly defaultLocale: string;
  /** The site's public origin (`https://example.com`), `PLACEHOLDER_ORIGIN` until the user gives theirs. */
  readonly origin: string;
  /** The layout shown first (`centered` or `full`). */
  readonly theme: string;
  /** The palette shown first, the theme's own when the user chose none. */
  readonly palette: string;
  /** Where the default locale's content lives: at its collection's root (`implicit`) or in its own folder. */
  readonly notation: 'implicit' | 'explicit';
}

/** What a feature's files are computed from: the selection, and which features the plan holds in the end. */
export interface FeatureContext<Id extends string = string> {
  readonly selection: Selection<Id>;
  /** Whether the plan holds a feature, asked for or required by another. */
  readonly has: (id: Id) => boolean;
}

/** A feature as written: only its id, kind and summary are required. */
export interface FeatureSpec<Id extends string> {
  /** Kebab-case, e.g. `landing-pages`: the name a user types (`--features blog,search`). */
  readonly id: Id;
  readonly kind: FeatureKind;
  /** One line shown where the user chooses, e.g. "A blog with categories, tags, authors and series". */
  readonly summary: string;
  readonly requires?: readonly string[] | undefined;
  readonly conflicts?: readonly string[] | undefined;
  /** npm package names; their versions come from the table given to `resolve`. */
  readonly dependencies?: readonly string[] | undefined;
  readonly devDependencies?: readonly string[] | undefined;
  readonly files?: ((context: FeatureContext) => readonly PlannedFile[]) | undefined;
  /** The changes to files that exist already, the base's or another feature's. */
  readonly edits?: ((context: FeatureContext) => readonly SourceEdit[]) | undefined;
  /** The signs, all needed, that the feature is in a project; without any, only a trace says it is. */
  readonly detect?: readonly Probe[] | undefined;
  /** The scripts the feature adds to `package.json`, by name. */
  readonly scripts?: ((context: FeatureContext) => Readonly<Record<string, string>>) | undefined;
}

/** A checked, frozen feature, every part present. */
export interface Feature<Id extends string = string> {
  readonly id: Id;
  readonly kind: FeatureKind;
  readonly summary: string;
  readonly requires: readonly string[];
  readonly conflicts: readonly string[];
  readonly dependencies: readonly string[];
  readonly devDependencies: readonly string[];
  readonly files: (context: FeatureContext) => readonly PlannedFile[];
  readonly edits: (context: FeatureContext) => readonly SourceEdit[];
  readonly detect: readonly Probe[];
  readonly scripts: (context: FeatureContext) => Readonly<Record<string, string>>;
}

/** The features a scaffolder offers, checked together, in the order they are shown and planned. */
export interface FeatureRegistry<Id extends string = string> {
  readonly list: readonly Feature<Id>[];
}

/** A mistake in a feature or a registry: a programming error of the scaffolder, never of its user. */
export class InvalidFeatureError extends FigatellultimateError {
  override readonly name = 'InvalidFeatureError';

  constructor(message: string, options?: ErrorOptions) {
    super('invalid-scaffold-feature', message, options);
  }
}

const FEATURE_ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const PACKAGE_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

/**
 * Checks and freezes a feature.
 *
 * @param spec - The feature as written.
 * @returns The frozen feature, its optional parts filled.
 * @throws {InvalidFeatureError} For an id that is not kebab-case, an empty summary, a package name npm refuses, or a
 *   feature requiring or conflicting with itself.
 *
 * @example
 * const search = defineFeature({ id: 'search', kind: 'addon', summary: 'Local search', dependencies: ['pagefind'] });
 */
export function defineFeature<const Id extends string>(spec: FeatureSpec<Id>): Feature<Id> {
  const { id } = spec;
  const requires = [...(spec.requires ?? [])];
  const conflicts = [...(spec.conflicts ?? [])];
  const dependencies = [...(spec.dependencies ?? [])];
  const devDependencies = [...(spec.devDependencies ?? [])];

  if (!FEATURE_ID.test(id))
    throw new InvalidFeatureError(`Feature id "${id}" must be kebab-case, e.g. "landing-pages".`);

  if (spec.summary.trim() === '') throw new InvalidFeatureError(`Feature "${id}" needs a summary.`);

  if (requires.includes(id) || conflicts.includes(id)) {
    throw new InvalidFeatureError(`Feature "${id}" cannot require or conflict with itself.`);
  }

  const invalid = [...dependencies, ...devDependencies].filter((name) => !PACKAGE_NAME.test(name));

  if (invalid.length > 0) {
    throw new InvalidFeatureError(`Feature "${id}" names packages npm refuses: ${invalid.join(', ')}.`);
  }

  return Object.freeze({
    id,
    kind: spec.kind,
    summary: spec.summary,
    requires: Object.freeze(requires),
    conflicts: Object.freeze(conflicts),
    dependencies: Object.freeze(dependencies),
    devDependencies: Object.freeze(devDependencies),
    files: spec.files ?? (() => []),
    edits: spec.edits ?? (() => []),
    detect: Object.freeze([...(spec.detect ?? [])]),
    scripts: spec.scripts ?? (() => ({})),
  });
}

/**
 * Checks features together and freezes them as a registry.
 *
 * @param features - The features, in the order a user sees them.
 * @returns The frozen registry.
 * @throws {InvalidFeatureError} For two features with one id, a requirement or conflict naming no feature, a cycle
 *   of requirements, or a feature whose requirements (direct or not) conflict with it or with each other.
 *
 * @example
 * const registry = defineFeatures([pages, blog, search]);
 */
export function defineFeatures<const F extends readonly Feature[]>(features: F): FeatureRegistry<F[number]['id']> {
  const byId = new Map<string, Feature>();

  for (const feature of features) {
    if (byId.has(feature.id)) throw new InvalidFeatureError(`Two features share the id "${feature.id}".`);

    byId.set(feature.id, feature);
  }

  for (const feature of features) {
    const unknown = [...feature.requires, ...feature.conflicts].filter((id) => !byId.has(id));

    if (unknown.length > 0) {
      throw new InvalidFeatureError(`Feature "${feature.id}" names unknown features: ${unknown.join(', ')}.`);
    }
  }

  for (const feature of features) {
    const reach = closureOf(feature.id, byId);

    const clash = [...reach].flatMap((id) =>
      (byId.get(id)?.conflicts ?? []).filter((other) => reach.has(other)).map((other) => `${id} and ${other}`),
    );

    if (clash.length > 0) {
      throw new InvalidFeatureError(
        `Feature "${feature.id}" can never be chosen: it requires features that conflict (${clash.join(', ')}).`,
      );
    }
  }

  return Object.freeze({ list: Object.freeze([...features]) });
}

/**
 * A feature and everything it requires, directly or not.
 *
 * @throws {InvalidFeatureError} On a cycle of requirements.
 */
function closureOf(id: string, byId: ReadonlyMap<string, Feature>): Set<string> {
  const done = new Set<string>();
  const visiting: string[] = [];

  const visit = (current: string): void => {
    if (done.has(current)) return;

    if (visiting.includes(current)) {
      throw new InvalidFeatureError(`Features require each other in a cycle: ${[...visiting, current].join(' → ')}.`);
    }

    visiting.push(current);

    for (const required of byId.get(current)?.requires ?? []) visit(required);

    visiting.pop();
    done.add(current);
  };

  visit(id);

  return done;
}
