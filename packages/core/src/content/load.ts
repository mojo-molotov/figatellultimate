/**
 * Loading the content through the ports: list, analyze, join, then the checks that need every entry (term page
 * collisions, canonicals, and the routes when the app splits them).
 *
 * Architecture:
 *     PathLister.list ──> paths ──> analyze (structure, in memory)
 *     ContentSource.documents({ paths }) ──> documents, one by one ──> joinEntry ──> kept entries (streamed)
 *                                                                                └─> summary: diagnostics, exclusions
 *
 * Key design decisions:
 *     - figatellultimate drives: it lists paths and analyzes every file's structure itself, so a file whose frontmatter
 *       fails validation still gets its structural diagnostics.
 *     - Paths and descriptors in memory, documents streamed.
 *     - Collections read folders side by side: one inside another's is refused before anything is read, since each of
 *       its files would have two addresses. A rule saying which collection owns a file would have to be repeated in the
 *       listing, the watch, the migration and the redirects, for what two folders already do.
 *     - A file the source's `exclude` leaves out is forgotten as soon as it is listed. One that no pattern takes is
 *       still an error: a forgotten pattern must not make pages vanish.
 *     - A translation completing its frontmatter from another version (`inherit.ts`) is completed by the source, with
 *       the function core hands it, before the source's transforms: a value derived from an inherited field is right.
 *       A source that does not complete it delivers it as written: it waits for every document, then is validated
 *       again by the source. Only those are held, with every version's frontmatter as written (small).
 *
 * Invariant (`load.test.ts`): core never depends on the delegated tool, tested against fake ports.
 */
import { analyze, type Analysis, type SourceInput } from '../paths/analyze.js';
import {
  compareExcluded,
  contentReferenceDiagnostics,
  idOf,
  joinEntry,
  missingDocument,
  orderedEntryOf,
  resolveTaxonomies,
  type Assembly,
  type Entry,
  type OrderedEntry,
} from './assemble.js';
import type { Collection } from '../declarations/collection.js';
import { compareDiagnostics, diagnostic, type Diagnostic } from '../shared/diagnostics.js';
import type { Locales } from '../declarations/locales.js';
import type { EntryDescriptor } from '../paths/descriptor.js';
import type {
  AbortSignalLike,
  CompleteWritten,
  ContentSource,
  Environment,
  PathLister,
  SourceDocument,
} from './ports.js';
import type { Taxonomy } from '../declarations/taxonomy.js';
import { createUrlBuilder, type UrlBuilder } from '../paths/url.js';
import { INHERIT_FIELD } from '../shared/inherit-field.js';
import { err, ok, type Result } from '../shared/result.js';
import { folderPagesOf } from '../paths/folders.js';
import { canonicalDiagnostics } from './canonical.js';
import { routeShadowings } from './routes.js';
import { termPageCollisions, termPagesOf } from './term-pages.js';
import { extensionMismatches, fileExtension, isContentFile, strippedFields, unwrittenFields } from './declared.js';
import { createError, createTypeError, FigatellultimateError } from '../shared/errors.js';
import { completeFrontmatter, type WrittenVersion } from './inherit.js';

/** Thrown when figatellultimate's collections and the delegated tool's do not match (invalid configuration). */
export class InvalidContentSourceError extends FigatellultimateError {
  override readonly name = 'InvalidContentSourceError';

  constructor(message: string, options?: ErrorOptions) {
    super('invalid-content-source', message, options);
  }
}

/**
 * What loading the content needs: the declarations, the environment, the ports, and an abort signal.
 *
 */
export interface LoadContentInput {
  readonly locales: Locales;
  readonly collections: Readonly<Record<string, Collection>>;
  readonly taxonomies?: Readonly<Record<string, Taxonomy>>;
  readonly environment: Environment;
  readonly urls?: UrlBuilder;
  /** The extensions of a content file (`extensions` of the config); default `.mdx`. */
  readonly extensions?: readonly string[] | undefined;
  readonly paths: PathLister;
  readonly source: ContentSource;
  /** Whether the app has a route per base (`splitRoutes` of the config): every page is then checked to be served. */
  readonly splitRoutes?: boolean | undefined;
  /** Cancels the run at its next checkpoint (after listing, between documents): watch mode supersedes stale runs. */
  readonly signal?: AbortSignalLike | undefined;
  /** Worker threads compiling the pages, 0 for none; the source chooses when left out. */
  readonly workers?: number | undefined;
}

/** One item of `streamContent`: each kept entry as soon as it is valid, then a final summary. */
export type ContentEvent =
  | { readonly kind: 'entry'; readonly entry: Entry }
  | {
      readonly kind: 'summary';
      readonly analysis: Analysis;
      readonly diagnostics: Assembly['diagnostics'];
      readonly excluded: Assembly['excluded'];
    };

function checkSameCollections(declared: readonly string[], delegated: readonly string[]): void {
  const onlyDeclared = declared.filter((name) => !delegated.includes(name));
  const onlyDelegated = delegated.filter((name) => !declared.includes(name));

  if (onlyDeclared.length > 0 || onlyDelegated.length > 0) {
    throw new InvalidContentSourceError(
      `Collections must be declared on both sides. Only in figatellultimate: ${onlyDeclared.join(', ') || '-'}; ` +
        `only in the content source: ${onlyDelegated.join(', ') || '-'}.`,
    );
  }
}

/** The collections whose folder is another's, or is inside it: each named once, with the closest folder around it. */
function nestedDirectories(directories: Readonly<Record<string, string>>): Diagnostic[] {
  const folders = Object.entries(directories);
  const within = (path: string, folder: string): boolean => folder === '' || `${path}/`.startsWith(`${folder}/`);

  return folders.flatMap(([collection, directory], index) => {
    const around = folders
      .filter(
        ([, folder], other) => other !== index && within(directory, folder) && (folder !== directory || other < index),
      )
      .sort(([, a], [, b]) => b.length - a.length)[0];

    if (around === undefined) return [];

    const [other, otherDirectory] = around;

    return diagnostic({
      code: 'nested-directories',
      severity: 'error',
      collection,
      sourcePath: null,
      data: { directory, other, otherDirectory },
      suggestions: [],
    });
  });
}

/** Lists every collection's paths through the port (paths stay in memory: global checks need them all). */
async function listSources(input: LoadContentInput): Promise<{
  sources: SourceInput[];
  /** Listed paths of the collections whose listing succeeded only. */
  listed: Record<string, readonly string[]>;
  diagnostics: Diagnostic[];
  /** Whether the folders cannot be read as they are declared: nothing was listed, and nothing else is worth saying. */
  nested: boolean;
}> {
  const { collections, paths, source, signal } = input;
  const directories = await source.directories();

  checkSameCollections(Object.keys(collections), Object.keys(directories));
  const diagnostics: Diagnostic[] = nestedDirectories(directories);

  if (diagnostics.length > 0) return { sources: [], listed: {}, diagnostics, nested: true };

  const listedPaths: Record<string, readonly string[]> = {};

  const listed = await Promise.all(
    Object.entries(directories).map(async ([collection, directory]) => {
      const result = await paths.list(directory, { signal });

      if (result.ok) {
        const files = result.value.filter((sourcePath) => source.excludes?.(collection, sourcePath) !== true);

        listedPaths[collection] = files;

        return files.map((sourcePath): SourceInput => ({ collection, sourcePath }));
      }

      diagnostics.push(
        diagnostic({
          code: 'cannot-list-directory',
          severity: 'error',
          collection,
          sourcePath: null,
          data: { directory, reason: result.errors[0].reason },
          suggestions: [],
        }),
      );

      return [];
    }),
  );

  // Checkpoint after listing, before the delegated tool's (uninterruptible) build.
  signal?.throwIfAborted();

  return { sources: listed.flat(), listed: listedPaths, diagnostics, nested: false };
}

/**
 * Loads the content as a stream.
 *
 * @param input - The locales, collections, taxonomies, environment, URL strategy, ports and abort signal.
 * @returns Each kept entry as soon as it is valid, then a summary with every diagnostic: paths listed and analyzed
 *   in memory (the global checks need them all), documents joined one by one, so that heavy data is never held all
 *   at once. Aborting rejects with the signal's reason.
 * @throws {InvalidContentSourceError} When figatellultimate's collections and the delegated tool's do not match.
 *
 * @example
 * for await (const event of streamContent(input)) if (event.kind === 'entry') write(event.entry);
 */
export async function* streamContent(input: LoadContentInput): AsyncGenerator<ContentEvent, void, undefined> {
  const { locales, collections, source, signal, environment } = input;
  const taxonomies = input.taxonomies ?? {};

  resolveTaxonomies(collections, taxonomies);

  const listing = await listSources(input);

  const analysis = analyze({
    locales,
    collections,
    sources: listing.sources,
    urls: input.urls,
    extensions: input.extensions,
  });

  if (listing.nested) {
    yield Object.freeze({
      kind: 'summary',
      analysis,
      diagnostics: Object.freeze(listing.diagnostics.sort(compareDiagnostics)),
      excluded: Object.freeze([]),
    });

    return;
  }

  const descriptors = new Map<string, EntryDescriptor>(analysis.entries.map((d) => [idOf(d), d]));

  const diagnostics: Diagnostic[] = [...listing.diagnostics, ...analysis.diagnostics];
  const excluded: { entry: SourceInput; reason: 'draft' | 'test-content' | 'scheduled' }[] = [];
  const seen = new Set<string>();
  const failedInSource = new Set<string>();
  // Every version's frontmatter as written, by collection, key and locale; the documents waiting for them.
  const versions = new Map<string, WrittenVersion>();
  const waiting: { descriptor: EntryDescriptor; document: SourceDocument }[] = [];
  const versionId = (collection: string, key: string, locale: string): string => `${collection}\0${key}\0${locale}`;
  // What term pages and ordered-taxonomy checks need of the kept entries: never their full data or body.
  const kept: OrderedEntry[] = [];
  // Per collection, the fields its files write or their schema fills in, those its valid files write, and those its
  // documents have once the schema has read them: names only.
  const namesOf = () => new Map(Object.keys(collections).map((name) => [name, new Set<string>()] as const));
  const [fields, writtenFields, readFields] = [namesOf(), namesOf(), namesOf()];

  /** A join's outcome recorded: the entry kept (and returned), excluded, or its errors reported. */
  const settle = (outcome: ReturnType<typeof joinEntry>, document: SourceDocument): Entry | undefined => {
    if (outcome.kind === 'entry') {
      kept.push(orderedEntryOf(outcome.entry, collections, taxonomies));
      diagnostics.push(...outcome.warnings);

      return outcome.entry;
    }

    if (outcome.kind === 'excluded') {
      excluded.push({
        entry: { collection: document.collection, sourcePath: document.sourcePath },
        reason: outcome.reason,
      });
    } else diagnostics.push(...outcome.errors);

    return undefined;
  };

  const complete = completeWritten(input, analysis.entries);

  for await (const event of source.documents({
    signal,
    paths: listing.listed,
    evaluation: source.evaluation,
    complete,
    workers: input.workers,
  })) {
    // Checkpoint between documents: the only place where cancelling saves real work.
    signal?.throwIfAborted();

    if (event.kind === 'diagnostic') {
      const { diagnostic: found } = event;

      diagnostics.push(found);

      if (found.severity === 'error' && found.sourcePath !== null) {
        failedInSource.add(idOf({ collection: found.collection, sourcePath: found.sourcePath }));
      }

      continue;
    }

    const { document } = event;
    const id = idOf(document);

    if (seen.has(id))
      throw createTypeError(
        'duplicate-document',
        `streamContent: duplicated document "${document.sourcePath}". Emit each document once per collection.`,
      );

    seen.add(id);
    const descriptor = descriptors.get(id);
    const collection = collections[document.collection];

    for (const field of Object.keys(document.data)) {
      fields.get(document.collection)?.add(field);
      readFields.get(document.collection)?.add(field);
    }

    for (const field of Object.keys(document.written?.frontmatter ?? {})) {
      fields.get(document.collection)?.add(field);

      if (document.written?.valid === true) writtenFields.get(document.collection)?.add(field);
    }

    // A document without a valid structure is dropped: its structural diagnostics are already reported, and its
    // frontmatter's too when the schema rejects it as written (nothing to complete it from without a place).
    if (descriptor === undefined || collection === undefined) {
      if (document.written?.valid === false && source.validate !== undefined) {
        const validated = await source.validate(document.collection, document.sourcePath, document.written.frontmatter);

        if (!validated.ok) diagnostics.push(...validated.errors);
      }

      continue;
    }

    const { written } = document;

    if (written !== undefined) {
      versions.set(versionId(descriptor.collection, descriptor.key, descriptor.locale), {
        descriptor,
        frontmatter: written.frontmatter,
      });

      if (
        written.completed !== true &&
        (!written.valid || inherits(descriptor, written.frontmatter, collection, locales.default))
      ) {
        waiting.push({ descriptor, document });

        continue;
      }
    }

    const entry = settle(
      joinEntry(descriptor, document, collection, taxonomies, environment, locales.default),
      document,
    );

    if (entry !== undefined) yield { kind: 'entry', entry };
  }

  for (const { descriptor, document } of waiting) {
    signal?.throwIfAborted();
    const collection = collections[descriptor.collection];

    if (collection === undefined) continue;

    const completed = await completeDocument(input, descriptor, document, collection, (locale) =>
      versions.get(versionId(descriptor.collection, descriptor.key, locale)),
    );

    if (!completed.ok) {
      diagnostics.push(...completed.errors);

      continue;
    }

    const entry = settle(
      joinEntry(descriptor, completed.value, collection, taxonomies, environment, locales.default),
      document,
    );

    if (entry !== undefined) yield { kind: 'entry', entry };
  }

  // Without `reads`, every file counts as taken: only a document delivered shows an extension the config ignores.
  const selects = (file: SourceInput): boolean =>
    seen.has(idOf(file)) || (source.reads?.(file.collection, file.sourcePath) ?? isContentFile(file, input.extensions));

  const mismatches = extensionMismatches({ sources: listing.sources, extensions: input.extensions, selects });

  diagnostics.push(...mismatches);

  const unread = new Set(
    mismatches
      .filter(({ data }) => data.missingFrom === 'source')
      .map(({ collection, data }) => `${collection}\0${data.extension}`),
  );

  for (const descriptor of analysis.entries) {
    const id = idOf(descriptor);

    if (seen.has(id) || failedInSource.has(id)) continue;

    if (unread.has(`${descriptor.collection}\0${fileExtension(descriptor.sourcePath)}`)) continue;

    diagnostics.push(missingDocument(descriptor, selects(descriptor)));
  }

  diagnostics.push(...unwrittenFields(collections, taxonomies, fields));
  diagnostics.push(...strippedFields(collections, taxonomies, writtenFields, readFields));

  diagnostics.push(...contentReferenceDiagnostics(collections, taxonomies, kept, analysis.entries));
  diagnostics.push(...pagesDiagnostics(input, taxonomies, kept));

  yield Object.freeze({
    kind: 'summary',
    analysis,
    diagnostics: Object.freeze(diagnostics.sort(compareDiagnostics)),
    excluded: Object.freeze(excluded.sort(compareExcluded)),
  });
}

/**
 * Loads the content.
 *
 * @param input - As `streamContent`'s.
 * @returns The assembly: the kept entries in descriptor order (whatever the source's), the structure of every valid
 *   path, the excluded entries and every diagnostic.
 * @throws {InvalidContentSourceError} When figatellultimate's collections and the delegated tool's do not match.
 *
 * @example
 * const assembly = await loadContent({ locales, collections, taxonomies, environment, paths, source });
 */
export async function loadContent(input: LoadContentInput): Promise<Assembly> {
  const entries: Entry[] = [];
  let summary: Extract<ContentEvent, { kind: 'summary' }> | undefined;

  for await (const event of streamContent(input)) {
    if (event.kind === 'entry') entries.push(event.entry);
    else summary = event;
  }

  // `streamContent` always ends with its summary; an absent one would be a broken invariant of this module.
  if (summary === undefined)
    throw createError(
      'invalid-content-source',
      'streamContent ended without a summary: ensure the content source finishes streaming cleanly.',
    );

  const order = new Map(summary.analysis.entries.map((descriptor, index) => [idOf(descriptor), index]));
  const rank = (entry: Entry): number => order.get(idOf(entry.descriptor)) ?? 0;

  return Object.freeze({
    entries: Object.freeze(entries.sort((a, b) => rank(a) - rank(b))),
    diagnostics: summary.diagnostics,
    excluded: summary.excluded,
    structure: summary.analysis.entries,
  });
}

/**
 * The checks of every mounted page, among the kept entries: term pages colliding with an entry or a folder page,
 * canonicals naming a page, and, when the app splits its routes, a page another route's prefix takes.
 */
function pagesDiagnostics(
  input: LoadContentInput,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  kept: readonly OrderedEntry[],
): Diagnostic[] {
  const { locales, collections } = input;
  const urls = input.urls ?? createUrlBuilder(locales);
  const terms = termPagesOf({ locales, collections, taxonomies, urls, entries: kept });
  const split = input.splitRoutes === true;

  if (terms.length === 0 && !split && kept.every((entry) => entry.canonical === undefined)) return [];

  const entries = kept.map((entry) => entry.descriptor);
  const folders = folderPagesOf({ locales, collections, urls, entries });

  return [
    ...termPageCollisions(terms, kept, folders, urls),
    ...canonicalDiagnostics({ collections, entries: kept, folders, terms, urls }),
    ...(split ? routeShadowings({ collections, taxonomies, entries, folders, terms, urls }) : []),
  ];
}

/** Whether a version takes fields from another one: an `inherit:` marker, or a shared field it leaves out. */
const inherits = (
  descriptor: EntryDescriptor,
  frontmatter: Readonly<Record<string, unknown>>,
  collection: Collection,
  defaultLocale: string,
): boolean =>
  Object.hasOwn(frontmatter, INHERIT_FIELD) ||
  (descriptor.locale !== defaultLocale && collection.shared.some((field) => !Object.hasOwn(frontmatter, field)));

/** The completion handed to the source: a file's frontmatter, completed from the files of its entry's other versions. */
function completeWritten(input: LoadContentInput, entries: readonly EntryDescriptor[]): CompleteWritten {
  const { collections, locales } = input;
  const descriptors = new Map(entries.map((descriptor) => [idOf(descriptor), descriptor]));
  const versionId = (collection: string, key: string, locale: string): string => `${collection}\0${key}\0${locale}`;
  const versions = new Map(entries.map((d) => [versionId(d.collection, d.key, d.locale), d]));

  return (file, writtenOf) => {
    const descriptor = descriptors.get(idOf(file));
    const collection = collections[file.collection];

    if (descriptor === undefined || collection === undefined) return undefined;

    if (!inherits(descriptor, file.frontmatter, collection, locales.default)) return undefined;

    const completed = completeFrontmatter(
      { descriptor, frontmatter: file.frontmatter },
      collection,
      locales,
      (locale) => {
        const version = versions.get(versionId(descriptor.collection, descriptor.key, locale));
        const frontmatter = version === undefined ? undefined : writtenOf(version.sourcePath);

        return version === undefined || frontmatter === undefined ? undefined : { descriptor: version, frontmatter };
      },
    );

    return completed.ok && completed.value.changed ? completed.value.frontmatter : undefined;
  };
}

/**
 * A waiting document, its frontmatter completed from the other versions and validated by the source: its data is
 * the validated frontmatter over what the source's transform added (fields the file does not write).
 */
async function completeDocument(
  input: LoadContentInput,
  descriptor: EntryDescriptor,
  document: SourceDocument,
  collection: Collection,
  versionOf: (locale: string) => WrittenVersion | undefined,
): Promise<Result<SourceDocument, Diagnostic>> {
  const written = document.written?.frontmatter ?? {};
  const completed = completeFrontmatter({ descriptor, frontmatter: written }, collection, input.locales, versionOf);

  if (!completed.ok) return completed;

  const { frontmatter, changed, unresolvedShared } = completed.value;

  // Unchanged and valid as written: nothing to validate again (an invalid one never is unchanged here).
  if (!changed && document.written?.valid === true) return ok(document);

  if (input.source.validate === undefined) {
    throw new InvalidContentSourceError(
      'The content source delivers frontmatter to complete (`written`) but cannot validate it (`validate`).',
    );
  }

  const validated = await input.source.validate(document.collection, document.sourcePath, frontmatter);

  if (!validated.ok) {
    const errors = validated.errors.map((error): Diagnostic =>
      error.code === 'missing-frontmatter-field' && unresolvedShared.includes(error.data.field)
        ? diagnostic({
            ...error,
            code: 'missing-shared-field',
            data: { field: error.data.field, locale: input.locales.default, key: descriptor.key },
          })
        : error,
    );

    return err(errors[0] ?? validated.errors[0], ...errors.slice(1));
  }

  const merged: Record<string, unknown> = { ...document.data };

  if (Object.hasOwn(written, INHERIT_FIELD) && !Object.hasOwn(validated.value, INHERIT_FIELD))
    Reflect.deleteProperty(merged, INHERIT_FIELD);

  for (const [field, value] of Object.entries(validated.value)) {
    const preservedFromTransform =
      document.written?.valid === true &&
      Object.hasOwn(written, field) &&
      Object.is(frontmatter[field], written[field]) &&
      Object.hasOwn(document.data, field);

    const addedByTransform =
      value === undefined && !Object.hasOwn(frontmatter, field) && Object.hasOwn(document.data, field);

    if (!preservedFromTransform && !addedByTransform) merged[field] = value;
  }

  return ok({ ...document, data: Object.freeze(merged) });
}
