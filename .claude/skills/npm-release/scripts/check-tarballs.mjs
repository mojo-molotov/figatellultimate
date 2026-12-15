#!/usr/bin/env node
// Static checks of packed npm tarballs: what will actually ship.
//
//   node check-tarballs.mjs <dir-with-.tgz-files | file.tgz ...> [--json]
//
// A directory is searched recursively (changeset pack writes its tarballs to <out-dir>/packages/).
//
// For each tarball: extracts it to a temp folder (system `tar`), reads package/package.json and checks
//   errors   - workspace:/catalog:/link:/file:/portal: ranges left in any dependency field
//            - "private": true
//            - an exports/main/module/types/typings/bin target missing from the tarball
//            - secrets-looking files (.env*, .npmrc, *.pem, id_rsa*)
//            - a repository.url other than the one most of the tarballs name: trusted publishing would refuse it
//   warnings - no repository; no LICENSE or README inside; source/test folders shipped; source maps without their sources;
//              a workspace-only export condition (e.g. "source", "development" pointing at .ts files);
//              no "files" allowlist; tarball over 5 MB unpacked
// Prints a report per tarball and a summary; exits 1 when any error is found.

import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const inputs = args.filter((arg) => arg !== '--json');

if (inputs.length === 0) {
  console.error('Usage: node check-tarballs.mjs <dir-with-.tgz | file.tgz ...> [--json]');
  process.exit(2);
}

const tarballs = inputs.flatMap((input) => {
  const path = resolve(input);

  if (statSync(path).isDirectory())
    return readdirSync(path, { recursive: true })
      .filter((name) => name.endsWith('.tgz'))
      .map((name) => join(path, name));

  return [path];
});

if (tarballs.length === 0) {
  console.error('No .tgz file found.');
  process.exit(2);
}

const DEPENDENCY_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'];
const LOCAL_RANGE = /^(workspace|catalog|link|file|portal):/;
const SECRET = /(^|\/)(\.env(\..*)?|\.npmrc|id_rsa[^/]*|[^/]*\.pem)$/;
const SOURCE_DIRS = /^(src|test|tests|__tests__|spec|fixtures|coverage|\.github)\//;
const ENTRY_FIELDS = ['main', 'module', 'types', 'typings', 'browser'];

function walk(root) {
  const out = [];
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);

      if (entry.isDirectory()) visit(path);
      else out.push(relative(root, path).split(sep).join('/'));
    }
  };

  visit(root);

  return out;
}

/** Every string target in an exports/bin/imports value, with the condition path that leads to it. */
function targets(value, path = []) {
  if (typeof value === 'string') return [{ target: value, path }];

  if (Array.isArray(value)) return value.flatMap((item) => targets(item, path));

  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([key, item]) => targets(item, [...path, key]));

  return [];
}

function exists(files, target) {
  const clean = target.replace(/^\.\//, '');

  if (!clean.includes('*')) return files.has(clean) || files.has(`${clean}.js`) || files.has(`${clean}/index.js`);

  const pattern = new RegExp(
    `^${clean
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.+')}$`,
  );

  return [...files].some((file) => pattern.test(file));
}

function check(tarball) {
  const dir = mkdtempSync(join(tmpdir(), 'check-tarball-'));
  const errors = [];
  const warnings = [];

  try {
    // Through its input: Git Bash's tar takes the drive of a Windows path (`D:\…`) for a remote host.
    execFileSync('tar', ['-xzf', '-'], { cwd: dir, input: readFileSync(tarball), stdio: 'pipe' });
    const root = join(dir, 'package');

    if (!existsSync(join(root, 'package.json')))
      return { tarball, errors: ['no package/package.json inside'], warnings };

    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    const list = walk(root);
    const files = new Set(list);
    const size = list.reduce((sum, file) => sum + statSync(join(root, file)).size, 0);

    if (manifest.private === true) errors.push('"private": true — npm will refuse to publish it');

    for (const field of DEPENDENCY_FIELDS)
      for (const [name, range] of Object.entries(manifest[field] ?? {}))
        if (LOCAL_RANGE.test(String(range)))
          errors.push(`${field}.${name} is "${range}": a local range left after packing`);

    for (const field of ENTRY_FIELDS)
      if (typeof manifest[field] === 'string' && !exists(files, manifest[field]))
        errors.push(`${field} "${manifest[field]}" is not in the tarball`);

    for (const { target, path } of targets(manifest.exports)) {
      if (target === null || !target.startsWith('./')) continue;

      if (!exists(files, target)) errors.push(`exports ${path.join(' > ') || '.'} → "${target}" is not in the tarball`);

      if (/\.(ts|tsx|mts|cts)$/.test(target) && !/\.d\.(ts|mts|cts)$/.test(target))
        warnings.push(
          `exports ${path.join(' > ')} → "${target}" points at TypeScript sources (a workspace-only condition?)`,
        );
    }

    const bins = typeof manifest.bin === 'string' ? { [manifest.name]: manifest.bin } : (manifest.bin ?? {});

    for (const [name, target] of Object.entries(bins))
      if (!exists(files, target)) errors.push(`bin ${name} → "${target}" is not in the tarball`);

    for (const file of list) {
      if (SECRET.test(file)) errors.push(`${file} looks like a secret`);

      if (SOURCE_DIRS.test(file)) {
        warnings.push(`${file.split('/')[0]}/ is shipped (sources or tests?)`);

        break;
      }
    }

    if (!list.some((file) => /^licen[cs]e/i.test(file)))
      warnings.push(
        'no LICENSE file inside (npm and Yarn take it from the package folder only; pnpm falls back to the workspace root)',
      );

    if (!list.some((file) => /^readme/i.test(file))) warnings.push('no README inside: the npm page will be empty');

    const repository = typeof manifest.repository === 'string' ? manifest.repository : manifest.repository?.url;

    if (repository === undefined) warnings.push('no repository: trusted publishing and provenance need its URL');

    if (!Array.isArray(manifest.files)) warnings.push('no "files" allowlist: everything not ignored ships');

    const maps = list.filter((file) => file.endsWith('.map'));

    if (maps.length > 0 && !list.some((file) => /\.(ts|tsx)$/.test(file) && !/\.d\.ts$/.test(file)))
      warnings.push(`${maps.length} source maps without the sources they point to`);

    if (size > 5 * 1024 * 1024) warnings.push(`${(size / 1024 / 1024).toFixed(1)} MB unpacked`);

    return {
      tarball,
      name: manifest.name,
      version: manifest.version,
      repository,
      files: list.length,
      size,
      errors,
      warnings,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const results = tarballs.map(check);
const repositories = Map.groupBy(
  results.filter(({ repository }) => repository !== undefined),
  ({ repository }) => repository,
);
const [common] = [...repositories].sort(([, a], [, b]) => b.length - a.length)[0] ?? [];

if (repositories.size > 1)
  for (const result of results)
    if (result.repository !== undefined && result.repository !== common)
      result.errors.push(`repository.url is "${result.repository}", when other packages name "${common}"`);

if (asJson) console.log(JSON.stringify(results, null, 2));
else {
  for (const result of results) {
    const label = result.name ? `${result.name}@${result.version}` : result.tarball;
    const status = result.errors.length > 0 ? 'FAIL' : result.warnings.length > 0 ? 'warn' : 'ok';

    console.log(
      `${status.padEnd(4)}  ${label}${result.files ? `  (${result.files} files, ${(result.size / 1024).toFixed(0)} kB)` : ''}`,
    );

    for (const error of result.errors) console.log(`        error: ${error}`);
    for (const warning of result.warnings) console.log(`        warn:  ${warning}`);
  }

  const failed = results.filter((result) => result.errors.length > 0).length;

  console.log(`\n${results.length} tarball(s), ${failed} with errors.`);
}

process.exitCode = results.some((result) => result.errors.length > 0) ? 1 : 0;
