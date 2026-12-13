import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface BenchmarkProfile {
  readonly label: string;
  readonly kind: 'cpu' | 'heap';
  readonly path: string;
}

export function profileEnvironment(environment: NodeJS.ProcessEnv, directory: string): NodeJS.ProcessEnv {
  mkdirSync(directory, { recursive: true });
  // Node.js parses `NODE_OPTIONS` with POSIX backslash escaping inside double quotes; forward slashes work natively
  // on Windows and prevent `D:\a\...` from losing its path separators.
  const normalized = directory.replaceAll('\\', '/');
  const quoted = `"${normalized.replaceAll('"', '\\"')}"`;

  // 5 ms sampling interval (200 Hz): accurate flame graphs for multi-second builds while keeping `.cpuprofile`
  // artifacts well under GitHub's 90 MB publication guard at 2,500+ posts.
  const flags = [
    '--cpu-prof',
    '--cpu-prof-interval=5000',
    `--cpu-prof-dir=${quoted}`,
    '--heap-prof',
    `--heap-prof-dir=${quoted}`,
  ].join(' ');

  return { ...environment, NODE_OPTIONS: [environment['NODE_OPTIONS'], flags].filter(Boolean).join(' ') };
}

function profileSignature(directory: string): string {
  if (!existsSync(directory)) return '';

  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && (entry.name.endsWith('.cpuprofile') || entry.name.endsWith('.heapprofile')))
    .map((entry) => {
      try {
        return `${entry.name}:${String(statSync(join(directory, entry.name)).size)}`;
      } catch {
        return `${entry.name}:0`;
      }
    })
    .sort()
    .join('|');
}

/**
 * Waits briefly for detached or exiting worker processes (such as Next.js build workers) to finish flushing their V8
 * `.cpuprofile` / `.heapprofile` files to disk before collecting them.
 */
export async function waitForProfiles(
  directory: string,
  options: { readonly quietMs?: number | undefined; readonly maxWaitMs?: number | undefined } = {},
): Promise<void> {
  const quietMs = options.quietMs ?? 250;
  const maxWaitMs = options.maxWaitMs ?? 1500;
  const pollMs = 50;
  const deadline = Date.now() + maxWaitMs;
  let last = profileSignature(directory);
  let stableSince = Date.now();

  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, pollMs));
    const current = profileSignature(directory);

    if (current !== last) {
      last = current;
      stableSince = Date.now();
    } else if (current !== '' && Date.now() - stableSince >= quietMs) {
      return;
    }
  }
}

export function collectProfiles(label: string, directory: string, base: string): BenchmarkProfile[] {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && (entry.name.endsWith('.cpuprofile') || entry.name.endsWith('.heapprofile')))
    .map((entry) => ({
      label,
      kind: entry.name.endsWith('.cpuprofile') ? ('cpu' as const) : ('heap' as const),
      path: relative(base, join(directory, entry.name)).replaceAll('\\', '/'),
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export function copySpeedscope(directory: string): void {
  const cli = fileURLToPath(import.meta.resolve('speedscope/package.json'));
  const release = join(dirname(cli), 'dist', 'release');

  cpSync(release, directory, { recursive: true });
}
