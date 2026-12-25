#!/usr/bin/env node
/**
 * Whether `figatellultimate watch` keeps memory it no longer needs: the example copied, one post edited again and
 * again, the heap measured after a forced garbage collection, then what was kept, by what holds it.
 *
 *     example ──copy──> .tmp/watch-heap/ ──> watch ──edit, wait for its run──> every 10 edits: gc, heap used
 *                                                  ──after 20 edits and the last──> two snapshots ──> what is new,
 *                                                                                                     and its holder
 *
 * Key design decisions:
 *     - The benchmarks time commands that end: a leak only shows in a process that stays.
 *     - The same post is edited each time, so that a healthy watch keeps the heap flat; a first-run cache is filled
 *       before the first snapshot.
 *     - The script preloads itself into the watch (`--import`): the collection and the snapshot run inside it.
 *
 * Needs the packages built (`pnpm build`). Usage: `node watch-heap.mts [edits, 60 by default]`.
 */
import { spawn } from 'node:child_process';
import console from 'node:console';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import process from 'node:process';
import { setInterval } from 'node:timers';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import v8 from 'node:v8';
import vm from 'node:vm';

const MB = 2 ** 20;
const folder = process.env['WATCH_HEAP'];

if (folder === undefined) await measure(Number(process.argv[2] ?? '60'));
else answer(folder);

/** Inside the watch: collects, then writes the heap used (and a snapshot) each time it is asked. */
function answer(directory: string): void {
  v8.setFlagsFromString('--expose_gc');
  const collect: () => void = vm.runInNewContext('gc');
  let last = '';

  setInterval(() => {
    const path = join(directory, 'ask');
    const asked = existsSync(path) ? readFileSync(path, 'utf8') : '';

    if (asked === last) return;

    last = asked;
    collect();
    collect();

    if (asked.endsWith('snapshot'))
      v8.writeHeapSnapshot(join(directory, `${String(asked.split(' ')[0])}.heapsnapshot`));

    writeFileSync(join(directory, 'answer'), `${asked}\n${String(process.memoryUsage().heapUsed)}`);
  }, 200).unref();
}

async function measure(edits: number): Promise<void> {
  if (!Number.isInteger(edits) || edits < 30) throw new TypeError('at least 30 edits, to compare two snapshots');

  const example = resolve('examples/next');
  const bin = resolve('packages/cli/dist/bin.js');

  if (!existsSync(bin)) throw new Error('Run from the repository root, after `pnpm build`.');

  const work = resolve('.tmp/watch-heap');
  const site = join(work, 'site');

  const skipped = new Set([
    'node_modules',
    '.next',
    '.figatellultimate',
    '.content-collections',
    'pagefind',
    'tsconfig.tsbuildinfo',
  ]);

  rmSync(work, { recursive: true, force: true });
  mkdirSync(site, { recursive: true });
  cpSync(example, site, { recursive: true, filter: (source) => !skipped.has(basename(source)) });
  symlinkSync(join(example, 'node_modules'), join(site, 'node_modules'), 'dir');

  const post = join(site, 'content/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors.mdx');
  const original = readFileSync(post, 'utf8');
  let output = '';

  const watch = spawn(process.execPath, ['--import', pathToFileURL(import.meta.filename).href, bin, 'watch'], {
    cwd: site,
    env: { ...process.env, WATCH_HEAP: work },
  });

  for (const stream of [watch.stdout, watch.stderr])
    stream.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });

  const runs = (): number => output.split('Ctrl+C to stop').length;

  const until = async (seen: () => boolean): Promise<void> => {
    for (const start = Date.now(); !seen();) {
      if (watch.exitCode !== null || Date.now() - start > 300_000)
        throw new Error(`The watch stopped answering:\n${output.slice(-2000)}`);

      await sleep(100);
    }
  };

  const heap = async (asked: string): Promise<number> => {
    const path = join(work, 'answer');

    writeFileSync(join(work, 'ask'), asked);
    await until(() => existsSync(path) && readFileSync(path, 'utf8').startsWith(`${asked}\n`));

    return Number(readFileSync(path, 'utf8').split('\n')[1]) / MB;
  };

  try {
    await until(() => runs() > 1);
    const measures: { readonly edit: number; readonly used: number }[] = [];

    for (let edit = 1; edit <= edits; edit += 1) {
      const before = runs();
      const added = Array.from(
        { length: 300 },
        (_, line) => `Edit ${String(edit)}, sentence ${String(line)} of a long body.`,
      );

      writeFileSync(post, `${original}\n${added.join('\n\n')}\n`);
      await until(() => runs() > before);

      if (edit % 10 !== 0 && edit !== edits) continue;

      const used = await heap(`${String(edit)}${edit === 20 || edit === edits ? ' snapshot' : ''}`);

      measures.push({ edit, used });
      console.log(`after ${String(edit).padStart(3)} edits: ${used.toFixed(1)} MB`);
    }

    const [from, to] = [measures.find(({ edit }) => edit === 20), measures.at(-1)];

    if (from !== undefined && to !== undefined)
      console.log(`\n${(((to.used - from.used) / (to.edit - from.edit)) * 1024).toFixed(0)} KB kept per edit`);
  } finally {
    watch.kill('SIGTERM');
  }

  compare(join(work, '20.heapsnapshot'), join(work, `${String(edits)}.heapsnapshot`));
}

interface Snapshot {
  readonly nodes: readonly number[];
  readonly edges: readonly number[];
  readonly strings: readonly string[];
  readonly snapshot: {
    readonly meta: {
      readonly node_fields: readonly string[];
      readonly edge_fields: readonly string[];
      readonly node_types: readonly [readonly string[]];
      readonly edge_types: readonly [readonly string[]];
    };
  };
}

interface Heap {
  readonly count: number;
  /** The node that holds each one, -1 for none. */
  readonly holder: Int32Array;
  readonly through: readonly (string | undefined)[];
  readonly id: (node: number) => number;
  readonly size: (node: number) => number;
  readonly kind: (node: number) => string;
  readonly name: (node: number) => string;
}

/** A snapshot's nodes, each with the one that holds it on its shortest path from the roots. */
function readSnapshot(path: string): Heap {
  const { nodes, edges, strings, snapshot }: Snapshot = JSON.parse(readFileSync(path, 'utf8'));
  const { node_fields: fields, edge_fields: links, node_types: kinds, edge_types: ties } = snapshot.meta;
  const [width, span] = [fields.length, links.length];
  const [type, name, id] = [fields.indexOf('type'), fields.indexOf('name'), fields.indexOf('id')];
  const [size, edgeCount] = [fields.indexOf('self_size'), fields.indexOf('edge_count')];
  const [tie, label, to] = [links.indexOf('type'), links.indexOf('name_or_index'), links.indexOf('to_node')];
  const nodeAt = (node: number, field: number): number => nodes[node * width + field] ?? 0;
  const edgeAt = (edge: number, field: number): number => edges[edge + field] ?? 0;
  const count = nodes.length / width;
  const first = new Uint32Array(count + 1);

  for (let node = 0; node < count; node += 1) first[node + 1] = (first[node] ?? 0) + nodeAt(node, edgeCount);

  const holder = new Int32Array(count).fill(-1);
  const through = new Array<string | undefined>(count);
  const reached = [0];

  // The list grows as it is walked, which `for…of` follows.
  for (const node of reached) {
    const end = (first[node + 1] ?? 0) * span;

    for (let edge = (first[node] ?? 0) * span; edge < end; edge += span) {
      const kind = ties[0][edgeAt(edge, tie)];
      const target = edgeAt(edge, to) / width;

      if (kind === 'weak' || target === 0 || holder[target] !== -1) continue;

      holder[target] = node;
      through[target] = kind === 'element' || kind === 'hidden' ? '[n]' : strings[edgeAt(edge, label)];
      reached.push(target);
    }
  }

  return {
    count,
    holder,
    through,
    id: (node) => nodeAt(node, id),
    size: (node) => nodeAt(node, size),
    kind: (node) => kinds[0][nodeAt(node, type)] ?? '',
    name: (node) => strings[nodeAt(node, name)] ?? '',
  };
}

/** What the second snapshot holds that the first did not, grouped by the path that holds it. */
function compare(early: string, late: string): void {
  const old = readSnapshot(early);
  const known = new Set(Array.from({ length: old.count }, (_, node) => old.id(node)));
  const heap = readSnapshot(late);
  const groups = new Map<string, { count: number; size: number }>();

  for (let node = 0; node < heap.count; node += 1) {
    if (known.has(heap.id(node))) continue;

    const path: string[] = [];
    const holderOf = (held: number): number => heap.holder[held] ?? -1;

    for (let held = node; holderOf(held) > 0 && path.length < 10; held = holderOf(held)) {
      const parent = holderOf(held);
      const owner = /^(?:object|closure)$/.test(heap.kind(parent)) ? heap.name(parent).slice(0, 24) : heap.kind(parent);

      path.push(`${String(heap.through[held]).slice(0, 32).replace(/\d+/g, '#')} of ${owner}`);
    }

    const key = `${heap.kind(node)}: ${path.join(' < ')}`;
    const group = groups.get(key) ?? { count: 0, size: 0 };

    group.count += 1;
    group.size += heap.size(node);
    groups.set(key, group);
  }

  console.log('\nNew since the 20th edit, by what holds it (a count that follows the edits is a leak):');

  for (const [path, { count, size }] of [...groups].sort((a, b) => b[1].size - a[1].size).slice(0, 12))
    console.log(`${String(Math.round(size / 1024)).padStart(7)} KB  ×${String(count)}  ${path}`);
}
