/**
 * The entry of the user's Content Collections config (`@figatellultimate/content-collections/config`):
 * `withFigatellultimate` and `rehypeHeadings`. Import-light on purpose: the user's config loads neither the builder nor
 * figatellultimate's core.
 *
 * Key design decision: Content Collections bundles and imports the user's config as a separate module instance, so
 * `withFigatellultimate` and the adapter only meet on `globalThis`, under a registered symbol only this module writes.
 * The session also carries the static MDX validator, called before the user's transform so ESM never reaches the
 * bundler.
 */
// `@figatellultimate/content-collections/config`: what the user's Content Collections config imports. Kept free of any
// import, so the config loads neither the builder nor @figatellultimate/core, whatever the loader or bundler.

/** A static MDX problem found in one collection document, before its conversion to a core diagnostic. */
export type SessionMdxIssue = {
  readonly collection: string;
  readonly sourcePath: string;
  readonly problem:
    | { readonly code: 'unsupported-mdx-esm'; readonly kind: 'import' | 'export' }
    | { readonly code: 'unsupported-mdx-expression'; readonly location: 'flow' | 'text' }
    | { readonly code: 'unsupported-mdx-prop'; readonly component: string; readonly property: string };
};

/**
 * State shared between the adapter and the user's Content Collections config. The config is bundled and imported
 * by Content Collections as a separate module instance, so `withFigatellultimate` and the adapter only meet on
 * `globalThis`.
 */
export interface Session {
  readonly directories: Map<string, string>;
  readonly documents: Map<string, readonly unknown[]>;
  /** Each collection's own schema, as the user wrote it: the adapter validates completed frontmatter with it. */
  readonly schemas: Map<string, unknown>;
  readonly mdxIssues: SessionMdxIssue[];
  validateMdx: ((collection: string, document: unknown) => boolean) | null;
}

/**
 * The field of a document carrying its frontmatter as written, and whether it passed the schema: read and removed
 * by the adapter. A transform keeps it by spreading the document (`{ ...document, … }`).
 */
export const WRITTEN = '~figatellultimate.written';

interface StandardResult {
  readonly value?: unknown;
  readonly issues?: readonly unknown[] | undefined;
}
interface StandardSchema {
  readonly '~standard': {
    readonly version: 1;
    readonly vendor: string;
    readonly types?: unknown;
    validate(value: unknown): StandardResult | Promise<StandardResult>;
  };
}

const isStandardSchema = (value: unknown): value is StandardSchema =>
  typeof value === 'object' &&
  value !== null &&
  '~standard' in value &&
  typeof value['~standard'] === 'object' &&
  value['~standard'] !== null &&
  'validate' in value['~standard'] &&
  typeof value['~standard'].validate === 'function';

/**
 * The user's schema, its verdict deferred. A file that fails it (a translation leaving out what it inherits) still
 * reaches figatellultimate, flagged, with its frontmatter as written; figatellultimate completes it from the other
 * versions, then validates it with the user's schema. Its types are the user's schema's.
 */
function deferring(schema: StandardSchema): StandardSchema {
  const standard = schema['~standard'];

  return {
    '~standard': {
      ...standard,
      async validate(value) {
        // Outside an adapter build, the user's schema as is: nothing would complete the frontmatter.
        if (channel().session === null || typeof value !== 'object' || value === null) return standard.validate(value);

        const result = await standard.validate(value);
        // The body is not frontmatter: the adapter adds it back when it validates.
        const frontmatter = Object.fromEntries(Object.entries(value).filter(([field]) => field !== 'content'));
        const valid = result.issues === undefined;
        const validated = valid && typeof result.value === 'object' && result.value !== null ? result.value : value;

        return { value: { ...validated, [WRITTEN]: { frontmatter, valid } } };
      },
    },
  };
}
interface Channel {
  session: Session | null;
  /** Builds are serialized: a session belongs to one build at a time. */
  queue: Promise<unknown>;
}

const CHANNEL = Symbol.for('figatellultimate.content-collections');

/** Only this module writes the channel, under a registered symbol: a value with its shape is ours. */
const isChannel = (value: unknown): value is Channel =>
  typeof value === 'object' &&
  value !== null &&
  'session' in value &&
  'queue' in value &&
  value.queue instanceof Promise;

function channel(): Channel {
  const existing: unknown = Reflect.get(globalThis, CHANNEL);

  if (isChannel(existing)) return existing;

  const created: Channel = { session: null, queue: Promise.resolve() };

  Reflect.set(globalThis, CHANNEL, created);

  return created;
}

/**
 * Runs a build's task with a fresh session, after any build already running in this process.
 *
 * @param task - The build, given the session that collects its directories and documents.
 * @returns The task's result.
 *
 * @example
 * const documents = await exclusive(async (session) => { await builder.build(); return session.documents; });
 */
export function exclusive<T>(task: (session: Session) => Promise<T>): Promise<T> {
  const shared = channel();

  const run = shared.queue.then(async () => {
    const session: Session = {
      directories: new Map(),
      documents: new Map(),
      schemas: new Map(),
      mdxIssues: [],
      validateMdx: null,
    };

    shared.session = session;

    try {
      return await task(session);
    } finally {
      shared.session = null;
    }
  });

  shared.queue = run.catch(() => undefined);

  return run;
}

interface WrappableCollection {
  readonly name: string;
  readonly directory: string;
  readonly schema?: unknown;
  readonly transform?: ((document: never, context: never) => unknown) | undefined;
  readonly onSuccess?: ((documents: never[]) => unknown) | undefined;
}

/**
 * Wraps a Content Collections collection so that the adapter receives its directory and documents. Its transform first
 * records static MDX problems, before user compilation. Its schema's verdict is deferred to the adapter, which validates
 * the frontmatter once completed: a translation can then leave out what it inherits from another version.
 *
 * @param collection - A collection from Content Collections' `defineCollection`.
 * @returns The same collection, whose transform also hands each document to the running adapter build, its schema
 *   deferring to the adapter; outside an adapter build, it changes nothing.
 *
 * @example
 * // content-collections.ts
 * const blog = withFigatellultimate(defineCollection({ name: 'blog', directory: 'content/blog', include: '**' + '/*.mdx', schema }));
 * export default defineConfig({ content: [blog] });
 */
export function withFigatellultimate<C extends WrappableCollection>(collection: C): C {
  channel().session?.directories.set(collection.name, collection.directory);
  channel().session?.schemas.set(collection.name, collection.schema);
  const userOnSuccess = collection.onSuccess;
  const userTransform = collection.transform;
  const { schema } = collection;

  // Same collection with a chained transform and `onSuccess`: Content Collections only calls the latter with its docs.
  return {
    ...collection,
    ...(isStandardSchema(schema) ? { schema: deferring(schema) } : {}),
    transform: (document: never, context: never) => {
      const valid = channel().session?.validateMdx?.(collection.name, document) ?? true;

      if (!valid || userTransform === undefined) return document;

      return userTransform(document, context);
    },
    onSuccess: async (documents: never[]) => {
      channel().session?.documents.set(collection.name, documents);
      await userOnSuccess?.(documents);
    },
  };
}

export { rehypeHeadings, type HastNode } from './headings.js';
export { rehypeCodeGroups, type CodeGroup, type CodeGroupNode } from './code-groups.js';
export { CALLOUT_KINDS, rehypeCallouts, type CalloutKind, type CalloutNode } from './callouts.js';
export { rehypeFigures, type FigureNode } from './figures.js';
export {
  rehypeExternalLinks,
  type ExternalLinkAttribute,
  type ExternalLinkNode,
  type ExternalLinksOptions,
} from './external-links.js';
export { rehypeLlmExclude, type LlmExcludeNode } from './llm-exclude.js';
export {
  compileWithHeadings,
  compileWithMdxMetadata,
  type CacheFn,
  type HeadingsPlugin,
  type MdxComponentsPlugin,
  type MdxHeading,
} from './mdx.js';
