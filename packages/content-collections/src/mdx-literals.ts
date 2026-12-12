/**
 * MDX expressions evaluated by V8 in an isolated context, shared by the static-content validator and the Markdown
 * conversion for LLMs. No host API or reference crosses the boundary; results are cloned, or `UNKNOWN` when they fail.
 */
import ivm from 'isolated-vm';

import { DEFAULT_MDX_EVALUATION, type MdxEvaluation } from '@figatellultimate/core';

/** A value that cannot be computed and cloned from the MDX source alone. */
export const UNKNOWN: unique symbol = Symbol('unknown');

/**
 * Evaluates JavaScript in a fresh V8 context, without `process`, `require`, filesystem, network or host objects.
 *
 * @param source - The expression's JavaScript source.
 * @param evaluation - Execution limits; defaults to 100 ms and 32 MiB.
 * @returns Its cloned result, or `UNKNOWN` for a syntax/runtime error, a timeout or an uncloneable function/promise.
 */
export function mdxLiteral(source: unknown, evaluation: MdxEvaluation = DEFAULT_MDX_EVALUATION): unknown {
  if (typeof source !== 'string') return UNKNOWN;

  let isolate: ivm.Isolate | undefined;

  try {
    isolate = new ivm.Isolate({ memoryLimit: evaluation.memoryLimitMb ?? DEFAULT_MDX_EVALUATION.memoryLimitMb });
    const context = isolate.createContextSync();

    return context.evalSync(`(${source})`, {
      timeout: evaluation.timeoutMs ?? DEFAULT_MDX_EVALUATION.timeoutMs,
      copy: true,
    });
  } catch {
    return UNKNOWN;
  } finally {
    isolate?.dispose();
  }
}

function isJson(value: unknown, ancestors: Set<object>): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;

  if (typeof value === 'number') return Number.isFinite(value);

  if (typeof value !== 'object' || ancestors.has(value)) return false;

  ancestors.add(value);

  const valid = Array.isArray(value)
    ? Array.from<unknown>(value).every((item) => isJson(item, ancestors))
    : Object.getPrototypeOf(value) === Object.prototype &&
      Object.values(value).every((item) => isJson(item, ancestors));

  ancestors.delete(value);

  return valid;
}

/**
 * Serializes a clone as JavaScript data shared by the HTML compiler and the Markdown reader.
 * @param value - An expression result cloned from the isolate.
 * @returns A JavaScript expression for JSON data or `undefined`, or `UNKNOWN` when unsupported.
 */
export function mdxValueSource(value: unknown): string | typeof UNKNOWN {
  if (value === undefined) return 'void 0';

  try {
    if (!isJson(value, new Set())) return UNKNOWN;

    const json = JSON.stringify(value);

    // JSON semantics also preserve an own "__proto__" property in a prop object.
    return typeof value === 'object' && value !== null ? `JSON.parse(${JSON.stringify(json)})` : json;
  } catch {
    return UNKNOWN;
  }
}

/**
 * Reads the representation produced by the adapter, falling back to evaluation for standalone callers.
 * @param source - The JS source of the expression.
 * @param evaluation - Execution limits for a source expression.
 * @returns The expression's value, or `UNKNOWN` when it cannot be read.
 */
export function readMdxValue(source: unknown, evaluation?: MdxEvaluation): unknown {
  if (typeof source !== 'string') return UNKNOWN;

  if (source === 'void 0') return undefined;

  try {
    const wrapped = source.startsWith('JSON.parse("') && source.endsWith('")');
    const json: unknown = JSON.parse(wrapped ? source.slice(11, -1) : source);

    if (wrapped && typeof json === 'string') return JSON.parse(json);

    if (!wrapped && (typeof json !== 'object' || json === null)) return json;
  } catch {
    // Authors can write any static JavaScript expression. Evaluate it with the configured limits.
  }

  return mdxLiteral(source, evaluation);
}

/**
 * Evaluates an expression rendered as text in MDX and in the LLM conversion.
 *
 * @param source - The expression's JavaScript source.
 * @param evaluation - Execution limits; defaults to 100 ms and 32 MiB.
 * @param read - Reads a prepared value by default, or evaluates the original source during preparation.
 * @returns A string or number, an empty value for `null`, `undefined` and booleans, or `UNKNOWN` otherwise.
 */
export function mdxText(
  source: unknown,
  evaluation?: MdxEvaluation,
  read: typeof mdxLiteral = readMdxValue,
): string | number | null | undefined | boolean | typeof UNKNOWN {
  const value = read(source, evaluation);

  return typeof value === 'string' ||
    (typeof value === 'number' && Number.isFinite(value)) ||
    value === null ||
    value === undefined ||
    typeof value === 'boolean'
    ? value
    : UNKNOWN;
}
