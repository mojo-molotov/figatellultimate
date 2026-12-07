import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');

/** The shipped sources of a folder, tests aside. */
const sourcesOf = (folder: string): string[] =>
  readdirSync(join(SRC, folder), { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.tsx?$/.test(path) && !path.includes('__tests__'))
    .map((path) => join(folder, path));

describe('the pure part of the engine', () => {
  it('lets the features and the plan import neither Node, nor ts-morph, nor the code that writes', () => {
    const files = [...sourcesOf('features'), ...sourcesOf('plan')];

    // Precondition: the folders hold code.
    expect(files.length).toBeGreaterThan(1);

    const offending = files.filter((file) =>
      /from '(?:node:[^']+|ts-morph|[^']*\/apply\/[^']*)'/.test(readFileSync(join(SRC, file), 'utf8')),
    );

    expect(offending).toEqual([]);
  });
});
