import { execFile, execFileSync, type ChildProcess } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type MemorySource = 'smaps_rollup' | 'footprint' | 'rss-tree' | 'windows-process-tree';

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

export function parseProcChildren(source: string): number[] {
  return source
    .trim()
    .split(/\s+/)
    .filter((token) => token !== '')
    .map(Number)
    .filter((pid) => Number.isInteger(pid) && pid > 0);
}

export function parseProcStatusRss(source: string): number {
  const match = /^VmRSS:\s+(\d+)\s+kB$/m.exec(source);

  return match === null ? 0 : kib(match[1]);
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

    const proc = { pid, rssBytes: rss * 1024 };

    processes.set(pid, proc);
    children.set(parent, [...(children.get(parent) ?? []), proc]);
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

/** Walks `rootPid` and its descendants directly via Linux procfs (`/proc/<pid>/task/<tid>/children`) without forking `ps`. */
function procfsTreePids(rootPid: number): number[] | undefined {
  try {
    readdirSync(`/proc/${String(rootPid)}/task`);
  } catch {
    return undefined;
  }

  const visited = new Set<number>();
  const pending = [rootPid];

  while (pending.length > 0) {
    const pid = pending.pop();

    if (pid === undefined || visited.has(pid)) continue;

    visited.add(pid);

    try {
      const tasks = readdirSync(`/proc/${String(pid)}/task`);

      for (const tid of tasks) {
        try {
          const raw = readFileSync(`/proc/${String(pid)}/task/${tid}/children`, 'utf8');

          for (const childPid of parseProcChildren(raw)) {
            if (!visited.has(childPid)) pending.push(childPid);
          }
        } catch {
          // A thread may exit between listing tasks and reading its children.
        }
      }
    } catch {
      // The process may exit during traversal.
    }
  }

  return [...visited];
}

function linuxMemory(rootPid: number): MemoryValues {
  const procPids = procfsTreePids(rootPid);
  const pids = procPids ?? processTree(rootPid).map((entry) => entry.pid);
  let rssBytes = 0;
  let pssBytes = 0;
  let privateBytes = 0;
  let detailed = false;

  for (const pid of pids) {
    try {
      const memory = parseSmapsRollup(readFileSync(`/proc/${String(pid)}/smaps_rollup`, 'utf8'));

      rssBytes += memory.rss;
      pssBytes += memory.pss;
      privateBytes += memory.private;
      detailed = true;
    } catch {
      try {
        rssBytes += parseProcStatusRss(readFileSync(`/proc/${String(pid)}/status`, 'utf8'));
      } catch {
        // A process may exit between discovery and procfs read; hidepid can also restrict access.
      }
    }
  }

  return {
    rssBytes,
    pssBytes: detailed ? pssBytes : undefined,
    privateBytes: detailed ? privateBytes : undefined,
  };
}

/** PowerShell command summing WorkingSetSize across `rootPid` and all of its descendants via CIM. */
export function windowsTreeMemoryCommand(rootPid: number): string {
  return [
    '$procs = Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,WorkingSetSize;',
    '$byParent = @{};',
    'foreach ($p in $procs) { $byParent[[int]$p.ParentProcessId] += @($p) };',
    `$byId = @{}; foreach ($p in $procs) { $byId[[int]$p.ProcessId] = $p };`,
    `$queue = New-Object System.Collections.Generic.Queue[int]; $queue.Enqueue(${String(rootPid)});`,
    '$seen = New-Object System.Collections.Generic.HashSet[int]; [int64]$total = 0;',
    'while ($queue.Count -gt 0) {',
    '  $id = $queue.Dequeue(); if (-not $seen.Add($id)) { continue };',
    '  if ($byId.ContainsKey($id)) { $total += [int64]$byId[$id].WorkingSetSize };',
    '  foreach ($c in $byParent[$id]) { $queue.Enqueue([int]$c.ProcessId) }',
    '};',
    '$total',
  ].join(' ');
}

/** Parse WorkingSet bytes from `tasklist /FO CSV /NH /FI "PID eq <pid>"` output across Windows locales. */
export function parseTasklistRss(source: string): number {
  const lines = source.replace(/^\uFEFF/u, '').split(/\r?\n/u);

  for (const raw of lines) {
    const line = raw.trim();
    const match = /^"[^"]*","[^"]*","[^"]*","[^"]*","([^"]+)"$/u.exec(line);

    if (match === null) continue;

    const digits = (match[1] ?? '').replaceAll(/\D/gu, '');

    if (digits.length === 0) continue;

    const kibibytes = Number(digits);

    if (Number.isFinite(kibibytes) && kibibytes > 0) return kibibytes * 1024;
  }

  return 0;
}

function createWindowsSampler(rootPid: number, onSample?: (values: MemoryValues) => void): MemorySampler {
  let lastFastBytes = 0;
  let lastTreeSample = 0;
  let lastTreeBytes = 0;
  let fastInFlight = false;
  let treeInFlight = false;
  let fastChild: ChildProcess | undefined;
  let treeChild: ChildProcess | undefined;
  let closed = false;

  const current = (): MemoryValues => ({ rssBytes: Math.max(lastFastBytes, lastTreeBytes) });

  return {
    source: 'windows-process-tree',
    sample: () => {
      // Run `tasklist` asynchronously so slow Windows CI process-table queries never block the event loop or delay exit.
      if (!closed && !fastInFlight) {
        fastInFlight = true;

        fastChild = execFile(
          'tasklist',
          ['/FO', 'CSV', '/NH', '/FI', `PID eq ${String(rootPid)}`],
          { encoding: 'utf8', maxBuffer: 1024 * 1024 },
          (error, stdout) => {
            fastInFlight = false;
            fastChild = undefined;

            if (closed || error !== null) return;

            const value = parseTasklistRss(stdout);

            if (value > 0) {
              lastFastBytes = value;
              onSample?.(current());
            }
          },
        );
      }

      // Run the CIM descendant-tree query asynchronously so PowerShell startup (~600 ms) never stalls sampling.
      if (!closed && !treeInFlight && (Date.now() - lastTreeSample >= 500 || lastTreeSample === 0)) {
        lastTreeSample = Date.now();
        treeInFlight = true;

        treeChild = execFile(
          'powershell',
          ['-NoProfile', '-NonInteractive', '-Command', windowsTreeMemoryCommand(rootPid)],
          { maxBuffer: 1024 * 1024 },
          (error, stdout) => {
            treeInFlight = false;
            treeChild = undefined;

            if (closed || error !== null) return;

            const value = Number(stdout.trim());

            if (Number.isFinite(value) && value > 0) {
              lastTreeBytes = value;
              onSample?.(current());
            }
          },
        );
      }

      return current();
    },
    close: () => {
      closed = true;
      fastChild?.kill();
      treeChild?.kill();
      fastChild = undefined;
      treeChild = undefined;
    },
  };
}

export interface MemorySampler {
  readonly source: MemorySource;
  readonly sample: () => MemoryValues;
  readonly close: () => void;
}

export function createMemorySampler(rootPid: number, onSample?: (values: MemoryValues) => void): MemorySampler {
  if (process.platform === 'win32') return createWindowsSampler(rootPid, onSample);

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
  let inFlight = false;
  let closed = false;

  const cleanup = (): void => {
    rmSync(temporary, { recursive: true, force: true });
  };

  return {
    source: 'footprint',
    sample: () => {
      const tree = processTree(rootPid);
      const rssBytes = tree.reduce((sum, child) => sum + child.rssBytes, 0);

      // Run `footprint` asynchronously so its 200-500 ms inspection never stalls the Node event loop.
      if (!closed && !inFlight && tree.length > 0 && (Date.now() - lastFootprint >= 1000 || lastFootprint === 0)) {
        lastFootprint = Date.now();
        inFlight = true;

        execFile(
          'footprint',
          ['--noCategories', '--json', output, ...tree.map((child) => String(child.pid))],
          { maxBuffer: 1024 * 1024 },
          (error) => {
            inFlight = false;

            if (closed) {
              cleanup();

              return;
            }

            if (error !== null) return;

            try {
              const report: unknown = JSON.parse(readFileSync(output, 'utf8'));

              const footprint: unknown =
                typeof report === 'object' && report !== null ? Reflect.get(report, 'total footprint') : undefined;

              if (typeof footprint === 'number' && Number.isFinite(footprint)) lastFootprintBytes = footprint;
            } catch {
              // Ignore partial/missing JSON if the target process exited mid-inspection.
            }
          },
        );
      }

      return { rssBytes, footprintBytes: lastFootprintBytes };
    },
    close: () => {
      closed = true;

      if (!inFlight) cleanup();
    },
  };
}
