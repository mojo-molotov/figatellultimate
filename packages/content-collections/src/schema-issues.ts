/**
 * Frontmatter schema issues, re-validated into structured diagnostics: Content Collections flattens them into text.
 *
 * Invariant: the same scenario gives the same diagnostics with valibot, zod and a schema that is a function
 * (`content-source.test.ts`).
 */
import type { FileErrorDiagnostic } from '@figatellultimate/core';

interface StandardIssue {
  readonly message: string;
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}
/** The part of a Standard Schema the re-validation needs. */
export interface StandardSchemaLike {
  readonly '~standard': {
    validate(
      value: unknown,
    ): { readonly issues?: readonly StandardIssue[] } | Promise<{ readonly issues?: readonly StandardIssue[] }>;
  };
}

/**
 * Whether a collection carries a Standard Schema.
 *
 * @param value - A Content Collections collection.
 * @returns `true` when its `schema` validates as a Standard Schema.
 */
export function hasStandardSchema(value: unknown): value is { readonly schema: StandardSchemaLike } {
  if (typeof value !== 'object' || value === null || !('schema' in value)) return false;

  const schema: unknown = value.schema;

  // ArkType's schemas are functions.
  return ((typeof schema === 'object' && schema !== null) || typeof schema === 'function') && '~standard' in schema;
}

const pathOf = (issue: StandardIssue): readonly string[] =>
  (issue.path ?? []).map((segment) => String(typeof segment === 'object' ? segment.key : segment));

/**
 * Maps already-produced Standard Schema issues to structured figatellultimate diagnostics.
 *
 * @param collection - The document's collection.
 * @param sourcePath - Its collection-relative path.
 * @param raw - The raw frontmatter.
 * @param issues - Standard Schema validation issues.
 * @returns Structured `missing-frontmatter-field`, `invalid-frontmatter-field`, or `invalid-frontmatter` diagnostics.
 */
export function diagnosticsFromIssues(
  collection: string,
  sourcePath: string,
  raw: Readonly<Record<string, unknown>>,
  issues: readonly StandardIssue[],
): FileErrorDiagnostic[] {
  return issues.map((issue): FileErrorDiagnostic => {
    const path = pathOf(issue);
    const [topLevel] = path;
    const field = path.join('.');
    const base = { severity: 'error', collection, sourcePath, suggestions: [] } as const;

    if (topLevel === undefined) return { ...base, code: 'invalid-frontmatter', data: { message: issue.message } };

    return Object.hasOwn(raw, topLevel)
      ? { ...base, code: 'invalid-frontmatter-field', data: { field, message: issue.message } }
      : { ...base, code: 'missing-frontmatter-field', data: { field } };
  });
}
