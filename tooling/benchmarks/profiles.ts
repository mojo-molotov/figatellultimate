import { cpSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface BenchmarkProfile {
  readonly label: string;
  readonly kind: 'cpu' | 'heap';
  readonly path: string;
}

export function profileEnvironment(environment: NodeJS.ProcessEnv, directory: string): NodeJS.ProcessEnv {
  mkdirSync(directory, { recursive: true });
  const quoted = `"${directory.replaceAll('"', '\\"')}"`;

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
