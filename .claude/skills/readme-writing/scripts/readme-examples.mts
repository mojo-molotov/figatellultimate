#!/usr/bin/env node
// Compiles the TypeScript examples of package READMEs against their package, so that an example calling a renamed
// function or passing an option that no longer exists is caught before a reader copies it.
//
//   node readme-examples.mts [packages/<name>/README.md...]      (default: every package README)
//
// The `ts` and `tsx` blocks of a README are joined into one temporary file in its package's `src/`, compiled with the
// package's `tsconfig.json`, then removed. A name the example takes from the reader's project (`config`, `posts`) is
// declared as `any` and the file compiled again, so that only real mistakes remain: a missing export, a wrong option,
// a missing required option. A module that exists only in a project (`#figatellultimate/*`, `next-intl`) or in
// another package of the workspace is reported as unresolved and does not fail. Exit 1 on any other error. Run from
// the repository root.

import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

const readmes =
  process.argv.length > 2
    ? process.argv.slice(2)
    : readdirSync('packages')
        .map((name) => join('packages', name, 'README.md'))
        .filter((path) => existsSync(path));

/** The compiler's output for a package, empty when it compiles. */
function compile(folder: string): string {
  try {
    execFileSync('pnpm', ['exec', 'tsc', '--noEmit', '-p', join(folder, 'tsconfig.json')], { encoding: 'utf8' });

    return '';
  } catch (error) {
    return error instanceof Error && 'stdout' in error ? String(error.stdout) : '';
  }
}

let failed = false;

for (const readme of readmes) {
  const blocks = [...readFileSync(readme, 'utf8').matchAll(/```(tsx?)\n([\s\S]*?)```/g)];

  if (blocks.length === 0) continue;

  const folder = dirname(readme);
  const code = blocks.map((block) => block[2]).join('\n');
  const lines = code.split('\n');
  const imports = lines.filter((line) => line.startsWith('import ')).join('\n');
  const body = lines.filter((line) => !line.startsWith('import ')).join('\n');
  const file = join(folder, 'src', `__readme_check__.${blocks.some((block) => block[1] === 'tsx') ? 'tsx' : 'ts'}`);
  const declared = new Set<string>();
  let errors: string[] = [];

  try {
    for (let round = 0; round < 8; round++) {
      const declarations = [...declared].map((name) => `declare const ${name}: any;`).join('\n');

      writeFileSync(file, `${imports}\n${declarations}\n${body}\nexport {};\n`);
      errors = compile(folder)
        // An error with its indented explanation.
        .split(/\n(?! )/)
        .filter((error) => error.includes('__readme_check__'));

      const free = errors.flatMap((line) => {
        const match =
          /error TS(?:2304|2552|18004): (?:Cannot find name|No value exists in scope for the shorthand property) '(\w+)'/.exec(
            line,
          );

        const name = match?.[1];

        return name === undefined || declared.has(name) ? [] : [name];
      });

      if (free.length === 0) break;

      for (const name of free) declared.add(name);
    }
  } finally {
    rmSync(file, { force: true });
  }

  // `isolatedDeclarations` asks for annotations no README example should carry.
  const real = errors.filter((line) => !/TS90\d\d/.test(line));

  console.log(`${readme}${declared.size > 0 ? `  (from the project: ${[...declared].join(', ')})` : ''}`);

  for (const line of real) console.log(`    ${(line.split('\n')[0] ?? '').replace(/^.*error /, '')}`);

  // What the context explains: an unresolved module, an untyped stylesheet, a callback of a value declared `any`, and
  // `import.meta.dirname` in a package compiled without Node's types. With `next-intl` unresolved, its translator
  // accepts no known key: `missingMessages` is then the one property missing (several would be listed together).
  const untyped = real.some((line) => /TS2307.*'next-intl/.test(line));

  const explained = (line: string): boolean =>
    /TS2307|TS2882|TS18046|on type 'ImportMeta'/.test(line) ||
    (untyped && /TS2769/.test(line) && /Property 'missingMessages' is missing/.test(line));

  if (real.some((line) => !explained(line))) failed = true;
}

process.exit(failed ? 1 : 0);
