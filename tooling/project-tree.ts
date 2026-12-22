/**
 * A generated project's real tree, recursively, with dependency and build caches left out: read from the disk, then
 * written as ASCII like `tree -F`. Shared by the Scaffolding workflow, which prints it into its report, and the
 * Scaffolding dashboard, which reads it back to draw it.
 *
 * A directory's name ends in `/`, in the ASCII as in the dashboard's views, so that an empty directory still reads
 * as one and the tree read back from the ASCII is the one read from the disk.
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

/** A file, or a directory with its entries in the tree's order. */
export interface TreeNode {
  readonly name: string;
  /** Present on a directory, empty or not; absent on a file. */
  readonly children?: readonly TreeNode[];
}

/**
 * Reads a directory as a tree, recursively, with dependency and build caches excluded.
 *
 * @param root - The project directory to walk.
 * @returns The root and every included descendant, directories first, then files, both alphabetized.
 * @example
 * readProjectTree('site'); // { name: 'site', children: [{ name: 'app', children: [...] }, { name: 'package.json' }] }
 */
export function readProjectTree(root: string): TreeNode {
  const visit = (directory: string, name: string): TreeNode => ({
    name,
    children: readdirSync(directory, { withFileTypes: true })
      .filter((entry) => !EXCLUDED.has(entry.name))
      .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name))
      .map((entry) => (entry.isDirectory() ? visit(join(directory, entry.name), entry.name) : { name: entry.name })),
  });

  return visit(root, basename(resolve(root)));
}

/**
 * Writes a tree as ASCII, like `tree -F`: a directory's name ends in `/`.
 *
 * @param node - The tree's root.
 * @returns The root's line followed by one line per descendant, without a trailing newline.
 * @example
 * renderAsciiTree({ name: 'site', children: [{ name: 'package.json' }] }); // 'site/\n└── package.json'
 */
export function renderAsciiTree(node: TreeNode): string {
  const label = (entry: TreeNode): string => (entry.children === undefined ? entry.name : `${entry.name}/`);
  const lines = [label(node)];

  const visit = (children: readonly TreeNode[], prefix: string): void => {
    for (const [index, entry] of children.entries()) {
      const last = index === children.length - 1;

      lines.push(`${prefix}${last ? '└── ' : '├── '}${label(entry)}`);

      if (entry.children !== undefined) visit(entry.children, `${prefix}${last ? '    ' : '│   '}`);
    }
  };

  visit(node.children ?? [], '');

  return lines.join('\n');
}

/**
 * Renders a directory as a real ASCII tree, recursively, with dependency and build caches excluded.
 *
 * @param root - The project directory to walk.
 * @returns The tree as `renderAsciiTree` writes it.
 * @example
 * renderProjectTree('site'); // 'site/\n├── app/\n│   └── page.tsx\n└── package.json'
 */
export function renderProjectTree(root: string): string {
  return renderAsciiTree(readProjectTree(root));
}

if (import.meta.main) console.log(renderProjectTree(process.argv[2] ?? '.'));
