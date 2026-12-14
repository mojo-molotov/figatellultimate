/**
 * The message modules' loading: `messages/<locale>.ts` imported with Node's type stripping, as untrusted data for
 * `analyzeMessages`.
 *
 * Key design decision: a module is imported under an id derived from its content. Node keeps every module it imported
 * until the process ends: under a new id at each run, a watch would hold one more copy of every message at each
 * change of the content. Limitation: an edit of the messages themselves still leaves their previous version in memory.
 *
 * Invariants, checked by `load-messages.test.ts`:
 *     - A changed module is read again, an unchanged one is imported once.
 *     - A module that failed to load is tried again at the next run, even unchanged: what it imports may be repaired.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

import type { UnreadableMessageModuleDiagnostic, UnreadableMessagesFolderDiagnostic } from '@figatellultimate/messages';

/**
 * Every message module found, by file name, and the diagnostics of those that could not load.
 *
 */
export interface LoadedMessages {
  /** The default export of each `*.ts` module of the folder, by file name. */
  readonly modules: Readonly<Record<string, unknown>>;
  readonly diagnostics: readonly (UnreadableMessageModuleDiagnostic | UnreadableMessagesFolderDiagnostic)[];
}

/**
 * How many times each id gave something else than its content: a module that failed, or that changed while it was
 * imported. The next load of the same content then takes another id.
 */
const spoiled = new Map<string, number>();

/** A module's content as digits only: loaders infer the language from the id's last extension, query included. */
async function versionOf(path: string): Promise<string> {
  const digest = createHash('sha256')
    .update(await readFile(path))
    .digest('hex');

  return BigInt(`0x${digest.slice(0, 24)}`).toString();
}

/** Imports a module under the id of its content. */
async function importFresh(path: string): Promise<unknown> {
  const version = await versionOf(path);
  const url = pathToFileURL(path);
  const id = `${url.href} ${version}`;

  url.searchParams.set('t', `${version}${String(spoiled.get(id) ?? 0)}`);

  let intact = false;

  try {
    const module: unknown = await import(url.href);

    intact = (await versionOf(path)) === version;

    return module;
  } finally {
    if (!intact) spoiled.set(id, (spoiled.get(id) ?? 0) + 1);
  }
}

/**
 * Node's errors name files by absolute path or URL, in several spellings (native, POSIX, URL path, encoded or not,
 * `/D:/…` on Windows): every spelling of the folder is removed, so only folder-relative names remain.
 */
function withoutAbsolutePaths(message: string, directory: string): string {
  const url = pathToFileURL(directory);

  const spellings = [
    url.href,
    url.pathname,
    decodeURIComponent(url.pathname),
    directory,
    directory.split(sep).join('/'),
  ];

  let result = message;

  // Longest first: a URL contains the path spellings.
  for (const spelling of [...new Set(spellings)].sort((a, b) => b.length - a.length)) {
    result = result.replaceAll(`${spelling}/`, '').replaceAll(`${spelling}${sep}`, '');
  }

  return result;
}

/**
 * Loads every message module of a folder with Node's native type stripping, as untrusted data that
 * `analyzeMessages` checks. A missing folder holds no module (the analysis reports each missing locale). A changed
 * module is read again, whatever Node's module cache holds: a run never sees a stale translation. Loading errors never carry the machine's absolute paths. The schema module is never loaded.
 *
 * @param directory - The messages folder.
 * @param schema - The schema module's file name, never loaded as a locale.
 * @returns Each module's default export by file name, and a diagnostic per module that cannot load.
 */
export async function loadMessageModules(directory: string, schema?: string): Promise<LoadedMessages> {
  let names: string[];

  try {
    names = (await readdir(directory, { withFileTypes: true }))
      .filter(
        (entry) =>
          entry.isFile() && entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts') && entry.name !== schema,
      )
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    const reason =
      typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
        ? error.code
        : 'unknown';

    // No folder, no module: the analysis reports each locale missing. Any other failure is the folder's to fix.
    if (reason === 'ENOENT') return { modules: {}, diagnostics: [] };

    return {
      modules: {},
      diagnostics: [
        {
          code: 'unreadable-messages-folder',
          severity: 'error',
          file: '.',
          key: null,
          data: { reason },
          suggestions: [],
        },
      ],
    };
  }

  const modules: Record<string, unknown> = {};
  const diagnostics: UnreadableMessageModuleDiagnostic[] = [];

  for (const name of names) {
    try {
      const module = await importFresh(join(directory, name));

      modules[name] = typeof module === 'object' && module !== null && 'default' in module ? module.default : undefined;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      diagnostics.push({
        code: 'unreadable-message-module',
        severity: 'error',
        file: name,
        key: null,
        data: { message: withoutAbsolutePaths(message, directory) },
        suggestions: [],
      });
    }
  }

  return { modules, diagnostics };
}
