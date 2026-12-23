/**
 * One run: the content (paths listed, structure analyzed, documents joined, local images found on disk, links to the
 * site's pages followed, its redirects), the messages, then the code generation and the atomic writes when everything
 * is valid; with `unused`, the app's messages no code uses, as warnings.
 *
 * Key design decision: the unused messages are read from the app's types, which import `.figatellultimate/`. `build`
 * reads them after writing. `check` writes nothing, so it reads them only when the output on disk is what this run
 * would write, and otherwise says it skipped: stale types would report keys the app does use. The scan starts with the
 * run, on a thread, when the app changed (`usage-ahead.ts`); its result counts only if the run leaves the output alone.
 *
 * Invariants, checked by `e2e.test.ts` and `unused-e2e.test.ts`:
 *     - A run with errors, or an aborted run, writes nothing.
 *     - A second run without changes rewrites nothing, and the output holds no absolute path.
 */
import { readFile } from 'node:fs/promises';
import { join, posix, relative } from 'node:path';

import { emit, type ReadingMemo } from '@figatellultimate/codegen';
import {
  contentMessageTree,
  compareDiagnostics,
  createUrlBuilder,
  loadContent,
  requiredCodeGroupMessages,
  termListOptionsOf,
  type Assembly,
  type Environment,
  type FigatellultimateConfig,
  type ShallowGitHistoryDiagnostic,
} from '@figatellultimate/core';
import {
  analyzeMessages,
  checkNavigationLabels,
  checkTermListMessages,
  findUnusedMessages,
  referenceKeys,
  type MessageDiagnostic,
  type MessagesModel,
} from '@figatellultimate/messages';
import {
  createNodeFileWriter,
  createNodePathLister,
  readGitLastModifiedMap,
  type CommitStats,
} from '@figatellultimate/fs-node';

import type { Mode } from '../input/args.js';
import { loadMessageModules } from '../input/load-messages.js';
import { missingImages } from './images.js';
import { deadLinksOf } from './links.js';
import { missingMdxComponents } from './mdx.js';
import { ownRootsOf } from './own-roots.js';
import { redirectProblems } from './redirects.js';
import { loadReadings, saveReadings } from './build-cache.js';
import { startScanAhead, type ScanAhead } from './usage-ahead.js';
import { cachedKeyUsage } from './usage-cache.js';

/**
 * What one run needs: the config, its folder, the mode, whether to write, and an abort signal.
 *
 */
export interface RunInput {
  readonly config: FigatellultimateConfig;
  /** Absolute project root: the config file's directory. */
  readonly directory: string;
  readonly mode: Mode;
  /** `false` for `check`: analyze only. */
  readonly write: boolean;
  /** Watch mode: a newer change aborts this run; an aborted run never writes. */
  readonly signal?: AbortSignal | undefined;
  /** Whether to warn the app's messages no code uses (`build` and `check`; never `watch`: it compiles the app). */
  readonly unused?: boolean | undefined;
  /** `false` for `migrate`, which rewrites the redirect table: its problems do not stop it. */
  readonly redirects?: boolean | undefined;
  /** Worker threads compiling the pages: a number, 0 for none; chosen by the content source when left out. */
  readonly workers?: number | undefined;
  /**
   * What a watch keeps from a run to the next one, filled from the last build's on its first run. Left out (a single
   * run), the readings are read from the last build's and kept for the next one.
   */
  readonly readings?: ReadingMemo | undefined;
}

/**
 * What one run found and did: the assembly, the diagnostics, the messages and the writes.
 *
 */
export interface RunResult {
  readonly assembly: Assembly;
  readonly directories: Readonly<Record<string, string>>;
  /** Message diagnostics, when the config declares messages. */
  readonly messageDiagnostics: readonly MessageDiagnostic[];
  readonly hasErrors: boolean;
  /** `undefined` when nothing was written (check, or errors: the last valid state is kept). */
  readonly stats?: CommitStats | undefined;
  readonly writeError?: string | undefined;
  /** Whether the app's package.json maps `#figatellultimate/*`. */
  readonly importsMapped: boolean;
  readonly durations: { readonly content: number; readonly write: number };
  /**
   * Whether the unused messages were checked: `checked`, or why not (`stale`: `.figatellultimate/` is not what this
   * run would write; `no-tsconfig`: the app cannot be typed). `undefined` when not asked, or without messages.
   */
  readonly unused?: UnusedMessagesCheck | undefined;
}

/** The `imports` mapping an app needs: Node runs the JavaScript, TypeScript reads the sibling `index.d.ts`. */
export const IMPORTS_MAPPING = { '#figatellultimate/*': './.figatellultimate/*/index.js' } as const;

const environmentOf = (mode: Mode): Environment =>
  mode === 'production'
    ? { drafts: 'exclude', testContent: 'exclude', scheduled: 'exclude', now: Date.now() }
    : { drafts: 'include', testContent: 'include', scheduled: 'include' };

async function hasImportsMapping(directory: string): Promise<boolean> {
  try {
    const manifest: unknown = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));

    if (typeof manifest !== 'object' || manifest === null || !('imports' in manifest)) return false;

    const imports: unknown = manifest.imports;

    return typeof imports === 'object' && imports !== null && '#figatellultimate/*' in imports;
  } catch {
    return false;
  }
}

/** The messages: required keys from every structurally valid entry, then each locale's module. */
async function analyzeMessagesOf(
  config: FigatellultimateConfig,
  directory: string,
  assembly: Assembly,
): Promise<{ model: MessagesModel; diagnostics: readonly MessageDiagnostic[] } | undefined> {
  if (config.messages === undefined) return undefined;

  const loaded = await loadMessageModules(
    join(directory, ...config.messages.directory.split('/')),
    config.messages.schema,
  );

  const tree = contentMessageTree({
    collections: config.collections,
    taxonomies: config.taxonomies ?? {},
    entries: assembly.structure,
    codeGroups: requiredCodeGroupMessages(
      config.mdx?.codeGroups,
      config.locales.list.map((locale) => loaded.modules[`${locale}.ts`]),
    ),
  });

  const analysis = analyzeMessages({ locales: config.locales, tree, modules: loaded.modules });
  // An unreadable module (or the whole folder) is reported by the loader; the analysis then sees it as missing: keep
  // only the loader's.
  const unreadable = new Set(loaded.diagnostics.map((d) => d.file));
  const folder = unreadable.has('.');

  const diagnostics = [
    ...loaded.diagnostics,
    ...analysis.diagnostics.filter((d) => !(d.code === 'missing-message-module' && (folder || unreadable.has(d.file)))),
    ...checkNavigationLabels(analysis.model, config.navigation ?? [], config.locales.default),
    ...checkTermListMessages(analysis.model, config.taxonomies ?? {}, config.locales.default),
  ].sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));

  return { model: analysis.model, diagnostics };
}

type UnusedMessagesCheck = 'checked' | 'stale' | 'no-tsconfig';

/** Whether every file of the output is on disk with exactly these contents. */
async function isWritten(
  outputDirectory: string,
  files: Iterable<{ path: string; contents: string }>,
): Promise<boolean> {
  for (const file of files) {
    const onDisk = await readFile(join(outputDirectory, ...file.path.split('/')), 'utf8').catch(() => undefined);

    if (onDisk !== file.contents) return false;
  }

  return true;
}

/**
 * The app's unused messages, read from its types once `.figatellultimate/` is written; `ahead` is the scan made
 * meanwhile, given only when the output is what it was when that scan started.
 */
async function unusedMessagesOf(
  config: FigatellultimateConfig,
  directory: string,
  outputDirectory: string,
  model: MessagesModel,
  ahead: ScanAhead | undefined,
): Promise<{ check: UnusedMessagesCheck; diagnostics: readonly MessageDiagnostic[] }> {
  const messages = config.messages;
  const folder = join(directory, ...(messages?.directory ?? 'messages').split('/'));
  const markers = messages?.schema === undefined ? [] : [join(folder, ...messages.schema.split('/'))];

  const usage = cachedKeyUsage(
    { directory, keys: referenceKeys(model), skip: [outputDirectory, folder], markers },
    { ahead: await ahead?.result },
  );

  if (usage === undefined) return { check: 'no-tsconfig', diagnostics: [] };

  // The texts the config gives to a list of terms: no code names them.
  const listed = Object.values(config.taxonomies ?? {}).flatMap(({ pages }) => {
    const { title, description } = termListOptionsOf(pages) ?? {};

    return [title, description].filter((key) => key !== undefined);
  });

  return {
    check: 'checked',
    diagnostics: findUnusedMessages({
      model,
      defaultLocale: config.locales.default,
      used: new Set([...usage.used, ...listed]),
      kept: usage.kept,
      navigation: config.navigation ?? [],
    }),
  };
}

/**
 * One run: content (structure + delegated documents), then codegen and atomic writes when everything is valid.
 *
 * @param input - The config, its folder, the mode, whether to write, and an abort signal.
 * @returns The run's result; an aborted run or a run with errors writes nothing, so `.figatellultimate/` keeps its last
 *   valid state.
 */
export async function runOnce(input: RunInput): Promise<RunResult> {
  const ahead =
    input.unused === true && input.config.messages !== undefined ? startScanAhead(input.directory) : undefined;

  try {
    return await runWith(input, ahead);
  } finally {
    ahead?.stop();
  }
}

/** The modification dates git gives the entries, and a warning per collection that loses them to a shallow clone. */
interface GitDates {
  readonly lastModified: ReadonlyMap<string, string> | undefined;
  readonly diagnostics: readonly ShallowGitHistoryDiagnostic[];
}

/**
 * Reads the entries' modification dates from git. A shallow clone (a host's or a CI's default) cuts its history
 * short: a file last changed before the cut has no known date, and each collection with such entries, undated in the
 * frontmatter too, gets a warning saying how to fetch the whole history.
 */
function gitDatesOf(
  config: FigatellultimateConfig,
  directory: string,
  directories: Readonly<Record<string, string>>,
  entries: Assembly['entries'],
): GitDates {
  if (entries.length === 0) return { lastModified: undefined, diagnostics: [] };

  const batch = readGitLastModifiedMap(directory);

  if (batch.root === undefined) return { lastModified: undefined, diagnostics: [] };

  const prefix = relative(batch.root, directory).replaceAll('\\', '/');
  const mapped = new Map<string, string>();
  const undated = new Map<string, { readonly entries: number; readonly field: string | null }>();

  for (const entry of entries) {
    const { collection: name, sourcePath, reserved } = entry.descriptor;
    const colDir = directories[name];

    if (colDir === undefined) continue;

    const repoPath = posix.join(prefix, colDir.replaceAll('\\', '/'), sourcePath);
    const date = batch.dates.get(repoPath);

    if (date !== undefined) mapped.set(`${name}\u0000${sourcePath}`, date);

    const collection: FigatellultimateConfig['collections'][string] | undefined = config.collections[name];

    if (collection === undefined || !batch.truncated.has(repoPath) || reserved || !collection.mounted) continue;

    const field = collection.metadata.modifiedTime;
    const written = field !== undefined && typeof entry.data[field] === 'string' && entry.data[field] !== '';

    if (!written) undated.set(name, { entries: (undated.get(name)?.entries ?? 0) + 1, field: field ?? null });
  }

  const diagnostics = [...undated].map(([collection, data]): ShallowGitHistoryDiagnostic =>
    Object.freeze({
      code: 'shallow-git-history',
      severity: 'warning',
      collection,
      sourcePath: null,
      data: Object.freeze(data),
      suggestions: [],
    }),
  );

  return { lastModified: mapped.size === 0 ? undefined : mapped, diagnostics };
}

async function runWith(input: RunInput, ahead: ScanAhead | undefined): Promise<RunResult> {
  const { config, directory, mode, write, signal } = input;
  // A watch's memo, empty on its first run, starts from the last build's too.
  const kept = input.readings === undefined || input.readings.size === 0 ? loadReadings(directory) : undefined;
  const readings = input.readings ?? kept;

  if (input.readings !== undefined && kept !== undefined) for (const [id, known] of kept) input.readings.set(id, known);

  const started = performance.now();
  const directories = await config.source.directories();

  const loaded = await loadContent({
    locales: config.locales,
    collections: config.collections,
    ...(config.taxonomies === undefined ? {} : { taxonomies: config.taxonomies }),
    environment: environmentOf(mode),
    urls: createUrlBuilder(config.locales, config.urls),
    ...(config.extensions === undefined ? {} : { extensions: config.extensions }),
    splitRoutes: config.splitRoutes,
    paths: createNodePathLister(directory),
    source: config.source,
    signal,
    workers: input.workers,
  });

  // Content files and configured MDX modules, checked on disk: a missing one is an error, as any other content error.
  const images = await missingImages(config, directory, loaded.entries);
  const components = await missingMdxComponents(config, directory);
  const missing = [...images, ...components];
  // A page left out by its own error would make every link to it look dead: the errors come first.
  const readable = !loaded.diagnostics.some(({ severity }) => severity === 'error');
  const links = readable ? await deadLinksOf(config, directory, loaded.entries) : [];
  const ownRoots = readable ? await ownRootsOf(config, directory, loaded) : [];

  const redirects =
    input.redirects === false
      ? []
      : await redirectProblems({
          config,
          directory,
          directories,
          entries: loaded.entries,
          structure: loaded.structure,
          readable,
        });

  const git = gitDatesOf(config, directory, directories, loaded.entries);
  const found = [...missing, ...links, ...ownRoots, ...redirects, ...git.diagnostics];

  const assembly: Assembly =
    found.length === 0
      ? loaded
      : { ...loaded, diagnostics: [...loaded.diagnostics, ...found].sort(compareDiagnostics) };

  // Folders inside one another: no entry was read, and every label of the content would look unknown.
  const unread = loaded.diagnostics.some(({ code }) => code === 'nested-directories');
  const messages = unread ? undefined : await analyzeMessagesOf(config, directory, assembly);
  const contentDone = performance.now();
  const messageDiagnostics = messages?.diagnostics ?? [];
  const hasErrors = [...assembly.diagnostics, ...messageDiagnostics].some((d) => d.severity === 'error');
  const importsMapped = await hasImportsMapping(directory);
  const outputDirectory = join(directory, ...(config.output ?? '.figatellultimate').split('/'));
  const { lastModified } = git;
  const checksUnused = input.unused === true && messages !== undefined && !hasErrors;

  if (!write || hasErrors) {
    // Nothing written: the app's types are the output on disk, read only when it is what this run would write.
    const unused = checksUnused
      ? (await isWritten(
          outputDirectory,
          emit({ config, assembly, outputDirectory, messages: messages.model, readings, lastModified }),
        ))
        ? await unusedMessagesOf(config, directory, outputDirectory, messages.model, ahead)
        : { check: 'stale' as const, diagnostics: [] }
      : undefined;

    return {
      assembly,
      directories,
      messageDiagnostics: [...messageDiagnostics, ...(unused?.diagnostics ?? [])],
      hasErrors,
      importsMapped,
      durations: { content: contentDone - started, write: 0 },
      unused: unused?.check,
    };
  }

  // Last checkpoint: a superseded run must not overwrite the output with a stale generation.
  signal?.throwIfAborted();

  const committed = await createNodeFileWriter(outputDirectory).commit(
    emit({ config, assembly, outputDirectory, messages: messages?.model, readings, lastModified }),
  );

  // A single run keeps its readings for the next; a watch keeps them in its memory.
  if (committed.ok && input.readings === undefined && readings !== undefined)
    saveReadings(directory, readings, assembly.entries);

  const untouched = committed.ok && committed.value.written === 0 && committed.value.removed === 0;

  // Of no use any more, and the scan to make needs the processor.
  if (!untouched) ahead?.stop();

  const unused =
    checksUnused && committed.ok
      ? await unusedMessagesOf(config, directory, outputDirectory, messages.model, untouched ? ahead : undefined)
      : undefined;

  return {
    assembly,
    directories,
    messageDiagnostics: [...messageDiagnostics, ...(unused?.diagnostics ?? [])],
    hasErrors,
    importsMapped,
    stats: committed.ok ? committed.value : undefined,
    writeError: committed.ok ? undefined : committed.errors[0].reason,
    durations: { content: contentDone - started, write: performance.now() - contentDone },
    unused: unused?.check,
  };
}
