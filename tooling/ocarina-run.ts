/**
 * The example's Ocarina runs, one per system and rendering mode, made into the one run its dashboard shows.
 *
 *     example-reports/example-report-<os>-<cache components>/ocarina/runs/<id>.json
 *       ──> merge ──> <out>/manifests/run-<number>.json   one run, a campaign per configuration
 *                └──> <out>/summary.json                   its counts, for the reports' index
 *       ──> Ocarina's dashboard ──> squeeze ──> its pictures, about three times lighter
 *
 *     node tooling/ocarina-run.ts merge --from example-reports --run 42 --out ocarina-run
 *     node tooling/ocarina-run.ts squeeze --site .allure-reports/ocarina
 *
 * Key design decisions:
 *     - One run for the whole matrix: the dashboard compares a run with the one before it, and keeps the last ones.
 *       Four runs a time would compare Windows with Linux.
 *     - Pictures are squeezed after the dashboard has read them, under the same names, as it allows: it compares the
 *       originals once, when they arrive. One already squeezed has a palette, and is left as it is.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join, relative, sep } from 'node:path';
import { parseArgs } from 'node:util';

import sharp from 'sharp';
import * as v from 'valibot';

const PICTURE = v.looseObject({ path: v.nullable(v.string()) });

const TEST = v.looseObject({
  status: v.picklist(['passed', 'failed', 'skipped']),
  screenshots: v.nullable(v.array(PICTURE)),
});

const MANIFEST = v.looseObject({
  schema_version: v.literal(1),
  run: v.looseObject({ started_at: v.nullable(v.string()), finished_at: v.nullable(v.string()) }),
  campaigns: v.array(v.looseObject({ name: v.string(), suites: v.array(v.looseObject({ tests: v.array(TEST) })) })),
});

type Manifest = v.InferOutput<typeof MANIFEST>;

const REPORT = /^example-report-(ubuntu|windows)-latest-([01])$/;

/** `example-report-windows-latest-1` in a reader's words, or nothing for another folder. */
function configurationOf(folder: string): string | undefined {
  const [, os, cache] = REPORT.exec(folder) ?? [];

  if (os === undefined) return undefined;

  return `${os === 'ubuntu' ? 'Linux' : 'Windows'}${cache === '1' ? ', Cache Components' : ''}`;
}

/**
 * One run out of those of every configuration.
 *
 * @param runs - Each configuration's name, its manifest and what leads from the merged manifest to that one's folder.
 * @param run - GitHub's number of the run: a retry takes its place.
 * @returns The merged manifest and its counts.
 *
 * @example
 * mergeRuns([{ configuration: 'Linux', manifest, base: '../../example-reports/linux/ocarina/runs' }], '42');
 */
export function mergeRuns(
  runs: readonly { readonly configuration: string; readonly manifest: Manifest; readonly base: string }[],
  run: string,
) {
  const dates = (key: 'started_at' | 'finished_at') =>
    runs.flatMap(({ manifest }) => (manifest.run[key] === null ? [] : [Date.parse(manifest.run[key])]));

  const started = Math.min(...dates('started_at'));
  const finished = Math.max(...dates('finished_at'));
  const known = Number.isFinite(started) && Number.isFinite(finished);

  const campaigns = runs.flatMap(({ configuration, manifest, base }) =>
    manifest.campaigns.map((campaign) => ({
      ...campaign,
      name: `${configuration}: ${campaign.name}`,
      suites: campaign.suites.map((suite) => ({
        ...suite,
        tests: suite.tests.map((test) => ({
          ...test,
          screenshots:
            test.screenshots?.map((shot) => ({
              ...shot,
              path: shot.path === null ? null : `${base}/${shot.path}`,
            })) ?? null,
        })),
      })),
    })),
  );

  const counts = { passed: 0, failed: 0, skipped: 0 };

  for (const { suites } of campaigns) for (const { tests } of suites) for (const { status } of tests) counts[status]++;

  return {
    counts,
    manifest: {
      schema_version: 1,
      run: {
        ...runs[0]?.manifest.run,
        run_id: `run-${run}`,
        started_at: known ? new Date(started).toISOString() : null,
        finished_at: known ? new Date(finished).toISOString() : null,
        duration_s: known ? (finished - started) / 1_000 : null,
      },
      campaigns,
    },
  };
}

function merge(from: string, run: string, out: string): void {
  if (!/^\d+$/.test(run)) throw new Error(`Invalid run number "${run}"`);

  const manifests = join(out, 'manifests');

  const runs = readdirSync(from)
    .sort()
    .flatMap((folder) => {
      const configuration = configurationOf(folder);
      const dir = join(from, folder, 'ocarina', 'runs');

      if (configuration === undefined || !existsSync(dir)) return [];

      return readdirSync(dir)
        .filter((name) => name.endsWith('.json') && name !== 'latest.json')
        .map((name) => ({
          configuration,
          manifest: v.parse(MANIFEST, JSON.parse(readFileSync(join(dir, name), 'utf8'))),
          base: relative(manifests, dir).replaceAll(sep, '/'),
        }));
    });

  // A build that failed everywhere ran no test: the last dashboard stays.
  if (runs.length === 0) {
    process.stdout.write('No Ocarina run to publish.\n');

    return;
  }

  const { manifest, counts } = mergeRuns(runs, run);

  mkdirSync(manifests, { recursive: true });
  writeFileSync(join(manifests, `run-${run}.json`), JSON.stringify(manifest));
  writeFileSync(join(out, 'summary.json'), `${JSON.stringify({ stats: counts })}\n`);
  process.stdout.write(`${String(runs.length)} runs merged: ${JSON.stringify(counts)}\n`);
}

/** PNG's color type, at a fixed place in its header: 3 is a palette. */
const hasPalette = (png: Buffer): boolean => png[25] === 3;

/**
 * Squeezes the pictures of a dashboard in place, each once.
 *
 * @param site - The dashboard's folder.
 * @returns How many were squeezed, and their weight before and after, in bytes.
 */
export async function squeeze(site: string): Promise<{ count: number; before: number; after: number }> {
  const dir = join(site, 'screenshots');
  const waiting = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith('.png')) : [];
  const total = { count: 0, before: 0, after: 0 };

  const work = async (): Promise<void> => {
    for (let name = waiting.pop(); name !== undefined; name = waiting.pop()) {
      const file = join(dir, name);
      const original = readFileSync(file);

      if (hasPalette(original)) continue;

      const squeezed = await sharp(original).png({ palette: true, quality: 80 }).toBuffer();

      writeFileSync(`${file}.tmp`, squeezed);
      renameSync(`${file}.tmp`, file);
      total.count += 1;
      total.before += original.length;
      total.after += squeezed.length;
    }
  };

  await Promise.all(Array.from({ length: availableParallelism() }, work));

  return total;
}

if (import.meta.main) {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      from: { type: 'string' },
      run: { type: 'string' },
      out: { type: 'string' },
      site: { type: 'string' },
    },
  });

  if (positionals[0] === 'merge' && values.from && values.run && values.out) {
    merge(values.from, values.run, values.out);
  } else if (positionals[0] === 'squeeze' && values.site) {
    const { count, before, after } = await squeeze(values.site);
    const megabytes = (bytes: number): string => (bytes / 1_000_000).toFixed(1);

    process.stdout.write(`${String(count)} pictures: ${megabytes(before)} MB, now ${megabytes(after)} MB\n`);
  } else {
    process.stderr.write(
      'usage: node tooling/ocarina-run.ts merge --from <dir> --run <number> --out <dir> | squeeze --site <dir>\n',
    );
    process.exitCode = 2;
  }
}
