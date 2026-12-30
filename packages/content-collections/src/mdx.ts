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
 * A large site's pages are compiled in worker threads (`mdx-pool.ts`): `createMdxTransform` registers what compiles a
 * page, so that a worker importing the same config finds it.
 *
 * The images the document measures are part of what it was compiled from: their fingerprints are cached with it, and
 * once one differs, the document is compiled under a second entry, whose input holds the current ones.
 *
 * Invariants, checked by `mdx.test.ts`:
 *     - The code and its headings in one pass.
 *     - A cached document keeps its headings, never compiled again, the compiler's own cache passed through.
 *     - A changed, added or removed image compiles its document again, once.
 *     - So does another version of these plugins (`plugins-fingerprint.ts`).
 *     - `createMdxTransform` places figatellultimate's structural plugins before headings, user plugins after headings,
 *       and the component collector last.
 */
import { createHash } from 'node:crypto';
import { DEFAULT_MDX_EVALUATION, type MdxEvaluation } from '@figatellultimate/core';
import type { Pluggable } from 'unified';

import { rehypeCallouts } from './callouts.js';
import { rehypeCodeGroups, type CodeGroup } from './code-groups.js';
import { rehypeExternalLinks, type ExternalLinksOptions } from './external-links.js';
import { rehypeFigures } from './figures.js';
import { remarkCitations, rehypeFootnotes, type FootnoteOptions } from './footnotes.js';
import { rehypeHeadings } from './headings.js';
import { fingerprintOf } from './image-files.js';
import { rehypeLlmExclude } from './llm-exclude.js';
import { mdxText, mdxValueSource, readMdxValue, UNKNOWN } from './mdx-literals.js';
import { createCompilePool, type CompiledPage, type PoolPage } from './mdx-pool.js';
import { pluginsFingerprint } from './plugins-fingerprint.js';
import { channel } from './session.js';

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
  readonly properties?: Readonly<Record<string, unknown>> | undefined;
  readonly attributes?:
    readonly { readonly type: string; readonly name?: string; readonly value?: unknown }[] | undefined;
  readonly children?: readonly MdxNode[] | undefined;
}

interface ComponentUsage {
  readonly names: Set<string>;
  complete: boolean;
  ids?: string[] | undefined;
  hrefs?: string[] | undefined;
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
  const collectAnchor = (value: unknown): void => {
    if (typeof value === 'string') usage.ids?.push(value);
    else if (value !== undefined) usage.ids = undefined;
  };

  const visit = (node: MdxNode): void => {
    if (node.type === 'mdxjsEsm' || isDynamicExpression(node, usage.evaluation)) usage.complete = false;

    const name =
      node.type === 'element'
        ? node.tagName
        : node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement'
          ? node.name?.split('.')[0]
          : undefined;

    if (name !== undefined) usage.names.add(name);

    // A component may render anchors absent from the compiled tree. Never keep a partial list.
    if ((name !== undefined && !/^[a-z]/.test(name)) || node.name?.includes('.')) usage.ids = undefined;

    // Only JSX attributes belong here. The link checker already reads Markdown links in the source.
    const href = node.attributes?.find((attribute) => attribute.name === 'href')?.value;

    if (typeof href === 'string') usage.hrefs?.push(href);

    collectAnchor(node.properties?.['id'] ?? node.attributes?.find((attribute) => attribute.name === 'id')?.value);

    // Browsers also navigate to a named anchor. A form field with the same name is no destination.
    if (name === 'a')
      collectAnchor(
        node.properties?.['name'] ?? node.attributes?.find((attribute) => attribute.name === 'name')?.value,
      );

    for (const child of node.children ?? []) visit(child);
  };

  return (tree) => {
    usage.complete = true;
    usage.ids = [];
    usage.hrefs = [];
    visit(tree);
  };
}

/** The component collector, placed after other rehype plugins so it sees their generated elements. */
export type MdxComponentsPlugin = [typeof rehypeMdxComponents, ComponentUsage];

let ownKey: string | undefined;

/** The key the code and its headings are cached under, read at the first page: importing this module does no I/O. */
const cacheKey = (): string => (ownKey ??= `__figatellultimate_mdx_images_${pluginsFingerprint(import.meta.dirname)}`);

/** The image files a document measures, by path, and what identifies the content of each. */
type Images = Readonly<Record<string, string | null>>;

const imagesOf = (files: Iterable<string>): Images =>
  Object.fromEntries([...files].sort().map((file) => [file, fingerprintOf(file)]));

/** What a page's cache entry holds. */
interface Compiled<R> {
  readonly mdx: R;
  readonly headings: MdxHeading[];
  readonly images: Images;
}

type Compile<R> = (passThrough: { readonly cache: CacheFn }, headings: HeadingsPlugin) => Promise<R>;

/** One compilation of a page, its headings and images collected on the way. */
async function compileOnce<R>(compile: Compile<R>): Promise<Compiled<R>> {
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
}

async function compileCached<R>(
  context: { readonly cache: CacheFn },
  document: CompiledPage,
  key: string,
  compile: Compile<R>,
  pooled: (here: () => Promise<Compiled<R>>) => Promise<Compiled<R>> = (here) => here(),
): Promise<{ readonly mdx: R; readonly headings: MdxHeading[] }> {
  const input = { content: document.content, _meta: document._meta };
  const compute = (): Promise<Compiled<R>> => pooled(() => compileOnce(compile));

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
  return compileCached(context, document, cacheKey(), compile);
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
 * @returns Compiled code, headings, sorted component names and ids when statically known.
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
): Promise<MdxMetadata<R>> {
  return withMetadata(await compileCached(context, document, metadataKey(evaluation), collecting(compile, evaluation)));
}

const metadataKey = (evaluation: MdxEvaluation | undefined): string =>
  `${cacheKey()}_components_v5_${String(evaluation?.timeoutMs ?? DEFAULT_MDX_EVALUATION.timeoutMs)}_${String(evaluation?.memoryLimitMb ?? DEFAULT_MDX_EVALUATION.memoryLimitMb)}`;

/** A plain object type like MdxHeading so Content Collections can verify serialization. */
type MdxMetadata<R> = {
  readonly mdx: R;
  readonly headings: MdxHeading[];
  readonly mdxComponents?: string[];
  /** Absent when a component or expression can produce additional anchors. */
  readonly mdxIds?: string[];
  /** Literal JSX links, even on pages with dynamic components. */
  readonly mdxHrefs?: string[];
};

/** A page's code, and its component names when they can be determined statically. */
interface CodeAndComponents<R> {
  readonly code: R;
  readonly mdxComponents: string[] | undefined;
  readonly mdxIds: string[] | undefined;
  readonly mdxHrefs: string[] | undefined;
}

/** A compilation that also gathers the components a page renders. */
const collecting =
  <R>(
    compile: (
      passThrough: { readonly cache: CacheFn },
      headings: HeadingsPlugin,
      components: MdxComponentsPlugin,
    ) => Promise<R>,
    evaluation: MdxEvaluation | undefined,
  ): Compile<CodeAndComponents<R>> =>
  async (cache, headings) => {
    const usage: ComponentUsage = { names: new Set(), complete: false, evaluation };
    const code = await compile(cache, headings, [rehypeMdxComponents, usage]);

    return {
      code,
      mdxHrefs: usage.hrefs,
      mdxIds: usage.complete ? usage.ids : undefined,
      mdxComponents: usage.complete ? [...usage.names].sort() : undefined,
    };
  };

const withMetadata = <R>({
  mdx,
  headings,
}: {
  readonly mdx: CodeAndComponents<R>;
  readonly headings: MdxHeading[];
}): MdxMetadata<R> => ({
  mdx: mdx.code,
  headings,
  ...(mdx.mdxHrefs === undefined ? {} : { mdxHrefs: mdx.mdxHrefs }),
  ...(mdx.mdxIds === undefined ? {} : { mdxIds: mdx.mdxIds }),
  ...(mdx.mdxComponents === undefined ? {} : { mdxComponents: mdx.mdxComponents }),
});

/** A document's file, by the metadata Content Collections gives it. */
function filePathOf(document: unknown): string | undefined {
  const path = field(field(document, '_meta'), 'filePath');

  return typeof path === 'string' ? path : undefined;
}

/** The pages of a collection in the order they will be compiled, prepared as `withFigatellultimate` prepares each. */
async function pagesAhead(collection: object, name: string): Promise<PoolPage[]> {
  const list = field(collection, 'documents');
  const documents: unknown = typeof list === 'function' ? await Reflect.apply(list, collection, []) : [];

  return (Array.isArray(documents) ? documents : []).flatMap((document: unknown) => {
    const prepared = channel().session?.prepareMdx?.(name, document) ?? { document, valid: true };
    const path = filePathOf(prepared.document);
    const content = field(prepared.document, 'content');

    return prepared.valid && path !== undefined && typeof content === 'string'
      ? [{ path, content, _meta: field(prepared.document, '_meta') }]
      : [];
  });
}

/** A remark or rehype plugin entry passed to the MDX compiler (plain plugin or `[plugin, options]` tuple). */
export type MdxPlugin = Pluggable;

/**
 * The compiler passed to `createMdxTransform` (e.g. `compileMDX` from `@content-collections/mdx`): given a page's
 * `content` and `_meta` (of type `Meta`) only, all its cache depends on and all a worker thread receives.
 */
export type MdxCompiler<Meta, R> = (
  context: { readonly cache: CacheFn },
  document: { readonly content: string; readonly _meta: Meta },
  options: { remarkPlugins: MdxPlugin[]; rehypePlugins: MdxPlugin[] },
) => Promise<R>;

/** Options for `createMdxTransform`: the MDX compiler, figatellultimate's built-in passes, and extra plugins. */
export interface MdxTransformOptions<Meta, R> {
  /** The MDX compiler (e.g. `compileMDX` from `@content-collections/mdx`), given a page's `content` and `_meta` only. */
  readonly compile: MdxCompiler<Meta, R>;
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
  /** Resolve GFM labels and citation data from page metadata. Requires remark-gfm in remarkPlugins. */
  readonly footnotes?: ((meta: Meta) => FootnoteOptions) | undefined;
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
export type MdxTransform<Meta, R> = <D extends { readonly content: string; readonly _meta: Meta }>(
  document: D,
  context: { readonly cache: CacheFn },
) => Promise<D & MdxMetadata<R>>;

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
export function createMdxTransform<Meta, R>(options: MdxTransformOptions<Meta, R>): MdxTransform<Meta, R> {
  const before = buildBeforePlugins(options);
  const remarkPlugins = options.remarkPlugins === undefined ? [] : [...options.remarkPlugins];
  const after = options.rehypePlugins === undefined ? [] : [...options.rehypePlugins];

  const compiling = (
    document: { readonly content: string; readonly _meta: Meta },
    notes = options.footnotes?.(document._meta),
  ): Compile<CodeAndComponents<R>> =>
    collecting(
      (cache, headings, components) =>
        options.compile(cache, document, {
          remarkPlugins: notes?.bibliography
            ? [...remarkPlugins, [remarkCitations, notes.bibliography]]
            : [...remarkPlugins],
          rehypePlugins: notes
            ? [[rehypeFootnotes, notes], ...before, headings, ...after, components]
            : [...before, headings, ...after, components],
        }),
      options.evaluation,
    );

  // In a worker, what `mdx-worker.ts` calls; here, only its place in the list, which the worker finds it by.
  const compiler =
    channel().compilers.push((page) =>
      compileOnce(
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the `_meta` this side sent, cloned.
        compiling({ content: page.content, _meta: page._meta as Meta }),
      ),
    ) - 1;

  /** The build's pool asked to compile a page the cache does not have. */
  const pooled = (document: { readonly content: string; readonly _meta: Meta }, context: object) => {
    const { session } = channel();
    const collection = field(context, 'collection');
    const name = field(collection, 'name');
    const path = filePathOf(document);

    if (
      session?.workers == null ||
      typeof collection !== 'object' ||
      collection === null ||
      typeof name !== 'string' ||
      path === undefined
    )
      return undefined;

    session.pool = session.pool === undefined ? createCompilePool(session.workers) : session.pool;

    const { pool } = session;

    if (pool === null) return undefined;

    pool.ask(name, path);

    return async (here: () => Promise<Compiled<CodeAndComponents<R>>>): Promise<Compiled<CodeAndComponents<R>>> => {
      const value = await pool.compile(
        {
          collection: name,
          compiler,
          page: { path, content: document.content, _meta: document._meta },
          pages: () => pagesAhead(collection, name),
        },
        here,
      );

      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- this compiler's own result, from here or from a worker running the same config.
      return value as Compiled<CodeAndComponents<R>>;
    };
  };

  return async <D extends { readonly content: string; readonly _meta: Meta }>(
    document: D,
    context: { readonly cache: CacheFn },
  ) => {
    const notes = options.footnotes?.(document._meta);
    const key = metadataKey(options.evaluation);

    return {
      ...document,
      ...withMetadata(
        await compileCached(
          context,
          document,
          notes ? key + '_' + createHash('sha256').update(JSON.stringify(notes)).digest('base64url') : key,
          compiling(document, notes),
          pooled(document, context),
        ),
      ),
    };
  };
}
