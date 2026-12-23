/**
 * Checks a built reports site directory (`pnpm reports:links <dir>`) for dead local links and missing assets:
 * parent links (`../`), indexes, previous runs, raw files, charts, and interactive flame graphs.
 *
 * Key design decisions:
 *     - Pure link extraction and resolution (`findDeadReportLinks`) runs offline against any directory tree so unit
 *       tests cover valid routes, directory indexes, parent links, missing targets, and root escapes.
 *     - External URLs (`http:`, `https:`, `mailto:`, `data:`) and pure fragments (`#...`) are skipped here.
 *
 * Invariants, checked by `__tests__/reports-links.test.ts`:
 *     - Flags missing relative files/directories and links escaping the reports site root.
 *     - Accepts links ending in `/` when `<dir>/index.html` exists, and names written percent-encoded.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

/** One dead local link or asset reference found in a generated report HTML file. */
export interface DeadReportLink {
  readonly source: string;
  readonly target: string;
  readonly reason: 'missing' | 'escapes-root';
}

/** Every HTML file under a folder. */
export function collectHtmlFiles(dir: string, out: string[] = []): readonly string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);

    if (stat.isDirectory()) collectHtmlFiles(full, out);
    else if (entry.endsWith('.html')) out.push(full);
  }

  return out;
}

/** A path as the disk names it: `run%201.svg` is the file `run 1.svg`. */
function decoded(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

function targetExists(resolved: string): boolean {
  if (!existsSync(resolved)) return false;

  if (statSync(resolved).isDirectory()) return existsSync(join(resolved, 'index.html'));

  return true;
}

/**
 * Scans every HTML file under `rootDir` and returns all dead local `href` / `src` targets.
 *
 * @param rootDir - Built reports site directory.
 * @returns Array of dead links with relative source path, target attribute, and reason.
 *
 * @example
 * const dead = findDeadReportLinks('.allure-reports');
 */
export function findDeadReportLinks(rootDir: string): readonly DeadReportLink[] {
  const root = resolve(rootDir);

  if (!existsSync(root)) return [];

  const dead: DeadReportLink[] = [];
  const attrPattern = /\b(?:href|src)="([^"]+)"/g;

  for (const file of collectHtmlFiles(root)) {
    const html = readFileSync(file, 'utf8');
    const source = relative(root, file).replaceAll('\\', '/');
    const baseDir = dirname(file);

    for (const match of html.matchAll(attrPattern)) {
      const raw = match[1];

      if (raw === undefined || raw.length === 0) continue;

      if (/^(?:https?:|mailto:|data:|javascript:|#)/i.test(raw) || raw.startsWith('//')) continue;

      const clean = decoded(raw.split(/[?#]/)[0] ?? '');

      if (clean.length === 0) continue;

      const resolved = resolve(baseDir, clean);

      if (resolved !== root && !resolved.startsWith(`${root}${sep}`)) {
        dead.push({ source, target: raw, reason: 'escapes-root' });
      } else if (!targetExists(resolved)) {
        dead.push({ source, target: raw, reason: 'missing' });
      }
    }
  }

  return dead;
}

/** Formats dead links into readable terminal lines. */
export function formatDeadLinks(dead: readonly DeadReportLink[]): string {
  if (dead.length === 0) return 'No dead report links found.';

  return dead.map((item) => `✖ ${item.source} -> ${item.target} (${item.reason})`).join('\n');
}

if (import.meta.main) {
  const dir = process.argv[2] ?? '.allure-reports';

  if (!existsSync(dir) || collectHtmlFiles(dir).length === 0) {
    process.stderr.write(`No HTML page in ${dir}: nothing was checked. Build the reports first.\n`);
    process.exitCode = 1;
  } else {
    const dead = findDeadReportLinks(dir);

    process.stdout.write(`${formatDeadLinks(dead)}\n`);

    if (dead.length > 0) process.exitCode = 1;
  }
}
