/**
 * Applying a plan: its files, edits and packages carried out on a project's folder, all or nothing.
 *
 *     Plan ──> skip installed ──> files ──> edits (ts-morph) ──> package.json ──┬──> conflicts: nothing written
 *                                                                               └──> write what changed
 *
 * Key design decisions:
 *     - One code path: creating a project is applying a plan to an empty folder, adding a feature is applying one
 *       to a project, skipping the features it has (`installed`); those still shape the others through the plan.
 *     - All or nothing: every new content is computed in memory first, and the folder is written only when no
 *       conflict was met. A user sees every conflict at once and finds the project as it was.
 *     - Idempotent: a file with the planned content, an edit already there, a package already listed change nothing;
 *       an unchanged file is never written.
 *     - A changed file keeps its line endings, and `package.json` its indentation: on Windows, git often checks files
 *       out with CRLF, and a file half in each, or indented anew, is a diff nobody asked for.
 *     - `package.json` is merged, never replaced: a package the user lists keeps the user's version, a script the
 *       user runs otherwise is a conflict, and the trace of installed features (`figatellultimate.features`) gains
 *       the plan's, so `figatellultimate add` knows them.
 *
 * Invariants, checked by `apply.test.ts`:
 *     - A conflict leaves the folder untouched, and a dry run writes nothing.
 *     - A second application writes nothing, and the user's versions are kept.
 *     - A changed file has one kind of line ending, its own.
 */
import { readFile } from 'node:fs/promises';

import { err, ok, type Result } from '@figatellultimate/core';
import type { SourceFile } from 'ts-morph';

import type { SourceEdit } from '../features/edits.js';
import type { Plan } from '../plan/resolve.js';

import type { ApplyConflict } from './conflicts.js';
import type { FilePort } from './files.js';
import { readManifest, TRACE_KEY, tracedFeatures } from './manifest.js';
import { applyEdit, createSourceProject } from './source.js';

/** What applying reads of a plan: its features, packages, files, edits and scripts, as a project change gives them. */
export type PlanChanges<Id extends string = string> = Pick<
  Plan<Id>,
  'features' | 'dependencies' | 'devDependencies' | 'files' | 'edits' | 'scripts'
>;

/** How a plan is applied. */
export interface ApplyOptions<Id extends string = string> {
  /** The features the project has already: their files and edits are skipped. */
  readonly installed?: readonly Id[] | undefined;
  /** Computes and checks everything, writes nothing. */
  readonly dryRun?: boolean | undefined;
}

/** What applying a plan did, or would do on a dry run. */
export interface ApplyReport {
  /** The new files, sorted. */
  readonly created: readonly string[];
  /** The files changed, sorted. */
  readonly changed: readonly string[];
  readonly written: boolean;
}

/**
 * Applies a plan to a project's folder.
 *
 * @param plan - The resolved plan.
 * @param files - The project's folder.
 * @param options - The features installed already, and whether to write.
 * @returns What was written, or every conflict, with nothing written.
 *
 * @example
 * const result = await applyPlan(plan, createNodeFiles(directory), { installed: ['base', 'pages'] });
 */
export async function applyPlan<Id extends string>(
  plan: PlanChanges<Id>,
  files: FilePort,
  options: ApplyOptions<Id> = {},
): Promise<Result<ApplyReport, ApplyConflict>> {
  const installed = new Set<string>(options.installed ?? []);
  const original = new Map<string, string | undefined>();
  const next = new Map<string, string>();
  const conflicts: ApplyConflict[] = [];

  const read = async (path: string): Promise<string | undefined> => {
    const planned = next.get(path);

    if (planned !== undefined) return planned;

    if (!original.has(path)) original.set(path, await files.read(path));

    return original.get(path);
  };

  // The package build ships just the selected example covers beside the bundled module.
  const covers = new URL(
    import.meta.url.endsWith('.ts') ? '../../../../examples/next/public/covers/' : './',
    import.meta.url,
  );

  for (const file of plan.files.filter((planned) => !installed.has(planned.feature))) {
    const existing = await read(file.path);

    const content =
      typeof file.content === 'string'
        ? file.content
        : await readFile(new URL(`placeholder-${file.content.cover}.jpeg`, covers), 'base64');

    if (existing !== undefined && withLineFeeds(existing) !== withLineFeeds(content)) {
      conflicts.push({
        code: 'file-exists',
        data: { feature: file.feature, file: file.path },
        fragment: typeof file.content === 'string' ? content : file.path,
      });
    } else {
      next.set(file.path, existing ?? content);
    }
  }

  const project = createSourceProject();
  const sources = new Map<string, SourceFile>();

  for (const edit of plan.edits.filter((planned) => !installed.has(planned.feature))) {
    let source = sources.get(edit.file);

    if (source === undefined) {
      const text = await read(edit.file);

      if (text === undefined) {
        conflicts.push({
          code: 'missing-file',
          data: { feature: edit.feature, file: edit.file },
          fragment: fragmentOf(edit),
        });
        continue;
      }

      source = project.createSourceFile(edit.file, text, { overwrite: true });
      sources.set(edit.file, source);
    }

    const conflict = applyEdit(source, edit, edit.feature);

    if (conflict !== undefined) conflicts.push(conflict);
  }

  for (const [path, source] of sources) next.set(path, endedAs(await read(path), source.getFullText()));

  const manifest = mergeManifest(await read('package.json'), plan, installed);

  if (manifest.ok) next.set('package.json', manifest.value);
  else conflicts.push(...manifest.errors);

  const [first, ...more] = conflicts;

  if (first !== undefined) return err(first, ...more);

  const created: string[] = [];
  const changed: string[] = [];

  for (const [path, content] of next) {
    const before = original.get(path);

    if (before === undefined) created.push(path);
    else if (before !== content) changed.push(path);
  }

  created.sort();
  changed.sort();

  if (options.dryRun !== true) {
    const ordered = [...created, ...changed].sort();

    // Write feature files before `package.json` so a mid-batch disk error never records an incomplete feature as installed.
    const writes = [
      ...ordered.filter((path) => path !== 'package.json'),
      ...ordered.filter((path) => path === 'package.json'),
    ];

    for (const path of writes) await files.write(path, next.get(path) ?? '');
  }

  return ok({ created, changed, written: options.dryRun !== true });
}

/**
 * The project's `package.json` with the plan's packages, scripts and trace, or why it cannot have them: it is not a
 * JSON object, or runs one of the plan's scripts with another command.
 */
function mergeManifest(
  text: string | undefined,
  plan: PlanChanges,
  installed: ReadonlySet<string>,
): Result<string, ApplyConflict> {
  const manifest = readManifest(text);

  if (manifest === undefined) {
    return err({ code: 'unreadable-package-json', data: { file: 'package.json' }, fragment: '' });
  }

  const dependencies = recordOf(manifest['dependencies']);
  const devDependencies = recordOf(manifest['devDependencies']);
  const listed = (name: string): boolean => Object.hasOwn(dependencies, name) || Object.hasOwn(devDependencies, name);
  const merged: Record<string, unknown> = { ...manifest };

  const add = (
    key: string,
    own: Readonly<Record<string, unknown>>,
    planned: Readonly<Record<string, string>>,
  ): void => {
    const missing = Object.entries(planned).filter(([name]) => !listed(name));

    if (missing.length === 0) return;

    merged[key] = Object.fromEntries(
      [...Object.entries(own), ...missing].sort(([one], [other]) => (one < other ? -1 : 1)),
    );
  };

  add('dependencies', dependencies, plan.dependencies);
  add('devDependencies', devDependencies, plan.devDependencies);

  const scripts = recordOf(manifest['scripts']);
  const conflicts: ApplyConflict[] = [];
  const added: [string, string][] = [];

  for (const { name, command, feature } of plan.scripts.filter((script) => !installed.has(script.feature))) {
    const found = Object.hasOwn(scripts, name) ? scripts[name] : undefined;

    if (found === undefined) {
      added.push([name, command]);
    } else if (found !== command) {
      conflicts.push({
        code: 'script-differs',
        data: { feature, script: name, found: typeof found === 'string' ? found : JSON.stringify(found) },
        fragment: `${JSON.stringify(name)}: ${JSON.stringify(command)}`,
      });
    }
  }

  if (added.length > 0) merged['scripts'] = { ...scripts, ...Object.fromEntries(added) };

  const traced = tracedFeatures(manifest);
  const features = [...new Set([...(traced ?? installed), ...plan.features])];

  if (traced !== undefined || features.length > 0) {
    merged[TRACE_KEY] = { ...recordOf(manifest[TRACE_KEY]), features };
  }

  const [first, ...more] = conflicts;

  if (first !== undefined) return err(first, ...more);

  const indent = /^\{\r?\n([ \t]+)"/.exec(text ?? '')?.[1] ?? '  ';
  const output = endedAs(text, `${JSON.stringify(merged, null, indent)}\n`);

  return ok(text !== undefined && JSON.stringify(JSON.parse(text)) === JSON.stringify(merged) ? text : output);
}

function withLineFeeds(text: string): string {
  return text.replaceAll('\r\n', '\n');
}

/** A file's new text, with the line endings it had. */
function endedAs(before: string | undefined, text: string): string {
  if (text === before || before?.includes('\r\n') !== true) return text;

  return withLineFeeds(text).replaceAll('\n', '\r\n');
}

function recordOf(value: unknown): Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? { ...value } : {};
}

/** The code an edit adds, for a person to add it by hand. */
function fragmentOf(edit: SourceEdit): string {
  switch (edit.kind) {
    case 'import': {
      return `import ${edit.typeOnly === true ? 'type ' : ''}{ ${edit.names.join(', ')} } from '${edit.from}';`;
    }

    case 'entry': {
      return `${edit.key}: ${edit.value}`;
    }

    case 'item': {
      return edit.value;
    }

    case 'statement': {
      return edit.code;
    }
  }
}
