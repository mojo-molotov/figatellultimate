/**
 * The Content Collections adapter: core's `ContentSource` port, backed by Content Collections.
 *
 * Architecture:
 *     figatellultimate (core) lists paths ──> source.documents({ paths }) ──> this adapter
 *         ├─ build: createBuilder(config) ──> events ──> diagnostics (unreadable files)
 *         │                                └─> documents, delivered through withFigatellultimate (config.ts), each
 *         │                                    with its frontmatter as written and the schema's verdict on it
 *         ├─ validate(frontmatter completed by core) ──> the user's schema ──> data, or diagnostics (schema-issues.ts)
 *         └─ watch: one native watcher per root (watcher.ts) ──> reported paths
 *                   planSync(listing, reported, held) (sync-plan.ts) ──> sync file by file, or one rescan
 *
 *     Content Collections owns files, frontmatter parsing, schema validation (any Standard Schema library),
 *     transforms and MDX; figatellultimate owns structure from paths, diagnostics and typed access.
 *
 * Key design decisions:
 *     - figatellultimate drives: it lists paths and analyzes the structure of every file itself, then joins the
 *       documents Content Collections validated by their path. A file whose frontmatter fails validation still gets its
 *       structural diagnostics (with Content Collections driving, it would never reach figatellultimate).
 *     - Documents come through `withFigatellultimate`, never by guessing the names of Content Collections' generated
 *       exports: the adapter stays replaceable, the only package importing Content Collections.
 *     - Static MDX only: ESM and expressions that cannot be evaluated in an isolated context are diagnostics recorded
 *       before the transform; comments and evaluated expressions remain. A snapshot per path holds the original for
 *       schema validation and the prepared body for compilation and Markdown, reused across builds while its source
 *       and evaluation limits are unchanged. Reconciliation may prepare a path more than once, and only the final
 *       version contributes to the build's diagnostics.
 *     - The schema's verdict is deferred (`withFigatellultimate`): a translation may leave out what it inherits from
 *       another version, so every parsed file is delivered, flagged. Its frontmatter is completed with the function
 *       core gives and validated by the user's own schema (its types stay the schema's) before the user's transform,
 *       which reads what the entry publishes and must spread the document to keep what figatellultimate reads. A file
 *       the schema still rejects skips the transform: core completes and validates it again, for its diagnostics.
 *       Rejected: making shared fields optional in the schema, which would type them optional.
 *     - Schema issues are mapped from the raw frontmatter: Content Collections flattens them into text.
 *     - In watch mode, a single writer: Content Collections' own watcher is not used. Its watcher syncs and rebuilds
 *       concurrently on every event and its sync is not atomic (bulk changes in new folders lost files, a concurrent
 *       sync duplicated one, deleting an unknown file removed another). Before each build, the reported paths and the
 *       disk's listing are reconciled, one operation at a time, or by one full rescan above 20 operations or when the
 *       config changes. A changed config is read before core lists the directories it declares, and the watchers then
 *       follow those directories. They start before the first scan, from the config alone: what is saved while it
 *       reads a large site is reported, the first instants aside, where macOS reports nothing.
 *     - Builds are serialized in a process: two sources' documents never mix.
 *
 * Known behaviors of Content Collections 0.15.3:
 *     - A file whose transform throws is dropped, its reason in an event without the file: `withFigatellultimate`
 *       hands both to the adapter, reported as `unreadable-source`.
 *     - A file whose frontmatter cannot be parsed (e.g. unclosed YAML) is dropped silently; figatellultimate still
 *       reports it, as `missing-document`, since it lists paths itself.
 *     - Its validation messages render Standard Schema paths as `[object Object]`, hence the mapping of the issues.
 *
 * Invariants, checked by the test each one names:
 *     - A translation is completed and validated by the user's schema, with valibot and zod (`*.test.ts`).
 *     - A transform reads the inherited fields, never a document the schema rejects (`content-source.test.ts`).
 *     - No document or diagnostic holds an absolute path (`*.test.ts`).
 *     - A collection moved to another folder is read and watched there from the next run (`content-source.test.ts`).
 *     - A change reported between two runs is in the next one that can read it, and one made during the first scan is
 *       reported (`content-source.test.ts`).
 *     - The watch matches a build from scratch on every OS (the CLI's watch lab).
 */
import { readFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

import { createBuilder } from '@content-collections/core';
import picomatch from 'picomatch';
import {
  createTypeError,
  DEFAULT_MDX_EVALUATION,
  err,
  InvalidContentSourceError,
  ok,
  type ContentSource,
  type MdxEvaluation,
  type FileErrorDiagnostic,
  type SourceDocument,
} from '@figatellultimate/core';

import { channel, exclusive, WRITTEN, type Session } from './session.js';
import { diagnosticsFromIssues, hasStandardSchema } from './schema-issues.js';
import { prepareStaticMdx, type StaticMdxProblem } from './static-mdx.js';
import { planSync, stateAfterBuild, type CollectionFile, type SyncState } from './sync-plan.js';
import { watchedKey, watchFiles } from './watcher.js';

export { withFigatellultimate } from './config.js';

/** Above this many file operations in one run, one full rescan replaces them (each `sync` rebuilds). */
const RESCAN_THRESHOLD = 20;

/** The name Content Collections compiles the user's config under, in its cache: what a worker thread imports. */
const CONFIG_MODULE = 'content-collection-config.mjs';

const toPosix = (path: string): string => path.split(sep).join('/');

/**
 * What `exclude` leaves out, read as Content Collections reads it: a file goes with any of its folders that a pattern
 * names, and a name that starts with a dot is one like the others.
 */
function excludedBy(exclude: string | readonly string[]): (sourcePath: string) => boolean {
  const matches = picomatch(
    [exclude].flat().map((pattern) => pattern.replace(/\/$/, '')),
    { dot: true },
  );

  return (sourcePath) => {
    const parts = sourcePath.split('/');

    return parts.some((_, depth) => matches(parts.slice(0, depth + 1).join('/')));
  };
}

/** What Content Collections reads: `include`, less what `exclude` leaves out. */
function readBy(
  include: string | readonly string[],
  exclude: string | readonly string[] | undefined,
): (sourcePath: string) => boolean {
  const included = picomatch([include].flat());
  const excluded = exclude === undefined ? () => false : excludedBy(exclude);

  return (sourcePath) => included(sourcePath) && !excluded(sourcePath);
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** A message without the project's absolute path, in either form of its separators. */
function withoutRoot(projectRoot: string, message: string): string {
  const nativeRoot = projectRoot.replace(/(?<![\\/])[\\/]+$/, '');
  const posixRoot = toPosix(nativeRoot);

  return nativeRoot === ''
    ? message
    : message
        .replaceAll(`${nativeRoot}${sep}`, '')
        .replaceAll(`${posixRoot}/`, '')
        .replaceAll(nativeRoot, '.')
        .replaceAll(posixRoot, '.');
}

const bodyId = (collection: string, sourcePath: string): string => `${collection}\0${sourcePath}`;

function documentPath(meta: unknown): string | undefined {
  const filePath = isRecord(meta) ? meta['filePath'] : undefined;

  return typeof filePath === 'string' ? toPosix(filePath) : undefined;
}

/**
 * A Content Collections document as a `SourceDocument`: `_meta` and `content` are not frontmatter data. A document
 * without `_meta.filePath` breaks Content Collections' contract: thrown, not reported.
 */
function toDocument(collection: string, document: unknown): SourceDocument {
  if (!isRecord(document))
    throw createTypeError(
      'invalid-content-source',
      `Content Collections delivered a non-object document in "${collection}": ensure the collection transform returns an object.`,
    );

  const { _meta, content, [WRITTEN]: written, ...data } = document;
  const sourcePath = documentPath(_meta);

  if (sourcePath === undefined)
    throw createTypeError(
      'invalid-content-source',
      `Content Collections delivered a document without _meta.filePath in "${collection}": spread the original document ({ ...document, ... }) in the transform.`,
    );

  if (!isRecord(written) || !isRecord(written['frontmatter']) || typeof written['valid'] !== 'boolean') {
    throw new InvalidContentSourceError(
      `A document of "${collection}" lost its frontmatter as written: its transform must spread the document ` +
        '({ ...document, … }), so that figatellultimate can complete and validate it.',
    );
  }

  return {
    collection,
    sourcePath,
    data,
    body: typeof content === 'string' ? content : '',
    written: {
      frontmatter: written['frontmatter'],
      valid: written['valid'],
      completed: written['completed'] === true,
    },
  };
}

function mdxDiagnostic(collection: string, sourcePath: string, problem: StaticMdxProblem): FileErrorDiagnostic {
  const base = {
    collection,
    sourcePath,
    severity: 'error',
    suggestions: [],
  } as const;

  switch (problem.code) {
    case 'unsupported-mdx-esm':
      return { ...base, code: problem.code, data: { kind: problem.kind } };
    case 'unsupported-mdx-expression':
      return { ...base, code: problem.code, data: { location: problem.location } };
    case 'unsupported-mdx-prop':
      return { ...base, code: problem.code, data: { component: problem.component, property: problem.property } };
  }
}

/** A prepared MDX snapshot cached per source instance, invalidated by source text or evaluation limits. */
interface PreparedSnapshot {
  readonly original: string;
  readonly evaluation: string;
  readonly result: ReturnType<typeof prepareStaticMdx>;
}

function prepareDocuments(
  session: Session,
  prepared: Map<string, PreparedSnapshot>,
  evaluation: MdxEvaluation | undefined,
) {
  const evaluationKey = `${String(evaluation?.timeoutMs ?? DEFAULT_MDX_EVALUATION.timeoutMs)}:${String(evaluation?.memoryLimitMb ?? DEFAULT_MDX_EVALUATION.memoryLimitMb)}`;

  session.prepareMdx = (collection, document) => {
    if (!isRecord(document)) return { document, valid: true };

    const sourcePath = documentPath(document['_meta']);
    const original = document['content'];

    if (sourcePath === undefined || typeof original !== 'string') return { document, valid: true };

    const id = bodyId(collection, sourcePath);
    const previous = prepared.get(id);

    const result =
      previous?.original === original && previous.evaluation === evaluationKey
        ? previous.result
        : prepareStaticMdx(original, evaluation);

    prepared.set(id, { original, evaluation: evaluationKey, result });

    return { document: { ...document, content: result.content }, valid: result.problems.length === 0 };
  };

  return () => {
    const documents = [...session.documents].flatMap(([collection, docs]) =>
      docs.map((doc) => toDocument(collection, doc)),
    );

    const originals = new Map<string, string>();
    const diagnostics: FileErrorDiagnostic[] = [];

    for (const { collection, sourcePath, body } of documents) {
      const id = bodyId(collection, sourcePath);
      const snapshot = prepared.get(id);

      originals.set(id, snapshot?.original ?? body);

      const problems = new Map(snapshot?.result.problems.map((problem) => [JSON.stringify(problem), problem]));

      for (const problem of problems.values()) diagnostics.push(mdxDiagnostic(collection, sourcePath, problem));
    }

    const live = new Set(documents.map(({ collection, sourcePath }) => bodyId(collection, sourcePath)));

    for (const id of prepared.keys()) if (!live.has(id)) prepared.delete(id);

    return { documents, originals, diagnostics };
  };
}

/** How many lines of a file come before its body: what a position in the body lacks to be one in the file. */
async function linesBefore(file: string, body: string): Promise<number | undefined> {
  const text = await readFile(file, 'utf8').catch(() => '');
  const written = body.trim();
  const start = written === '' ? -1 : text.lastIndexOf(written);

  if (start === -1) return undefined;

  const lines = (part: string): number => part.split('\n').length - 1;

  return lines(text.slice(0, start)) - lines(body.slice(0, body.indexOf(written)));
}

/** Stops Content Collections once it has read its config: not a failure. */
class ConfigRead extends Error {}

/**
 * Evaluates the config, whose wrapped collections then tell the running session about themselves, and stops there.
 * Content Collections has no function for it: `createBuilder` announces the config it read (`builder:created`), then
 * reads every file. Throwing from that event is what stops it between the two.
 */
async function evaluateConfig(configPath: string): Promise<void> {
  const emitter: NonNullable<Parameters<typeof createBuilder>[2]> = {
    on: () => undefined,
    emit: (event) => {
      if (event === 'builder:created') throw new ConfigRead();
    },
  };

  try {
    await createBuilder(configPath, { configName: CONFIG_MODULE }, emitter);
  } catch (error) {
    if (!(error instanceof ConfigRead)) throw error;
  }
}

/** Where the user's Content Collections config is, and the project it belongs to. */
export interface ContentCollectionsSourceOptions {
  /** Path of the user's Content Collections config. */
  readonly configPath: string;
  /** Root the `PathLister` lists from: directories are reported relative to it. */
  readonly projectRoot: string;
  /** Limits of isolated MDX evaluation, forwarded from `figatellultimate.config.ts`. */
  readonly evaluation?: MdxEvaluation | undefined;
}

/**
 * Core's `ContentSource` port, backed by Content Collections.
 *
 * @param options - The config's path and the project's root.
 * @returns A source that gives each collection's directory, builds programmatically (synced with the listed paths
 *   in watch mode), maps Content Collections' error events to figatellultimate diagnostics, and streams the validated
 *   documents; it watches the collections and the config when asked to.
 * @throws {InvalidContentSourceError} When a collection is not wrapped with `withFigatellultimate` or lives outside the
 *   project: a broken configuration, not an outcome.
 *
 * @example
 * const source = createContentCollectionsSource({ configPath: 'content-collections.ts', projectRoot });
 * const assembly = await loadContent({ locales, collections, environment, paths, source });
 */
export function createContentCollectionsSource(options: ContentCollectionsSourceOptions): ContentSource {
  const configPath = resolve(options.projectRoot, options.configPath);
  const configDirectory = dirname(configPath);
  let builder: Awaited<ReturnType<typeof createBuilder>> | undefined;
  let directories: Readonly<Record<string, string>> | undefined;
  let collector: { diagnostics: FileErrorDiagnostic[] } | null = null;
  /** Each collection's own schema, and the body of each document of the last build: what `validate` needs. */
  let schemas = new Map<string, unknown>();
  /** The files each collection takes, by its patterns, as of the last config read. */
  let selections: ReadonlyMap<string, (sourcePath: string) => boolean> = new Map();
  /** What each collection's `exclude` leaves out. */
  let exclusions: ReadonlyMap<string, (sourcePath: string) => boolean> = new Map();
  let originalBodies = new Map<string, string>();
  /** Prepared MDX snapshots scoped to this source instance so concurrent/test sources never clobber each other. */
  const preparedCache = new Map<string, PreparedSnapshot>();
  /** What Content Collections holds after the last build; `undefined` until a build ran with listed paths. */
  let state: SyncState | undefined;
  /** Absolute paths the watcher reported since the last run, and whether the Content Collections config changed. */
  const changedPaths = new Set<string>();
  let configChanged = false;
  /** Moves each running watch to the current directories. */
  const followers = new Set<() => void>();

  /** Collection and collection-relative path of a file reported by Content Collections or the watcher (folders never hold one another: core refuses it). */
  const locate = (filePath: string): CollectionFile | undefined => {
    const absolute = isAbsolute(filePath) ? filePath : join(configDirectory, filePath);

    for (const [collection, directory] of Object.entries(directories ?? {})) {
      const inside = relative(join(options.projectRoot, directory), absolute);

      if (inside !== '..' && !inside.startsWith(`..${sep}`) && !isAbsolute(inside))
        return { collection, sourcePath: toPosix(inside) };
    }

    return undefined;
  };

  const absoluteOf = ({ collection, sourcePath }: CollectionFile): string =>
    join(options.projectRoot, ...(directories?.[collection] ?? '').split('/'), ...sourcePath.split('/'));

  /** The directories the config just evaluated in this session declares, from the project's root. */
  const declaredIn = (session: Session): Readonly<Record<string, string>> => {
    if (session.directories.size === 0) {
      throw new InvalidContentSourceError(
        'No collection is wrapped with withFigatellultimate() in the Content Collections config.',
      );
    }

    return Object.fromEntries(
      [...session.directories].map(([name, directory]) => {
        const projectRelative = relative(options.projectRoot, join(configDirectory, directory));

        if (projectRelative === '..' || projectRelative.startsWith(`..${sep}`) || isAbsolute(projectRelative)) {
          throw new InvalidContentSourceError(`Collection "${name}" lives outside the project root.`);
        }

        return [name, toPosix(projectRelative)];
      }),
    );
  };

  /** The directories the config declares, without reading their files. */
  const declaredDirectories = (): Promise<Readonly<Record<string, string>>> =>
    exclusive(async (session) => {
      await evaluateConfig(configPath);

      return declaredIn(session);
    });

  /** Creates the builder (a full scan of the disk) and its event mapping, inside the given session. */
  const open = async (session: Session): Promise<void> => {
    // The config about to be imported registers its compilers again.
    channel().compilers = [];
    // The scan about to start reads what was reported until now, never what is reported from here on.
    changedPaths.clear();

    const created = await createBuilder(configPath, { configName: CONFIG_MODULE });

    directories = declaredIn(session);
    schemas = new Map(session.schemas);
    selections = new Map(
      [...session.selections].map(([name, { include, exclude }]) => [name, readBy(include, exclude)]),
    );
    exclusions = new Map(
      [...session.selections].flatMap(([name, { exclude }]) =>
        exclude === undefined ? [] : [[name, excludedBy(exclude)]],
      ),
    );
    // No `transformer:validation-error`: the schemas defer their verdict (`withFigatellultimate`), every file is
    // delivered with its frontmatter as written, and validated by `validate` once completed.

    for (const event of ['collector:parse-error', 'collector:read-error'] as const) {
      created.on(event, ({ filePath, error }) => {
        const location = locate(filePath);

        if (collector === null || location === undefined) return;

        collector.diagnostics.push({
          code: 'unreadable-source',
          severity: 'error',
          ...location,
          data: { message: withoutRoot(options.projectRoot, error.message) },
          suggestions: [],
        });
      });
    }

    builder = created;
    // A fresh builder has scanned the disk itself: nothing to reconcile until its first build, but what changes after.
    state = undefined;
  };

  const prepare = (): Promise<void> =>
    exclusive(async (session) => {
      if (builder === undefined) await open(session);
    });

  /** Reads a changed config before its directories are listed: the listing and the build then agree on them. */
  const refresh = async (): Promise<void> => {
    await exclusive(async (session) => {
      if (builder !== undefined && !configChanged) return;

      // Before awaiting, so that a change arriving meanwhile is kept for the next run.
      configChanged = false;

      try {
        await open(session);
      } catch (error) {
        configChanged = true;

        throw error;
      }
    });

    for (const follow of followers) follow();
  };

  /**
   * Brings Content Collections in line with the disk before a build, one operation at a time: watcher reports
   * are applied from the disk's state, and the listing catches the events a watcher missed. Bulk changes rescan.
   */
  const reconcile = async (session: Session, listed: Readonly<Record<string, readonly string[]>>): Promise<void> => {
    const pendingPaths = new Set(changedPaths);

    // Drain before awaiting so watcher events arriving during open/sync are kept for the next run.
    changedPaths.clear();

    try {
      const located = [...pendingPaths].map(locate).filter((file) => file !== undefined);
      const rootChanged = located.some((file) => file.sourcePath === '');
      const changed = located.filter((file) => file.sourcePath !== '');

      if (builder === undefined || (state === undefined && located.length === 0)) return;

      // Before its first build, what a builder holds is not known: a change reported since its scan asks for another.
      const plan =
        rootChanged || state === undefined
          ? ({ kind: 'rescan' } as const)
          : planSync({ ...state, listed, changed, threshold: RESCAN_THRESHOLD });

      if (plan.kind === 'rescan') {
        await open(session);

        return;
      }

      for (const operation of plan.operations) await builder.sync(operation.modification, absoluteOf(operation));

      // A folder whose listing failed was left as it was: what changed in it waits for the run that lists it.
      for (const file of changed) if (!Object.hasOwn(listed, file.collection)) changedPaths.add(absoluteOf(file));
    } catch (error) {
      for (const path of pendingPaths) changedPaths.add(path);

      // A failed mid-way sync may have partially mutated `builder`; force a clean rescan next run.
      configChanged = true;

      throw error;
    }
  };

  return {
    evaluation: options.evaluation,

    async directories({ alone = false } = {}) {
      // A builder already there has read the content: its directories cost nothing more.
      if (alone && builder === undefined) return declaredDirectories();

      await refresh();

      return directories ?? {};
    },

    reads: (collection, sourcePath) => selections.get(collection)?.(sourcePath) ?? true,

    excludes: (collection, sourcePath) => exclusions.get(collection)?.(sourcePath) ?? false,

    async *documents(documentOptions) {
      await prepare();

      // Content Collections cannot interrupt a build: the signal is only checked before starting one.
      // Content Collections 0.15 hands every document of a collection at once (`onSuccess`): this adapter streams
      // what it receives; the memory gain is on figatellultimate's side.
      const { documents, diagnostics } = await exclusive(async (session) => {
        const complete = prepareDocuments(session, preparedCache, documentOptions?.evaluation ?? options.evaluation);

        session.complete = documentOptions?.complete ?? null;
        session.workers = {
          workers: documentOptions?.workers,
          configModule: join(configDirectory, '.content-collections', 'cache', CONFIG_MODULE),
        };
        documentOptions?.signal?.throwIfAborted();
        const listed = documentOptions?.paths;
        const collected: { diagnostics: FileErrorDiagnostic[] } = { diagnostics: [] };

        collector = collected;

        try {
          if (listed !== undefined) await reconcile(session, listed);

          // From the build alone: reconciling runs the transforms of files it is still bringing up to date.
          session.fail = (collection, sourcePath, message) => {
            collected.diagnostics.push({
              code: 'unreadable-source',
              severity: 'error',
              collection,
              sourcePath,
              data: { message: withoutRoot(options.projectRoot, message) },
              suggestions: [],
            });
          };

          session.linesBefore = (collection, sourcePath, body) =>
            linesBefore(
              join(options.projectRoot, directories?.[collection] ?? '', sourcePath),
              preparedCache.get(bodyId(collection, sourcePath))?.original ?? body,
            );

          await builder?.build();
        } finally {
          collector = null;
        }

        const { documents, originals, diagnostics } = complete();

        // Record what Content Collections now holds before honoring abort: `reconcile` and `builder.build()`
        // already mutated the builder in memory, so leaving `state` stale would replay a delete on the next run.
        if (listed !== undefined) state = stateAfterBuild(state, listed, documents);

        originalBodies = originals;
        documentOptions?.signal?.throwIfAborted();

        return {
          documents,
          diagnostics: [...collected.diagnostics, ...diagnostics],
        };
      });

      for (const diagnostic of diagnostics) yield { kind: 'diagnostic', diagnostic } as const;

      for (const document of documents) yield { kind: 'document', document } as const;
    },

    async watch(onChange) {
      // Its directories first, and the scan last, once they are watched: a file saved while it runs is reported.
      if (builder === undefined) directories = await declaredDirectories();

      let active = true;

      const rootsOf = (): string[] =>
        Object.values(directories ?? {}).map((directory) => join(options.projectRoot, ...directory.split('/')));

      // figatellultimate's own watcher: Content Collections' one rebuilds concurrently on every event and can
      // lose or duplicate files, and its per-folder handles lock folder renames on Windows; changes are applied by
      // the next run instead.
      const start = (roots: readonly string[]): ReturnType<typeof watchFiles> =>
        watchFiles(roots, [configPath], (path) => {
          if (!active) return;

          if (path === configPath) configChanged = true;
          else changedPaths.add(path);

          onChange();
        });

      let watched = watchedKey(rootsOf());
      let watcher = start(rootsOf());

      const follow = (): void => {
        const key = watchedKey(rootsOf());

        if (key === watched) return;

        // The new watchers first: no change is missed in between.
        const previous = watcher;

        watched = key;
        watcher = start(rootsOf());
        previous.close();
      };

      const stop = (): void => {
        active = false;
        followers.delete(follow);
        watcher.close();
      };

      followers.add(follow);

      try {
        await prepare();
      } catch (error) {
        stop();

        throw error;
      }

      // The scan read the config again: saved in between, it may declare other directories.
      follow();

      return {
        stop: () => {
          stop();

          return Promise.resolve();
        },
      };
    },

    async validate(collection, sourcePath, frontmatter) {
      const schema = schemas.get(collection);
      const wrapped = { schema };

      if (!hasStandardSchema(wrapped)) {
        throw new InvalidContentSourceError(`Collection "${collection}" has no Standard Schema to validate with.`);
      }

      // The body is part of what the schema validates (`content`), never of what figatellultimate reads.
      const raw = { ...frontmatter, content: originalBodies.get(bodyId(collection, sourcePath)) ?? '' };
      const result = await wrapped.schema['~standard'].validate(raw);

      if (result.issues === undefined && 'value' in result && isRecord(result.value)) {
        const validated = Object.fromEntries(Object.entries(result.value).filter(([field]) => field !== 'content'));

        return ok(validated);
      }

      const [first, ...more] = diagnosticsFromIssues(collection, sourcePath, raw, result.issues ?? []);

      return first === undefined
        ? err({
            code: 'invalid-frontmatter',
            severity: 'error',
            collection,
            sourcePath,
            data: { message: 'the schema rejects the frontmatter' },
            suggestions: [],
          } as const)
        : err(first, ...more);
    },

    typeSource(collection, fromDirectory) {
      if (directories?.[collection] === undefined) return undefined;

      let specifier = toPosix(relative(fromDirectory, configPath));

      if (!specifier.startsWith('.')) specifier = `./${specifier}`;

      return {
        imports: [
          { moduleSpecifier: '@content-collections/core', namedImports: ['GetTypeByName'] },
          { moduleSpecifier: specifier, defaultImport: 'contentCollectionsConfig' },
        ],
        // Type level only: no runtime coupling to Content Collections' generated output.
        type: `Omit<GetTypeByName<typeof contentCollectionsConfig, ${JSON.stringify(collection)}>, '_meta' | 'content'>`,
      };
    },
  };
}
