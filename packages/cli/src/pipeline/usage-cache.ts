/**
 * The scan of unused messages, kept between builds: the scan compiles the app, about half of a build that changes
 * nothing, and its result only depends on files a build can fingerprint.
 *
 *     a build ──> the fingerprint: the scanner, TypeScript, the keys, the skipped folders, the markers' files, the
 *             │   tsconfig and those it extends, its root files, the lockfile
 *             ├─> the same as the cache's, and every file the last program read unchanged ──> the kept result
 *             └─> otherwise ──> scanKeyUsage ──> its result, kept with the digest of every file its program read
 *
 * Key design decisions:
 *     - An exact cache: the kept result is given back only when everything the scan read is byte for byte what it
 *       was, the list of entries below apart. Rejected: a time stamp, wrong after a checkout, and skipping the scan
 *       in `next build`, which would hide unused messages from an app that only builds with Next.
 *     - The list of a collection's entries, in its generated types, is left out of the fingerprint: it grows with each
 *       post and names no message. The rest of those types counts, as every file the program read.
 *     - The program's root files are listed again from the tsconfig (a quick glob, no program): a new file of the
 *       app is a miss. The lockfile stands for the packages a program could find: a package installed that an
 *       import did not resolve to before, or a new `@types` package, which the program includes by itself.
 *     - The scanner's own file is part of the fingerprint: another version of the scan reads the same app otherwise.
 *     - A test passes its own scan (`scan`), to count the programs built.
 *
 * Invariants, checked by `__tests__/usage-cache.test.ts`:
 *     - Nothing changed: the kept result, without a program built.
 *     - A post added: the kept result too (`../../__tests__/unused-e2e.test.ts`, against the real generated types).
 *     - A file the program read, a new root file, a marker, a key or the lockfile changed: the app scanned again.
 *
 * Limitations: a file outside the tsconfig's roots that an import did not resolve to (an app that does not compile)
 * and that appears later is only seen once something else changes.
 */
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

import { ts } from 'ts-morph';

import { cacheFileOf, digestOf, fileDigestOf, readCache, writeCache } from './build-cache.js';
import { SCANNER, scanKeyUsage, type KeyUsage, type KeyUsageInput } from './usage.js';

const CACHE = 'unused-messages.json';

const LOCKFILES = ['pnpm-lock.yaml', 'package-lock.json', 'yarn.lock', 'bun.lock', 'bun.lockb'];

/** A collection's entries in its generated types, as `@figatellultimate/codegen` writes them (`files/types.ts`). */
const ENTRIES = /^export interface \w+Tree \{\n[\s\S]*?^\}/m;

/** The digest of a file the program read: without the entries it lists when it is a collection's generated types. */
function readDigestOf(path: string, skip: readonly string[]): string {
  const generated =
    basename(path) === 'types.d.ts' && skip.some((folder) => resolve(path, '..', '..') === resolve(folder));

  if (!generated || !existsSync(path)) return fileDigestOf(path);

  return digestOf(readFileSync(path, 'utf8').replace(ENTRIES, ''));
}

/** The lockfile the app's packages come from: in its folder, or in a workspace's above it. */
function lockfileOf(directory: string): string | undefined {
  for (let folder = directory; ; folder = dirname(folder)) {
    const found = LOCKFILES.map((name) => join(folder, name)).find((path) => existsSync(path));

    if (found !== undefined) return found;

    if (dirname(folder) === folder) return undefined;
  }
}

/** The tsconfig's root files and every config file it reads (its `extends` chain), without building a program. */
function rootsOf(tsconfig: string): { readonly roots: readonly string[]; readonly configs: readonly string[] } {
  const source = ts.readJsonConfigFile(tsconfig, (path) => ts.sys.readFile(path));
  const parsed = ts.parseJsonSourceFileConfigFileContent(source, ts.sys, dirname(tsconfig));

  return { roots: [...parsed.fileNames].sort(), configs: [tsconfig, ...(source.extendedSourceFiles ?? [])] };
}

/** Everything but the files the program read: what a build compares before checking those. */
function fingerprintOf(input: KeyUsageInput, tsconfig: string): string {
  const { roots, configs } = rootsOf(tsconfig);
  const lockfile = lockfileOf(input.directory);

  return digestOf(
    JSON.stringify({
      scanner: fileDigestOf(SCANNER),
      typescript: ts.version,
      keys: [...input.keys].sort(),
      skip: input.skip,
      markers: input.markers.map((path) => [path, fileDigestOf(path)]),
      configs: configs.map((path) => [path, fileDigestOf(path)]),
      roots,
      lockfile: lockfile === undefined ? null : [lockfile, fileDigestOf(lockfile)],
    }),
  );
}

interface Stored {
  readonly fingerprint: string;
  readonly files: readonly (readonly [string, string])[];
  readonly used: readonly string[];
  readonly kept: readonly string[];
}

const isStrings = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

function isStored(value: unknown): value is Stored {
  if (typeof value !== 'object' || value === null) return false;

  if (!('fingerprint' in value) || typeof value.fingerprint !== 'string') return false;

  if (!('used' in value) || !isStrings(value.used) || !('kept' in value) || !isStrings(value.kept)) return false;

  return (
    'files' in value && Array.isArray(value.files) && value.files.every((file) => isStrings(file) && file.length === 2)
  );
}

/**
 * The keys an app's code uses and the ones its schema keeps, from the last build's scan when nothing it read changed.
 *
 * @param input - What `scanKeyUsage` takes.
 * @param scan - The scan run on a miss: `scanKeyUsage`, or a test's, to count the programs built.
 * @returns What `scanKeyUsage` returns.
 *
 * @example
 * const usage = cachedKeyUsage({ directory, keys: referenceKeys(model), skip: [output, messages], markers: [schema] });
 */
export function cachedKeyUsage(
  input: KeyUsageInput,
  scan: (input: KeyUsageInput) => KeyUsage | undefined = scanKeyUsage,
): KeyUsage | undefined {
  const tsconfig = join(input.directory, 'tsconfig.json');

  if (!existsSync(tsconfig)) return scan(input);

  const file = cacheFileOf(input.directory, CACHE);
  const fingerprint = fingerprintOf(input, tsconfig);
  const stored = readCache(file);

  if (
    isStored(stored) &&
    stored.fingerprint === fingerprint &&
    stored.files.every(([path, digest]) => readDigestOf(path, input.skip) === digest)
  )
    return { used: new Set(stored.used), kept: stored.kept, read: stored.files.map(([path]) => path) };

  const usage = scan(input);

  if (usage !== undefined) {
    writeCache(file, {
      fingerprint,
      files: usage.read.map((path) => [path, readDigestOf(path, input.skip)]),
      used: [...usage.used].sort(),
      kept: usage.kept,
    } satisfies Stored);
  }

  return usage;
}
