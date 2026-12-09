import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Project } from 'ts-morph';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');

/** The shipped sources of a folder, tests aside. */
const sourcesOf = (folder: string): string[] =>
  readdirSync(join(SRC, folder), { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.tsx?$/.test(path) && !path.includes('__tests__'))
    .map((path) => join(folder, path));

describe('the pure part of the engine', () => {
  it('lets the features, the catalog and the plan import neither Node, nor ts-morph, nor the code that writes', () => {
    const files = [...sourcesOf('features'), ...sourcesOf('catalog'), ...sourcesOf('plan')];

    // Precondition: the folders hold code.
    expect(files.length).toBeGreaterThan(1);

    // The module's own imports, parsed: a template's text may hold imports of the project it writes.
    const project = new Project({ useInMemoryFileSystem: true });

    const offending = files.filter((file) =>
      project
        .createSourceFile(file, readFileSync(join(SRC, file), 'utf8'))
        .getImportDeclarations()
        .some((declaration) => /^(?:node:|ts-morph$)|\/apply\//.test(declaration.getModuleSpecifierValue())),
    );

    expect(offending).toEqual([]);
  });
});
