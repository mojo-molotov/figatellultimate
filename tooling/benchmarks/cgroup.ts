import { mkdirSync, readFileSync, rmdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export interface CgroupSampler {
  readonly current: () => number | undefined;
  readonly peak: () => number | undefined;
  readonly close: () => void;
}

const numberIn = (path: string): number | undefined => {
  try {
    const value = Number(readFileSync(path, 'utf8').trim());

    return Number.isFinite(value) ? value : undefined;
  } catch {
    return undefined;
  }
};

function enableMemory(base: string): void {
  const control = join(base, 'cgroup.subtree_control');
  const enabled = readFileSync(control, 'utf8');

  if (!enabled.split(/\s+/).includes('memory')) writeFileSync(control, '+memory');
}

function candidateBases(original: string, delegatedRoot?: string): readonly string[] {
  const candidates = [
    ...(delegatedRoot === undefined || delegatedRoot === '' ? [] : [delegatedRoot]),
    dirname(original),
    original,
  ];

  return [...new Set(candidates)];
}

export function attachCgroup(pid: number): CgroupSampler | undefined {
  if (process.platform !== 'linux' || process.env['BENCHMARK_CGROUP'] !== '1') return undefined;

  let original: string | undefined;
  let directory: string | undefined;

  try {
    const membership = readFileSync('/proc/self/cgroup', 'utf8');

    const path = membership
      .split('\n')
      .find((line) => line.startsWith('0::'))
      ?.slice(3);

    if (path === undefined) return undefined;

    original = join('/sys/fs/cgroup', path);
    const delegatedRoot = process.env['BENCHMARK_CGROUP_ROOT']?.trim();

    for (const base of candidateBases(original, delegatedRoot)) {
      try {
        const candidate = join(base, `figatellultimate-benchmark-${String(process.pid)}-${String(pid)}`);

        enableMemory(base);
        mkdirSync(candidate);
        directory = candidate;
        writeFileSync(join(candidate, 'cgroup.procs'), String(pid));

        try {
          // Writable on Linux >= 6.12; a freshly created empty cgroup already starts at 0 on older kernels.
          writeFileSync(join(candidate, 'memory.peak'), '0');
        } catch {
          // Read-only `memory.peak` on kernels < 6.12 is expected and does not invalidate the fresh cgroup peak.
        }

        break;
      } catch {
        if (directory !== undefined) {
          try {
            writeFileSync(join(original, 'cgroup.procs'), String(pid));
            rmdirSync(directory);
          } catch {
            // A failed attachment must not terminate the benchmark itself.
          }

          directory = undefined;
        }
      }
    }

    if (directory === undefined) return undefined;

    const attached = directory;

    return {
      current: () => numberIn(join(attached, 'memory.current')),
      peak: () => numberIn(join(attached, 'memory.peak')),
      close: () => {
        try {
          if (original !== undefined) writeFileSync(join(original, 'cgroup.procs'), String(pid));
        } catch {
          // The benchmark process has normally already exited.
        }

        try {
          rmdirSync(attached);
        } catch {
          // A surviving descendant keeps the cgroup alive; leaving it is safer than killing unrelated work.
        }
      },
    };
  } catch {
    if (directory !== undefined) {
      try {
        rmdirSync(directory);
      } catch {
        // Best-effort cleanup after a denied cgroup operation.
      }
    }

    return undefined;
  }
}
