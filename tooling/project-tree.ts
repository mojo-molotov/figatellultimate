/**
 * A generated project's real ASCII tree, recursively, with dependency and build caches left out. Shared by the
 * Scaffolding report and its tests.
 *
 * Invariants, checked by `__tests__/project-tree.test.ts`:
 *     - Directories precede files at every level, both alphabetized.
 *     - Branches use `├──`, `└──`, `│` and indentation like `tree`; every nested file is included.
 *     - Dependency, build, content and report caches are excluded.
 */
import { readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import process from 'node:process';

const EXCLUDED = new Set([
  'node_modules',
  '.next',
  '.figatellultimate',
  '.content-collections',
  '.git',
  'scaffolding-report',
]);

/**
 * Renders a directory as a real tree, recursively, with dependency and build caches excluded.
 *
 * @param root - The project directory to walk.
 * @returns The root's name followed by every included descendant as an ASCII tree, without a trailing newline.
 *
 * @example
 * renderProjectTree('site'); // 'site\n├── app\n│   └── page.tsx\n└── package.json'
 */
export function renderProjectTree(root: string): string {
  const lines = [basename(resolve(root))];

  const visit = (directory: string, prefix: string): void => {
    const entries = readdirSync(directory, { withFileTypes: true })
      .filter((entry) => !EXCLUDED.has(entry.name))
      .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));

    for (const [index, entry] of entries.entries()) {
      const last = index === entries.length - 1;

      lines.push(`${prefix}${last ? '└── ' : '├── '}${entry.name}`);

      if (entry.isDirectory()) visit(join(directory, entry.name), `${prefix}${last ? '    ' : '│   '}`);
    }
  };

  visit(root, '');

  return lines.join('\n');
}

if (import.meta.main) console.log(renderProjectTree(process.argv[2] ?? '.'));
