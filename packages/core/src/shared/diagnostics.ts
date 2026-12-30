/**
 * Diagnostics: every problem the content can have, as data, discriminated by `code`.
 *
 * Key design decisions:
 *     - Data only, no message text: the CLI formats each code in English (where, why, how to fix); tests compare data.
 *     - A fixed severity per code, never configurable: an error fails the build, a warning points at a probable
 *       mistake, an info tells what the build chose on its own (a folder's image taken from its newest entry).
 *     - Paths are collection-relative POSIX paths, never absolute: nothing of the machine leaks into a report.
 *     - "Did you mean" suggestions travel with the diagnostic.
 *     - A deterministic order (`compareDiagnostics`), whatever the input's.
 */
interface DiagnosticOf<C extends string, S extends 'error' | 'warning' | 'info', D, P extends string | null = string> {
  readonly code: C;
  readonly severity: S;
  readonly collection: string;
  /** Collection-relative POSIX path; `null` for diagnostics about the declaration itself. */
  readonly sourcePath: P;
  readonly data: D;
  /** Fix suggestions ("did you mean", sanitized names…), possibly empty. */
  readonly suggestions: readonly string[];
}

/** Which part of the path a name belongs to: a segment name, or `'slug'`. */
type NamePart = string;

/** A folder or file name breaking the naming rule (lowercase letters, digits and dashes); the sanitized name suggested. */
export type InvalidNameDiagnostic = DiagnosticOf<
  'invalid-name',
  'error',
  { readonly name: string; readonly part: NamePart }
>;
/** A folder or file name longer than the collection allows. */
export type NameTooLongDiagnostic = DiagnosticOf<
  'name-too-long',
  'error',
  { readonly name: string; readonly part: NamePart; readonly length: number; readonly max: number }
>;
/** A file at a depth the collection's grammar does not accept, with the expected shape. */
export type UnexpectedDepthDiagnostic = DiagnosticOf<
  'unexpected-depth',
  'error',
  { readonly expected: string; readonly folders: number }
>;
/** A folder at the locale position that is not a declared locale. */
export type UnknownLocaleDiagnostic = DiagnosticOf<
  'unknown-locale',
  'error',
  { readonly folder: string; readonly locales: readonly string[] }
>;
/** A file outside any locale folder, in the explicit notation. */
export type MissingLocaleDiagnostic = DiagnosticOf<'missing-locale', 'error', { readonly locales: readonly string[] }>;
/** An `index.mdx` where the collection forbids one (at its root, or directly under a segment). */
export type IndexForbiddenDiagnostic = DiagnosticOf<
  'index-forbidden',
  'error',
  /** Segment directly above the index file; `null` for the collection root. */
  { readonly under: string | null }
>;
/** Two versions of one entry in the default locale (implicit and explicit notations mixed). */
export type DuplicateDefaultLocaleDiagnostic = DiagnosticOf<
  'duplicate-default-locale',
  'error',
  { readonly key: string; readonly locale: string; readonly others: readonly string[] }
>;
/** Two files resolving to the same entry in one locale. */
export type KeyCollisionDiagnostic = DiagnosticOf<
  'key-collision',
  'error',
  { readonly key: string; readonly locale: string; readonly others: readonly string[] }
>;
/** Two entries, possibly of different collections, with the same URL. */
export type UrlCollisionDiagnostic = DiagnosticOf<
  'url-collision',
  'error',
  { readonly url: string; readonly others: readonly { readonly collection: string; readonly sourcePath: string }[] }
>;
/** An entry whose URL is a folder page's, e.g. an `index.mdx` in a folder that has its own page. */
export type FolderPageCollisionDiagnostic = DiagnosticOf<
  'folder-page-collision',
  'error',
  { readonly url: string; readonly level: string | null }
>;
/** A listing's index at a folder's batch URL (`<index>/pages/<n>`): on each of the listing's entries. */
export type ListingIndexCollisionDiagnostic = DiagnosticOf<
  'listing-index-collision',
  'error',
  { readonly url: string; readonly folder: string }
>;
/** A term page whose URL is an entry's or a folder page's: on the entry, or on the folder's collection. */
export type TermPageCollisionDiagnostic = DiagnosticOf<
  'term-page-collision',
  'error',
  { readonly url: string; readonly taxonomy: string; readonly term: string },
  string | null
>;
/**
 * A page of a split app under another route's prefix, which answers its path first: its own route never serves it.
 * `route` is its own route's base, `shadowedBy` the one taking it; `sourcePath` is `null` for a folder or term page.
 * `folder`: the app's optional catch-all (`[locale]/tags/[[...url]]`) that takes the root of the term pages.
 * `taxonomy`: the one whose page or index it is; absent for a collection's.
 */
export type RouteShadowedDiagnostic = DiagnosticOf<
  'route-shadowed',
  'error',
  {
    readonly url: string;
    readonly route: string;
    readonly shadowedBy: string;
    readonly folder?: string;
    readonly taxonomy?: string;
  },
  string | null
>;
/**
 * What is at the root of a taxonomy's pages (`/tags`) is not what the config declares (`pages.root`): a page of the
 * site's own that it does not announce (`found`), or nothing where it announces a page or the list of the terms.
 * `sourcePath` is `null` unless it is a content file.
 */
export type OwnRootDiagnostic = DiagnosticOf<
  'own-root',
  'warning',
  {
    readonly url: string;
    readonly taxonomy: string;
    /** The URL segment of the taxonomy's pages, e.g. `tags`. */
    readonly base: string;
    readonly declared: 'list' | 'own' | 'none';
    /** A page of the site's own, the app's page that lists the terms without a list to show, or nothing. */
    readonly found: 'own' | 'list' | null;
  },
  string | null
>;
/** A migration target whose reparsed identity differs from the entry it came from. */
export type MigrationIdentityDiagnostic = DiagnosticOf<
  'migration-identity',
  'error',
  {
    readonly expected: {
      readonly locale: string;
      readonly key: string;
      readonly route: string;
      readonly segments: Readonly<Record<string, string>>;
    };
    readonly found: {
      readonly locale: string;
      readonly key: string;
      readonly route: string;
      readonly segments: Readonly<Record<string, string>>;
    };
  }
>;
/** Two files differing only by case: one file on case-insensitive file systems. */
export type CaseCollisionDiagnostic = DiagnosticOf<'case-collision', 'error', { readonly others: readonly string[] }>;
/** A file next to a folder of the same name: `a.mdx` beside `a/`, better moved to `a/index.mdx`. */
export type UglyIndexDiagnostic = DiagnosticOf<'ugly-index', 'warning', { readonly folder: string }>;
/** A valid name with two dashes in a row, or one at its end (`my--page`, `my-page-`); the tidy name suggested. */
export type UntidyNameDiagnostic = DiagnosticOf<
  'untidy-name',
  'warning',
  { readonly name: string; readonly part: 'folder' | 'slug' }
>;
/** A folder image declared for a folder the content does not have. */
export type UnusedFolderImageDiagnostic = DiagnosticOf<
  'unused-folder-image',
  'warning',
  { readonly path: string },
  null
>;
/**
 * A folder shown with an image (its page, or its preview on its parent's page) that declares none: it shows its
 * newest entry's (`newest-entry`), or none when the collection has no image field (`none`).
 */
export type FolderImageFallbackDiagnostic = DiagnosticOf<
  'folder-image-fallback',
  'info',
  { readonly path: string; readonly fallback: 'newest-entry' | 'none' },
  null
>;
/** A mounted collection declared `indexed: false`: reminds the build how many entries stay `noindex` (and opted in). */
export type CollectionNoindexDiagnostic = DiagnosticOf<
  'collection-noindex',
  'info',
  { readonly entries: number; readonly optedIn: number },
  null
>;
/** A taxonomy whose term pages are declared `indexed: false`: reminds the build they stay `noindex`. */
export type TaxonomyNoindexDiagnostic = DiagnosticOf<'taxonomy-noindex', 'info', { readonly base: string }, null>;
/** An entry in an indexed collection marked `noindex` / `none` in frontmatter: excluded from sitemap, llms, feeds and search. */
export type EntryNoindexDiagnostic = DiagnosticOf<'entry-noindex', 'info', { readonly directives: string }>;
/** A page search engines may index in some of its languages only, reported once, on its first `noindex` version. */
export type IndexingMismatchDiagnostic = DiagnosticOf<
  'indexing-mismatch',
  'warning',
  /** The page's locales, by whether search engines may index them; neither list is empty. */
  { readonly indexed: readonly string[]; readonly noindex: readonly string[] }
>;
/** A canonical written as a path no page of the site has; the closest pages suggested. */
export type UnknownCanonicalDiagnostic = DiagnosticOf<
  'unknown-canonical',
  'error',
  { readonly field: string; readonly url: string }
>;
/**
 * A page naming another address as its original, and what search engines are told: that address (`canonical`), or
 * nothing but to leave the page out (`noindex`, which wins when both are written).
 */
export type CanonicalElsewhereDiagnostic = DiagnosticOf<
  'canonical-elsewhere',
  'info',
  { readonly treatment: 'canonical' | 'noindex' }
>;
/** A link of an entry's body to an address of the site that no page has, as written; the closest pages suggested. */
export type DeadLinkDiagnostic = DiagnosticOf<
  'dead-link',
  'warning',
  { readonly link: string; readonly fragment?: string }
>;
/** A title, a description or an image declared as metadata, written with nothing but spaces: read as left out. */
export type EmptyMetadataFieldDiagnostic = DiagnosticOf<'empty-metadata-field', 'warning', { readonly field: string }>;
/** A long article, measured in normalized Unicode code points, with its resolved series membership. */
export type LongArticleDiagnostic = DiagnosticOf<
  'long-article',
  'warning',
  { readonly length: number; readonly threshold: number; readonly inSeries: boolean }
>;
/**
 * Entries of a collection whose modification date comes from git, built from a shallow clone that cuts their history
 * off: git does not know when they last changed, so they have none. `entries` counts them; `field` is the
 * collection's `modifiedTime` metadata field, `null` when it declares none.
 */
export type ShallowGitHistoryDiagnostic = DiagnosticOf<
  'shallow-git-history',
  'warning',
  { readonly entries: number; readonly field: string | null },
  null
>;
/** A `reserved` pattern matching no entry: a typo, or a route that no longer needs it. */
export type UnusedReservationDiagnostic = DiagnosticOf<
  'unused-reservation',
  'warning',
  { readonly pattern: string },
  null
>;

/** A frontmatter field the collection requires, absent. */
export type MissingFrontmatterFieldDiagnostic = DiagnosticOf<
  'missing-frontmatter-field',
  'error',
  { readonly field: string }
>;
/** A frontmatter field rejected by the collection's schema. */
export type InvalidFrontmatterFieldDiagnostic = DiagnosticOf<
  'invalid-frontmatter-field',
  'error',
  /** `message` is the schema library's text. */
  { readonly field: string; readonly message: string }
>;
/** Frontmatter rejected by the collection's schema as a whole. */
export type InvalidFrontmatterDiagnostic = DiagnosticOf<'invalid-frontmatter', 'error', { readonly message: string }>;
/** A file the content source could not read. */
export type UnreadableSourceDiagnostic = DiagnosticOf<'unreadable-source', 'error', { readonly message: string }>;
/** `inherit:` names a locale the site does not declare; the closest locales suggested. */
export type UnknownInheritLocaleDiagnostic = DiagnosticOf<
  'unknown-inherit-locale',
  'error',
  { readonly locale: string }
>;
/** `inherit:` names a locale with no version of this entry (same key) to take its fields from. */
export type MissingInheritSourceDiagnostic = DiagnosticOf<
  'missing-inherit-source',
  'error',
  { readonly locale: string; readonly key: string }
>;
/** Versions inheriting from each other in a loop (`fr` from `en`, `en` from `fr`): no field to start from. */
export type InheritCycleDiagnostic = DiagnosticOf<'inherit-cycle', 'error', { readonly locales: readonly string[] }>;
/** A required `shared` field a translation leaves out, with no version in the default locale to take it from. */
export type MissingSharedFieldDiagnostic = DiagnosticOf<
  'missing-shared-field',
  'error',
  { readonly field: string; readonly locale: string; readonly key: string }
>;
/** A listed file for which the content source produced no document (often unclosed YAML). */
export type MissingDocumentDiagnostic = DiagnosticOf<
  'missing-document',
  'error',
  /** Whether the content source's own selection takes the file: `false` when its patterns leave it out. */
  { readonly selected: boolean }
>;
/** An extension only one side reads: the config's `extensions`, or the content source's own selection. */
export type ExtensionMismatchDiagnostic = DiagnosticOf<
  'extension-mismatch',
  'error',
  {
    readonly extension: string;
    /** How many files are left out. */
    readonly files: number;
    readonly missingFrom: 'config' | 'source';
    /** The config's `extensions`. */
    readonly extensions: readonly string[];
  },
  null
>;
/** A frontmatter field an option names and no file writes, while a file writes a close name. */
export type UnwrittenFieldDiagnostic = DiagnosticOf<
  'unwritten-field',
  'warning',
  /** The option naming the field, e.g. `metadata.image`. */
  { readonly option: string; readonly field: string },
  null
>;
/** A frontmatter field an option names and files write, which the collection's schema leaves out: its values are lost. */
export type StrippedFieldDiagnostic = DiagnosticOf<
  'stripped-field',
  'warning',
  /** The option naming the field, e.g. `references`. */
  { readonly option: string; readonly field: string },
  null
>;
/** A reference to a term the taxonomy does not declare; the closest terms suggested. */
export type UnknownTaxonomyTermDiagnostic = DiagnosticOf<
  'unknown-taxonomy-term',
  'error',
  { readonly field: string; readonly taxonomy: string; readonly term: string }
>;
/** The same term twice in one reference field. */
export type DuplicateTaxonomyTermDiagnostic = DiagnosticOf<
  'duplicate-taxonomy-term',
  'error',
  { readonly field: string; readonly term: string }
>;
/** A reference field holding neither a term nor a list of terms. */
export type InvalidTaxonomyReferenceDiagnostic = DiagnosticOf<
  'invalid-taxonomy-reference',
  'error',
  { readonly field: string; readonly taxonomy: string }
>;
/** An ordered taxonomy's order field holding something other than a positive integer. */
export type InvalidTaxonomyOrderDiagnostic = DiagnosticOf<
  'invalid-taxonomy-order',
  'error',
  { readonly field: string; readonly taxonomy: string }
>;
/** An ordered taxonomy's order field set on an entry that references no term of that taxonomy. */
export type OrphanTaxonomyOrderDiagnostic = DiagnosticOf<
  'orphan-taxonomy-order',
  'error',
  { readonly field: string; readonly taxonomy: string }
>;
/** Two kept entries in the same locale and term of an ordered taxonomy sharing the same order number. */
export type DuplicateTaxonomyOrderDiagnostic = DiagnosticOf<
  'duplicate-taxonomy-order',
  'error',
  {
    readonly field: string;
    readonly taxonomy: string;
    readonly term: string;
    readonly order: number;
    readonly others: readonly string[];
  }
>;
/** A taxonomy's content file whose name is not one of its terms; the closest terms suggested. */
export type UnknownTermContentDiagnostic = DiagnosticOf<
  'unknown-term-content',
  'error',
  { readonly taxonomy: string; readonly term: string }
>;
/** A draft field that is not a boolean. */
export type InvalidDraftFlagDiagnostic = DiagnosticOf<'invalid-draft-flag', 'error', { readonly field: string }>;
/** A frontmatter field declared as metadata whose value does not match its expected type. */
export type InvalidMetadataFieldDiagnostic = DiagnosticOf<
  'invalid-metadata-field',
  'error',
  /** A frontmatter field declared as metadata, and what it must hold. */
  {
    readonly field: string;
    readonly expected: 'text' | 'list of texts' | 'robots directives' | 'canonical URL' | 'number' | 'date' | 'boolean';
  }
>;
/** An explicit related-entry field holding something other than a list of entry keys. */
export type InvalidRelatedFieldDiagnostic = DiagnosticOf<'invalid-related-field', 'error', { readonly field: string }>;
/** The same entry key twice in an explicit related-entry list. */
export type DuplicateRelatedEntryDiagnostic = DiagnosticOf<
  'duplicate-related-entry',
  'error',
  { readonly field: string; readonly key: string }
>;
/** An entry naming itself in its explicit related-entry list. */
export type SelfRelatedEntryDiagnostic = DiagnosticOf<
  'self-related-entry',
  'error',
  { readonly field: string; readonly key: string }
>;
/** An explicit related key naming no page: `reason` says whether the entry, its translation or its page is missing. */
export type UnknownRelatedEntryDiagnostic = DiagnosticOf<
  'unknown-related-entry',
  'error',
  {
    readonly field: string;
    /** The key as written, its collection's prefix included. */
    readonly key: string;
    readonly locale: string;
    /** The collection the key names. */
    readonly target: string;
    readonly reason: 'unknown-collection' | 'unknown-entry' | 'untranslated' | 'unmounted';
  }
>;
/** A configured MDX client component whose module does not exist. */
export type MissingMdxComponentDiagnostic = DiagnosticOf<
  'missing-mdx-component',
  'error',
  { readonly component: string; readonly from: string },
  string | null
>;
/** An MDX import or export, outside the static content contract. */
export type UnsupportedMdxEsmDiagnostic = DiagnosticOf<
  'unsupported-mdx-esm',
  'error',
  { readonly kind: 'import' | 'export' }
>;
/** A JavaScript expression in MDX content; comments are allowed. */
export type UnsupportedMdxExpressionDiagnostic = DiagnosticOf<
  'unsupported-mdx-expression',
  'error',
  { readonly location: 'flow' | 'text' }
>;
/** A computed or spread MDX component prop; literal values are allowed. */
export type UnsupportedMdxPropDiagnostic = DiagnosticOf<
  'unsupported-mdx-prop',
  'error',
  { readonly component: string; readonly property: string }
>;
/** A collection's directory that cannot be listed (missing, unreadable). */
export type CannotListDirectoryDiagnostic = DiagnosticOf<
  'cannot-list-directory',
  'error',
  { readonly directory: string; readonly reason: string },
  null
>;

/** Two collections whose folders are the same, or one inside the other (`directory` inside `otherDirectory`). */
export type NestedDirectoriesDiagnostic = DiagnosticOf<
  'nested-directories',
  'error',
  { readonly directory: string; readonly other: string; readonly otherDirectory: string },
  null
>;

/**
 * A local image the content references that is not in the app's public folder: in an entry's frontmatter field or
 * body (its `sourcePath`), or in a collection's folder images (`sourcePath` `null`); the closest files suggested.
 */
export type MissingImageDiagnostic = DiagnosticOf<
  'missing-image',
  'error',
  {
    /** The path needs quoting or encoding even when the file exists. */
    readonly bareSpace?: true;
    readonly image: string;
    /** The frontmatter field or the declaration (`folderPages.images["news"]`); `null` for the entry's body. */
    readonly field: string | null;
    readonly publicDirectory: string;
  },
  string | null
>;
/** The redirect table (`redirects.json`) is not a list of `{ from, to }`; `expected` is the shape of an item. */
export type InvalidRedirectsFileDiagnostic = DiagnosticOf<
  'invalid-redirects-file',
  'error',
  { readonly expected: string }
>;
/** A redirect that leads a reader nowhere, or through several hops; the closest pages suggested for its target. */
export type InvalidRedirectDiagnostic = DiagnosticOf<
  'invalid-redirect',
  'error',
  {
    readonly problem: 'invalid' | 'duplicate' | 'loop' | 'chain' | 'missing-target';
    readonly from: string;
    readonly to: string;
    /** Where a `chain` ends; `null` for the other problems. */
    readonly end: string | null;
  }
>;
/**
 * A redirect that may work and deserves a look: its target is no page of the content but the app may answer it, or it
 * is another writing of a page's address (`/fr/about` for `/about`), which the site redirects once more to `end`, or
 * its source is the address of a page, which it hides.
 */
export type DoubtfulRedirectDiagnostic = DiagnosticOf<
  'doubtful-redirect',
  'warning',
  {
    readonly problem: 'missing-target' | 'chain' | 'hidden-page';
    readonly from: string;
    readonly to: string;
    /** The page's own address for a `chain`; `null` otherwise. */
    readonly end: string | null;
  }
>;
/** A page's file renamed since the site keeps a redirect table, which does not redirect its old address. */
export type MissingRedirectDiagnostic = DiagnosticOf<
  'missing-redirect',
  'warning',
  { readonly from: string; readonly to: string }
>;
/** A `testOnly` pattern matching no entry. */
export type UnusedTestOnlyDiagnostic = DiagnosticOf<'unused-test-only', 'warning', { readonly pattern: string }, null>;

/**
 * An entry missing in a locale of a strict collection, reported on its version in the default locale (or its first
 * version in the locales' order), with the path the translation is expected at.
 */
export type MissingTranslationDiagnostic = DiagnosticOf<
  'missing-translation',
  'error',
  { readonly key: string; readonly locale: string; readonly expected: string }
>;

/** Every diagnostic that fails a build. */
export type ErrorDiagnostic =
  | InvalidNameDiagnostic
  | NameTooLongDiagnostic
  | UnexpectedDepthDiagnostic
  | UnknownLocaleDiagnostic
  | MissingLocaleDiagnostic
  | IndexForbiddenDiagnostic
  | DuplicateDefaultLocaleDiagnostic
  | MissingTranslationDiagnostic
  | KeyCollisionDiagnostic
  | UrlCollisionDiagnostic
  | FolderPageCollisionDiagnostic
  | ListingIndexCollisionDiagnostic
  | TermPageCollisionDiagnostic
  | RouteShadowedDiagnostic
  | MigrationIdentityDiagnostic
  | CaseCollisionDiagnostic
  | MissingFrontmatterFieldDiagnostic
  | InvalidFrontmatterFieldDiagnostic
  | InvalidFrontmatterDiagnostic
  | UnknownInheritLocaleDiagnostic
  | MissingInheritSourceDiagnostic
  | InheritCycleDiagnostic
  | MissingSharedFieldDiagnostic
  | UnreadableSourceDiagnostic
  | MissingDocumentDiagnostic
  | ExtensionMismatchDiagnostic
  | UnknownTaxonomyTermDiagnostic
  | DuplicateTaxonomyTermDiagnostic
  | InvalidTaxonomyReferenceDiagnostic
  | InvalidTaxonomyOrderDiagnostic
  | OrphanTaxonomyOrderDiagnostic
  | DuplicateTaxonomyOrderDiagnostic
  | UnknownTermContentDiagnostic
  | InvalidDraftFlagDiagnostic
  | InvalidMetadataFieldDiagnostic
  | UnknownCanonicalDiagnostic
  | InvalidRelatedFieldDiagnostic
  | DuplicateRelatedEntryDiagnostic
  | SelfRelatedEntryDiagnostic
  | UnknownRelatedEntryDiagnostic
  | MissingMdxComponentDiagnostic
  | UnsupportedMdxEsmDiagnostic
  | UnsupportedMdxExpressionDiagnostic
  | UnsupportedMdxPropDiagnostic
  | CannotListDirectoryDiagnostic
  | NestedDirectoriesDiagnostic
  | MissingImageDiagnostic
  | InvalidRedirectsFileDiagnostic
  | InvalidRedirectDiagnostic;

/** Every diagnostic reported without failing a build. */
export type WarningDiagnostic =
  | UglyIndexDiagnostic
  | UntidyNameDiagnostic
  | OwnRootDiagnostic
  | UnusedReservationDiagnostic
  | UnusedTestOnlyDiagnostic
  | UnusedFolderImageDiagnostic
  | UnwrittenFieldDiagnostic
  | StrippedFieldDiagnostic
  | IndexingMismatchDiagnostic
  | DeadLinkDiagnostic
  | EmptyMetadataFieldDiagnostic
  | LongArticleDiagnostic
  | ShallowGitHistoryDiagnostic
  | DoubtfulRedirectDiagnostic
  | MissingRedirectDiagnostic;

/** Every diagnostic telling what the build chose on its own: never a problem. */
export type InfoDiagnostic =
  | FolderImageFallbackDiagnostic
  | CollectionNoindexDiagnostic
  | TaxonomyNoindexDiagnostic
  | EntryNoindexDiagnostic
  | CanonicalElsewhereDiagnostic;

/** Every diagnostic, discriminated by `code`. Severities are fixed per code. */
export type Diagnostic = ErrorDiagnostic | WarningDiagnostic | InfoDiagnostic;

/** Every diagnostic code, e.g. `url-collision`. */
export type DiagnosticCode = Diagnostic['code'];

/** Errors about one file (as opposed to declaration-level ones, whose `sourcePath` is `null`). */
export type FileErrorDiagnostic = Extract<ErrorDiagnostic, { readonly sourcePath: string }>;

/**
 * Builds a frozen diagnostic.
 *
 * @param value - The diagnostic.
 * @returns The same, frozen.
 */
export function diagnostic<D extends Diagnostic>(value: D): D {
  Object.freeze(value.data);
  Object.freeze(value.suggestions);

  return Object.freeze(value);
}

/**
 * Code-unit comparison: an order that never depends on the machine's locale.
 *
 * @param a - A string.
 * @param b - Another string.
 * @returns A negative number, zero or a positive number.
 */
export function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Deterministic order of diagnostics: collection, path (declaration-level ones first), code, data.
 *
 * @param a - A diagnostic.
 * @param b - Another diagnostic.
 * @returns The order: collection, path (declaration-level ones first), code, data.
 *
 * @example
 * [...assembly.diagnostics, ...more].sort(compareDiagnostics);
 */
export function compareDiagnostics(a: Diagnostic, b: Diagnostic): number {
  return (
    compareText(a.collection, b.collection) ||
    compareText(a.sourcePath ?? '', b.sourcePath ?? '') ||
    compareText(a.code, b.code) ||
    compareText(JSON.stringify(a.data), JSON.stringify(b.data))
  );
}
