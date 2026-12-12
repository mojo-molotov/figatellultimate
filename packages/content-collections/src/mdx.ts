/**
 * An MDX compilation that gives its headings too: the code and the table of contents from the same pass, cached
 * together by Content Collections.
 *
 *     context.cache(document, under its own key) ──> compile(pass-through cache, the headings plugin)
 *                                                       └─> { mdx, headings }, cached as one value
 *
 * Key design decision: `compileMDX` caches its code by content, so on its own a cached document would skip the
 * plugins and lose its headings. Both are cached here, as one value, and the compiler gets a cache that always
 * computes: the plugins run whenever the code is compiled.
 *
 * Invariants, checked by `mdx.test.ts`:
 *     - The code and its headings in one pass.
 *     - A cached document keeps its headings, never compiled again, the compiler's own cache passed through.
 */
import { DEFAULT_MDX_EVALUATION, type MdxEvaluation } from '@figatellultimate/core';

import { rehypeHeadings } from './headings.js';
import { mdxText, mdxValueSource, readMdxValue, UNKNOWN } from './mdx-literals.js';

/** Content Collections' cache, as a transform's context carries it (`context.cache`). */
export type CacheFn = <I, O>(
  input: I,
  compute: (input: I) => Promise<O> | O,
  options?: { readonly key: string },
) => Promise<O>;

/** A heading as Content Collections stores it: a plain object type, which its serializable data accepts. */
export type MdxHeading = { id: string; text: string; depth: number };

/** The headings plugin with its list, ready for `rehypePlugins`. */
export type HeadingsPlugin = [typeof rehypeHeadings, { readonly into: MdxHeading[] }];

interface MdxNode {
  readonly type: string;
  readonly tagName?: string | undefined;
  readonly name?: string | null | undefined;
  readonly value?: unknown;
  readonly data?: { readonly estree?: unknown } | undefined;
  readonly attributes?: readonly { readonly type: string; readonly value?: unknown }[] | undefined;
  readonly children?: readonly MdxNode[] | undefined;
}

interface ComponentUsage {
  readonly names: Set<string>;
  complete: boolean;
  readonly evaluation?: MdxEvaluation | undefined;
}

const field = (node: unknown, key: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, key) : undefined;

function isComment(node: MdxNode): boolean {
  const body = field(field(field(node, 'data'), 'estree'), 'body');

  return Array.isArray(body) && body.length === 0;
}

function isDynamicExpression(node: MdxNode, evaluation?: MdxEvaluation): boolean {
  if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression')
    return !isComment(node) && mdxText(node.value, evaluation) === UNKNOWN;

  return (
    node.attributes?.some(({ type, value }) => {
      if (type === 'mdxJsxExpressionAttribute') return true;

      return (
        typeof value === 'object' &&
        value !== null &&
        mdxValueSource(readMdxValue(field(value, 'value'), evaluation)) === UNKNOWN
      );
    }) === true
  );
}

function rehypeMdxComponents(usage: ComponentUsage): (tree: MdxNode) => void {
  const visit = (node: MdxNode): void => {
    if (node.type === 'mdxjsEsm' || isDynamicExpression(node, usage.evaluation)) usage.complete = false;

    const name =
      node.type === 'element'
        ? node.tagName
        : node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement'
          ? node.name?.split('.')[0]
          : undefined;

    if (name !== undefined) usage.names.add(name);

    for (const child of node.children ?? []) visit(child);
  };

  return (tree) => {
    usage.complete = true;
    visit(tree);
  };
}

/** The component collector, placed after other rehype plugins so it sees their generated elements. */
export type MdxComponentsPlugin = [typeof rehypeMdxComponents, ComponentUsage];

/** The key the code and its headings are cached under. */
const KEY = '__figatellultimate_mdx';

function compileCached<R>(
  context: { readonly cache: CacheFn },
  document: { readonly content: string; readonly _meta: unknown },
  key: string,
  compile: (passThrough: { readonly cache: CacheFn }, headings: HeadingsPlugin) => Promise<R>,
): Promise<{ readonly mdx: R; readonly headings: MdxHeading[] }> {
  return context.cache(
    { content: document.content, _meta: document._meta },
    async () => {
      const headings: MdxHeading[] = [];

      const mdx = await compile({ cache: async (input, compute) => compute(input) }, [
        rehypeHeadings,
        { into: headings },
      ]);

      return { mdx, headings };
    },
    { key },
  );
}

/**
 * Compiles a document's MDX with its headings, both cached together.
 *
 * @param context - The transform's context: its `cache`.
 * @param document - The document: its `content` and `_meta`, what its cache entry depends on.
 * @param compile - Compiles it, e.g. `compileMDX` of `@content-collections/mdx`, with the cache and the headings plugin
 *   given: put the plugin among `rehypePlugins` where the ids should be set (before a plugin linking headings).
 * @returns The compiled code and the document's headings, in document order.
 *
 * @example
 * transform: async (document, context) => ({
 *   ...document,
 *   ...(await compileWithHeadings(context, document, (cache, headings) =>
 *     compileMDX(cache, document, { rehypePlugins: [headings, rehypeShiki] }),
 *   )),
 * }),
 */
export function compileWithHeadings<R>(
  context: { readonly cache: CacheFn },
  document: { readonly content: string; readonly _meta: unknown },
  compile: (passThrough: { readonly cache: CacheFn }, headings: HeadingsPlugin) => Promise<R>,
): Promise<{ readonly mdx: R; readonly headings: MdxHeading[] }> {
  return compileCached(context, document, KEY, compile);
}

/**
 * Compiles MDX and caches its code, headings and component usage together. Put the component collector last in
 * `rehypePlugins`. Dynamic expressions can render components outside the traversed tree, so such documents keep the
 * full registry; literals and pure expressions keep the selective one.
 *
 * @param context - Content Collections' transform context.
 * @param document - Source and metadata identifying the document.
 * @param compile - Compiler receiving the pass-through cache, headings plugin and component collector.
 * @param evaluation - Execution limits for expressions in documents supplied directly to the compiler.
 * @returns Compiled code, headings and sorted component names when they can be determined statically.
 * @example
 * const data = await compileWithMdxMetadata(context, document, (cache, headings, components) =>
 *   compileMDX(cache, document, { rehypePlugins: [headings, rehypeShiki, components] }),
 * );
 */
export async function compileWithMdxMetadata<R>(
  context: { readonly cache: CacheFn },
  document: { readonly content: string; readonly _meta: unknown },
  compile: (
    passThrough: { readonly cache: CacheFn },
    headings: HeadingsPlugin,
    components: MdxComponentsPlugin,
  ) => Promise<R>,
  evaluation?: MdxEvaluation,
): Promise<{ readonly mdx: R; readonly headings: MdxHeading[]; readonly mdxComponents?: string[] }> {
  const { mdx, headings } = await compileCached(
    context,
    document,
    `${KEY}_components_v2_${String(evaluation?.timeoutMs ?? DEFAULT_MDX_EVALUATION.timeoutMs)}_${String(evaluation?.memoryLimitMb ?? DEFAULT_MDX_EVALUATION.memoryLimitMb)}`,
    async (cache, headingPlugin) => {
      const usage: ComponentUsage = { names: new Set(), complete: false, evaluation };
      const code = await compile(cache, headingPlugin, [rehypeMdxComponents, usage]);

      return { code, mdxComponents: usage.complete ? [...usage.names].sort() : undefined };
    },
  );

  return { mdx: mdx.code, headings, ...(mdx.mdxComponents === undefined ? {} : { mdxComponents: mdx.mdxComponents }) };
}
