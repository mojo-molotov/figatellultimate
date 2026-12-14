#!/usr/bin/env node
/**
 * The published benchmarks and their V8 profiles, read the way an analysis needs them: each step's time and peak
 * memory, what figatellultimate adds to Next's own build, then each profile's CPU and memory by npm package (with its
 * version) and by figatellultimate function.
 *
 *     the reports site | --dir ──> benchmark.json ──> steps: median, spread, peaks, samples' shape
 *                                                 ──> next build - baseline ──> figatellultimate's share
 *                              ──> *.cpuprofile   ──> self time by package, by own caller, by function
 *                              ──> *.heapprofile  ──> memory still live at exit, the same way
 *     --previous <dir>         ──> each step beside its figures in an older report
 *
 * Key design decisions:
 *     - A dependency's cost is also given to the nearest figatellultimate function that called it (`through`): that
 *       is the code which can call it less.
 *     - Both peaks are printed: the highest of every sample, and the mean of each run's. One sample far above the runs'
 *       mean is a moment, not a need.
 *     - Files are kept (`.tmp/benchmarks/`, git-ignored) and downloaded again only with `--fresh`.
 *
 * Limitations: a stack stops at an `await`, so `through` misses what runs after one. A `.heapprofile` holds sampled
 * allocations still live when the process exits: neither the peak, nor what native code (Turbopack) holds.
 */
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { URL } from 'node:url';
import { parseArgs } from 'node:util';

/* global fetch -- Node's own, without a module to import it from. */

const SITE = 'https://mojo-molotov.github.io/figatellultimate/benchmarks/files/';

const { values } = parseArgs({
  options: {
    dir: { type: 'string' },
    previous: { type: 'string' },
    top: { type: 'string', default: '12' },
    fresh: { type: 'boolean', default: false },
  },
});

const top = Number(values.top);
const MB = 2 ** 20;
const fixed = (value, digits = 1) => value.toFixed(digits);

/** Downloads a published file once. */
async function download(path, directory) {
  const target = join(directory, path);

  if (existsSync(target) && !values.fresh) return;

  const response = await fetch(new URL(path, SITE));

  if (!response.ok) throw new Error(`${response.status} for ${response.url}`);

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, Buffer.from(await response.arrayBuffer()));
}

/** A benchmark's folder: the one given, or the published one, downloaded. */
async function published() {
  if (values.dir !== undefined) return values.dir;

  const directory = join('.tmp', 'benchmarks');

  await download('benchmark.json', directory);

  for (const { path } of JSON.parse(readFileSync(join(directory, 'benchmark.json'), 'utf8')).profiles)
    await download(path, directory);

  return directory;
}

const stepsOf = (directory) => {
  const report = JSON.parse(readFileSync(join(directory, 'benchmark.json'), 'utf8'));

  return { ...report, steps: [...report.measurements, ...(report.baseline ? [report.baseline] : [])] };
};

/** Where a frame's code comes from: a package and its version, a figatellultimate file, Node or native code. */
function originOf({ url, functionName }) {
  if (url === '') return functionName.startsWith('(') ? functionName : '(native)';

  if (url.startsWith('node:')) return 'node';

  const installed = [...url.matchAll(/node_modules\/((?:@[^/]+\/)?[^/]+)\//g)].at(-1)?.[1];
  const versioned = /\.pnpm\/([^/]+)\/node_modules\//.exec(url)?.[1];

  if (installed !== undefined) {
    const version = versioned === undefined ? undefined : /^@?[^@]+@([^_(]+)/.exec(versioned)?.[1];

    return version === undefined ? installed : `${installed}@${version}`;
  }

  const own = /packages\/([^/]+)\/(?:dist|src)\//.exec(url)?.[1];

  return own === undefined ? basename(url.split('?')[0] ?? url) : `figatellultimate:${own}`;
}

const add = (map, key, value) => map.set(key, (map.get(key) ?? 0) + value);

const print = (title, map, total, unit) => {
  const rows = [...map].sort((a, b) => b[1] - a[1]).slice(0, top);

  if (rows.length === 0) return;

  console.log(`\n  ${title}`);

  for (const [name, value] of rows)
    console.log(`    ${fixed(value).padStart(8)} ${unit}  ${fixed((value / total) * 100).padStart(5)} %  ${name}`);
};

/** A profile's costs, by package, by function and by the figatellultimate function they went through. */
function costsOf(path) {
  const profile = JSON.parse(readFileSync(path, 'utf8'));
  const packages = new Map();
  const functions = new Map();
  const through = new Map();
  let total = 0;

  const count = (frame, caller, cost) => {
    if (cost === 0 || frame.functionName === '(idle)') return;

    const origin = originOf(frame);

    total += cost;
    add(packages, origin, cost);
    add(functions, `${frame.functionName || '(anonymous)'}  ${origin}:${frame.lineNumber + 1}`, cost);

    if (caller !== undefined) add(through, caller, cost);
  };

  const callerOf = (frame, inherited) => {
    const origin = originOf(frame);

    return origin.startsWith('figatellultimate:') ? `${frame.functionName || '(anonymous)'}  ${origin}` : inherited;
  };

  if (path.endsWith('.heapprofile')) {
    const pending = [[profile.head, undefined]];

    while (pending.length > 0) {
      const [node, inherited] = pending.pop();
      const caller = callerOf(node.callFrame, inherited);

      count(node.callFrame, caller, node.selfSize / MB);

      for (const child of node.children) pending.push([child, caller]);
    }

    return { packages, functions, through, total, unit: 'MB' };
  }

  const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
  const times = new Map();

  profile.samples.forEach((id, index) => add(times, id, profile.timeDeltas[index] / 1e6));

  const children = new Set(profile.nodes.flatMap((node) => node.children ?? []));
  const pending = profile.nodes.filter(({ id }) => !children.has(id)).map((node) => [node, undefined]);

  while (pending.length > 0) {
    const [node, inherited] = pending.pop();
    const caller = callerOf(node.callFrame, inherited);

    count(node.callFrame, caller, times.get(node.id) ?? 0);

    for (const id of node.children ?? []) pending.push([nodes.get(id), caller]);
  }

  return { packages, functions, through, total, unit: 's' };
}

/** Memory along a step, in twelve points: a sawtooth that returns to its floor is healthy, a ramp is not. */
function shapeOf(samples) {
  if (samples.length === 0) return '';

  return Array.from({ length: 12 }, (_, index) => {
    const sample = samples[Math.floor((index * (samples.length - 1)) / 11)];

    return Math.round((sample.pssBytes ?? sample.rssBytes) / MB);
  }).join(' ');
}

const directory = await published();
const report = stepsOf(directory);
const before = values.previous === undefined ? undefined : stepsOf(values.previous);

console.log(`# ${report.title}`);

for (const [suite, { cpuModel, totalMemoryBytes, nodeVersion }] of Object.entries(report.environments ?? {}))
  console.log(`${suite}: ${cpuModel}, ${fixed(totalMemoryBytes / 2 ** 30, 0)} GB, Node ${nodeVersion}`);

console.log('\n## Steps (median time, spread; peak memory: highest sample, mean of each run)');

for (const step of report.steps) {
  const old = before?.steps.find(({ label }) => label === step.label);

  const change =
    old === undefined
      ? ''
      : `  [before: ${fixed(old.timing.medianMs / 1000)} s, ${fixed(old.peakRssPerRun.mean / MB, 0)} MB a run]`;

  console.log(
    `${step.label}: ${fixed(step.timing.medianMs / 1000)} s ± ${fixed(step.timing.cvPct)} %; ${fixed(step.peakRssBytes / MB, 0)} MB, ${fixed(step.peakRssPerRun.mean / MB, 0)} MB a run${change}`,
  );
  console.log(`    memory along all its runs (MB): ${shapeOf(step.samples)}`);
}

const build = report.measurements.find(({ label }) => label === 'next build');

if (build !== undefined && report.baseline) {
  const seconds = (build.timing.medianMs - report.baseline.timing.medianMs) / 1000;
  const memory = (build.peakRssPerRun.mean - report.baseline.peakRssPerRun.mean) / MB;

  console.log(
    `\nfigatellultimate's share of next build: ${fixed(seconds)} s, ${fixed(memory, 0)} MB a run. The rest is Next's.`,
  );
}

for (const { label, kind, path } of report.profiles) {
  const { packages, functions, through, total, unit } = costsOf(join(directory, path));

  if (total < (kind === 'cpu' ? 1 : 10)) continue;

  console.log(`\n## ${label}, ${kind}: ${fixed(total)} ${unit} (${basename(path)})`);
  print('By package', packages, total, unit);
  print('Through figatellultimate (its own cost and its dependencies’)', through, total, unit);
  print('By function', functions, total, unit);
}
