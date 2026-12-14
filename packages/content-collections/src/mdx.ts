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
 * The images the document measures are part of what it was compiled from: their fingerprints are cached with it, and
 * once one differs, the document is compiled under a second entry, whose input holds the current ones.
 *
 * Invariants, checked by `mdx.test.ts`:
 *     - The code and its headings in one pass.
 *     - A cached document keeps its headings, never compiled again, the compiler's own cache passed through.
 *     - A changed, added or removed image compiles its document again, once.
 *     - `createMdxTransform` places figatellultimate's structural plugins before headings, user plugins after headings,
 *       and the component collector last.
 */
import { DEFAULT_MDX_EVALUATION, type MdxEvaluation } from '@figatellultimate/core';
import type { Pluggable } from 'unified';

import { rehypeCallouts } from './callouts.js';
import { rehypeCodeGroups, type CodeGroup } from './code-groups.js';
import { rehypeExternalLinks, type ExternalLinksOptions } from './external-links.js';
import { rehypeFigures } from './figures.js';
import { rehypeHeadings } from './headings.js';
import { fingerprintOf } from './image-files.js';
import { rehypeLlmExclude } from './llm-exclude.js';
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
export type HeadingsPlugin = [
  typeof rehypeHeadings,
  { readonly into: MdxHeading[]; readonly onImages?: ((files: ReadonlySet<string>) => void) | undefined },
];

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
const KEY = '__figatellultimate_mdx_images';

/** The image files a document measures, by path, and what identifies the content of each. */
type Images = Readonly<Record<string, string | null>>;

const imagesOf = (files: Iterable<string>): Images =>
  Object.fromEntries([...files].sort().map((file) => [file, fingerprintOf(file)]));

async function compileCached<R>(
  context: { readonly cache: CacheFn },
  document: { readonly content: string; readonly _meta: unknown },
  key: string,
  compile: (passThrough: { readonly cache: CacheFn }, headings: HeadingsPlugin) => Promise<R>,
): Promise<{ readonly mdx: R; readonly headings: MdxHeading[] }> {
  const input = { content: document.content, _meta: document._meta };

  const compute = async (): Promise<{ mdx: R; headings: MdxHeading[]; images: Images }> => {
    const headings: MdxHeading[] = [];
    let files: ReadonlySet<string> = new Set();

    const onImages = (found: ReadonlySet<string>): void => {
      files = found;
    };

    const mdx = await compile({ cache: async (value, run) => run(value) }, [
      rehypeHeadings,
      { into: headings, onImages },
    ]);

    return { mdx, headings, images: imagesOf(files) };
  };

  const cached = await context.cache(input, compute, { key });
  const images = imagesOf(Object.keys(cached.images));
  const current = Object.entries(images).every(([file, fingerprint]) => cached.images[file] === fingerprint);
  const { mdx, headings } = current ? cached : await context.cache({ ...input, images }, compute, { key });

  return { mdx, headings };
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

/** A remark or rehype plugin entry passed to the MDX compiler (plain plugin or `[plugin, options]` tuple). */
export type MdxPlugin = Pluggable;

/** The compiler passed to `createMdxTransform` (e.g. `compileMDX` from `@content-collections/mdx`). */
export type MdxCompiler<DocBase extends { readonly content: string; readonly _meta: unknown }, R> = (
  context: { readonly cache: CacheFn },
  document: DocBase,
  options: { remarkPlugins: MdxPlugin[]; rehypePlugins: MdxPlugin[] },
) => Promise<R>;

/** Options for `createMdxTransform`: the MDX compiler, figatellultimate's built-in passes, and extra plugins. */
export interface MdxTransformOptions<DocBase extends { readonly content: string; readonly _meta: unknown }, R> {
  /** The MDX compiler (e.g. `compileMDX` from `@content-collections/mdx`). */
  readonly compile: MdxCompiler<DocBase, R>;
  /** The site's own origin (e.g. `SITE_ORIGIN`), passed to `rehypeExternalLinks` so same-origin links stay untouched. */
  readonly origin?: string | undefined;
  /** Code groups from `figatellultimate.config.ts` (`config.mdx?.codeGroups`), or `false` to disable `rehypeCodeGroups`. */
  readonly codeGroups?: Readonly<Record<string, CodeGroup>> | false | undefined;
  /** Execution limits for MDX expressions (`config.mdx?.evaluation`). */
  readonly evaluation?: MdxEvaluation | undefined;
  /** Enable `rehypeCallouts` (default `true`). */
  readonly callouts?: boolean | undefined;
  /** Enable `rehypeFigures` (default `true`). */
  readonly figures?: boolean | undefined;
  /** Enable `rehypeLlmExclude` (default `true`). */
  readonly llmExclude?: boolean | undefined;
  /** Options for `rehypeExternalLinks`, or `false` to disable it (default: enabled with `origin`). */
  readonly externalLinks?: ExternalLinksOptions | false | undefined;
  /** Remark plugins passed to the compiler (e.g. `[remarkGfm]`). */
  readonly remarkPlugins?: readonly MdxPlugin[] | undefined;
  /**
   * Extra rehype plugins placed after `rehypeHeadings` and before the component collector — the right spot for
   * `rehypeImageSizes` and syntax highlighters (`rehypeShiki`).
   */
  readonly rehypePlugins?: readonly MdxPlugin[] | undefined;
  /** Extra rehype plugins placed before `rehypeHeadings` (after figatellultimate's built-in structural passes). */
  readonly rehypePluginsBefore?: readonly MdxPlugin[] | undefined;
}

/** A Content Collections `transform` function returned by `createMdxTransform`. */
export type MdxTransform<DocBase extends { readonly content: string; readonly _meta: unknown }, R> = <
  D extends DocBase,
>(
  document: D,
  context: { readonly cache: CacheFn },
) => Promise<D & { readonly mdx: R; readonly headings: MdxHeading[]; readonly mdxComponents?: string[] }>;

function buildBeforePlugins(options: {
  readonly origin?: string | undefined;
  readonly codeGroups?: Readonly<Record<string, CodeGroup>> | false | undefined;
  readonly callouts?: boolean | undefined;
  readonly figures?: boolean | undefined;
  readonly llmExclude?: boolean | undefined;
  readonly externalLinks?: ExternalLinksOptions | false | undefined;
  readonly rehypePluginsBefore?: readonly MdxPlugin[] | undefined;
}): MdxPlugin[] {
  const plugins: MdxPlugin[] = [];

  if (options.codeGroups !== false) {
    plugins.push(
      options.codeGroups === undefined ? rehypeCodeGroups : [rehypeCodeGroups, { groups: options.codeGroups }],
    );
  }

  if (options.callouts !== false) plugins.push(rehypeCallouts);

  if (options.figures !== false) plugins.push(rehypeFigures);

  if (options.llmExclude !== false) plugins.push(rehypeLlmExclude);

  if (options.externalLinks !== false) {
    const linkOptions: ExternalLinksOptions | undefined =
      options.externalLinks !== undefined
        ? options.origin !== undefined && options.externalLinks.origin === undefined
          ? { ...options.externalLinks, origin: options.origin }
          : options.externalLinks
        : options.origin !== undefined
          ? { origin: options.origin }
          : undefined;

    plugins.push(linkOptions === undefined ? rehypeExternalLinks : [rehypeExternalLinks, linkOptions]);
  }

  if (options.rehypePluginsBefore !== undefined) plugins.push(...options.rehypePluginsBefore);

  return plugins;
}

/**
 * Builds a Content Collections `transform` wired with figatellultimate's MDX pipeline in the right plugin order:
 * code groups, callouts, figures, LLM exclusions, external links, headings, user rehype plugins (image sizes, syntax
 * highlighting), and the static component collector — all cached together via `compileWithMdxMetadata`.
 *
 * @param options - The MDX compiler (`compileMDX`), optional site origin, code groups, evaluation limits, and plugins.
 * @returns A `transform` function ready for `defineCollection({ ..., transform })`.
 *
 * @example
 * const transform = createMdxTransform({
 *   compile: compileMDX,
 *   origin: SITE_ORIGIN,
 *   remarkPlugins: [remarkGfm],
 *   rehypePlugins: [[rehypeImageSizes, { publicDirectory: resolve('public') }]],
 * });
 */
export function createMdxTransform<DocBase extends { readonly content: string; readonly _meta: unknown }, R>(
  options: MdxTransformOptions<DocBase, R>,
): MdxTransform<DocBase, R> {
  const before = buildBeforePlugins(options);
  const remarkPlugins = options.remarkPlugins === undefined ? [] : [...options.remarkPlugins];
  const after = options.rehypePlugins === undefined ? [] : [...options.rehypePlugins];

  return async <D extends DocBase>(document: D, context: { readonly cache: CacheFn }) => ({
    ...document,
    ...(await compileWithMdxMetadata(
      context,
      document,
      (cache, headings, components) =>
        options.compile(cache, document, {
          remarkPlugins: [...remarkPlugins],
          rehypePlugins: [...before, headings, ...after, components],
        }),
      options.evaluation,
    )),
  });
}
