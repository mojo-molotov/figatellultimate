/**
 * The entry of the user's Content Collections config (`@figatellultimate/content-collections/config`):
 * `withFigatellultimate` and `rehypeHeadings`. Import-light on purpose: the user's config loads neither the builder nor
 * figatellultimate's core.
 *
 * Key design decision: Content Collections bundles and imports the user's config as a separate module instance, so
 * `withFigatellultimate` and the adapter only meet on `globalThis`, under a registered symbol only this module writes.
 * The session prepares MDX before the user's transform. The compiler and Markdown conversion read the same content.
 *
 * A translation's frontmatter is completed from its other versions, then validated, before the user's transform, with
 * the function core hands the session: every file of the collection is parsed by then. A file the schema still rejects
 * never reaches the transform, which would fail on the missing field and hide the diagnostic. A transform that fails
 * anyway (MDX syntax, a code block's language) tells the adapter why: Content Collections drops the file silently.
 */
import type { CompleteWritten } from '@figatellultimate/core';

/** What one build shares between the adapter and the wrapped collections of the user's config. */
export interface Session {
  readonly directories: Map<string, string>;
  readonly documents: Map<string, readonly unknown[]>;
  /** Each collection's own schema, as the user wrote it: the adapter validates completed frontmatter with it. */
  readonly schemas: Map<string, unknown>;
  prepareMdx: (<D>(collection: string, document: D) => { document: D; valid: boolean }) | null;
  /** Core's completion of a translation, and the frontmatter each collection's files write during a build. */
  complete: CompleteWritten | null;
  readonly written: Map<string, Promise<ReadonlyMap<string, WrittenFile>>>;
  /** Tells the adapter why a file's transform failed: Content Collections drops the file, its reason with it. */
  fail: ((collection: string, sourcePath: string, message: string) => void) | null;
}

/** What a file writes: its frontmatter and its raw body, and whether the schema accepts them as they are. */
interface WrittenFile {
  readonly frontmatter: Readonly<Record<string, unknown>>;
  readonly content: unknown;
  readonly valid: boolean;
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

        const content: unknown = Reflect.get(value, 'content');

        return { value: { ...validated, [WRITTEN]: { frontmatter, content, valid } } };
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
      prepareMdx: null,
      complete: null,
      written: new Map(),
      fail: null,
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

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

function writtenOf(document: unknown): WrittenFile | undefined {
  const written = isRecord(document) ? document[WRITTEN] : undefined;

  return isRecord(written) && isRecord(written['frontmatter']) && typeof written['valid'] === 'boolean'
    ? { frontmatter: written['frontmatter'], content: written['content'], valid: written['valid'] }
    : undefined;
}

function pathOf(document: unknown): string | undefined {
  const meta = isRecord(document) ? document['_meta'] : undefined;
  const path = isRecord(meta) ? meta['filePath'] : undefined;

  return typeof path === 'string' ? path.replaceAll('\\', '/') : undefined;
}

/** What every file of the collection writes, read once per build from the transform's context. */
function writtenFiles(
  session: Session,
  collection: string,
  context: unknown,
): Promise<ReadonlyMap<string, WrittenFile>> {
  const known = session.written.get(collection);

  if (known !== undefined) return known;

  const read = async (): Promise<ReadonlyMap<string, WrittenFile>> => {
    const own = isRecord(context) ? context['collection'] : undefined;
    const list = isRecord(own) ? own['documents'] : undefined;
    const documents: unknown = typeof list === 'function' ? await Reflect.apply(list, own, []) : [];
    const files = new Map<string, WrittenFile>();

    for (const document of Array.isArray(documents) ? documents : []) {
      const path = pathOf(document);
      const written = writtenOf(document);

      if (path !== undefined && written !== undefined) files.set(path, written);
    }

    return files;
  };

  const files = read();

  session.written.set(collection, files);

  return files;
}

/**
 * The document a transform reads: its frontmatter completed from its other versions and validated, and whether the
 * schema accepts it. The raw body leaves the written record, which the transform's result carries to the adapter.
 */
async function completed<D>(
  session: Session,
  collection: string,
  schema: unknown,
  document: D,
  context: unknown,
): Promise<{ readonly document: D; readonly valid: boolean }> {
  const written = writtenOf(document);
  const sourcePath = pathOf(document);

  if (written === undefined || sourcePath === undefined) return { document, valid: true };

  const { frontmatter, content, valid } = written;
  const asWritten = { document: { ...document, [WRITTEN]: { frontmatter, valid } }, valid };

  if (session.complete === null || !isStandardSchema(schema)) return asWritten;

  const files = await writtenFiles(session, collection, context);
  const whole = session.complete({ collection, sourcePath, frontmatter }, (path) => files.get(path)?.frontmatter);

  if (whole === undefined) return asWritten;

  const result = await schema['~standard'].validate({ ...whole, content });

  if (result.issues !== undefined || !isRecord(result.value)) return { ...asWritten, valid: false };

  const next = {
    ...document,
    ...result.value,
    [WRITTEN]: { frontmatter, valid, completed: true },
  };

  // What the schema gave for the file alone and no longer gives: the `inherit:` marker of a schema keeping any field.
  for (const field of Object.keys(next)) {
    if (field !== '_meta' && field !== WRITTEN && !Object.hasOwn(result.value, field))
      Reflect.deleteProperty(next, field);
  }

  return { document: next, valid: true };
}

/**
 * Why a transform failed, in one line. The MDX compiler runs inside esbuild, which lists what went wrong in `errors`,
 * wrapped in its own words; the positions it gives count from the body, not from the top of the file.
 */
function reasonOf(error: unknown): string {
  const listed = isRecord(error) && Array.isArray(error['errors']) ? error['errors'] : [];
  const texts = listed.flatMap((item) => (isRecord(item) && typeof item['text'] === 'string' ? [item['text']] : []));
  const messages = texts.length > 0 ? texts : [error instanceof Error ? error.message : String(error)];

  return messages
    .map((message) =>
      message
        .replace(/^Cannot process MDX file with esbuild:\s*/, '')
        .replace(/^\w*Error: /, '')
        .replace(/^(?=\d+:\d+)/, 'in its body, '),
    )
    .join('; ');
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
 * records static MDX problems, before user compilation. Its schema's verdict is deferred until the frontmatter is
 * completed: a translation can then leave out what it inherits from another version, and its transform reads it.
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
    transform: async (document: never, context: never) => {
      const { session } = channel();

      if (session === null) return userTransform === undefined ? document : userTransform(document, context);

      const whole = await completed(session, collection.name, schema, document, context);
      const prepared = session.prepareMdx?.(collection.name, whole.document);
      const input = prepared === undefined ? whole.document : prepared.document;

      if (!whole.valid || prepared?.valid === false || userTransform === undefined) return input;

      try {
        return await userTransform(input, context);
      } catch (error) {
        const sourcePath = pathOf(document);

        if (sourcePath !== undefined) session.fail?.(collection.name, sourcePath, reasonOf(error));

        throw error;
      }
    },
    onSuccess: async (documents: never[]) => {
      const { session } = channel();

      session?.documents.set(collection.name, documents);
      // The next build of the same session (a watch syncing several files) parses every file again.
      session?.written.delete(collection.name);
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
  createMdxTransform,
  type CacheFn,
  type HeadingsPlugin,
  type MdxCompiler,
  type MdxComponentsPlugin,
  type MdxHeading,
  type MdxPlugin,
  type MdxTransform,
  type MdxTransformOptions,
} from './mdx.js';
