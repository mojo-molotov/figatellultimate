/**
 * Resolution: a user's choice turned into a plan, the files and packages of a project, before anything is written.
 *
 *     SelectionInput ──> readSelection ──> requirements ──> conflicts ──> files, dependencies ──> Plan
 *                              │                                │
 *                              └───── ScaffoldDiagnostic[] ─────┘
 *
 * Key design decisions:
 *     - Pure: no disk, no network. The same plan creates a project (on an empty base) and adds a feature to one
 *       (`figatellultimate add`); writing it belongs to the code that applies it.
 *     - Requirements are added on their own and said (`implied`), each placed before the first feature needing it,
 *       so a plan is in an order where every feature finds what it needs already there.
 *     - Conflicts are checked on the whole plan, required features included: one asked for and one implied conflict
 *       just as two asked for do.
 *     - Versions come from one table (`versions`), never from the features: a scaffolded project is the combination
 *       the monorepo tested. A package two features need appears once; one both a dependency and a dev dependency
 *       stays a dependency.
 *     - Every file and edit carries the feature it comes from, so applying a plan to a project skips the features
 *       already in it, while their presence still shapes the others (`has`).
 *     - A mistake no user can fix throws (`InvalidPlanError`): a file or an edit outside the project, two features
 *       writing one file or declaring one script, a package without a version.
 *     - Deterministic: files sorted by path, packages by name, features in the registry's order.
 *
 * Invariants, checked by `resolve.test.ts`, as properties over random registries:
 *     - Every feature asked for is planned, after the features it requires, and none conflicts with another.
 *     - `implied` lists exactly the features planned but not asked for.
 */
import { andThen, err, FigatellultimateError, ok, type Result } from '@figatellultimate/core';

import type { Feature, FeatureRegistry, PlannedFile, Selection } from '../features/define.js';
import type { SourceEdit } from '../features/edits.js';

import type { ScaffoldDiagnostic } from './diagnostics.js';
import { readSelection, type SelectionInput } from './selection.js';

/** A file of the plan, with the feature that writes it. */
export type PlanFile<Id extends string = string> = PlannedFile & { readonly feature: Id };

/** An edit of the plan, with the feature that makes it. */
export type PlanEdit<Id extends string = string> = SourceEdit & { readonly feature: Id };

/** A script of the plan, with the feature that adds it. */
export interface PlanScript<Id extends string = string> {
  readonly name: string;
  readonly command: string;
  readonly feature: Id;
}

/** A project before it is written: its features, files and packages. */
export interface Plan<Id extends string = string> {
  readonly selection: Selection<Id>;
  /** Every feature of the project, each after the features it requires. */
  readonly features: readonly Id[];
  /** The features planned without being asked for, each with the first feature that required it. */
  readonly implied: readonly { readonly feature: Id; readonly by: Id }[];
  readonly dependencies: Readonly<Record<string, string>>;
  readonly devDependencies: Readonly<Record<string, string>>;
  /** Sorted by path. */
  readonly files: readonly PlanFile<Id>[];
  /** In the order of `features`, each feature's in its own order. */
  readonly edits: readonly PlanEdit<Id>[];
  /** Sorted by name. */
  readonly scripts: readonly PlanScript<Id>[];
}

/** A plan no user can fix: the features or the versions table are wrong. */
export class InvalidPlanError extends FigatellultimateError {
  override readonly name = 'InvalidPlanError';

  constructor(message: string, options?: ErrorOptions) {
    super('invalid-scaffold-plan', message, options);
  }
}

/**
 * Resolves a user's choice into a plan.
 *
 * @param registry - The features offered.
 * @param input - The choice as gathered from flags or prompts.
 * @param versions - The version of every package a feature may need.
 * @returns The plan, or every problem of the choice.
 * @throws {InvalidPlanError} For a file or edit path that is absolute, uses `\` or `..`, two features writing one
 *   file or declaring one script, or a package missing from `versions`.
 *
 * @example
 * const plan = resolve(registry, { name: 'my-site', features: ['blog', 'search'], locales: ['fr'] }, versions);
 */
export function resolve<Id extends string>(
  registry: FeatureRegistry<Id>,
  input: SelectionInput,
  versions: Readonly<Record<string, string>>,
): Result<Plan<Id>, ScaffoldDiagnostic> {
  const byId = new Map<string, Feature<Id>>(registry.list.map((feature) => [feature.id, feature]));

  return andThen(readSelection(registry, input), (selection) => {
    const { features, implied } = withRequirements(selection.features, byId);
    const conflicts = conflictsOf(features, byId);
    const [first, ...more] = conflicts;

    if (first !== undefined) return err(first, ...more);

    return ok(planOf(selection, features, implied, byId, versions));
  });
}

/** The features asked for and, before each, what it requires; with the first requirer of every added one. */
function withRequirements<Id extends string>(
  asked: readonly Id[],
  byId: ReadonlyMap<string, Feature<Id>>,
): { readonly features: readonly Id[]; readonly implied: readonly { readonly feature: Id; readonly by: Id }[] } {
  const features: Id[] = [];
  const implied: { readonly feature: Id; readonly by: Id }[] = [];

  const visit = (feature: Feature<Id>, by: Id | undefined): void => {
    if (features.includes(feature.id)) return;

    for (const required of feature.requires) {
      const requirement = byId.get(required);

      if (requirement !== undefined) visit(requirement, feature.id);
    }

    features.push(feature.id);

    if (by !== undefined && !asked.includes(feature.id)) implied.push({ feature: feature.id, by });
  };

  for (const id of asked) {
    const feature = byId.get(id);

    if (feature !== undefined) visit(feature, undefined);
  }

  return { features, implied };
}

/** Each pair of planned features that conflict, once, the later one first. */
function conflictsOf<Id extends string>(
  features: readonly Id[],
  byId: ReadonlyMap<string, Feature<Id>>,
): ScaffoldDiagnostic[] {
  return features.flatMap((id, index) =>
    features
      .slice(0, index)
      .filter(
        (other) => byId.get(id)?.conflicts.includes(other) === true || byId.get(other)?.conflicts.includes(id) === true,
      )
      .map((other): ScaffoldDiagnostic => ({
        code: 'conflicting-features',
        data: { feature: id, other },
        suggestions: [],
      })),
  );
}

function planOf<Id extends string>(
  selection: Selection<Id>,
  features: readonly Id[],
  implied: readonly { readonly feature: Id; readonly by: Id }[],
  byId: ReadonlyMap<string, Feature<Id>>,
  versions: Readonly<Record<string, string>>,
): Plan<Id> {
  const planned = features.flatMap((id) => {
    const feature = byId.get(id);

    return feature === undefined ? [] : [feature];
  });

  const context = { selection, has: (id: string) => features.some((planned) => planned === id) };
  const owners = new Map<string, Id>();
  const files: PlanFile<Id>[] = [];
  const edits: PlanEdit<Id>[] = [];
  const scripts = new Map<string, PlanScript<Id>>();

  for (const feature of planned) {
    for (const file of feature.files(context)) {
      if (!isProjectPath(file.path)) {
        throw new InvalidPlanError(
          `Feature "${feature.id}" writes "${file.path}", outside the project's relative paths.`,
        );
      }

      const owner = owners.get(file.path);

      if (owner !== undefined) {
        throw new InvalidPlanError(`Features "${owner}" and "${feature.id}" both write "${file.path}".`);
      }

      owners.set(file.path, feature.id);
      files.push(Object.freeze({ path: file.path, content: file.content, feature: feature.id }));
    }

    for (const edit of feature.edits(context)) {
      if (!isProjectPath(edit.file)) {
        throw new InvalidPlanError(
          `Feature "${feature.id}" edits "${edit.file}", outside the project's relative paths.`,
        );
      }

      edits.push(Object.freeze({ ...edit, feature: feature.id }));
    }

    for (const [name, command] of Object.entries(feature.scripts(context))) {
      const owner = scripts.get(name);

      if (owner !== undefined) {
        throw new InvalidPlanError(
          `Features "${owner.feature}" and "${feature.id}" both declare the script "${name}".`,
        );
      }

      scripts.set(name, Object.freeze({ name, command, feature: feature.id }));
    }
  }

  const dependencies = new Set(planned.flatMap((feature) => feature.dependencies));

  const devDependencies = new Set(
    planned.flatMap((feature) => feature.devDependencies).filter((name) => !dependencies.has(name)),
  );

  return Object.freeze({
    selection,
    features: Object.freeze([...features]),
    implied: Object.freeze(implied.map((entry) => Object.freeze({ ...entry }))),
    dependencies: versionsOf(dependencies, versions),
    devDependencies: versionsOf(devDependencies, versions),
    files: Object.freeze([...files].sort((one, other) => (one.path < other.path ? -1 : 1))),
    edits: Object.freeze(edits),
    scripts: Object.freeze([...scripts.values()].sort((one, other) => (one.name < other.name ? -1 : 1))),
  });
}

/** A relative POSIX path that stays inside the project: no leading `/`, no `\`, no empty, `.` or `..` segment. */
function isProjectPath(path: string): boolean {
  return (
    !path.includes('\\') && path.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..')
  );
}

function versionsOf(
  names: ReadonlySet<string>,
  versions: Readonly<Record<string, string>>,
): Readonly<Record<string, string>> {
  const missing = [...names].filter((name) => !Object.hasOwn(versions, name));

  if (missing.length > 0) throw new InvalidPlanError(`No version for ${missing.join(', ')} in the versions table.`);

  return Object.freeze(Object.fromEntries([...names].sort().map((name) => [name, versions[name] ?? ''])));
}
