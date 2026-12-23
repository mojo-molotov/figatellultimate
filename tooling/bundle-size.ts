/**
 * Bundle size and `sideEffects` report for workspace packages (`pnpm bundle:size`): measures the raw, Gzip
 * and Brotli bytes of every exported built artifact under `packages/*`, and verifies every package declares
 * `sideEffects` explicitly.
 *
 * Key design decisions:
 *     - Pure evaluation helpers (`verifySideEffects`, `findBudgetExceeded`, `formatBundleReport`) take collected
 *       measurements so unit tests verify every rule without touching built `dist/` folders.
 *     - Only built files referenced by `exports` (skipping missing/source-only entries) are measured, by
 *       `sizesOf` (`sizes.ts`), as every report does, with no extra dependency.
 *     - An entry weighs its file and every file of its package it imports, dynamic imports included: its own file can
 *       be a few lines that load the rest. Dependencies are named, not weighed: an app shares them between packages.
 *     - `--max-gzip-kb <n>` enforces an optional per-entry gzip budget, failing with the offending package and entry.
 *
 * Invariants, checked by `__tests__/bundle-size.test.ts`:
 *     - Every package must declare `sideEffects` as `false` or a non-empty string array.
 *     - Any entry exceeding the configured gzip budget is reported and exits non-zero.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import ts from 'typescript';

import { BROTLI_LABEL, sizesOf, type Sizes } from './sizes.ts';

/** Measured sizes of one exported entry file. */
export interface EntrySize extends Sizes {
  readonly pkg: string;
  readonly entry: string;
  readonly file: string;
  /** How many files of the package it loads, its own included. */
  readonly files: number;
  /** The packages it imports. */
  readonly dependencies: readonly string[];
}

/** One package's `sideEffects` declaration. */
export interface PackageSideEffects {
  readonly pkg: string;
  readonly declared: unknown;
}

/** Verifies every package declares `sideEffects` as `false` or a non-empty string array. */
export function verifySideEffects(packages: readonly PackageSideEffects[]): readonly string[] {
  const problems: string[] = [];

  for (const { pkg, declared } of packages) {
    if (declared === false) continue;

    if (Array.isArray(declared) && declared.length > 0 && declared.every((item) => typeof item === 'string')) {
      continue;
    }

    problems.push(`${pkg}: sideEffects must be false or a non-empty array of strings (received ${String(declared)}).`);
  }

  return problems;
}

/** Returns entries whose gzipped size exceeds `maxGzipBytes`. */
export function findBudgetExceeded(entries: readonly EntrySize[], maxGzipBytes: number): readonly EntrySize[] {
  return entries.filter((entry) => entry.gzip > maxGzipBytes);
}

/** Formats a compact Markdown/terminal table of measured entry sizes. */
export function formatBundleReport(entries: readonly EntrySize[]): string {
  const header = `| Package | Entry | Raw | Gzip | ${BROTLI_LABEL} |\n| --- | --- | ---: | ---: | ---: |`;

  const rows = entries.map(({ pkg, entry, raw, gzip, brotli }) => {
    const sizes = [raw, gzip, brotli].map((bytes) => `${(bytes / 1024).toFixed(2)} kB`);

    return `| ${[pkg, entry, ...sizes].join(' | ')} |`;
  });

  return [header, ...rows].join('\n');
}

function resolveExportTarget(target: unknown): string | undefined {
  if (typeof target === 'string') return target;

  if (typeof target === 'object' && target !== null) {
    const record = target;

    for (const key of ['import', 'default', 'style']) {
      if (key in record) {
        const value: unknown = Reflect.get(record, key);
        const resolved = resolveExportTarget(value);

        if (resolved !== undefined) return resolved;
      }
    }
  }

  return undefined;
}

/** What a built file imports, dynamic imports included, read from its syntax: a scanner loses its way in a regular expression. */
function importsOf(file: string): readonly string[] {
  const found: string[] = [];

  const visit = (node: ts.Node): void => {
    const target =
      ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
        ? node.moduleSpecifier
        : ts.isCallExpression(node) &&
            (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
              (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
          ? node.arguments[0]
          : undefined;

    if (target !== undefined && ts.isStringLiteralLike(target)) found.push(target.text);

    ts.forEachChild(node, visit);
  };

  visit(ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.ESNext));

  return found;
}

/** A built file with every file of its package it imports, and the packages those import. */
function loadedBy(file: string): { readonly files: readonly string[]; readonly dependencies: readonly string[] } {
  const files = new Set([file]);
  const dependencies = new Set<string>();

  for (const current of files) {
    if (!/\.m?js$/.test(current)) continue;

    for (const fileName of importsOf(current)) {
      const target = resolve(dirname(current), fileName);

      if (!fileName.startsWith('.')) dependencies.add(/^(?:@[^/]+\/)?[^/]+/.exec(fileName)?.[0] ?? fileName);
      else if (existsSync(target)) files.add(target);
    }
  }

  return { files: [...files], dependencies: [...dependencies].sort() };
}

/**
 * Weighs every built entry of a package.
 *
 * @param dir - The package's folder, built or unpacked from npm.
 * @returns One measure per entry that has a built file, in the manifest's order.
 *
 * @example
 * entrySizesOf('packages/ui');
 */
export function entrySizesOf(dir: string): readonly EntrySize[] {
  const manifest: unknown = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));

  if (typeof manifest !== 'object' || manifest === null) return [];

  const exportsField: unknown = Reflect.get(manifest, 'exports');

  if (typeof exportsField !== 'object' || exportsField === null) return [];

  return Object.entries(exportsField).flatMap(([entry, target]) => {
    const file = entry === './package.json' ? undefined : resolveExportTarget(target);

    if (file === undefined || file.endsWith('.d.ts') || !existsSync(join(dir, file))) return [];

    const { files, dependencies } = loadedBy(resolve(dir, file));
    const sizes = sizesOf(files.map((path) => readFileSync(path)));

    return [{ pkg: String(Reflect.get(manifest, 'name')), entry, file, files: files.length, dependencies, ...sizes }];
  });
}

/**
 * Weighs a package once: the files its entries load, each counted a single time.
 *
 * @param dir - The package's folder, built or unpacked from npm.
 * @returns Its sizes, in bytes.
 *
 * @example
 * packageSizeOf('packages/ui').gzip;
 */
export function packageSizeOf(dir: string): Sizes {
  const files = new Set(entrySizesOf(dir).flatMap(({ file }) => loadedBy(resolve(dir, file)).files));

  return sizesOf([...files].map((path) => readFileSync(path)));
}

/** Scans all packages under `packagesDir`, returning measured entry sizes and `sideEffects` declarations. */
export function collectPackageSizes(packagesDir = resolve(import.meta.dirname, '../packages')): {
  readonly entries: readonly EntrySize[];
  readonly sideEffects: readonly PackageSideEffects[];
} {
  const entries: EntrySize[] = [];
  const sideEffects: PackageSideEffects[] = [];

  for (const dir of readdirSync(packagesDir).sort()) {
    const manifestPath = join(packagesDir, dir, 'package.json');

    if (!existsSync(manifestPath)) continue;

    const parsed: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));

    if (typeof parsed !== 'object' || parsed === null) continue;

    const pkg = typeof Reflect.get(parsed, 'name') === 'string' ? String(Reflect.get(parsed, 'name')) : dir;

    sideEffects.push({ pkg, declared: Reflect.get(parsed, 'sideEffects') });

    entries.push(...entrySizesOf(join(packagesDir, dir)));
  }

  return { entries, sideEffects };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const limitIndex = args.indexOf('--max-gzip-kb');
  const rawLimit = limitIndex === -1 ? undefined : args[limitIndex + 1];
  const maxGzipKb = rawLimit === undefined ? undefined : Number.parseFloat(rawLimit);

  const { entries, sideEffects } = collectPackageSizes();
  const sideEffectProblems = verifySideEffects(sideEffects);

  process.stdout.write(`${formatBundleReport(entries)}\n`);

  if (sideEffectProblems.length > 0) {
    process.stderr.write(`\nSide-effects errors:\n${sideEffectProblems.join('\n')}\n`);
    process.exitCode = 1;
  }

  if (maxGzipKb !== undefined && Number.isFinite(maxGzipKb)) {
    const exceeded = findBudgetExceeded(entries, maxGzipKb * 1024);

    if (exceeded.length > 0) {
      const list = exceeded.map((e) => `${e.pkg} (${e.entry}): ${(e.gzip / 1024).toFixed(2)} kB`).join('\n');

      process.stderr.write(`\nEntries exceeding ${String(maxGzipKb)} kB gzip budget:\n${list}\n`);
      process.exitCode = 1;
    }
  }
}
