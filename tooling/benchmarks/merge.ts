/**
 * Merges parallel benchmark shard directories (`benchmark.json` + `profiles/`) into one unified benchmark report,
 * optionally compared against a previous `benchmark.json`.
 */
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import {
  loadPreviousBenchmark,
  mergeBenchmarkReports,
  writeBenchmarkArtifacts,
  type BenchmarkReport,
} from './report.ts';

export interface MergeBenchmarkDirectoriesOptions {
  readonly directories: readonly string[];
  readonly out: string;
  readonly title: string;
  readonly previousPath?: string | undefined;
  readonly expectedShards?: readonly string[] | undefined;
}

/** Loads each shard's `benchmark.json`, copies any `profiles/` assets, and writes the unified report into `out`. */
export function mergeBenchmarkDirectories(options: MergeBenchmarkDirectoriesOptions): {
  readonly markdown: string;
  readonly summary: string;
  readonly html: string;
  readonly json: string;
  readonly results: string;
  readonly report: BenchmarkReport;
} {
  const parts: BenchmarkReport[] = [];
  const presentShards = new Set<string>();

  mkdirSync(options.out, { recursive: true });

  for (const directory of options.directories) {
    const jsonPath = join(directory, 'benchmark.json');
    const loaded = loadPreviousBenchmark(jsonPath);

    if (loaded === undefined) throw new Error(`Missing or unreadable benchmark shard: ${jsonPath}`);

    parts.push(loaded);

    const folder = basename(directory);
    const shardName = folder.startsWith('benchmark-shard-') ? folder.slice('benchmark-shard-'.length) : folder;

    presentShards.add(shardName);

    for (const key of Object.keys(loaded.environments ?? {})) presentShards.add(key);

    const profilesDir = join(directory, 'profiles');

    if (existsSync(profilesDir)) cpSync(profilesDir, join(options.out, 'profiles'), { recursive: true });

    const speedscopeDir = join(directory, 'speedscope');
    const outSpeedscopeDir = join(options.out, 'speedscope');

    if (existsSync(speedscopeDir) && !existsSync(outSpeedscopeDir)) {
      cpSync(speedscopeDir, outSpeedscopeDir, { recursive: true });
    }
  }

  const missingShards = (options.expectedShards ?? []).filter((shard) => !presentShards.has(shard));
  const previous = options.previousPath === undefined ? undefined : loadPreviousBenchmark(options.previousPath);
  const report = mergeBenchmarkReports(parts, { title: options.title, previous, missingShards });
  const paths = writeBenchmarkArtifacts(options.out, report);

  return { ...paths, report };
}

const isEntrypoint = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string' },
      title: { type: 'string' },
      previous: { type: 'string' },
      expected: { type: 'string' },
    },
  });

  if (values.out === undefined || values.title === undefined || positionals.length === 0) {
    throw new TypeError(
      'Usage: node tooling/benchmarks/merge.ts --out <dir> --title <title> [--previous <file>] [--expected <a,b,c>] <shardDir...>',
    );
  }

  const expectedShards = values.expected
    ?.split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');

  mergeBenchmarkDirectories({
    directories: positionals,
    out: values.out,
    title: values.title,
    previousPath: values.previous,
    expectedShards,
  });
}
