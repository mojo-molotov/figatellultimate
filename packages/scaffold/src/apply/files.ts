/**
 * The file port: what applying a plan needs of a project's folder, reading a file and writing one.
 *
 * Key design decisions:
 *     - Two operations, paths relative and POSIX: a test applies a plan to a project held in memory, the command
 *       line to a folder on disk (`createNodeFiles`), through the same code.
 *     - A missing file reads as `undefined`, a value: applying a plan asks often whether a file is there.
 *     - Writing creates the folders on the way.
 *
 * Invariants, checked by `files.test.ts`:
 *     - A missing file reads as `undefined`.
 *     - A write creates its folders and reads back.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

/** A project's folder, as applying a plan sees it. Paths are relative and POSIX. */
export interface FilePort {
  /** The file's content, or `undefined` when there is none. */
  read(path: string): Promise<string | undefined>;
  write(path: string, content: string): Promise<void>;
}

/**
 * The file port of a folder on disk.
 *
 * @param root - The project's folder.
 * @returns The port, reading and writing UTF-8.
 *
 * @example
 * const result = await applyPlan(plan, createNodeFiles(process.cwd()));
 */
export function createNodeFiles(root: string): FilePort {
  const at = (path: string): string => join(root, ...path.split('/'));

  return {
    read: async (path) => {
      try {
        return await readFile(at(path), 'utf8');
      } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined;

        throw error;
      }
    },
    write: async (path, content) => {
      await mkdir(dirname(at(path)), { recursive: true });
      await writeFile(at(path), content, 'utf8');
    },
  };
}
