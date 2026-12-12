/**
 * MDX expressions evaluated by V8 in an isolated context, shared by the static-content validator and the Markdown
 * conversion for LLMs. No host API or reference crosses the boundary; results are cloned, or `UNKNOWN` when they fail.
 */
import ivm from 'isolated-vm';

import type { MdxEvaluation } from '@figatellultimate/core';

/** A value that cannot be computed and cloned from the MDX source alone. */
export const UNKNOWN: unique symbol = Symbol('unknown');

const DEFAULT_EVALUATION: MdxEvaluation = { timeoutMs: 100, memoryLimitMb: 32 };

/**
 * Evaluates JavaScript in a fresh V8 context, without `process`, `require`, filesystem, network or host objects.
 *
 * @param source - The expression's JavaScript source.
 * @param evaluation - Execution limits; defaults to 100 ms and 32 MiB.
 * @returns Its cloned result, or `UNKNOWN` for a syntax/runtime error, a timeout or an uncloneable function/promise.
 */
export function mdxLiteral(source: unknown, evaluation: MdxEvaluation = DEFAULT_EVALUATION): unknown {
  if (typeof source !== 'string') return UNKNOWN;

  const isolate = new ivm.Isolate({ memoryLimit: evaluation.memoryLimitMb ?? 32 });

  try {
    const context = isolate.createContextSync();

    return context.evalSync(`(${source})`, { timeout: evaluation.timeoutMs ?? 100, copy: true });
  } catch {
    return UNKNOWN;
  } finally {
    isolate.dispose();
  }
}

/**
 * Evaluates an expression rendered as text in MDX and in the LLM conversion.
 *
 * @param source - The expression's JavaScript source.
 * @param evaluation - Execution limits; defaults to 100 ms and 32 MiB.
 * @returns A string or number, an empty value for `null`, `undefined` and booleans, or `UNKNOWN` otherwise.
 */
export function mdxText(
  source: unknown,
  evaluation?: MdxEvaluation,
): string | number | null | undefined | boolean | typeof UNKNOWN {
  const value = mdxLiteral(source, evaluation);

  return typeof value === 'string' ||
    typeof value === 'number' ||
    value === null ||
    value === undefined ||
    typeof value === 'boolean'
    ? value
    : UNKNOWN;
}
