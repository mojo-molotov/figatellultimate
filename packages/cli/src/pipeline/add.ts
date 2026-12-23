/**
 * `figatellultimate add`: sections, bricks or a locale added to a project, through the scaffolder's engine.
 *
 *     add <feature...> ──> installed (trace or detection) ──> locales ──> resolve ──> applyPlan ──> next steps
 *     add               ──> a menu of the features missing (in a terminal)
 *     add locale <code> ──> addLocale
 *
 * Key design decisions:
 *     - The engine of `npm create figatellultimate` (`@figatellultimate/scaffold`): adding a feature is applying the
 *       project's plan with the features it has skipped, so they still shape the new one (the blog indexed by the
 *       search, a locale's texts).
 *     - All or nothing: a conflict writes nothing and is printed with the code to add by hand; `--dry-run` lists the
 *       files without writing.
 *     - The project's locales and notation come from its configuration; its name, origin and appearance only shape
 *       the base, which a project has already.
 *     - What the engine leaves to the user is said in the next steps: installing the new packages, the search's
 *       script after `next build`, Tailwind's lines in the global stylesheet.
 *
 * Invariants, checked by `add-e2e.test.ts`:
 *     - A feature already present, a dry run and a conflict write nothing.
 *     - Outside a terminal, the missing features are named.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { suggest } from '@figatellultimate/core';
import {
  addLocale,
  applyPlan,
  catalog,
  createNodeFiles,
  describeConflict,
  describeDiagnostic,
  readInstalled,
  readLocales,
  readVersions,
  resolve,
  TAILWIND_CSS,
  type ApplyConflict,
  type ApplyReport,
  type ScaffoldDiagnostic,
} from '@figatellultimate/scaffold';

import type { AddTarget } from '../input/args.js';
import type { Ui } from '../output/ui.js';

/** A feature offered by the menu. */
interface AddChoice {
  readonly value: string;
  readonly label: string;
}

/** The seams of `add`: the menu (a terminal's), the versions table. */
export interface AddSeams {
  /** Picks features among the missing ones; `undefined` outside a terminal, `null` when cancelled. */
  readonly choose?: ((choices: readonly AddChoice[]) => Promise<readonly string[] | null>) | undefined;
  readonly versions?: Readonly<Record<string, string>> | undefined;
}

/** Exit codes of `add`, the command line's. */
const EXIT = { ok: 0, failed: 1, usage: 2 } as const;

/**
 * Runs `figatellultimate add`.
 *
 * @param ui - Where to print.
 * @param add - What to add, and whether to write nothing.
 * @param cwd - The project's folder.
 * @param seams - The menu and the versions table.
 * @returns The exit code: 0 added (or nothing to add), 1 a conflict, 2 a usage error or an invalid choice.
 */
export async function runAdd(
  ui: Ui,
  add: { readonly target: AddTarget; readonly dryRun: boolean },
  cwd: string,
  seams: AddSeams,
): Promise<number> {
  ui.intro(`figatellultimate add${add.dryRun ? ' (dry run)' : ''}`);

  const files = createNodeFiles(cwd);

  if (add.target.kind === 'locale') {
    const added = await addLocale(files, add.target.locale, { dryRun: add.dryRun });

    if (!added.ok) return failed(ui, added.errors);

    report(ui, added.value, add.dryRun);
    ui.block('Next steps', [
      `Translate messages/${add.target.locale}.ts and the pages copied for ${add.target.locale}.`,
    ]);
    ui.outro(add.dryRun ? 'Nothing was written.' : `Added ${add.target.locale}.`);

    return EXIT.ok;
  }

  const installed = await readInstalled(catalog, files);

  if (!installed.features.includes('base')) {
    ui.error('No figatellultimate project here: run it in a folder with figatellultimate.config.ts.');

    return EXIT.usage;
  }

  const missing = catalog.list.filter((feature) => !installed.features.includes(feature.id));
  const asked = add.target.kind === 'features' ? add.target.features : await pick(ui, seams, missing);

  if (asked === undefined) return EXIT.usage;

  if (asked === null) {
    ui.outro('Cancelled: nothing was written.');

    return EXIT.failed;
  }

  const known = catalog.list.map(({ id }) => id);
  const unknown = asked.filter((id) => !known.some((feature) => feature === id));

  // Before reading the project: a mistyped name is said whatever the project.
  if (unknown.length > 0) {
    return failed(
      ui,
      unknown.map((feature) => ({
        code: 'unknown-feature',
        data: { feature, known },
        suggestions: suggest(feature, known),
      })),
    );
  }

  const present = asked.filter((id) => installed.features.some((feature) => feature === id));
  const wanted = asked.filter((id) => !present.includes(id));

  if (present.length > 0) ui.info(`Already in the project: ${present.join(', ')}.`);

  if (wanted.length === 0) {
    ui.outro('Nothing to add.');

    return EXIT.ok;
  }

  const locales = await readLocales(files);

  if (!locales.ok) return failed(ui, locales.errors);

  const plan = resolve(
    catalog,
    {
      // The name, origin and appearance shape the base only, which the project has.
      name: 'project',
      features: [...installed.features, ...wanted],
      ...locales.value,
    },
    seams.versions ?? readVersions(),
  );

  if (!plan.ok) return failed(ui, plan.errors);

  const applied = await applyPlan(plan.value, files, { installed: installed.features, dryRun: add.dryRun });

  if (!applied.ok) return failed(ui, applied.errors);

  report(ui, applied.value, add.dryRun);

  const added = plan.value.features.filter((id) => !installed.features.includes(id));

  const steps = [
    ...(applied.value.changed.includes('package.json') ? [`${manager(cwd)} install`] : []),
    ...(added.includes('search')
      ? ['After next build, build the search index: node scripts/search.ts (or add it to the build script).']
      : []),
    ...(added.includes('tailwind')
      ? ['Put Tailwind in app/globals.css:', ...TAILWIND_CSS.map((line) => `  ${line}`)]
      : []),
  ];

  if (steps.length > 0) ui.block('Next steps', steps);

  ui.outro(add.dryRun ? 'Nothing was written.' : `Added ${added.join(', ')}.`);

  return EXIT.ok;
}

async function pick(
  ui: Ui,
  seams: AddSeams,
  missing: readonly { readonly id: string; readonly summary: string }[],
): Promise<readonly string[] | null | undefined> {
  if (missing.length === 0) return [];

  if (seams.choose === undefined) {
    ui.error(
      `Name what to add, e.g. figatellultimate add ${missing[0]?.id ?? 'blog'}: ${missing.map(({ id }) => id).join(', ')}.`,
    );

    return undefined;
  }

  return seams.choose(missing.map(({ id, summary }) => ({ value: id, label: `${id}: ${summary}` })));
}

function report(ui: Ui, applied: ApplyReport, dryRun: boolean): void {
  const lines = [...applied.created.map((file) => `+ ${file}`), ...applied.changed.map((file) => `~ ${file}`)];

  ui.block(dryRun ? 'Would write' : 'Written', lines.length === 0 ? ['nothing: the project has it all'] : lines);
}

function failed(ui: Ui, problems: readonly (ScaffoldDiagnostic | ApplyConflict)[]): number {
  for (const problem of problems) {
    if ('fragment' in problem) {
      ui.error(describeConflict(problem));

      if (problem.fragment !== '') ui.block('To add by hand', problem.fragment.split('\n'));
    } else {
      ui.error(describeDiagnostic(problem));
    }
  }

  ui.outro('Nothing was written.');

  return problems.some((problem) => 'fragment' in problem) ? EXIT.failed : EXIT.usage;
}

const LOCKFILES = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
] as const;

const lockedBy = (folder: string): string | undefined =>
  LOCKFILES.find(([file]) => existsSync(join(folder, file)))?.[1];

/** Whether a folder is the root of a monorepo: pnpm's own file, or the `workspaces` of the others. */
function isWorkspaceRoot(folder: string): boolean {
  const manifest = join(folder, 'package.json');

  return (
    existsSync(join(folder, 'pnpm-workspace.yaml')) ||
    (existsSync(manifest) && /"workspaces"\s*:/.test(readFileSync(manifest, 'utf8')))
  );
}

/**
 * The project's package manager, from its lockfile, or from the one of the monorepo it is a package of; npm without
 * one. A lockfile above that is no monorepo's is another project's: one left in the home folder decides nothing.
 */
function manager(project: string): string {
  const above = (folder: string): string | undefined => {
    const parent = dirname(folder);

    if (parent === folder) return undefined;

    return (isWorkspaceRoot(parent) ? lockedBy(parent) : undefined) ?? above(parent);
  };

  return lockedBy(project) ?? above(project) ?? 'npm';
}

/**
 * The features `add` adds, for its help: the scaffolder's catalog, the base and the pages aside (a project has them).
 *
 * @returns Each feature's name and summary, in the catalog's order.
 *
 * @example
 * addableFeatures(); // [{ id: 'blog', summary: 'A blog with categories, tags, authors and a feed' }, …]
 */
export function addableFeatures(): { readonly id: string; readonly summary: string }[] {
  return catalog.list.filter(({ id }) => id !== 'base' && id !== 'pages').map(({ id, summary }) => ({ id, summary }));
}
