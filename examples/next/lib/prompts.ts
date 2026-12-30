/**
 * The prompts that several pages give to the reader, each written once (`prompts/<name>.<language>.ts`).
 *
 *     prompts/migration.fr.ts ──> messages/fr.ts ──> the home page, with the site's name as it is typed
 *                             └─> `prompt` block ──> the documentation, and what assistants read of it
 *
 * Key design decision: the page names the prompt, and the block is filled when the site is built, like the file trees
 * (`file-trees.ts`). Two copies had drifted apart, one of them without the questions nor the checks.
 */
import { renderPrompt } from '../components/content/home-prompts-state.ts';
import { migrationPrompt as migrationEn } from '../prompts/migration.en.ts';
import { migrationPrompt as migrationFr } from '../prompts/migration.fr.ts';

/** What the filling needs of a Markdown node (`mdast`). */
interface MarkdownNode {
  readonly type: string;
  lang?: string | null;
  value?: string;
  readonly children?: readonly MarkdownNode[];
}

/** Columns of a code block of the documentation, which does not wrap its lines. */
const WIDTH = 74;

const PROMPTS = new Map([
  ['migration.fr', { ...migrationFr, locale: 'fr' }],
  ['migration.en', { ...migrationEn, locale: 'en' }],
]);

/** Cuts a line between two words, what follows a dash staying under its text. */
function wrap(line: string): string {
  const indent = line.startsWith('- ') ? '  ' : '';
  const lines: string[] = [];
  let current = '';

  for (const word of line.split(' ')) {
    if (current.trim() !== '' && current.length + 1 + word.length > WIDTH) {
      lines.push(current);
      current = `${indent}${word}`;
    } else current = current === '' ? word : `${current} ${word}`;
  }

  return [...lines, current].join('\n');
}

/**
 * A prompt as the documentation shows it.
 *
 * @param id - Its name and language, e.g. `migration.fr`.
 * @returns The prompt with the default site name, its lines cut to fit a code block.
 * @throws When no prompt has this name.
 */
export function promptOf(id: string): string {
  const prompt = PROMPTS.get(id);

  if (prompt === undefined)
    throw new Error(
      `No prompt is called "${id}". Write one of these in the \`prompt\` block: ${[...PROMPTS.keys()].join(', ')}.`,
    );

  return renderPrompt(prompt.text, { name: '', fallbackName: prompt.siteName, locale: prompt.locale })
    .split('\n')
    .map(wrap)
    .join('\n');
}

/**
 * The remark plugin that fills the `prompt` blocks of a page.
 *
 * @returns The transformer of the page's Markdown tree, which it changes in place.
 * @throws When the page is read, if a block names no known prompt (`promptOf`).
 */
export function remarkPrompts(): (tree: MarkdownNode) => void {
  const visit = (node: MarkdownNode): void => {
    if (node.type === 'code' && node.lang === 'prompt') {
      node.lang = 'text';
      node.value = promptOf((node.value ?? '').trim());
    }

    node.children?.forEach(visit);
  };

  return visit;
}
