/**
 * The assembly: the structural analysis joined with the delegated tool's documents, by collection and path.
 *
 * Key design decisions:
 *     - An entry exists only if its structure, its frontmatter (validated by the user's schema) and its taxonomy
 *       references (checked here, with suggestions) are valid, and the injected environment keeps it.
 *     - Structural diagnostics never depend on the frontmatter's validity.
 *     - Metadata fields are type-checked at build time (`invalid-metadata-field`): texts, a list of texts, robots
 *       directives, a canonical (an absolute URL or a path of the site, checked against its pages in `canonical.ts`),
 *       real dates (`parseContentDate`: `2026-02-31` is none), so that every page's dates read and sort as the moments
 *       they are.
 *     - A text of the metadata written empty (a title, a description, an image) is a warning: the page is built as if
 *       the field were left out, and its author may think that it is filled.
 *     - Explicit related keys are checked against the kept entries of their locale, in the entry's collection or the
 *       one they name (`related-key.ts`); invalid lists, duplicates, self references and unknown keys fail the build.
 *     - A page indexed in some of its languages only is a warning, not an error: it may be meant (a translation still
 *       to review), but a `noindex: false` forgotten in one version looks the same.
 *     - A long article gets the same threshold in every language. Measure its MDX body including markup and code
 *       because both can add work at render time. The warning is editorial advice. Only a browser can measure TBT.
 *     - A shortened configuration guide measured 26,633 characters. The example's long posts start at 42,000.
 *       A round threshold midway between them flags the full guide in both languages and the long posts.
 *
 * Invariants, checked by `assemble.test.ts`:
 *     - Deterministic.
 *     - A structural error still reported with an invalid frontmatter.
 *     - Only automatically mounted entries above the common length threshold get a warning.
 */
import { parseContentDate } from '../shared/dates.js';
import { createTypeError } from '../shared/errors.js';
import { publishedTimeOf } from './published-time.js';
import { relatedTargetOf } from './related-key.js';
import { INHERIT_FIELD } from '../shared/inherit-field.js';
import { entryIndexing, type EntryIndexing } from '../shared/robots.js';
import { unusedPatterns, type Analysis, type SourceInput } from '../paths/analyze.js';
import { matchesReservation, type Collection } from '../declarations/collection.js';
import {
  compareDiagnostics,
  compareText,
  diagnostic,
  type Diagnostic,
  type EmptyMetadataFieldDiagnostic,
  type FileErrorDiagnostic,
  type LongArticleDiagnostic,
} from '../shared/diagnostics.js';
import type { EntryDescriptor } from '../paths/descriptor.js';
import type { Environment, SourceDocument } from './ports.js';
import { combine, err, map, ok, type Result } from '../shared/result.js';
import { suggest } from '../shared/suggest.js';
import type { Taxonomy } from '../declarations/taxonomy.js';

/** An entry whose structure, frontmatter and references are all valid. */
export interface Entry {
  readonly descriptor: EntryDescriptor;
  readonly data: Readonly<Record<string, unknown>>;
  readonly body: string;
  /** Referenced taxonomy terms, per declared field. */
  readonly terms: Readonly<Record<string, readonly string[]>>;
  readonly draft: boolean;
}

/** What `assemble` gives: the kept entries, every diagnostic, the excluded entries and the structure. */
export interface Assembly {
  /** Valid entries kept by the environment, in descriptor order. */
  readonly entries: readonly Entry[];
  /** Every diagnostic: structural, delegated tool, taxonomy; sorted and deterministic. */
  readonly diagnostics: readonly Diagnostic[];
  /** Valid entries excluded by the environment (drafts, scheduled, test content), for the CLI summary. */
  readonly excluded: readonly {
    readonly entry: SourceInput;
    readonly reason: 'draft' | 'test-content' | 'scheduled';
  }[];
  /** Every structurally valid entry, whatever its frontmatter or the environment: what messages derive from. */
  readonly structure: readonly EntryDescriptor[];
}

/** What `assemble` joins: the structural analysis, the content source's documents and diagnostics, the declarations and the environment. */
export interface AssembleInput {
  readonly analysis: Analysis;
  readonly documents: readonly SourceDocument[];
  readonly sourceDiagnostics: readonly Diagnostic[];
  readonly collections: Readonly<Record<string, Collection>>;
  readonly taxonomies: Readonly<Record<string, Taxonomy>>;
  readonly environment: Environment;
}

type Located<D> = D extends unknown ? Omit<D, 'collection' | 'sourcePath'> : never;

function located(entry: EntryDescriptor, error: Located<FileErrorDiagnostic>): FileErrorDiagnostic {
  return diagnostic({ ...error, collection: entry.collection, sourcePath: entry.sourcePath });
}

function checkDraft(entry: EntryDescriptor, collection: Collection, data: SourceDocument['data']) {
  if (collection.draft === null) return ok(false);

  const value = data[collection.draft];

  if (value === undefined) return ok(false);

  if (typeof value === 'boolean') return ok(value);

  return err(
    located(entry, {
      code: 'invalid-draft-flag',
      severity: 'error',
      data: { field: collection.draft },
      suggestions: [],
    }),
  );
}

/** One robots directive (Google's and the standard's): `noindex`, `max-snippet:-1`, `unavailable_after: …`. */
const ROBOTS_DIRECTIVE =
  /^(all|none|index|noindex|follow|nofollow|noarchive|nocache|nosnippet|noimageindex|notranslate|indexifembedded|(max-snippet|max-video-preview):-?\d+|max-image-preview:(none|standard|large)|unavailable_after:.+)$/i;

/** Whether a text is a list of robots directives, comma-separated. */
const isRobotsDirectives = (value: string): boolean =>
  value.split(',').every((directive) => ROBOTS_DIRECTIVE.test(directive.trim()));

/**
 * The platform's URL parser, which every runtime core targets has (Node, browsers, workers): declared here alone,
 * core's types holding no runtime's library.
 */
declare const URL: { canParse(url: string): boolean };

/**
 * An absolute http(s) URL as the platform parses it (`https://a:99999` is none), or a path from the site's root (never
 * `//host`). No fragment: search engines ignore them.
 */
const isCanonical = (value: string): boolean =>
  !value.includes('#') && (/^\/(?!\/)\S*$/.test(value) || (/^https?:\/\/\S+$/i.test(value) && URL.canParse(value)));

type MetadataExpectation = Extract<FileErrorDiagnostic, { code: 'invalid-metadata-field' }>['data']['expected'];

/** What a declared metadata field's value must be, or `undefined` when it is fine (absent values are fine). */
function metadataProblem(kind: MetadataExpectation, value: unknown): MetadataExpectation | undefined {
  if (value === undefined) return undefined;

  if (kind === 'list of texts')
    return Array.isArray(value) && value.every((item) => typeof item === 'string') ? undefined : kind;

  if (kind === 'number') return typeof value === 'number' && Number.isFinite(value) ? undefined : kind;

  if (kind === 'boolean') return typeof value === 'boolean' ? undefined : kind;

  if (typeof value !== 'string') return kind;

  if (kind === 'robots directives') return isRobotsDirectives(value) ? undefined : kind;

  if (kind === 'canonical URL') return isCanonical(value) ? undefined : kind;

  if (kind === 'date') return parseContentDate(value) === undefined ? kind : undefined;

  return undefined;
}

/** Checks the declared metadata fields of one entry before the build reads them. */
function checkMetadata(entry: EntryDescriptor, collection: Collection, data: SourceDocument['data']) {
  const { title, metaTitle, description, image, publishedTime, modifiedTime, tags, robots, noindex, canonical, order } =
    collection.metadata;

  const checks: readonly (readonly [string | undefined, MetadataExpectation])[] = [
    [title, 'text'],
    [metaTitle, 'text'],
    [description, 'text'],
    [image, 'text'],
    [publishedTime, 'date'],
    [modifiedTime, 'date'],
    [tags, 'list of texts'],
    [robots, 'robots directives'],
    [noindex, 'boolean'],
    [canonical, 'canonical URL'],
    [order, 'number'],
  ];

  const problems: FileErrorDiagnostic[] = checks.flatMap(([field, kind]) => {
    if (field === undefined) return [];

    const expected = metadataProblem(kind, data[field]);

    return expected === undefined
      ? []
      : [
          located(entry, {
            code: 'invalid-metadata-field',
            severity: 'error',
            data: { field, expected },
            suggestions: [],
          }),
        ];
  });

  const [first, ...rest] = problems;

  return first === undefined ? ok(null) : err(first, ...rest);
}

/** Checks one reference field: shape (single term for ordered taxonomies), unknown terms (with suggestions), duplicates. */
function checkReference(
  entry: EntryDescriptor,
  field: string,
  taxonomyName: string,
  taxonomy: Taxonomy,
  value: unknown,
): Result<readonly [string, readonly string[]], FileErrorDiagnostic> {
  const terms = value === undefined ? [] : typeof value === 'string' ? [value] : value;

  if (
    !Array.isArray(terms) ||
    !terms.every((term): term is string => typeof term === 'string') ||
    (taxonomy.ordered !== null && terms.length > 1)
  ) {
    return err(
      located(entry, {
        code: 'invalid-taxonomy-reference',
        severity: 'error',
        data: { field, taxonomy: taxonomyName },
        suggestions: [],
      }),
    );
  }

  const unknown = terms
    .filter((term) => !taxonomy.terms.includes(term))
    .map((term) =>
      err<FileErrorDiagnostic>(
        located(entry, {
          code: 'unknown-taxonomy-term',
          severity: 'error',
          data: { field, taxonomy: taxonomyName, term },
          suggestions: suggest(term, taxonomy.terms),
        }),
      ),
    );

  const duplicates = [...new Set(terms.filter((term, index) => terms.indexOf(term) !== index))].map((term) =>
    err<FileErrorDiagnostic>(
      located(entry, { code: 'duplicate-taxonomy-term', severity: 'error', data: { field, term }, suggestions: [] }),
    ),
  );

  return map(combine([...unknown, ...duplicates]), () => [field, terms] as const);
}

/**
 * Checks every ordered taxonomy's order field on one entry, once whatever the fields pointing to it: a positive integer,
 * and only present when one of them has a term.
 */
function checkTaxonomyOrders(
  entry: EntryDescriptor,
  collection: Collection,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  data: SourceDocument['data'],
): Result<null, FileErrorDiagnostic> {
  const problems: FileErrorDiagnostic[] = [];

  for (const taxonomyName of new Set(Object.values(collection.references))) {
    const orderField = taxonomies[taxonomyName]?.ordered;

    if (orderField === undefined || orderField === null) continue;

    const rawOrder = data[orderField];

    if (rawOrder === undefined) continue;

    if (typeof rawOrder !== 'number' || !Number.isInteger(rawOrder) || rawOrder < 1) {
      problems.push(
        located(entry, {
          code: 'invalid-taxonomy-order',
          severity: 'error',
          data: { field: orderField, taxonomy: taxonomyName },
          suggestions: [],
        }),
      );
      continue;
    }

    const hasTerm = Object.entries(collection.references).some(([field, name]) => {
      const value = data[field];

      return name === taxonomyName && (typeof value === 'string' || Array.isArray(value)) && value.length > 0;
    });

    if (!hasTerm) {
      problems.push(
        located(entry, {
          code: 'orphan-taxonomy-order',
          severity: 'error',
          data: { field: orderField, taxonomy: taxonomyName },
          suggestions: [],
        }),
      );
    }
  }

  const [first, ...rest] = problems;

  return first === undefined ? ok(null) : err(first, ...rest);
}

/** Lightweight ordered-taxonomy slice of a kept entry: what duplicate-order checks need, without holding body/data. */
export interface OrderedEntry {
  readonly descriptor: EntryDescriptor;
  readonly terms: Readonly<Record<string, readonly string[]>>;
  readonly orders: Readonly<Record<string, number>>;
  /** Resolved SEO indexing for the entry (collection default + frontmatter robots/noindex). */
  readonly indexing: EntryIndexing;
  /** The explicit related field when the collection reads one, kept apart from the full frontmatter. */
  readonly related?: { readonly field: string; readonly value: unknown } | undefined;
  /** The original's address the entry declares, and the field it is written in. */
  readonly canonical?: { readonly field: string; readonly url: string } | undefined;
}

/**
 * Reads the explicitly configured related field, preserving the difference between absent and empty.
 * @param collection - The entry's collection, when declared.
 * @param data - The entry's frontmatter.
 * @returns The field and its written value, or `undefined` when the mode or entry has no explicit list.
 */
export function explicitRelatedOf(collection: Collection | undefined, data: Entry['data']): OrderedEntry['related'] {
  const related = collection?.related;

  return related === undefined || related === null || related.mode === 'auto' || !Object.hasOwn(data, related.field)
    ? undefined
    : { field: related.field, value: data[related.field] };
}

const isRelatedKeyList = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((key) => typeof key === 'string' && key !== '');

/**
 * Checks explicit related-entry lists against the kept entries of each entry's locale.
 *
 * @param collections - The declared collections, whose related modes and field names apply.
 * @param entries - Lightweight kept entries and their explicit related field when present.
 * @returns Every invalid shape, duplicate, self reference and unknown or untranslated key.
 */
function relatedReferenceDiagnostics(
  collections: Readonly<Record<string, Collection>>,
  entries: readonly OrderedEntry[],
): FileErrorDiagnostic[] {
  const keysByCollection = new Map<string, Set<string>>();
  const keysByLocale = new Map<string, Set<string>>();

  for (const { descriptor } of entries) {
    const collection = keysByCollection.get(descriptor.collection) ?? new Set<string>();
    const id = `${descriptor.collection}\u0000${descriptor.locale}`;
    const localized = keysByLocale.get(id) ?? new Set<string>();

    collection.add(descriptor.key);
    localized.add(descriptor.key);
    keysByCollection.set(descriptor.collection, collection);
    keysByLocale.set(id, localized);
  }

  const diagnostics: FileErrorDiagnostic[] = [];

  for (const entry of entries) {
    const explicit = entry.related;
    const { descriptor } = entry;

    if (explicit === undefined) continue;

    const { field, value } = explicit;

    if (!isRelatedKeyList(value)) {
      diagnostics.push(
        located(descriptor, { code: 'invalid-related-field', severity: 'error', data: { field }, suggestions: [] }),
      );
      continue;
    }

    const own = descriptor.collection;

    const keysIn = (collection: string): ReadonlySet<string> =>
      keysByLocale.get(`${collection}\u0000${descriptor.locale}`) ?? new Set<string>();

    const seen = new Set<string>();
    const duplicated = new Set<string>();

    for (const key of value) {
      const target = relatedTargetOf(key, own);
      const id = `${target.collection}:${target.key}`;

      if (seen.has(id)) {
        if (!duplicated.has(id)) {
          diagnostics.push(
            located(descriptor, {
              code: 'duplicate-related-entry',
              severity: 'error',
              data: { field, key },
              suggestions: [],
            }),
          );
          duplicated.add(id);
        }

        continue;
      }

      seen.add(id);

      if (target.collection === own && target.key === descriptor.key) {
        diagnostics.push(
          located(descriptor, { code: 'self-related-entry', severity: 'error', data: { field, key }, suggestions: [] }),
        );
        continue;
      }

      const collection = Object.hasOwn(collections, target.collection) ? collections[target.collection] : undefined;
      const found = keysIn(target.collection).has(target.key);

      if (found && collection?.mounted === true) continue;

      const reason =
        collection === undefined
          ? 'unknown-collection'
          : !collection.mounted
            ? 'unmounted'
            : keysByCollection.get(target.collection)?.has(target.key) === true
              ? 'untranslated'
              : 'unknown-entry';

      const prefix = target.collection === own ? '' : `${target.collection}:`;

      // A key without a prefix that another collection holds as is: what its author meant, before any close name.
      const elsewhere =
        target.collection === own && reason === 'unknown-entry'
          ? Object.entries(collections)
              .filter(([name, { mounted }]) => name !== own && mounted && keysIn(name).has(target.key))
              .map(([name]) => `${name}:${target.key}`)
          : [];

      const suggestions =
        reason === 'unknown-collection'
          ? suggest(target.collection, Object.keys(collections)).map((name) => `${name}:${target.key}`)
          : reason === 'unmounted'
            ? []
            : elsewhere.length > 0
              ? elsewhere
              : suggest(target.key, [...keysIn(target.collection)]).map((name) => `${prefix}${name}`);

      diagnostics.push(
        located(descriptor, {
          code: 'unknown-related-entry',
          severity: 'error',
          data: { field, key, locale: descriptor.locale, target: target.collection, reason },
          suggestions,
        }),
      );
    }
  }

  return diagnostics;
}

/**
 * Every place an entry holds in the ordered taxonomies its collection references (a series' `seriesOrder`).
 *
 * @param collection - The entry's collection: the taxonomies it references.
 * @param taxonomies - The declared taxonomies: which are ordered, and by which field.
 * @param data - The entry's frontmatter.
 * @returns Each ordered taxonomy's place, by taxonomy name; only positive whole numbers, the rest being reported.
 */
function orderedValuesOf(
  collection: Collection,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  data: Readonly<Record<string, unknown>>,
): Readonly<Record<string, number>> {
  const out: Record<string, number> = {};

  for (const taxonomyName of Object.values(collection.references)) {
    const orderField = taxonomies[taxonomyName]?.ordered;

    if (orderField === undefined || orderField === null) continue;

    const value = data[orderField];

    if (typeof value === 'number' && Number.isInteger(value) && value >= 1) out[taxonomyName] = value;
  }

  return Object.freeze(out);
}

/**
 * Reports duplicate order numbers among kept, non-reserved entries sharing the same `(taxonomy, locale, term)`.
 *
 * @param collections - The declared collections.
 * @param taxonomies - The declared taxonomies.
 * @param entries - The kept entries (or their lightweight `OrderedEntry` slices).
 * @returns One `duplicate-taxonomy-order` error per colliding entry.
 */
function duplicateTaxonomyOrders(
  collections: Readonly<Record<string, Collection>>,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  entries: readonly OrderedEntry[],
): FileErrorDiagnostic[] {
  const groups = new Map<
    string,
    { field: string; taxonomy: string; term: string; order: number; items: Set<EntryDescriptor> }
  >();

  for (const entry of entries) {
    if (entry.descriptor.reserved) continue;

    const references = collections[entry.descriptor.collection]?.references ?? {};

    for (const [field, taxonomyName] of Object.entries(references)) {
      const orderField = taxonomies[taxonomyName]?.ordered;

      if (orderField === undefined || orderField === null) continue;

      const order = entry.orders[taxonomyName];

      if (order === undefined) continue;

      for (const term of entry.terms[field] ?? []) {
        const key = `${taxonomyName}\u0000${entry.descriptor.locale}\u0000${term}\u0000${String(order)}`;
        const group = groups.get(key) ?? { field: orderField, taxonomy: taxonomyName, term, order, items: new Set() };

        // Two fields may name the same term: the entry has one place all the same.
        group.items.add(entry.descriptor);
        groups.set(key, group);
      }
    }
  }

  const diagnostics: FileErrorDiagnostic[] = [];

  for (const group of groups.values()) {
    if (group.items.size < 2) continue;

    for (const descriptor of group.items) {
      const others = [...group.items]
        .filter((other) => other !== descriptor)
        .map((other) => other.sourcePath)
        .sort(compareText);

      diagnostics.push(
        located(descriptor, {
          code: 'duplicate-taxonomy-order',
          severity: 'error',
          data: {
            field: group.field,
            taxonomy: group.taxonomy,
            term: group.term,
            order: group.order,
            others,
          },
          suggestions: [],
        }),
      );
    }
  }

  return diagnostics;
}

/**
 * A taxonomy's content entry is named after one of its terms: its key is the term.
 *
 * @param entry - The entry.
 * @param taxonomies - The declared taxonomies.
 * @returns Nothing when its collection holds no taxonomy's content, or when its key is a term; otherwise an
 *   `unknown-term-content` error with the closest terms.
 */
function checkTermContent(
  entry: EntryDescriptor,
  taxonomies: Readonly<Record<string, Taxonomy>>,
): Result<null, FileErrorDiagnostic> {
  const unknown = Object.entries(taxonomies)
    .filter(([, taxonomy]) => taxonomy.content === entry.collection && !taxonomy.terms.includes(entry.key))
    .map(([name, taxonomy]) =>
      err<FileErrorDiagnostic>(
        located(entry, {
          code: 'unknown-term-content',
          severity: 'error',
          data: { taxonomy: name, term: entry.key },
          suggestions: suggest(entry.key, taxonomy.terms),
        }),
      ),
    );

  return map(combine(unknown), () => null);
}

/**
 * Checks that every reference field of every collection points to a declared taxonomy.
 *
 * @param collections - The collections.
 * @param taxonomies - The declared taxonomies.
 * @throws {TypeError} When a collection references an undeclared taxonomy: invalid input.
 */
export function resolveTaxonomies(
  collections: Readonly<Record<string, Collection>>,
  taxonomies: Readonly<Record<string, Taxonomy>>,
): void {
  for (const [name, collection] of Object.entries(collections)) {
    for (const [field, taxonomy] of Object.entries(collection.references)) {
      if (!Object.hasOwn(taxonomies, taxonomy)) {
        throw createTypeError(
          'undeclared-taxonomy',
          `Collection "${name}": field "${field}" references an undeclared taxonomy "${taxonomy}". Declare "${taxonomy}" in taxonomies or fix the field reference.`,
        );
      }
    }
  }
}

/**
 * The fields whose resolved terms identify a series, whatever the names of the fields and taxonomies.
 *
 * @param collection - The collection declaring the references.
 * @param taxonomies - The taxonomies the references point to.
 * @returns The fields that reference ordered taxonomies.
 */
export function seriesFieldsOf(collection: Collection, taxonomies: Readonly<Record<string, Taxonomy>>): string[] {
  return Object.entries(collection.references)
    .filter(([, taxonomy]) => (taxonomies[taxonomy]?.ordered ?? null) !== null)
    .map(([field]) => field);
}

const ARTICLE_LENGTH_THRESHOLD = 35_000;

/** Count Unicode code points with canonical accents and line endings, once the source has removed the frontmatter. */
function articleWarnings(
  entry: Entry,
  collection: Collection,
  taxonomies: Readonly<Record<string, Taxonomy>>,
): LongArticleDiagnostic[] {
  const { descriptor, terms } = entry;

  if (descriptor.reserved) return [];

  const text = entry.body.trim().replace(/\r\n?/g, '\n').normalize('NFC');

  // UTF-16 length is an upper bound. Only potential outliers need a pass over their code points.
  if (text.length <= ARTICLE_LENGTH_THRESHOLD) return [];

  // Each supplementary code point occupies two UTF-16 units.
  let length = text.length;

  for (const point of text) if (point.length === 2) length -= 1;

  if (length <= ARTICLE_LENGTH_THRESHOLD) return [];

  const inSeries = seriesFieldsOf(collection, taxonomies).some((field) => (terms[field]?.length ?? 0) > 0);

  return [
    diagnostic({
      code: 'long-article',
      severity: 'warning',
      collection: descriptor.collection,
      sourcePath: descriptor.sourcePath,
      data: { length, threshold: ARTICLE_LENGTH_THRESHOLD, inSeries },
      suggestions: [],
    }),
  ];
}

/**
 * The texts read as metadata that are written and hold nothing: what reads them does as if they were left out. Never
 * a field a translation may take from another version: written empty there, it refuses the other's, and one taken
 * empty is its own file's warning.
 */
function emptyFieldWarnings(
  { descriptor, data }: Entry,
  { metadata, shared }: Collection,
  written: Readonly<Record<string, unknown>>,
  defaultLocale: string | undefined,
): EmptyMetadataFieldDiagnostic[] {
  if (Object.hasOwn(written, INHERIT_FIELD)) return [];

  const fields = new Set([metadata.title, metadata.metaTitle, metadata.description, metadata.image]);

  return [...fields].flatMap((field) => {
    const value = field === undefined ? undefined : data[field];

    return field === undefined ||
      typeof value !== 'string' ||
      value.trim() !== '' ||
      (defaultLocale !== undefined && descriptor.locale !== defaultLocale && shared.includes(field))
      ? []
      : [
          diagnostic({
            code: 'empty-metadata-field',
            severity: 'warning',
            collection: descriptor.collection,
            sourcePath: descriptor.sourcePath,
            data: { field },
            suggestions: [],
          }),
        ];
  });
}

/** What an entry the build keeps is still worth telling its author. */
type EntryWarning = LongArticleDiagnostic | EmptyMetadataFieldDiagnostic;

/** Outcome of joining one structurally valid entry with its document. */
export type JoinOutcome =
  | { readonly kind: 'entry'; readonly entry: Entry; readonly warnings: readonly EntryWarning[] }
  | { readonly kind: 'excluded'; readonly reason: 'draft' | 'test-content' | 'scheduled' }
  | { readonly kind: 'errors'; readonly errors: readonly FileErrorDiagnostic[] };

/**
 * Joins one entry with its document: shared by `assemble` and `streamContent`.
 *
 * @param descriptor - The entry's structure.
 * @param document - Its validated document.
 * @param collection - Its collection.
 * @param taxonomies - The declared taxonomies.
 * @param environment - Whether drafts and test content are kept.
 * @param defaultLocale - The locale whose version gives the others the collection's `shared` fields, when they do
 *   (`streamContent`).
 * @returns The entry with its references resolved and any warnings, its exclusion (a draft, test content), or its errors.
 */
export function joinEntry(
  descriptor: EntryDescriptor,
  document: SourceDocument,
  collection: Collection,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  environment: Environment,
  defaultLocale?: string,
): JoinOutcome {
  const references = Object.entries(collection.references).flatMap(([field, taxonomyName]) => {
    // An unknown taxonomy was already reported by `resolveTaxonomies`, before any join.
    const taxonomy = taxonomies[taxonomyName];

    return taxonomy === undefined
      ? []
      : [checkReference(descriptor, field, taxonomyName, taxonomy, document.data[field])];
  });

  const checked = combine([
    checkDraft(descriptor, collection, document.data),
    combine(references),
    checkTaxonomyOrders(descriptor, collection, taxonomies, document.data),
    checkMetadata(descriptor, collection, document.data),
    checkTermContent(descriptor, taxonomies),
  ]);

  if (!checked.ok) return { kind: 'errors', errors: checked.errors };

  const [draft, resolved] = checked.value;

  if (draft && environment.drafts === 'exclude') return { kind: 'excluded', reason: 'draft' };

  if (environment.scheduled === 'exclude' && environment.now !== undefined) {
    const publishedAt = publishedTimeOf({ descriptor, data: document.data }, collection);

    if (publishedAt > environment.now) return { kind: 'excluded', reason: 'scheduled' };
  }

  if (
    environment.testContent === 'exclude' &&
    collection.testOnly.some((pattern) => matchesReservation(descriptor.key, pattern))
  ) {
    return { kind: 'excluded', reason: 'test-content' };
  }

  const entry: Entry = Object.freeze({
    descriptor,
    data: document.data,
    body: document.body,
    terms: Object.freeze(Object.fromEntries(resolved)),
    draft,
  });

  return {
    kind: 'entry',
    entry,
    warnings: [
      ...emptyFieldWarnings(entry, collection, document.written?.frontmatter ?? {}, defaultLocale),
      ...articleWarnings(entry, collection, taxonomies),
    ],
  };
}

/**
 * The `missing-document` diagnostic of a structurally valid entry that got neither a document nor an error.
 *
 * @param descriptor - The entry.
 * @param selected - Whether the content source's own selection takes the file.
 * @returns The diagnostic, located.
 */
export function missingDocument(descriptor: EntryDescriptor, selected = true): FileErrorDiagnostic {
  return located(descriptor, { code: 'missing-document', severity: 'error', data: { selected }, suggestions: [] });
}

/**
 * The join key of a file: its collection and path.
 *
 * @param source - A source path and its collection.
 * @returns A key unique per file.
 */
export const idOf = (source: SourceInput): string => `${source.collection}\u0000${source.sourcePath}`;

/**
 * Deterministic order of exclusions.
 *
 * @param a - An exclusion.
 * @param b - Another.
 * @returns The order: by collection, then path.
 */
export function compareExcluded(a: { readonly entry: SourceInput }, b: { readonly entry: SourceInput }): number {
  return idOf(a.entry) < idOf(b.entry) ? -1 : idOf(a.entry) > idOf(b.entry) ? 1 : 0;
}

/**
 * Projects a kept entry to the lightweight form shared by taxonomy and related-entry checks.
 *
 * @param entry - The kept entry.
 * @param collections - Declared collections.
 * @param taxonomies - Declared taxonomies.
 * @returns The entry's descriptor, terms, orders, indexing, explicit related field and declared canonical.
 */
export function orderedEntryOf(
  entry: Entry,
  collections: Readonly<Record<string, Collection>>,
  taxonomies: Readonly<Record<string, Taxonomy>>,
): OrderedEntry {
  const collection = collections[entry.descriptor.collection];
  const explicit = explicitRelatedOf(collection, entry.data);
  const fields = collection?.metadata;
  const read = (field: string | undefined): unknown => (field === undefined ? undefined : entry.data[field]);

  const indexing = entryIndexing(
    read(fields?.robots),
    read(fields?.noindex),
    collection?.indexed === false ? 'noindex' : undefined,
  );

  const canonical = read(fields?.canonical);

  return {
    descriptor: entry.descriptor,
    terms: entry.terms,
    orders: collection === undefined ? {} : orderedValuesOf(collection, taxonomies, entry.data),
    indexing,
    ...(explicit === undefined ? {} : { related: explicit }),
    ...(fields?.canonical === undefined || typeof canonical !== 'string'
      ? {}
      : { canonical: { field: fields.canonical, url: canonical } }),
  };
}

/**
 * Info diagnostics reminding the build which collections, taxonomy pages and entries are marked `noindex`.
 */
function indexingDiagnostics(
  collections: Readonly<Record<string, Collection>>,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  entries: readonly OrderedEntry[],
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];

  for (const [name, collection] of Object.entries(collections)) {
    if (!collection.mounted) continue;

    const ofCollection = entries.filter((entry) => entry.descriptor.collection === name);

    if (!collection.indexed) {
      const optedIn = ofCollection.filter((entry) => entry.indexing.indexed).length;

      diagnostics.push(
        diagnostic({
          code: 'collection-noindex',
          severity: 'info',
          collection: name,
          sourcePath: null,
          data: { entries: ofCollection.length - optedIn, optedIn },
          suggestions: [],
        }),
      );
      continue;
    }

    for (const entry of ofCollection) {
      if (entry.indexing.indexed) continue;

      diagnostics.push(
        diagnostic({
          code: 'entry-noindex',
          severity: 'info',
          collection: name,
          sourcePath: entry.descriptor.sourcePath,
          data: { directives: entry.indexing.robots ?? 'noindex' },
          suggestions: [],
        }),
      );
    }
  }

  for (const [name, taxonomy] of Object.entries(taxonomies)) {
    if (taxonomy.pages === null || taxonomy.pages.indexed !== false) continue;

    diagnostics.push(
      diagnostic({
        code: 'taxonomy-noindex',
        severity: 'info',
        collection: name,
        sourcePath: null,
        data: { base: taxonomy.pages.base },
        suggestions: [],
      }),
    );
  }

  return diagnostics;
}

/** Warns about each page whose translations do not agree on whether search engines may index them. */
function indexingMismatches(
  collections: Readonly<Record<string, Collection>>,
  entries: readonly OrderedEntry[],
): Diagnostic[] {
  const pages = new Map<string, OrderedEntry[]>();

  for (const entry of entries) {
    const { collection, key } = entry.descriptor;

    if (collections[collection]?.mounted !== true) continue;

    const id = `${collection}\u0000${key}`;
    const versions = pages.get(id);

    if (versions === undefined) pages.set(id, [entry]);
    else versions.push(entry);
  }

  return [...pages.values()].flatMap((versions) => {
    const sorted = [...versions].sort((a, b) => compareText(a.descriptor.locale, b.descriptor.locale));
    const indexed = sorted.filter((entry) => entry.indexing.indexed);
    const noindex = sorted.filter((entry) => !entry.indexing.indexed);
    const [first] = noindex;

    if (first === undefined || indexed.length === 0) return [];

    return [
      diagnostic({
        code: 'indexing-mismatch',
        severity: 'warning',
        collection: first.descriptor.collection,
        sourcePath: first.descriptor.sourcePath,
        data: {
          indexed: indexed.map((entry) => entry.descriptor.locale),
          noindex: noindex.map((entry) => entry.descriptor.locale),
        },
        suggestions: [],
      }),
    ];
  });
}

/**
 * Runs the checks shared by the synchronous and streaming content pipelines.
 *
 * @param collections - Declared collections.
 * @param taxonomies - Declared taxonomies.
 * @param entries - Kept entries in their lightweight projection.
 * @param structure - Every structurally valid entry.
 * @returns Unused test-content, duplicate-order, related-reference, noindex info and indexing mismatch diagnostics.
 */
export function contentReferenceDiagnostics(
  collections: Readonly<Record<string, Collection>>,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  entries: readonly OrderedEntry[],
  structure: readonly EntryDescriptor[],
): Diagnostic[] {
  return [
    ...unusedPatterns(collections, structure, 'unused-test-only'),
    ...duplicateTaxonomyOrders(collections, taxonomies, entries),
    ...relatedReferenceDiagnostics(collections, entries),
    ...indexingDiagnostics(collections, taxonomies, entries),
    ...indexingMismatches(collections, entries),
  ];
}

/**
 * Joins a structural analysis with the delegated tool's documents.
 *
 * @param input - The analysis, the documents, the source's diagnostics, the collections, the taxonomies, the
 *   environment.
 * @returns The assembly: an entry exists only if its structure, frontmatter and references are valid and the
 *   environment keeps it; every diagnostic, sorted; deterministic, whatever the documents' order.
 * @throws {TypeError} On a reference to an undeclared taxonomy or a duplicated document: invalid input.
 *
 * @example
 * const assembly = assemble({
 *   analysis, documents, sourceDiagnostics, collections, taxonomies,
 *   environment: { drafts: 'exclude', testContent: 'exclude' },
 * });
 */
export function assemble(input: AssembleInput): Assembly {
  const { analysis, collections, taxonomies, environment } = input;

  resolveTaxonomies(collections, taxonomies);

  const documents = new Map<string, SourceDocument>();

  for (const document of input.documents) {
    if (documents.has(idOf(document)))
      throw createTypeError(
        'duplicate-document',
        `assemble: duplicated document "${document.sourcePath}". Pass each document once per collection.`,
      );

    documents.set(idOf(document), document);
  }

  const failedInSource = new Set(
    input.sourceDiagnostics.flatMap((d) =>
      d.severity === 'error' && d.sourcePath !== null
        ? [idOf({ collection: d.collection, sourcePath: d.sourcePath })]
        : [],
    ),
  );

  const diagnostics: Diagnostic[] = [...analysis.diagnostics, ...input.sourceDiagnostics];
  const entries: Entry[] = [];
  const excluded: { entry: SourceInput; reason: 'draft' | 'test-content' | 'scheduled' }[] = [];

  for (const descriptor of analysis.entries) {
    const collection = collections[descriptor.collection];

    if (collection === undefined) continue;

    const document = documents.get(idOf(descriptor));

    if (document === undefined) {
      if (!failedInSource.has(idOf(descriptor))) {
        diagnostics.push(missingDocument(descriptor));
      }

      continue;
    }

    const outcome = joinEntry(descriptor, document, collection, taxonomies, environment);

    if (outcome.kind === 'entry') {
      entries.push(outcome.entry);
      diagnostics.push(...outcome.warnings);
    } else if (outcome.kind === 'excluded') {
      excluded.push({
        entry: { collection: descriptor.collection, sourcePath: descriptor.sourcePath },
        reason: outcome.reason,
      });
    } else diagnostics.push(...outcome.errors);
  }

  const lightEntries = entries.map((entry) => orderedEntryOf(entry, collections, taxonomies));

  diagnostics.push(...contentReferenceDiagnostics(collections, taxonomies, lightEntries, analysis.entries));

  return Object.freeze({
    entries: Object.freeze(entries),
    diagnostics: Object.freeze(diagnostics.sort(compareDiagnostics)),
    excluded: Object.freeze(excluded.sort(compareExcluded)),
    structure: analysis.entries,
  });
}
