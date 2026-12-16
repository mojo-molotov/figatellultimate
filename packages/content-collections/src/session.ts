/**
 * What the adapter and the user's Content Collections config share while a build runs.
 *
 * Key design decision: Content Collections bundles and imports the user's config as a separate module instance, so
 * both sides only meet on `globalThis`, under a registered symbol only this module writes. A worker thread has a
 * `globalThis` of its own: it finds there the compilers its own import of the config registered, and no session.
 *
 * Invariants, checked by `content-source.test.ts`:
 *     - Two sources building at once never mix their documents: builds run one after the other.
 */
import type { CompleteWritten } from '@figatellultimate/core';

import type { CompilePool, PageCompiler, PoolOptions } from './mdx-pool.js';

/** A collection's `include` and `exclude` patterns, as Content Collections takes them. */
interface Selection {
  readonly include: string | readonly string[];
  readonly exclude: string | readonly string[] | undefined;
}

/** What one build shares between the adapter and the wrapped collections of the user's config. */
export interface Session {
  readonly directories: Map<string, string>;
  readonly documents: Map<string, readonly unknown[]>;
  /** The files each collection takes, by its patterns. */
  readonly selections: Map<string, Selection>;
  /** Each collection's own schema, as the user wrote it: the adapter validates completed frontmatter with it. */
  readonly schemas: Map<string, unknown>;
  prepareMdx: (<D>(collection: string, document: D) => { document: D; valid: boolean }) | null;
  /** Core's completion of a translation, and the frontmatter each collection's files write during a build. */
  complete: CompleteWritten | null;
  readonly written: Map<string, Promise<ReadonlyMap<string, WrittenFile>>>;
  /** Tells the adapter why a file's transform failed: Content Collections drops the file, its reason with it. */
  fail: ((collection: string, sourcePath: string, message: string) => void) | null;
  /** How many lines of a file come before its body, or `undefined` when the body is not found in it. */
  linesBefore: ((collection: string, sourcePath: string, body: string) => Promise<number | undefined>) | null;
  /** How many worker threads the build may use, and the config they import. */
  workers: PoolOptions | null;
  /** This build's worker threads (`mdx-pool.ts`), made by the first page compiled; `null` when there are none. */
  pool: CompilePool | null | undefined;
}

/** What a file writes: its frontmatter and its raw body, and whether the schema accepts them as they are. */
export interface WrittenFile {
  readonly frontmatter: Readonly<Record<string, unknown>>;
  readonly content: unknown;
  readonly valid: boolean;
}

/**
 * The field of a document carrying its frontmatter as written, and whether it passed the schema: read and removed
 * by the adapter. A transform keeps it by spreading the document (`{ ...document, … }`).
 */
export const WRITTEN = '~figatellultimate.written';

interface Channel {
  session: Session | null;
  /** Builds are serialized: a session belongs to one build at a time. */
  queue: Promise<unknown>;
  /**
   * What each `createMdxTransform` of the user's config compiles a page with, in the order the config calls it: the
   * same config gives the same order in a worker, which is how a page finds its compiler there.
   */
  compilers: PageCompiler[];
}

const CHANNEL = Symbol.for('figatellultimate.content-collections');

/** Only this module writes the channel, under a registered symbol: a value with its shape is ours. */
const isChannel = (value: unknown): value is Channel =>
  typeof value === 'object' &&
  value !== null &&
  'session' in value &&
  'queue' in value &&
  value.queue instanceof Promise &&
  'compilers' in value &&
  Array.isArray(value.compilers);

/**
 * The process's channel, created by whichever module instance asks first.
 *
 * @returns The channel.
 */
export function channel(): Channel {
  const existing: unknown = Reflect.get(globalThis, CHANNEL);

  if (isChannel(existing)) return existing;

  const created: Channel = { session: null, queue: Promise.resolve(), compilers: [] };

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
      selections: new Map(),
      documents: new Map(),
      schemas: new Map(),
      prepareMdx: null,
      complete: null,
      written: new Map(),
      fail: null,
      linesBefore: null,
      workers: null,
      pool: undefined,
    };

    shared.session = session;

    try {
      return await task(session);
    } finally {
      shared.session = null;
      await session.pool?.dispose();
    }
  });

  // Its end alone: the queue outlives the build, and would keep every document until the next one.
  shared.queue = run.then(
    () => undefined,
    () => undefined,
  );

  return run;
}
