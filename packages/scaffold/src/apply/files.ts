/**
 * The file port: what applying a plan needs of a project's folder, reading a file and writing one.
 *
 * Key design decisions:
 *     - Two operations, paths relative and POSIX: a test applies a plan to a project held in memory, the command
 *       line to a folder on disk (`createNodeFiles`), through the same code.
 *     - A missing file reads as `undefined`, a value: applying a plan asks often whether a file is there.
 *     - Writing creates the folders on the way.
 *     - Disk access stays under the root: relative paths cannot escape it, and symbolic links inside it are not
 *       followed, so an untrusted project tree cannot redirect a scaffold write elsewhere.
 *
 * Invariants, checked by `files.test.ts`:
 *     - A missing file reads as `undefined`.
 *     - A write creates its folders and reads back.
 *     - An escaping path or a symbolic link inside the project is rejected on both reads and writes.
 */
import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, resolve, sep } from 'node:path';

import { createError } from '@figatellultimate/core';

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
 * @returns The port, using base64 for JPEG covers and UTF-8 for text.
 *
 * @example
 * const result = await applyPlan(plan, createNodeFiles(process.cwd()));
 */
export function createNodeFiles(root: string): FilePort {
  const base = resolve(root);

  const at = (path: string): string => {
    const parts = path.split('/');

    if (
      path.length === 0 ||
      path.includes('\\') ||
      path.includes('\0') ||
      isAbsolute(path) ||
      parts.some((part) => part === '' || part === '.' || part === '..')
    ) {
      throw createError(
        'invalid-filesystem-path',
        `Scaffold path is outside the project root or invalid: ${JSON.stringify(path)}. Use a relative POSIX path inside the project.`,
      );
    }

    const target = resolve(base, ...parts);
    const prefix = base.endsWith(sep) ? base : `${base}${sep}`;

    if (target === base || !target.startsWith(prefix)) {
      throw createError(
        'invalid-filesystem-path',
        `Scaffold path points outside the project root: ${JSON.stringify(path)}. Use a relative path inside the project.`,
      );
    }

    return target;
  };

  const rejectLinks = async (target: string): Promise<void> => {
    const prefix = base.endsWith(sep) ? base : `${base}${sep}`;
    const parts = target.slice(prefix.length).split(sep);
    let current = base;

    for (const part of parts) {
      current = resolve(current, part);

      try {
        if ((await lstat(current)).isSymbolicLink()) {
          throw createError(
            'invalid-filesystem-path',
            `Scaffold path crosses a symbolic link inside the project root: ${current}. Replace the symlink with a regular directory or file.`,
          );
        }
      } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return;

        throw error;
      }
    }
  };

  return {
    read: async (path) => {
      const target = at(path);

      await rejectLinks(target);

      try {
        return await readFile(target, path.endsWith('.jpeg') ? 'base64' : 'utf8');
      } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined;

        throw error;
      }
    },
    write: async (path, content) => {
      const target = at(path);

      await rejectLinks(target);
      await mkdir(dirname(target), { recursive: true });
      await rejectLinks(target);
      await writeFile(target, content, path.endsWith('.jpeg') ? 'base64' : 'utf8');
    },
  };
}
