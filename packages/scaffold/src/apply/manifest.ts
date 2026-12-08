/**
 * The project's `package.json`, as applying a plan and reading the installed features see it.
 *
 * Key design decision: the trace of installed features lives in `package.json`, under `figatellultimate.features`:
 * one file every project has, read by `figatellultimate add` before the project's own files.
 */

/** The key of `package.json` holding figatellultimate's trace. */
export const TRACE_KEY = 'figatellultimate';

/**
 * Reads a `package.json` as a JSON object.
 *
 * @param text - The file's content, `undefined` when there is none.
 * @returns The object, or `undefined` when the file is missing or not a JSON object.
 */
export function readManifest(text: string | undefined): Readonly<Record<string, unknown>> | undefined {
  if (text === undefined) return undefined;

  try {
    const value: unknown = JSON.parse(text);

    return typeof value === 'object' && value !== null && !Array.isArray(value) ? { ...value } : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The features a `package.json` says are installed.
 *
 * @param manifest - The parsed `package.json`.
 * @returns The traced ids, or `undefined` when there is no trace.
 */
export function tracedFeatures(manifest: Readonly<Record<string, unknown>>): readonly string[] | undefined {
  const own: unknown = manifest[TRACE_KEY];

  if (typeof own !== 'object' || own === null || !('features' in own) || !Array.isArray(own.features)) return undefined;

  return own.features.filter((id): id is string => typeof id === 'string');
}
