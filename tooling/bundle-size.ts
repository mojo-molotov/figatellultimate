/**
 * Bundle size and `sideEffects` report for workspace packages (`pnpm bundle:size`): measures raw and gzipped bytes
 * of every exported built artifact under `packages/*`, and verifies every package declares `sideEffects` explicitly.
 *
 * Key design decisions:
 *     - Pure evaluation helpers (`verifySideEffects`, `findBudgetExceeded`, `formatBundleReport`) take collected
 *       measurements so unit tests verify every rule without touching built `dist/` folders.
 *     - Only built files referenced by `exports` (skipping missing/source-only entries) are measured, using Node's
 *       built-in `zlib.gzipSync` with zero extra dependencies.
 *     - `--max-gzip-kb <n>` enforces an optional per-entry gzip budget, failing with the offending package and entry.
 *
 * Invariants, checked by `__tests__/bundle-size.test.ts`:
 *     - Every package must declare `sideEffects` as `false` or a non-empty string array.
 *     - Any entry exceeding the configured gzip budget is reported and exits non-zero.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

/** Measured raw and gzipped byte sizes for one exported entry file. */
export interface EntrySize {
  readonly pkg: string;
  readonly entry: string;
  readonly file: string;
  readonly rawBytes: number;
  readonly gzipBytes: number;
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
  return entries.filter((entry) => entry.gzipBytes > maxGzipBytes);
}

/** Formats a compact Markdown/terminal table of measured entry sizes. */
export function formatBundleReport(entries: readonly EntrySize[]): string {
  const header = '| Package | Entry | Raw | Gzip |\n| --- | --- | ---: | ---: |';

  const rows = entries.map(
    (entry) =>
      `| ${entry.pkg} | ${entry.entry} | ${(entry.rawBytes / 1024).toFixed(2)} kB | ${(entry.gzipBytes / 1024).toFixed(2)} kB |`,
  );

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

    const exportsField: unknown = Reflect.get(parsed, 'exports');

    if (typeof exportsField !== 'object' || exportsField === null) continue;

    for (const [entry, target] of Object.entries(exportsField)) {
      if (entry === './package.json') continue;

      const relPath = resolveExportTarget(target);

      if (relPath === undefined || relPath.endsWith('.d.ts')) continue;

      const fullPath = join(packagesDir, dir, relPath);

      if (!existsSync(fullPath)) continue;

      const buffer = readFileSync(fullPath);

      entries.push({
        pkg,
        entry,
        file: relPath,
        rawBytes: buffer.byteLength,
        gzipBytes: gzipSync(buffer).byteLength,
      });
    }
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
      const list = exceeded.map((e) => `${e.pkg} (${e.entry}): ${(e.gzipBytes / 1024).toFixed(2)} kB`).join('\n');

      process.stderr.write(`\nEntries exceeding ${String(maxGzipKb)} kB gzip budget:\n${list}\n`);
      process.exitCode = 1;
    }
  }
}
