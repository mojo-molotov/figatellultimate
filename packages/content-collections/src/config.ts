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
import { channel, WRITTEN, type Session, type WrittenFile } from './session.js';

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

/** ArkType's schemas are functions, which carry their `~standard` as well. */
const isStandardSchema = (value: unknown): value is StandardSchema =>
  ((typeof value === 'object' && value !== null) || typeof value === 'function') &&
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

/** A compiler's position, a point or a range: `5:1` or `5:1-5:10`. */
const POSITION = String.raw`(\d+):(\d+)(?:-(\d+):(\d+))?`;
const LEADING = new RegExp(`^${POSITION}:?\\s*`);
const QUOTED = new RegExp(`\\s*\\(${POSITION}\\)`, 'g');

/**
 * A compiler's message, its positions counted from the top of the file. A tag never closed is placed at `1:1`, the
 * tag's own position being in the text: that one is given.
 */
function placed(message: string, linesBefore: number): string {
  const leading = LEADING.exec(message);
  const text = message.replace(LEADING, '');
  const quoted = [...text.matchAll(QUOTED)];
  const own = quoted.length === 1 && (leading === null || leading[0].startsWith('1:1: ')) ? quoted[0] : undefined;
  const at = own ?? leading;
  const inFile = (line: string | undefined): string => String(Number(line) + linesBefore);

  const told = own === undefined ? text : text.replace(own[0], '');

  const moved = told.replace(QUOTED, (_, line: string, column: string) => ` (line ${inFile(line)}, column ${column})`);

  return at === null ? moved : `line ${inFile(at[1])}, column ${at[2] ?? '1'}: ${moved}`;
}

/**
 * Why a transform failed, in one line. The MDX compiler runs inside esbuild, which lists what went wrong in `errors`,
 * wrapped in its own words; the positions it gives count from the body, not from the top of the file.
 */
function reasonOf(error: unknown, linesBefore: number | undefined): string {
  const listed = isRecord(error) && Array.isArray(error['errors']) ? error['errors'] : [];
  const texts = listed.flatMap((item) => (isRecord(item) && typeof item['text'] === 'string' ? [item['text']] : []));
  const messages = texts.length > 0 ? texts : [error instanceof Error ? error.message : String(error)];

  return messages
    .map((message) => {
      const told = message.replace(/^Cannot process MDX file with esbuild:\s*/, '').replace(/^\w*Error: /, '');

      return linesBefore === undefined ? told.replace(/^(?=\d+:\d+)/, 'in its body, ') : placed(told, linesBefore);
    })
    .join('; ');
}

interface WrappableCollection {
  readonly name: string;
  readonly directory: string;
  readonly include?: string | readonly string[] | undefined;
  readonly exclude?: string | readonly string[] | undefined;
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

  if (collection.include !== undefined)
    channel().session?.selections.set(collection.name, { include: collection.include, exclude: collection.exclude });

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

        if (sourcePath !== undefined) {
          const body = isRecord(input) ? input['content'] : undefined;

          const before =
            typeof body === 'string' ? await session.linesBefore?.(collection.name, sourcePath, body) : undefined;

          session.fail?.(collection.name, sourcePath, reasonOf(error, before));
        }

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
export type { FootnoteOptions } from './footnotes.js';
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
