/**
 * The pure core of figatellultimate: locales, collection grammars, path parsing, URLs, the content's required message
 * keys, diagnostics, the ports of the delegated tools, and the `Result` type.
 *
 * What it does: from declared locales and collections and a list of source paths (no file system), `analyze` gives
 * every valid entry descriptor and every diagnostic; `loadContent` lists the paths and joins the delegated tool's
 * documents through the ports. Everything else (reading files, frontmatter, schemas, MDX, watching) is delegated.
 *
 * Key design decisions:
 *     - figatellultimate is a DX layer, not a content engine: structure deduced from paths, actionable diagnostics,
 *       narrowed typed access, content-derived messages; generic content processing stays with a delegated tool, behind
 *       a port, replaceable.
 *     - Pure: no I/O, no Node builtin, never reads `process`; imports no other figatellultimate package and has no
 *       dependency. Expected failures are values (`Result`, diagnostics), never exceptions.
 *     - One rule, one implementation: only `parseEntryPath` turns a path into segments, a key and a route, only the
 *       `UrlBuilder` turns a route into a URL.
 *     - Deterministic and frozen: code-unit ordering, frozen declarations, descriptors, diagnostics and analyses.
 *     - Paths are POSIX and collection-relative everywhere; never an absolute path in a diagnostic.
 *
 * Limitations:
 *     - In free-depth grammars, a first folder that looks like an undeclared locale (`de/x.mdx`) is a regular segment:
 *       the locale position is ambiguous by nature there.
 *     - With an optional locale placed after segments, a segment named like a locale is read as a segment.
 *     - `combine` must receive already-typed results: an inline `ok(x)` passed to it infers its warnings as `unknown`.
 */
export { DEFAULT_EXTENSIONS } from './paths/parse/context.js';
export { grammarShape } from './paths/parse/shape.js';
export { analyze, hasErrors, type Analysis, type AnalyzeInput, type SourceInput } from './paths/analyze.js';
export { assemble, type Assembly, type AssembleInput, type Entry } from './content/assemble.js';
export { withoutCode } from './content/code.js';
export { deadLinks, siteAddressesOf, type DeadLinksInput, type SiteAddresses } from './content/links.js';
export { localImageReferences, type ImageReference, type ImageSource } from './content/images.js';
export { readingOf, WORDS_PER_MINUTE, type Reading } from './content/reading.js';
export { publishedTimeOf } from './content/published-time.js';
export {
  resolveLastModified,
  type LastModifiedCandidates,
  type LastModifiedSource,
  type ResolvedLastModified,
} from './content/last-modified.js';
export { relatedOf, type RelatedInput } from './content/related.js';
export {
  defineCollection,
  exposedToLlms,
  matchesReservation,
  InvalidCollectionError,
  type Collection,
  type CollectionInput,
  type MetadataFields,
  SCHEMA_TYPES,
  type SchemaType,
  type FolderPages,
  type CollectionMessages,
  type FolderPagesDeclaration,
  type Related,
  type RelatedDeclaration,
} from './declarations/collection.js';
export {
  collectionFrontmatterJsonSchema,
  JSON_SCHEMA_DRAFT,
  taxonomyJsonSchema,
  type CollectionJsonSchemaOptions,
  type JsonSchemaObject,
} from './declarations/json-schema.js';
export {
  defineConfig,
  parseConfig,
  searchScopesOf,
  GENERATED_HEADER,
  InvalidConfigError,
  type FigatellultimateConfig,
  type NavigationItem,
  type SearchConfigOptions,
  type SearchFilterRule,
  type MessagesOptions,
  type MdxHighlight,
  type MdxHighlightLanguages,
  type MdxOptions,
  type MdxClientComponent,
  type MdxEvaluation,
} from './config.js';
export { codeGroupMarkerConflict, DEFAULT_CODE_GROUPS, type MdxCodeGroup } from './declarations/code-groups.js';
export {
  CODE_GROUP_MESSAGES,
  requiredCodeGroupMessages,
  translatedCodeGroupLabel,
  type CodeGroupMessageKey,
} from './messages/code-groups.js';
export type {
  CannotListDirectoryDiagnostic,
  InvalidRedirectDiagnostic,
  InvalidRedirectsFileDiagnostic,
  NestedDirectoriesDiagnostic,
  MissingImageDiagnostic,
  DoubtfulRedirectDiagnostic,
  MissingRedirectDiagnostic,
  CaseCollisionDiagnostic,
  Diagnostic,
  DiagnosticCode,
  DuplicateDefaultLocaleDiagnostic,
  DuplicateRelatedEntryDiagnostic,
  DuplicateTaxonomyOrderDiagnostic,
  DuplicateTaxonomyTermDiagnostic,
  ErrorDiagnostic,
  FileErrorDiagnostic,
  IndexForbiddenDiagnostic,
  InvalidDraftFlagDiagnostic,
  InvalidFrontmatterDiagnostic,
  InvalidMetadataFieldDiagnostic,
  UnknownInheritLocaleDiagnostic,
  MissingInheritSourceDiagnostic,
  InheritCycleDiagnostic,
  MissingSharedFieldDiagnostic,
  InvalidFrontmatterFieldDiagnostic,
  InvalidNameDiagnostic,
  InvalidRelatedFieldDiagnostic,
  InvalidTaxonomyOrderDiagnostic,
  InvalidTaxonomyReferenceDiagnostic,
  KeyCollisionDiagnostic,
  MissingDocumentDiagnostic,
  MissingFrontmatterFieldDiagnostic,
  MissingLocaleDiagnostic,
  MissingMdxComponentDiagnostic,
  MissingTranslationDiagnostic,
  MigrationIdentityDiagnostic,
  NameTooLongDiagnostic,
  OrphanTaxonomyOrderDiagnostic,
  TermPageCollisionDiagnostic,
  RouteShadowedDiagnostic,
  SelfRelatedEntryDiagnostic,
  UglyIndexDiagnostic,
  UnexpectedDepthDiagnostic,
  UnknownLocaleDiagnostic,
  UnknownRelatedEntryDiagnostic,
  UntidyNameDiagnostic,
  OwnRootDiagnostic,
  UnknownTaxonomyTermDiagnostic,
  UnknownTermContentDiagnostic,
  UnreadableSourceDiagnostic,
  UnsupportedMdxEsmDiagnostic,
  UnsupportedMdxExpressionDiagnostic,
  UnsupportedMdxPropDiagnostic,
  UnusedFolderImageDiagnostic,
  UnwrittenFieldDiagnostic,
  StrippedFieldDiagnostic,
  FolderImageFallbackDiagnostic,
  CollectionNoindexDiagnostic,
  TaxonomyNoindexDiagnostic,
  EntryNoindexDiagnostic,
  ExtensionMismatchDiagnostic,
  IndexingMismatchDiagnostic,
  UnknownCanonicalDiagnostic,
  CanonicalElsewhereDiagnostic,
  DeadLinkDiagnostic,
  EmptyMetadataFieldDiagnostic,
  LongArticleDiagnostic,
  ShallowGitHistoryDiagnostic,
  InfoDiagnostic,
  UnusedReservationDiagnostic,
  UnusedTestOnlyDiagnostic,
  UrlCollisionDiagnostic,
  WarningDiagnostic,
} from './shared/diagnostics.js';
export {
  join,
  locale,
  rest,
  segment,
  slug,
  type Grammar,
  type GrammarPart,
  type JoinPart,
  type LocalePart,
  type RestPart,
  type RouteNames,
  type RoutePart,
  type SegmentNames,
  type SegmentPart,
  type SlugPart,
} from './declarations/grammar.js';
export {
  InvalidContentSourceError,
  loadContent,
  streamContent,
  type ContentEvent,
  type LoadContentInput,
} from './content/load.js';
export {
  defineLocales,
  InvalidLocalesError,
  isLocaleCode,
  type LocaleInfo,
  type LocaleInfoInput,
  type LocaleNotation,
  type Locales,
  type LocalesInput,
} from './declarations/locales.js';
export { contentMessageTree, type MessageNode, type MessageTree } from './messages/content-tree.js';
export type { EntryDescriptor } from './paths/descriptor.js';
export { folderPagesOf, type FolderPage, type FolderPagesInput } from './paths/folders.js';
export {
  termListsOf,
  termPagesOf,
  type TermList,
  type TermPage,
  type TermPagesInput,
  type TermsOf,
} from './content/term-pages.js';
export { routeShadowings, routesOf, type Route, type RouteShadowingsInput } from './content/routes.js';
export { parseEntryPath } from './paths/parse.js';
export { entryPathOf, type EntryPathParts } from './paths/entry-path.js';
export {
  planMigration,
  type MigrationDiagnostic,
  type MigrationInput,
  type MigrationMove,
  type MigrationPlan,
  type MigrationTarget,
  type MigrationWarning,
} from './paths/migration.js';
export { DEFAULT_MDX_EVALUATION } from './declarations/mdx-evaluation.js';
export type {
  AbortSignalLike,
  CompleteWritten,
  ContentSource,
  Environment,
  ListError,
  PathLister,
  SourceDocument,
  SourceEvent,
  TypeImport,
  TypeSource,
} from './content/ports.js';
export {
  attachErrorCode,
  createError,
  createRangeError,
  createTypeError,
  DIAGNOSTICS_DOCS_URL,
  diagnosticDocUrl,
  ERROR_CODES,
  errorDocUrl,
  ERRORS_DOCS_URL,
  FigatellultimateError,
  formatCodedMessage,
  isCodedError,
  isErrorCode,
  type CodedError,
  type ErrorCode,
} from './shared/errors.js';
export {
  andThen,
  combine,
  err,
  map,
  mapErr,
  ok,
  type Err,
  type ErrorOf,
  type Ok,
  type Result,
  type ValuesOf,
  type WarningOf,
} from './shared/result.js';
export { suggest } from './shared/suggest.js';
export { parseContentDate } from './shared/dates.js';
export {
  PAGEFIND_COLLECTION_FILTER,
  PAGEFIND_DATE_META,
  PAGEFIND_SCOPE_FILTER,
  PAGEFIND_SORT_KEYS,
} from './shared/pagefind.js';
export { entryIndexing, forbidsIndexing, type EntryIndexing } from './shared/robots.js';
export { compareDiagnostics } from './shared/diagnostics.js';
export {
  defineTaxonomy,
  InvalidTaxonomyError,
  termListOptionsOf,
  type Taxonomy,
  type TaxonomyOptions,
  type TermListOptions,
  type TermPages,
} from './declarations/taxonomy.js';
export {
  blogPreset,
  landingPagesCollection,
  pagesCollection,
  type BlogAuthorsOptions,
  type BlogPreset,
  type BlogPresetOptions,
  type BlogSeriesOptions,
  type BlogTagPagesOptions,
  type BlogTagsOptions,
  type LandingPagesCollectionOptions,
  type PagesCollectionOptions,
  type PresetNavigationItem,
} from './declarations/presets.js';
export { createUrlBuilder, InvalidUrlOptionsError, type UrlBuilder, type UrlOptions } from './paths/url.js';
export {
  findUnredirectedRenames,
  requestPath,
  sourceOf,
  formatRedirectsFile,
  formatVercelRedirects,
  validateRedirects,
  type RedirectIssue,
  type RedirectIssueKind,
  type VercelRedirect,
  type MigrationRedirect,
} from './paths/redirects.js';
