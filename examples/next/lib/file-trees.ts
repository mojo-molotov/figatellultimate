/**
 * The file trees of the pages: written as an indented list in a `tree` block, drawn when the site is built.
 *
 *     ```tree                        content/blog/
 *     content/blog/                  ├── news/
 *       news/                  ──>   │   └── launch.mdx  # /blog/news/launch
 *         launch.mdx  # /blog/…      └── guides/         # the new category
 *       guides/  # the new category
 *     ```
 *
 * Key design decisions:
 *     - The page keeps the list, not the drawing: a line is added, moved or renamed alone, where a drawn tree has its
 *       branches and its comments aligned again by hand. A drawing between markers, written into the page by a script,
 *       was turned down: its comments are in the page's language, so the script would need the page to write it.
 *     - The block becomes a `text` one before anything else reads it, so the tabs, the highlighting and the copy
 *       button need to know nothing of trees. What the site gives to LLMs goes through the same plugin.
 *     - A list indented by something else than one level fails the build, rather than draw a tree that lies.
 *
 * Invariants, checked by `tooling/__tests__/file-trees.test.ts`:
 *     - The names and the comments come out as they went in, whatever the tree.
 *     - A terminal's output beside a tree (after a blank line, from its `$ `) stays as it is, to the end of the block.
 *     - The page and what LLMs read show the same drawing, wherever the block is.
 *
 * Limitations: a tree cannot follow a terminal's output in the same block.
 */

/** What the drawing needs of a Markdown node (`mdast`). */
interface MarkdownNode {
  readonly type: string;
  lang?: string | null;
  value?: string;
  readonly children?: readonly MarkdownNode[];
}

interface Line {
  readonly depth: number;
  readonly name: string;
  readonly comment: string | undefined;
}

/** A line of the list: two spaces per level, then the name, then two spaces or more before its comment. */
function lineOf(text: string): Line {
  const [, indent = '', name = '', comment] = /^(\s*)(.*?)(?: {2,}(\S.*))?$/.exec(text) ?? [];

  // A tab or a no-break space is no level: counted as part of the name, it left the whole list undrawn.
  return { depth: /^ *$/.test(indent) ? indent.length / 2 : Number.NaN, name, comment };
}

/** One tree, its comments in a column. */
function drawPart(part: string): string {
  const texts = part.split('\n');
  const lines = texts.map(lineOf);

  const drawn = lines.map(({ depth, name }, at) => {
    if (!Number.isInteger(depth) || depth > (lines[at - 1]?.depth ?? -1) + 1)
      throw new Error(`A \`tree\` block indents each level by two spaces, one level at a time: "${texts[at] ?? ''}"`);

    // At each level, whether something follows beside it: the next line that is not deeper tells.
    const continues = Array.from({ length: depth }, (_, level) => {
      const next = lines.slice(at + 1).find((line) => line.depth <= level + 1);

      return next?.depth === level + 1;
    });

    const branches = continues.map((more, level) =>
      level === depth - 1 ? (more ? '├── ' : '└── ') : more ? '│   ' : '    ',
    );

    return `${branches.join('')}${name}`;
  });

  const column = Math.max(0, ...drawn.filter((_, at) => lines[at]?.comment !== undefined).map(({ length }) => length));

  return drawn
    .map((line, at) => {
      const comment = lines[at]?.comment;

      return comment === undefined ? line : `${line.padEnd(column)}  ${comment}`;
    })
    .join('\n');
}

/**
 * Draws the trees of a list of files.
 *
 * @param source - The list: two spaces per level, a comment after two spaces or more. A blank line starts another
 *   tree, or a terminal's output, up to the end, when it opens with `$ `. A line starting with `#` is a title.
 * @returns The trees, their comments aligned.
 * @throws When a line is indented by something else than one level more than the line above.
 *
 * @example
 * drawTree('blog/\n  launch.mdx  # /blog/launch'); // 'blog/\n└── launch.mdx  # /blog/launch'
 */
export function drawTree(source: string): string {
  const terminal = source.search(/(?<![^\n]|[^\n]\n)\$ /);
  const list = terminal === -1 ? source : source.slice(0, terminal);

  return `${list.replaceAll(/.+(?:\n.+)*/g, drawPart)}${source.slice(list.length)}`;
}

/**
 * The remark plugin that draws the `tree` blocks of a page.
 *
 * @returns The transformer of the page's Markdown tree, which it changes in place.
 * @throws When the page is read, if a `tree` block is indented by something else than one level (`drawTree`).
 *
 * @example
 * createMdxTransform({ compile: compileMDX, remarkPlugins: [remarkGfm, remarkFileTrees] });
 */
export function remarkFileTrees(): (tree: MarkdownNode) => void {
  const visit = (node: MarkdownNode): void => {
    if (node.type === 'code' && node.lang === 'tree') {
      node.lang = 'text';
      node.value = drawTree(node.value ?? '');
    }

    node.children?.forEach(visit);
  };

  return visit;
}
