/**
 * Installed features: what a project has already, so `figatellultimate add` applies only what it lacks.
 *
 *     package.json trace ──(present)──> its known ids
 *            │ (absent)
 *            └──> each feature's probes on the project's files ──> the features all of whose probes hold
 *
 * Key design decisions:
 *     - The trace first: written by every application, it says what was installed even after a user rewrote the
 *       files a probe would read.
 *     - Detection when there is no trace: a project made by hand, or before the trace existed, is still recognized
 *       from its configuration, through the probes each feature declares.
 *     - A traced id no feature has any more is ignored: a project outlives the features of the version that made it.
 *     - A feature without probes is never detected: only a trace says it is there.
 *
 * Invariants (`apply.test.ts`): the trace wins over detection; detection finds the features whose probes hold; an
 * empty folder has none.
 */
import type { FeatureRegistry, Feature } from '../features/define.js';
import type { Probe } from '../features/edits.js';

import type { FilePort } from './files.js';
import { readManifest, tracedFeatures } from './manifest.js';
import { createSourceProject, probeHolds } from './source.js';

/** The features a project has, and how they were found. */
export interface Installed<Id extends string = string> {
  readonly source: 'trace' | 'detection';
  /** In the registry's order. */
  readonly features: readonly Id[];
}

/**
 * Finds the features a project has.
 *
 * @param registry - The features offered.
 * @param files - The project's folder.
 * @returns The installed features, from the trace in `package.json` or else from the project's files.
 *
 * @example
 * const { features } = await readInstalled(registry, createNodeFiles(process.cwd()));
 */
export async function readInstalled<Id extends string>(
  registry: FeatureRegistry<Id>,
  files: FilePort,
): Promise<Installed<Id>> {
  const manifest = readManifest(await files.read('package.json'));
  const traced = manifest === undefined ? undefined : tracedFeatures(manifest);

  if (traced !== undefined) {
    return {
      source: 'trace',
      features: registry.list.map((feature) => feature.id).filter((id) => traced.includes(id)),
    };
  }

  const project = createSourceProject();
  const texts = new Map<string, string | undefined>();

  const text = async (path: string): Promise<string | undefined> => {
    if (!texts.has(path)) texts.set(path, await files.read(path));

    return texts.get(path);
  };

  const holds = async (probe: Probe): Promise<boolean> => {
    const content = await text(probe.kind === 'file' ? probe.path : probe.file);

    if (content === undefined) return false;

    if (probe.kind === 'file') return true;

    return probeHolds(project.createSourceFile(probe.file, content, { overwrite: true }), probe);
  };

  const detected: Feature<Id>[] = [];

  for (const feature of registry.list) {
    if (feature.detect.length === 0) continue;

    let all = true;

    for (const probe of feature.detect) {
      if (!(await holds(probe))) {
        all = false;
        break;
      }
    }

    if (all) detected.push(feature);
  }

  return { source: 'detection', features: detected.map((feature) => feature.id) };
}
