/**
 * The ports: what core needs from the outside, as interfaces; adapters implement them (`@figatellultimate/fs-node`,
 * `@figatellultimate/content-collections`).
 *
 *     PathLister     lists a content folder's files, as POSIX paths
 *     ContentSource  the delegated content pipeline: documents validated by the user's schema, its diagnostics, its
 * watch
 *     Environment    whether drafts and test content are kept, injected, never read from `process`
 *
 * Key design decision: core does no I/O and knows no tool; the delegated tool stays replaceable behind
 * `ContentSource`, and core needs neither DOM nor Node types (`AbortSignalLike`).
 */
import type { Diagnostic, FileErrorDiagnostic } from '../shared/diagnostics.js';
import type { Result } from '../shared/result.js';

/**
 * The part of `AbortSignal` core relies on. Core targets ES2022 without DOM or Node types, and any real
 * `AbortSignal` satisfies this interface.
 */
export interface AbortSignalLike {
  readonly aborted: boolean;
  throwIfAborted(): void;
}

/** Why a directory could not be listed (the caller turns it into a `cannot-list-directory` diagnostic). */
export interface ListError {
  readonly reason: string;
}

/** Port: lists the files of a directory, recursively, as POSIX paths relative to it. */
export interface PathLister {
  list(
    directory: string,
    options?: { readonly signal?: AbortSignalLike | undefined },
  ): Promise<Result<readonly string[], ListError>>;
}

/** A document delivered by the delegated tool, already validated by the user's schema. */
export interface SourceDocument {
  readonly collection: string;
  /** Collection-relative POSIX path: the join key with figatellultimate's descriptors. */
  readonly sourcePath: string;
  /** Validated (and possibly transformed) frontmatter; figatellultimate only reads the fields it is told about. */
  readonly data: Readonly<Record<string, unknown>>;
  readonly body: string;
  /**
   * The frontmatter as written, for a translation to complete it from another version (`content/inherit.ts`), and
   * whether it passed the schema as is: when not, `data` is unvalidated and core validates the completed frontmatter
   * (`ContentSource.validate`) before reading it. Absent: the source validated `data` and inherits nothing.
   */
  readonly written?:
    | {
        readonly frontmatter: Readonly<Record<string, unknown>>;
        readonly valid: boolean;
        /** Whether the source completed (`CompleteWritten`) and validated it before its transform: `data` is final. */
        readonly completed?: boolean | undefined;
      }
    | undefined;
}

/**
 * Completes a file's frontmatter from the other versions of its entry, for a source running transforms: they then
 * read what the entry publishes.
 *
 * @param file - The file, and the frontmatter it writes.
 * @param writtenOf - The frontmatter another file of the collection writes, by its collection-relative path.
 * @returns The completed frontmatter, still to validate; `undefined` when the file takes nothing from another version,
 *   or when its `inherit:` is broken (core reports it).
 */
export type CompleteWritten = (
  file: {
    readonly collection: string;
    readonly sourcePath: string;
    readonly frontmatter: Readonly<Record<string, unknown>>;
  },
  writtenOf: (sourcePath: string) => Readonly<Record<string, unknown>> | undefined,
) => Readonly<Record<string, unknown>> | undefined;

/** One item of the delegated tool's stream: a document, or a diagnostic about a file. */
export type SourceEvent =
  | { readonly kind: 'document'; readonly document: SourceDocument }
  | { readonly kind: 'diagnostic'; readonly diagnostic: Diagnostic };

/** A type-only import needed by a `TypeSource`; the specifier is relative to the generated file. */
export interface TypeImport {
  readonly moduleSpecifier: string;
  readonly defaultImport?: string | undefined;
  readonly namedImports?: readonly string[] | undefined;
}

/** How generated types refer to a collection's data type, at type level only ("Data types"). */
export interface TypeSource {
  /** Type-only imports, structured (the codegen builds them as declarations). */
  readonly imports: readonly TypeImport[];
  /** A type expression for the collection's data (frontmatter, without the tool's own fields). */
  readonly type: string;
}

/** Limits applied to each isolated JavaScript expression evaluated from MDX. */
export interface MdxEvaluation {
  /** Maximum execution time per expression, in milliseconds, extended when a loaded machine kept it waiting. Default: 100. */
  readonly timeoutMs?: number | undefined;
  /** Maximum memory used by an isolate, in MiB. Default: 32; V8 minimum: 8. */
  readonly memoryLimitMb?: number | undefined;
}

/** Port: the delegated content pipeline. Its errors come back as figatellultimate diagnostics. */
export interface ContentSource {
  /** Limits of isolated JavaScript evaluation for this source. Defaults to 100 ms and 32 MiB per expression. */
  readonly evaluation?: MdxEvaluation | undefined;
  /** Project-relative POSIX directory of each collection: the single declaration of where files live. */
  directories(options?: {
    /** Nothing else is asked of the source: it may spare what only its documents need, such as reading the files. */
    readonly alone?: boolean | undefined;
  }): Promise<Readonly<Record<string, string>>>;
  /**
   * Optional: whether the source's own selection (its patterns) takes a file, by its collection-relative path. Core
   * then tells a file left out by the configuration from a file the source could not read.
   */
  reads?(collection: string, sourcePath: string): boolean;
  /**
   * Optional: whether the source's configuration leaves a file out on purpose (its `exclude`), by its
   * collection-relative path. Core then forgets the file: no page, no address, no diagnostic.
   */
  excludes?(collection: string, sourcePath: string): boolean;
  /**
   * Documents and diagnostics, as a stream. `paths` is what figatellultimate just listed on disk, per collection
   * (collection-relative POSIX paths; a collection whose listing failed is absent): a stateful source reconciles
   * with it before delivering, so that a missed watcher event cannot leave it out of date.
   */
  documents(options?: {
    readonly signal?: AbortSignalLike | undefined;
    readonly paths?: Readonly<Record<string, readonly string[]>> | undefined;
    /** Limits forwarded from the project configuration to the delegated MDX validator. */
    readonly evaluation?: MdxEvaluation | undefined;
    /** Completes a translation's frontmatter; a source without transforms may ignore it, core completes it then. */
    readonly complete?: CompleteWritten | undefined;
    /**
     * How many worker threads may compile the pages, 0 for none. Left out, the source chooses; one that compiles in
     * its own thread ignores it. The documents are the same either way.
     */
    readonly workers?: number | undefined;
  }): AsyncIterable<SourceEvent>;
  /**
   * Validates a frontmatter by its collection's schema: required when documents carry `written`, for the
   * frontmatter a translation completed from another version.
   *
   * @returns The validated (and possibly transformed) frontmatter, or one diagnostic per schema issue.
   */
  validate?(
    collection: string,
    sourcePath: string,
    frontmatter: Readonly<Record<string, unknown>>,
  ): Promise<Result<Readonly<Record<string, unknown>>, FileErrorDiagnostic>>;
  /** Optional: calls `onChange` after each content change, until stopped. */
  watch?(onChange: () => void): Promise<{ stop(): Promise<void> }>;
  /**
   * Optional: the data type of a collection, for generated types. `fromDirectory` is the absolute directory of the
   * generated file, so that import specifiers can be made relative (no absolute path in generated code).
   */
  typeSource?(collection: string, fromDirectory: string): TypeSource | undefined;
}

/** Injected environment: never read from `process`. */
export interface Environment {
  readonly drafts: 'include' | 'exclude';
  readonly testContent: 'include' | 'exclude';
  /** When `'exclude'` and `now` is provided, entries whose `publishedTime` is after `now` are excluded. */
  readonly scheduled?: 'include' | 'exclude' | undefined;
  /** Build instant in UTC milliseconds used to evaluate scheduled entries; never read from `Date.now()` in core. */
  readonly now?: number | undefined;
}
