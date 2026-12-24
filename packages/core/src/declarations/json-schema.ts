/**
 * Strict JSON Schema (Draft 2020-12) derivation for declared taxonomies and collection frontmatter.
 *
 *     Taxonomy   ──> taxonomyJsonSchema            ──> { $schema, type: 'string', enum: [...] }
 *     Collection ──> collectionFrontmatterJsonSchema ──> strict object schema with enum taxonomy refs
 *
 * Key design decisions:
 *     - Derived directly from validated `Collection` and `Taxonomy` declarations (single source of truth):
 *       editors, CI validators, agents, and Studio never maintain a duplicate schema by hand.
 *     - Rejects undeclared taxonomy terms (`enum`) and unknown frontmatter keys (`additionalProperties: false`
 *       by default) while keeping every field rule aligned with `@figatellultimate/core`.
 *     - Pure and deterministic: zero Node built-ins, zero dependencies, frozen output objects.
 *
 * Invariants, checked by `json-schema.test.ts`:
 *     - Undeclared taxonomy terms are excluded from every generated `enum`.
 *     - A field takes the terms of the taxonomy it references, whatever their names.
 *     - The `title` metadata field is `required` when declared; `description`, which a page may lack, is not.
 */
import type { Collection } from './collection.js';
import type { Taxonomy } from './taxonomy.js';

/** JSON Schema Draft 2020-12 dialect identifier. */
export const JSON_SCHEMA_DRAFT = 'https://json-schema.org/draft/2020-12/schema';

/** Plain immutable JSON Schema object emitted for editors, agents, and validators. */
export type JsonSchemaObject = Readonly<Record<string, unknown>>;

/** Options controlling `collectionFrontmatterJsonSchema`. */
export interface CollectionJsonSchemaOptions {
  /** Reject frontmatter keys not declared by the collection. Default: `true`. */
  readonly strict?: boolean | undefined;
}

/**
 * Generates a strict JSON Schema matching exactly one declared term of a taxonomy.
 *
 * @param name - Taxonomy name (used in the schema `title`).
 * @param taxonomy - Validated taxonomy declaration.
 * @returns Frozen JSON Schema Draft 2020-12 object restricting values to `taxonomy.terms`.
 *
 * @example
 * const schema = taxonomyJsonSchema('tags', defineTaxonomy(['news', 'guide']));
 */
export function taxonomyJsonSchema(name: string, taxonomy: Taxonomy): JsonSchemaObject {
  return Object.freeze({
    $schema: JSON_SCHEMA_DRAFT,
    title: `Taxonomy: ${name}`,
    type: 'string',
    enum: Object.freeze([...taxonomy.terms].sort()),
  });
}

/** A reference field: a term or a list of them, a list alone where the metadata read it as one (`isList`). */
function taxonomyRefSchema(taxonomy: Taxonomy, isList: boolean): JsonSchemaObject {
  const enumValues = Object.freeze([...taxonomy.terms].sort());
  const single = Object.freeze({ type: 'string', enum: enumValues });

  const list = Object.freeze({
    type: 'array',
    items: single,
    uniqueItems: true,
    // An entry has one place, in one term.
    ...(taxonomy.ordered === null ? {} : { maxItems: 1 }),
  });

  return isList ? list : Object.freeze({ oneOf: Object.freeze([single, list]) });
}

/**
 * Generates a strict JSON Schema for a collection's frontmatter directly from its configuration.
 *
 * @param name - Collection name (used in the schema `title`).
 * @param collection - Validated collection declaration.
 * @param taxonomies - Declared taxonomies referenced by `collection.references`.
 * @param options - Set `{ strict: false }` to allow extra undocumented frontmatter keys.
 * @returns Frozen JSON Schema Draft 2020-12 object covering metadata, draft, LLMs, related, and taxonomy fields.
 *
 * @example
 * const schema = collectionFrontmatterJsonSchema('blog', blogCollection, taxonomies);
 */
export function collectionFrontmatterJsonSchema(
  name: string,
  collection: Collection,
  taxonomies: Readonly<Record<string, Taxonomy>> = {},
  options: CollectionJsonSchemaOptions = {},
): JsonSchemaObject {
  const properties: Record<string, JsonSchemaObject> = {};
  const required = new Set<string>();
  const meta = collection.metadata;

  if (meta.title !== undefined) {
    properties[meta.title] = Object.freeze({ type: 'string', minLength: 1 });
    required.add(meta.title);
  }

  if (meta.metaTitle !== undefined) {
    properties[meta.metaTitle] = Object.freeze({ type: 'string', minLength: 1 });
  }

  if (meta.description !== undefined) {
    properties[meta.description] = Object.freeze({ type: 'string' });
  }

  if (meta.image !== undefined) {
    properties[meta.image] = Object.freeze({ type: 'string' });
  }

  if (meta.publishedTime !== undefined) {
    properties[meta.publishedTime] = Object.freeze({ type: 'string' });
  }

  if (meta.modifiedTime !== undefined) {
    properties[meta.modifiedTime] = Object.freeze({ type: 'string' });
  }

  if (meta.tags !== undefined) {
    properties[meta.tags] = Object.freeze({ type: 'array', items: Object.freeze({ type: 'string' }) });
  }

  if (meta.robots !== undefined) {
    properties[meta.robots] = Object.freeze({ type: 'string' });
  }

  if (meta.noindex !== undefined) {
    properties[meta.noindex] = Object.freeze({ type: 'boolean' });
  }

  if (meta.canonical !== undefined) {
    properties[meta.canonical] = Object.freeze({ type: 'string' });
  }

  if (meta.order !== undefined) {
    properties[meta.order] = Object.freeze({ type: 'number' });
  }

  if (collection.draft !== null) {
    properties[collection.draft] = Object.freeze({ type: 'boolean' });
  }

  if (collection.llms?.exclude !== undefined && collection.llms.exclude !== null) {
    properties[collection.llms.exclude] = Object.freeze({ type: 'boolean' });
  }

  if (collection.related !== null && collection.related.mode !== 'auto') {
    properties[collection.related.field] = Object.freeze({
      type: 'array',
      items: Object.freeze({ type: 'string', minLength: 1 }),
      uniqueItems: true,
    });
  }

  for (const [field, taxonomyName] of Object.entries(collection.references)) {
    const taxonomy = taxonomies[taxonomyName];

    if (taxonomy === undefined) continue;

    properties[field] = taxonomyRefSchema(taxonomy, field === meta.tags);

    if (taxonomy.ordered !== null) {
      properties[taxonomy.ordered] = Object.freeze({ type: 'integer', minimum: 1 });
    }
  }

  const sortedProperties: Record<string, JsonSchemaObject> = {};

  for (const key of Object.keys(properties).sort()) {
    const schema = properties[key];

    if (schema !== undefined) sortedProperties[key] = schema;
  }

  return Object.freeze({
    $schema: JSON_SCHEMA_DRAFT,
    title: `Collection frontmatter: ${name}`,
    type: 'object',
    additionalProperties: options.strict === false,
    properties: Object.freeze(sortedProperties),
    required: Object.freeze([...required].sort()),
  });
}
