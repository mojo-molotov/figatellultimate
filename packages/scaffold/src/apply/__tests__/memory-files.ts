import type { FilePort } from '../files.js';

/** A project held in memory, with the paths written in order: the file port of the tests. */
export function memoryFiles(initial: Readonly<Record<string, string>>): FilePort & {
  readonly contents: Map<string, string>;
  readonly writes: string[];
} {
  const contents = new Map(Object.entries(initial));
  const writes: string[] = [];

  return {
    contents,
    writes,
    read: (path) => Promise.resolve(contents.get(path)),
    write: (path, content) => {
      contents.set(path, content);
      writes.push(path);

      return Promise.resolve();
    },
  };
}
