#!/usr/bin/env node
// Smoke test of packed packages from a clean consumer, the way a user meets them after `npm install`.
//
//   node smoke-consumer.mts <dir-with-.tgz> [--skip <regex>]... [--bins] [--build-site] [--skip-lib-check] [--typescript <range>]
//                                           [--with <package>]... [--tarballs] [--keep]
//
// Reads each tarball's package.json (recursively found in the directory), then for each package, alone in a fresh
// folder outside the repo: side by side, a package would find the neighbor it imports without declaring it.
//   1. installs it at its packed version, plus typescript and @types/node, from the configured registry (run it
//      through local-registry.mts so unreleased packages resolve: npm_config_registry is set for it);
//   2. runtime: imports every public entry (each non-pattern `exports` subpath, or the main entry) in Node;
//   3. types: typechecks `import type * as` of every typed entry under moduleResolution "bundler" and "node16",
//      strict, with the shipped .d.ts files checked (skipLibCheck false unless --skip-lib-check); only errors in
//      the packed packages' own files count, those inside third-party declarations are reported as a number;
//   4. with --bins: runs every bin with --help and expects exit code 0.
// --build-site then creates the default starter from the packed files, installs and builds it, and fails on any line
// nobody has reviewed (candidate-site.mts). It needs local-registry.mts, and never keeps its folder, even with --keep.
// --tarballs installs the .tgz files themselves, together in one folder, instead of name@version from a registry:
// enough for a single package or packages without dependencies on each other, which then need no local registry.
// --with <package> adds what a real consumer would have next to them: optional peers an entry needs (`@wrksz/themes`),
// type packages of peers (@types/react).
// --skip <regex> leaves out matching specifiers (browser-only entries, for instance) from the runtime and type checks.
// Prints each failure and exits 1 when any check fails; the consumer folders are removed unless --keep.

import { execFileSync, spawnSync } from 'node:child_process';
import console from 'node:console';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import process from 'node:process';

import { buildCandidateSite } from './candidate-site.mts';
import { NPM_CLI } from './npm-cli.mts';

const args = process.argv.slice(2);
const flag = (name: string): boolean => args.includes(`--${name}`);
const values = (name: string): string[] => args.flatMap((arg, index) => (args[index - 1] === `--${name}` ? [arg] : []));
const packDir = args.find(
  (arg, index) => !arg.startsWith('--') && !['--skip', '--typescript', '--with'].includes(args[index - 1] ?? ''),
);

if (packDir === undefined) {
  console.error(
    'Usage: node smoke-consumer.mts <dir-with-.tgz> [--skip <pattern>]... [--bins] [--build-site] [--skip-lib-check] [--keep]',
  );
  process.exit(2);
}

const skips = values('skip').filter((value) => value.length > 0);
const typescript = values('typescript')[0] ?? 'latest';
const tarballs = readdirSync(resolve(packDir), { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.tgz'))
  .map((name) => join(resolve(packDir), name));

if (tarballs.length === 0) {
  console.error(`No .tgz file found in ${resolve(packDir)}`);
  process.exit(2);
}

/** What these checks read of a package's manifest, as npm wrote it. */
interface Manifest {
  readonly name: string;
  readonly version: string;
  readonly private?: boolean;
  readonly exports?: unknown;
  readonly bin?: string | Readonly<Record<string, string>>;
  readonly main?: string;
  readonly types?: unknown;
  readonly typings?: unknown;
}

const manifests = tarballs.map((tarball): Manifest =>
  // Through its input: Git Bash's tar takes the drive of a Windows path (`D:\…`) for a remote host.
  JSON.parse(
    execFileSync('tar', ['-xzOf', '-', 'package/package.json'], { encoding: 'utf8', input: readFileSync(tarball) }),
  ),
);

/** Whether an exports value (or any nested condition) holds a target matching the test. */
function hasTarget(value: unknown, test: (target: string) => boolean): boolean {
  if (typeof value === 'string') return test(value);

  if (Array.isArray(value)) return value.some((item: unknown) => hasTarget(item, test));

  if (value && typeof value === 'object') return Object.values(value).some((item) => hasTarget(item, test));

  return false;
}

/** The public entries of a package: specifier, and whether it declares types. */
function entries(manifest: Manifest): { specifier: string; typed: boolean }[] {
  const { exports } = manifest;
  const typedRoot = typeof manifest.types === 'string' || typeof manifest.typings === 'string';
  const isSubpathMap =
    exports && typeof exports === 'object' && !Array.isArray(exports) && Object.keys(exports)[0]?.startsWith('.');
  const subpaths =
    exports === undefined ? { '.': manifest.main ?? 'index.js' } : isSubpathMap ? exports : { '.': exports };

  return Object.entries(subpaths)
    .filter(([subpath, value]) => !subpath.includes('*') && value !== null)
    .filter(([, value]) => hasTarget(value, (target) => /\.(c|m)?js$/.test(target)))
    .map(([subpath, value]) => ({
      specifier: `${manifest.name}${subpath.slice(1)}`,
      typed: hasTarget(value, (target) => /\.d\.(c|m)?ts$/.test(target)) || (subpath === '.' && typedRoot),
    }))
    .filter(({ specifier }) => !skips.some((skip) => specifier.includes(skip)));
}

const failures: string[] = [];
// Every executable runs directly, with its own argument list; npm runs through its Node.js entry point.
const runIn = (cwd: string) => (file: string, fileArgs: readonly string[]) =>
  spawnSync(file, fileArgs, {
    cwd,
    encoding: 'utf8',
    timeout: 5 * 60_000,
  });

/** Installs these packages in a folder of their own, then imports, typechecks and runs them there. */
function tryPackages(tried: readonly Manifest[], packages: readonly string[]): void {
  const label = tried.length === 1 ? tried[0]?.name : `${String(tried.length)} packages`;
  const consumer = mkdtempSync(join(tmpdir(), 'smoke-consumer-'));
  const run = runIn(consumer);

  try {
    writeFileSync(
      join(consumer, 'package.json'),
      JSON.stringify({ name: 'smoke-consumer', private: true, type: 'module' }),
    );

    const installs = [...packages, ...values('with'), `typescript@${typescript}`];
    const install = run(process.execPath, [NPM_CLI, 'install', '--no-audit', '--no-fund', ...installs, '@types/node']);

    if (install.status !== 0) throw new Error(`npm install failed:\n${install.stdout}${install.stderr}`);

    const all = tried.flatMap(entries);

    for (const { specifier } of all) {
      const result = run(process.execPath, [
        '--input-type=module',
        '-e',
        `await import(${JSON.stringify(specifier)});`,
      ]);

      if (result.status === 0) console.log(`ok    import ${specifier}`);
      else failures.push(`import ${specifier}\n${result.stderr.trim()}`);
    }

    const typed = all.filter((entry) => entry.typed);

    if (typed.length > 0) {
      writeFileSync(
        join(consumer, 'check.ts'),
        `${typed.map(({ specifier }, index) => `import type * as m${String(index)} from ${JSON.stringify(specifier)};`).join('\n')}
export type Modules = [${typed.map((_, index) => `typeof m${String(index)}`).join(', ')}];\n`,
      );

      const ownFiles = ['check.ts', ...manifests.map(({ name }) => `node_modules/${name}/`)];
      const tsManifest: { readonly bin: string | { readonly tsc: string } } = JSON.parse(
        readFileSync(join(consumer, 'node_modules/typescript/package.json'), 'utf8'),
      );
      const tsc = join(
        consumer,
        'node_modules/typescript',
        typeof tsManifest.bin === 'string' ? tsManifest.bin : tsManifest.bin.tsc,
      );

      for (const [resolution, module] of [
        ['bundler', 'preserve'],
        ['node16', 'node16'],
      ]) {
        const tsconfig = `tsconfig.${String(resolution)}.json`;

        writeFileSync(
          join(consumer, tsconfig),
          JSON.stringify({
            compilerOptions: {
              strict: true,
              noEmit: true,
              skipLibCheck: flag('skip-lib-check'),
              target: 'es2022',
              lib: ['esnext', 'dom', 'dom.iterable'],
              module,
              moduleResolution: resolution,
              verbatimModuleSyntax: true,
              jsx: 'react-jsx',
              types: ['node'],
            },
            files: ['check.ts'],
          }),
        );

        const result = run(process.execPath, [tsc, '-p', tsconfig, '--pretty', 'false']);
        const errors = `${result.stdout}${result.stderr}`.split('\n').filter((line) => /\): error TS\d+/.test(line));
        const own = errors.filter((line) => ownFiles.some((prefix) => line.replaceAll('\\', '/').startsWith(prefix)));
        const ignored = errors.length - own.length;
        const note = ignored > 0 ? ` (${String(ignored)} error(s) in third-party declarations ignored)` : '';

        if (result.status !== 0 && errors.length === 0)
          failures.push(
            `types of ${String(label)} (${String(resolution)}): tsc failed\n${`${result.stdout}${result.stderr}`.trim()}`,
          );
        else if (own.length === 0)
          console.log(
            `ok    types of ${String(label)} (${String(resolution)}), ${String(typed.length)} entries${note}`,
          );
        else failures.push(`types of ${String(label)} (${String(resolution)})${note}\n${own.join('\n')}`);
      }
    }

    if (flag('bins'))
      for (const manifest of tried) {
        const bins = typeof manifest.bin === 'string' ? { [manifest.name]: manifest.bin } : (manifest.bin ?? {});

        for (const [name, target] of Object.entries(bins)) {
          const result = run(process.execPath, [join(consumer, 'node_modules', manifest.name, target), '--help']);

          if (result.status === 0) console.log(`ok    bin ${name} --help`);
          else failures.push(`bin ${name} --help (exit ${String(result.status)})\n${result.stderr.trim()}`);
        }
      }
  } catch (error) {
    failures.push(`${String(label)}: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (flag('keep')) console.log(`Consumer of ${String(label)} kept in ${consumer}`);
    else rmSync(consumer, { recursive: true, force: true });
  }
}

if (flag('tarballs')) tryPackages(manifests, tarballs);
else for (const manifest of manifests) tryPackages([manifest], [`${manifest.name}@${manifest.version}`]);

// Last, and never thrown: a line it refuses must not hide what is wrong with a package.
if (flag('build-site')) {
  try {
    buildCandidateSite(tarballs, manifests);
    console.log('ok    a new site, built from the packed packages');
  } catch (error) {
    failures.push(`new site: ${error instanceof Error ? error.message : String(error)}`);
  }
}

for (const failure of failures) console.error(`\nFAIL  ${failure}`);

console.log(`\n${String(manifests.length)} package(s), ${String(failures.length)} failure(s).`);
process.exitCode = failures.length > 0 ? 1 : 0;
