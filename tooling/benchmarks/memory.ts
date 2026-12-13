import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type MemorySource = 'smaps_rollup' | 'footprint' | 'rss-tree' | 'windows-process';

export interface MemoryValues {
  readonly rssBytes: number;
  readonly pssBytes?: number | undefined;
  readonly privateBytes?: number | undefined;
  readonly footprintBytes?: number | undefined;
}

const kib = (value: string | undefined): number => Number(value ?? 0) * 1024;

export function parseSmapsRollup(source: string): {
  readonly rss: number;
  readonly pss: number;
  readonly private: number;
} {
  const fields = new Map(
    source.split('\n').flatMap((line) => {
      const match = /^(Rss|Pss|Private_Clean|Private_Dirty):\s+(\d+)\s+kB$/.exec(line);

      return match === null ? [] : [[match[1], match[2]] as const];
    }),
  );

  return {
    rss: kib(fields.get('Rss')),
    pss: kib(fields.get('Pss')),
    private: kib(fields.get('Private_Clean')) + kib(fields.get('Private_Dirty')),
  };
}

export function processTree(rootPid: number, source?: string): { readonly pid: number; readonly rssBytes: number }[] {
  const output =
    source ?? execFileSync('ps', ['-eo', 'pid=,ppid=,rss='], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

  const children = new Map<number, { readonly pid: number; readonly rssBytes: number }[]>();
  const processes = new Map<number, { readonly pid: number; readonly rssBytes: number }>();

  for (const line of output.split('\n')) {
    const [pid, parent, rss] = line.trim().split(/\s+/).map(Number);

    if (
      pid === undefined ||
      parent === undefined ||
      rss === undefined ||
      !Number.isInteger(pid) ||
      !Number.isInteger(parent)
    )
      continue;

    const process = { pid, rssBytes: rss * 1024 };

    processes.set(pid, process);
    children.set(parent, [...(children.get(parent) ?? []), process]);
  }

  const root = processes.get(rootPid);
  const result: { readonly pid: number; readonly rssBytes: number }[] = root === undefined ? [] : [root];
  const pending = [rootPid];
  const visited = new Set<number>();

  while (pending.length > 0) {
    const pid = pending.pop();

    if (pid === undefined || visited.has(pid)) continue;

    visited.add(pid);

    for (const child of children.get(pid) ?? []) {
      result.push(child);
      pending.push(child.pid);
    }
  }

  return result;
}

function linuxMemory(rootPid: number): MemoryValues {
  const tree = processTree(rootPid);
  let pssBytes = 0;
  let privateBytes = 0;
  let detailed = false;

  for (const child of tree) {
    try {
      const memory = parseSmapsRollup(readFileSync(`/proc/${String(child.pid)}/smaps_rollup`, 'utf8'));

      pssBytes += memory.pss;
      privateBytes += memory.private;
      detailed = true;
    } catch {
      // A process may exit between ps and procfs; hidepid can also make its detailed maps unavailable.
    }
  }

  return {
    rssBytes: tree.reduce((sum, child) => sum + child.rssBytes, 0),
    pssBytes: detailed ? pssBytes : undefined,
    privateBytes: detailed ? privateBytes : undefined,
  };
}

function windowsMemory(pid: number): MemoryValues {
  const output = execFileSync(
    'powershell',
    ['-NoProfile', '-NonInteractive', '-Command', `(Get-Process -Id ${String(pid)}).WorkingSet64`],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  );

  return { rssBytes: Number(output.trim()) };
}

export interface MemorySampler {
  readonly source: MemorySource;
  readonly sample: () => MemoryValues;
  readonly close: () => void;
}

export function createMemorySampler(rootPid: number): MemorySampler {
  if (process.platform === 'win32')
    return { source: 'windows-process', sample: () => windowsMemory(rootPid), close: () => {} };

  if (process.platform === 'linux')
    return { source: 'smaps_rollup', sample: () => linuxMemory(rootPid), close: () => {} };

  if (process.platform !== 'darwin')
    return {
      source: 'rss-tree',
      sample: () => ({ rssBytes: processTree(rootPid).reduce((sum, child) => sum + child.rssBytes, 0) }),
      close: () => {},
    };

  const temporary = mkdtempSync(join(tmpdir(), 'figatellultimate-footprint-'));
  const output = join(temporary, 'footprint.json');
  let lastFootprint = 0;
  let lastFootprintBytes: number | undefined;

  return {
    source: 'footprint',
    sample: () => {
      const tree = processTree(rootPid);
      const rssBytes = tree.reduce((sum, child) => sum + child.rssBytes, 0);

      if (Date.now() - lastFootprint >= 1000 || lastFootprint === 0) {
        lastFootprint = Date.now();

        try {
          execFileSync('footprint', ['--noCategories', '--json', output, ...tree.map((child) => String(child.pid))], {
            stdio: 'ignore',
          });
          const report: unknown = JSON.parse(readFileSync(output, 'utf8'));

          const footprint: unknown =
            typeof report === 'object' && report !== null ? Reflect.get(report, 'total footprint') : undefined;

          lastFootprintBytes = typeof footprint === 'number' ? footprint : undefined;
        } catch {
          lastFootprintBytes = undefined;
        }
      }

      return { rssBytes, footprintBytes: lastFootprintBytes };
    },
    close: () => {
      rmSync(temporary, { recursive: true, force: true });
    },
  };
}
