/**
 * `@figatellultimate/content-collections/llms`: a page's Markdown for LLMs, from its MDX source, what llms.txt links
 * (`llmsTxtOf` of `@figatellultimate/site` writes the file).
 *
 *     MDX source ──> remark (MDX, GFM) ──> mdast ──> the page's own remark plugins
 *                                                ──> leave out: ESM, failed expressions, comments, <llm-exclude>
 *                                                ──> a component: mapped to Markdown by the app, else its content
 *                                                ──> Markdown (remark-stringify)
 *
 * Key design decisions:
 *     - Parsed as MDX, not read as text: a code block or a code span is a node of its own,
 *       so that a tag, an import or a component shown in code is kept as written, never applied.
 *     - Components handled as the app renders them: it maps a component to Markdown (`components`, as its MDX
 *       `components` map them to React), its props given by isolated evaluation, and its content already converted; an
 *       unmapped component is its content, a self-closing one
 *       nothing. Rejected: the mapping in `figatellultimate.config.ts`, whose functions the generated code, which an
 *       app imports instead of the config, could not carry.
 *     - A mapped component's content converted from its own source, nested components included: the same function,
 *       on the source between its tags.
 *     - The page's own remark plugins (`remarkPlugins`), run on the tree before the components are mapped: what they
 *       change in the page changes here too. Rejected: the source rewritten by the site before the call, a second
 *       reading of Markdown that missed a block in a list and ran past an empty one.
 *     - Here, in the adapter of the MDX tool, never in `@figatellultimate/site`, whose helpers have no dependency.
 *     - The rest as the author wrote it, through remark: GitHub's tables, code blocks and their meta, the typography.
 *
 * Invariants, checked by `llms.test.ts`:
 *     - `<llm-exclude>`, ESM, failed expressions and comments are left out; code, tables and typography stay as
 *       written.
 *     - An unmapped component gives its content; a mapped one its Markdown, nested ones converted first.
 *     - A note that only a removed passage cites goes with it; one that nothing ever cited stays as written.
 *     - A node that a page's plugin brings is written by that plugin, inside a mapped component too, and the options
 *       a page gives to `remark-gfm` are followed.
 *
 * Limitations: an expression that fails to evaluate or clone is left out of `props`; an asynchronous plugin throws; a
 * plugin that reads its file's data (`_meta`) finds none, only the page's text being given here.
 */
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';

import type { MdxEvaluation } from '@figatellultimate/core';

import type { MdxPlugin } from './mdx.js';
export { remarkCitations } from './footnotes.js';
import { mdxText, readMdxValue, UNKNOWN } from './mdx-literals.js';

/** A component's props as written in the content, with expressions evaluated in isolation. */
export type LlmsProps = Readonly<Record<string, unknown>>;

/** A component written as Markdown: from its props and its content, already Markdown. */
export type LlmsComponent = (props: LlmsProps, content: string) => string;

/** How a page's Markdown is written. */
export interface LlmsMarkdownOptions {
  /** The app's components as Markdown, by name (`Callout`); one left out is its content. */
  readonly components?: Readonly<Record<string, LlmsComponent>> | undefined;
  /** Limits of each isolated expression. Defaults: 100 ms and 32 MiB. */
  readonly evaluation?: MdxEvaluation | undefined;
  /** The page's remark plugins that change its content; synchronous, and reading the text alone, never the file's data. */
  readonly remarkPlugins?: readonly MdxPlugin[] | undefined;
}

/** The part of an mdast node this module reads and writes: structural, so that no cast is needed. */
interface MdNode {
  readonly type: string;
  readonly name?: string | null | undefined;
  readonly identifier?: string | undefined;
  readonly value?: unknown;
  readonly data?: { readonly estree?: unknown } | undefined;
  readonly attributes?: readonly MdAttribute[] | undefined;
  readonly position?:
    | {
        readonly start: { readonly offset?: number | undefined };
        readonly end: { readonly offset?: number | undefined };
      }
    | undefined;
  children?: MdNode[] | undefined;
}

interface MdAttribute {
  readonly type: string;
  readonly name?: string | undefined;
  readonly value?:
    string | null | { readonly value: string; readonly data?: { readonly estree?: unknown } | undefined } | undefined;
}

const EXCLUDE = 'llm-exclude';
const LEFT_OUT = new Set(['mdxjsEsm']);
const isJsx = (node: MdNode): boolean => node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';

function isComment(node: MdNode): boolean {
  const estree: unknown = node.data?.estree;
  const body: unknown = typeof estree === 'object' && estree !== null ? Reflect.get(estree, 'body') : undefined;

  return Array.isArray(body) && body.length === 0;
}

/** A component's props: a string, `true` for a name alone, an isolated expression's computed value. */
function propsOf(node: MdNode, evaluation?: MdxEvaluation): LlmsProps {
  const props: Record<string, unknown> = {};

  for (const attribute of node.attributes ?? []) {
    if (attribute.type !== 'mdxJsxAttribute' || attribute.name === undefined) continue;

    const { value } = attribute;

    const read =
      value === null || value === undefined
        ? true
        : typeof value === 'string'
          ? value
          : readMdxValue(value.value, evaluation);

    if (read !== UNKNOWN)
      Object.defineProperty(props, attribute.name, {
        value: read,
        enumerable: true,
        configurable: true,
        writable: true,
      });
  }

  return props;
}

const textOf = (node: MdNode | undefined): string | undefined =>
  node?.type === 'text' && typeof node.value === 'string' ? node.value : undefined;

/**
 * Children after what was left out: neighboring texts as one, the spaces doubled where something was taken out as
 * one, and, in a paragraph or a heading, no space left at its ends.
 */
function joined(children: readonly MdNode[], trimmed: boolean): MdNode[] {
  const out: MdNode[] = [];

  for (const child of children) {
    const before = textOf(out.at(-1));
    const text = textOf(child);

    if (before !== undefined && text !== undefined)
      out.splice(-1, 1, { type: 'text', value: `${before}${text}`.replaceAll(/ {2,}/g, ' ') });
    else out.push(child);
  }

  const first = textOf(out[0]);
  const last = textOf(out.at(-1));

  if (trimmed && first !== undefined) out.splice(0, 1, { type: 'text', value: first.trimStart() });

  if (trimmed && last !== undefined) out.splice(-1, 1, { type: 'text', value: (textOf(out.at(-1)) ?? last).trimEnd() });

  return out;
}

const STRINGIFY_OPTIONS = { bullet: '-', fences: true, rule: '-', emphasis: '_' } as const;

/**
 * The page's processor, made for each call: one already used keeps the syntax of its first plugins, so that the
 * options a page gives to `remark-gfm` would change nothing.
 */
const processorOf = (plugins: readonly MdxPlugin[]) =>
  unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(remarkGfm)
    .use(remarkStringify, STRINGIFY_OPTIONS)
    .use([...plugins]);

type MdxProcessor = ReturnType<typeof processorOf>;

/** Serializes transformed mdast children directly without slicing raw source lines (avoiding blockquote `> ` leaks). */
function stringifyChildren(processor: MdxProcessor, children: readonly MdNode[]): string {
  if (children.length === 0) return '';

  const tree = processor.parse('');
  const root: MdNode = tree;

  root.children = [...children];

  return processor.stringify(tree).trimEnd();
}

/** The notes a tree cites, a component already written as Markdown included. */
function citedBy(node: MdNode, cited = new Set<string>()): ReadonlySet<string> {
  if (node.type === 'footnoteReference' && node.identifier !== undefined) cited.add(node.identifier.toLowerCase());

  if (node.type === 'html' && typeof node.value === 'string')
    for (const [, name = ''] of node.value.matchAll(/\[\^([^\]]+)\]/g)) cited.add(name.toLowerCase());

  for (const child of node.children ?? []) citedBy(child, cited);

  return cited;
}

/** The notes cited before a removal and no longer after it. */
function orphansOf(root: MdNode, before: ReadonlySet<string>): ReadonlySet<string> {
  const cited = citedBy(root);
  const orphans = new Set<string>();

  const visit = ({ type, identifier, children }: MdNode): void => {
    const name = identifier?.toLowerCase();

    if (type === 'footnoteDefinition' && name !== undefined && before.has(name) && !cited.has(name)) orphans.add(name);

    children?.forEach(visit);
  };

  visit(root);

  return orphans;
}

/** Takes these notes out of a tree. */
function dropNotes(node: MdNode, names: ReadonlySet<string>): void {
  node.children = node.children?.filter(
    ({ type, identifier }) => type !== 'footnoteDefinition' || !names.has(identifier?.toLowerCase() ?? ''),
  );

  for (const child of node.children ?? []) dropNotes(child, names);
}

/**
 * Strips MDX-only constructs and replaces components with their Markdown (mapped) or content (unmapped).
 *
 * @param processor - The page's own, whose plugins may bring nodes that only they know how to write.
 * @param components - The app's components as Markdown.
 */
function forLlms(
  processor: MdxProcessor,
  components: Readonly<Record<string, LlmsComponent>>,
  evaluation?: MdxEvaluation,
): (tree: MdNode) => void {
  const visit = (parent: MdNode): void => {
    if (parent.children === undefined) return;

    parent.children = parent.children.flatMap((node): MdNode[] => {
      if (LEFT_OUT.has(node.type) || (isJsx(node) && node.name === EXCLUDE)) return [];

      if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') {
        if (isComment(node)) return [];

        const text = mdxText(node.value, evaluation);

        return text === UNKNOWN || text === null || text === undefined || typeof text === 'boolean'
          ? []
          : [{ type: 'text', value: String(text) }];
      }

      const component =
        isJsx(node) && typeof node.name === 'string' && Object.hasOwn(components, node.name)
          ? components[node.name]
          : undefined;

      if (component !== undefined) {
        visit(node);
        const content = stringifyChildren(processor, node.children ?? []);

        return [{ type: 'html', value: component(propsOf(node, evaluation), content) }];
      }

      visit(node);

      return isJsx(node) ? (node.children ?? []) : [node];
    });
    parent.children = joined(parent.children, parent.type === 'paragraph' || parent.type === 'heading');
  };

  return (tree) => {
    const before = citedBy(tree);

    visit(tree);

    // A note taken out may have been the only one to cite another.
    for (let orphans = orphansOf(tree, before); orphans.size > 0; orphans = orphansOf(tree, before))
      dropNotes(tree, orphans);
  };
}

/**
 * A page's Markdown for LLMs, from its MDX source.
 *
 * @param source - The page's MDX, its frontmatter apart (a generated entry's `body`).
 * @param options - `components`: the app's components as Markdown, by name; `remarkPlugins`: the page's own plugins.
 * @returns The page's Markdown, ending with one newline. `<llm-exclude>`, ESM, failed expressions and comments are left out.
 *   A component becomes its mapped Markdown, or else its content. Code, tables and typography stay as written.
 *
 * @example
 * llmsMarkdownOf(entry.body, { components: { Callout: ({ type }, content) => `> **${String(type)}:** ${content}` } });
 */
export function llmsMarkdownOf(source: string, options: LlmsMarkdownOptions = {}): string {
  const processor = processorOf(options.remarkPlugins ?? []);

  const markdown = processor
    .use(() => forLlms(processor, options.components ?? {}, options.evaluation))
    .processSync(source);

  return `${String(markdown).trimEnd()}\n`;
}
