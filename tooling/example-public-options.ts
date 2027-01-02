/**
 * Enforces that every public option of the four main configuration types (`FigatellultimateConfig`, `CollectionInput`,
 * `MetadataFields`, `MdxTransformOptions`) is either:
 *   - demonstrated on a live page of `examples/next` and linked from its documentation in both languages (`shown`),
 *   - explained in one line as impossible to show on a rendered page (`unshowable`), or
 *   - tracked on the shrinking debt list of existing gaps (`owed`), which can never grow and fails once closed.
 *
 *     4 public TS interfaces ──> AST property names ──> PUBLIC_OPTION_EXAMPLES
 *       shown       ──> page exists on examples/next + proofs hold + FR & EN docs link to it
 *       unshowable  ──> non-empty single-line reason
 *       owed        ──> in OWED_OPTIONS_BASELINE (cannot grow) + completion probe still false (cannot stay stale)
 *
 * Key design decisions:
 *     - TypeScript's parser (`ts.createSourceFile`) reads the four public interfaces, `figatellultimate.config.ts`,
 *       `content-collections.ts` and `demo-data.ts` directly, so comments, JSDoc examples and strings are ignored.
 *     - Every `shown` entry carries concrete usage proofs (frontmatter fields, rendered MDX client components, split
 *       route files, taxonomy terms, unmounted bio files or folder structures) so renaming a page or dropping the
 *       option from it fails the check immediately.
 *     - Prose links are read outside fenced code blocks and inline code spans, and image syntax (`![...](...)`) is
 *       ignored so code snippets or screenshots never count as live links.
 *     - `OWED_OPTIONS_BASELINE` acts as a strict ratchet: new options cannot be added to `owed`, and removing an option
 *       from `owed` requires removing it from the baseline too so it cannot regress later.
 *
 * Limitations: proves that each `shown` option is configured, used on its declared page and linked from both languages'
 * documentation; visual rendering in a built Next.js output remains `example:verify`'s job.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';

import { withoutCode } from '../packages/core/src/content/code.ts';

/** A public TypeScript interface whose properties must each be accounted for. */
export interface PublicOptionType {
  readonly name: string;
  readonly file: string;
}

/** The four public option interfaces enforced by this check. */
const PUBLIC_OPTION_TYPES: readonly PublicOptionType[] = [
  { name: 'FigatellultimateConfig', file: 'packages/core/src/config.ts' },
  { name: 'CollectionInput', file: 'packages/core/src/declarations/collection.ts' },
  { name: 'MetadataFields', file: 'packages/core/src/declarations/collection.ts' },
  { name: 'MdxTransformOptions', file: 'packages/content-collections/src/mdx.ts' },
];

/** Matching H2 or H3 headings in French and English documentation pages. */
interface SectionTitles {
  readonly fr: string;
  readonly en: string;
  readonly level?: 2 | 3;
}

/** Concrete check proving that `examples/next` and the declared page still actively use an option. */
type UsageProof =
  | {
      readonly kind: 'config-property';
      readonly file: 'figatellultimate' | 'content-collections';
      readonly property: string;
    }
  | { readonly kind: 'split-route'; readonly routeFile: string }
  | { readonly kind: 'taxonomy-term'; readonly taxonomy: 'authors' | 'series' | 'tags'; readonly term: string }
  | { readonly kind: 'unmounted-bio'; readonly author: string }
  | { readonly kind: 'blog-folder' }
  | { readonly kind: 'blog-grammar' }
  | { readonly kind: 'blog-related' }
  | { readonly kind: 'mdx-client-component' }
  | { readonly kind: 'frontmatter-field'; readonly field: string; readonly bothLocales?: boolean }
  | {
      readonly kind: 'mdx-syntax';
      readonly syntax: 'callout' | 'figure' | 'llm-exclude' | 'footnote' | 'code-group' | 'external-link';
    };

/** Machine check that turns true once an owed option has been shown, so it cannot remain on the owed list. */
type OwedCompletionProbe =
  | {
      readonly kind: 'config-property';
      readonly file: 'figatellultimate' | 'content-collections';
      readonly property: string;
    }
  | { readonly kind: 'preset-or-collection-property'; readonly property: string }
  | { readonly kind: 'any-frontmatter-field'; readonly field: string }
  | { readonly kind: 'doc-has-any-example-link'; readonly doc: string; readonly section?: SectionTitles }
  | { readonly kind: 'doc-links-prefix'; readonly doc: string; readonly prefix: string };

/** Declaration of how one public option is demonstrated, excused as unshowable, or tracked as owed debt. */
type OptionEntry =
  | {
      readonly kind: 'shown';
      /** Live page path on `examples/next` in the default locale (French), e.g. `'/'`, `'/blog'`, `'/authors/napoleon'`. */
      readonly page: string;
      /** Documentation slug under `examples/next/content/pages/docs/<doc>.mdx` and `en/docs/<doc>.mdx`. */
      readonly doc: string;
      /** Optional H2 heading pair scoping the link check inside a multi-topic documentation page. */
      readonly section?: SectionTitles;
      /** Concrete proofs verifying that `examples/next` and `page` still use this option. */
      readonly proofs: readonly UsageProof[];
    }
  | {
      readonly kind: 'unshowable';
      /** Single-line explanation of why no page of a site can demonstrate this option. */
      readonly reason: string;
    }
  | {
      readonly kind: 'owed';
      /** Single-line explanation of what is still owed today (example usage or bilingual doc link). */
      readonly reason: string;
      /** Completion probe that fails the check once the option is shown so it leaves the owed list. */
      readonly probe: OwedCompletionProbe;
    };

/** Registry mapping `<TypeName>.<optionName>` to its live example, unshowable reason, or owed debt entry. */
export type OptionRegistry = Readonly<Record<string, OptionEntry>>;

/**
 * Frozen ratchet of option names owed when this check was introduced, grouped by interface.
 * Never add a new option here. When an owed option is shown on `examples/next` and linked from both languages' docs,
 * move its entry to `kind: 'shown'` and delete its name from this map so it can never regress into debt.
 */
const OWED_OPTIONS_BY_TYPE: Readonly<Record<string, readonly string[]>> = {
  FigatellultimateConfig: ['locales', 'urls', 'messages', 'navigation', 'search', 'extensions'],
  CollectionInput: ['route', 'reserved', 'shared', 'messages', 'searchable', 'indexed', 'strict', 'llms'],
  MetadataFields: ['publishedTime', 'modifiedTime', 'robots', 'noindex', 'canonical', 'order', 'type', 'schema'],
  MdxTransformOptions: [
    'origin',
    'codeGroups',
    'callouts',
    'figures',
    'llmExclude',
    'externalLinks',
    'remarkPlugins',
    'rehypePlugins',
    'rehypePluginsBefore',
  ],
};

/** Flattened `<TypeName>.<optionName>` keys derived from `OWED_OPTIONS_BY_TYPE`. */
export const OWED_OPTIONS_BASELINE: readonly string[] = Object.entries(OWED_OPTIONS_BY_TYPE).flatMap(
  ([typeName, props]) => props.map((prop) => `${typeName}.${prop}`),
);

/** Complete registry for all public options of the four enforced types. */
export const PUBLIC_OPTION_EXAMPLES: OptionRegistry = {
  // FigatellultimateConfig (13)
  'FigatellultimateConfig.locales': {
    kind: 'owed',
    reason: 'Configured with fr/en in examples/next, but docs/languages.mdx does not link to a live example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'languages' },
  },
  'FigatellultimateConfig.collections': {
    kind: 'shown',
    page: '/blog',
    doc: 'configuration',
    section: { fr: 'Routes', en: 'Routes' },
    proofs: [{ kind: 'config-property', file: 'figatellultimate', property: 'collections' }, { kind: 'blog-folder' }],
  },
  'FigatellultimateConfig.taxonomies': {
    kind: 'shown',
    page: '/authors/napoleon',
    doc: 'configuration',
    section: { fr: 'Taxonomies', en: 'Taxonomies' },
    proofs: [
      { kind: 'config-property', file: 'figatellultimate', property: 'taxonomies' },
      { kind: 'taxonomy-term', taxonomy: 'authors', term: 'napoleon' },
    ],
  },
  'FigatellultimateConfig.urls': {
    kind: 'owed',
    reason: 'Not set in examples/next/figatellultimate.config.ts yet (uses default URL options).',
    probe: { kind: 'config-property', file: 'figatellultimate', property: 'urls' },
  },
  'FigatellultimateConfig.source': {
    kind: 'unshowable',
    reason: 'Build-time content loader adapter (Content Collections); plumbing invisible on rendered pages.',
  },
  'FigatellultimateConfig.messages': {
    kind: 'owed',
    reason: 'Configured in examples/next, but docs/messages.mdx does not link to a live example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'messages' },
  },
  'FigatellultimateConfig.mdx': {
    kind: 'shown',
    page: '/',
    doc: 'mdx-components',
    proofs: [{ kind: 'config-property', file: 'figatellultimate', property: 'mdx' }, { kind: 'mdx-client-component' }],
  },
  'FigatellultimateConfig.output': {
    kind: 'unshowable',
    reason: 'Filesystem output folder for generated codegen modules; never appears on a rendered page.',
  },
  'FigatellultimateConfig.publicDirectory': {
    kind: 'unshowable',
    reason: 'Build-time filesystem folder where local image paths are checked; invisible on rendered pages.',
  },
  'FigatellultimateConfig.navigation': {
    kind: 'owed',
    reason: 'Configured in examples/next, but the Navigation section of docs/configuration.mdx links no live page yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'configuration',
      section: { fr: 'Navigation', en: 'Navigation' },
    },
  },
  'FigatellultimateConfig.search': {
    kind: 'owed',
    reason: 'Configured with docs/blog filters in examples/next, but docs/search.mdx links no live example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'search' },
  },
  'FigatellultimateConfig.extensions': {
    kind: 'owed',
    reason: 'Not set in examples/next/figatellultimate.config.ts yet (uses default .mdx extension only).',
    probe: { kind: 'config-property', file: 'figatellultimate', property: 'extensions' },
  },
  'FigatellultimateConfig.splitRoutes': {
    kind: 'shown',
    page: '/blog',
    doc: 'configuration',
    section: { fr: 'Routes', en: 'Routes' },
    proofs: [{ kind: 'split-route', routeFile: 'app/[locale]/blog/[[...url]]/page.tsx' }],
  },

  // CollectionInput (21)
  'CollectionInput.entry': {
    kind: 'unshowable',
    reason: 'Generated TypeScript symbol prefix (e.g. getBlogPost, BlogPost); invisible on rendered pages.',
  },
  'CollectionInput.base': {
    kind: 'shown',
    page: '/blog',
    doc: 'configuration',
    section: { fr: 'Routes', en: 'Routes' },
    proofs: [{ kind: 'blog-folder' }],
  },
  'CollectionInput.grammar': {
    kind: 'shown',
    page: '/blog/maquis/vigils/legend-of-invalidated-cache',
    doc: 'configuration',
    proofs: [{ kind: 'blog-grammar' }],
  },
  'CollectionInput.route': {
    kind: 'owed',
    reason: 'Active via landingPagesCollection (/lp/launch-v1), but docs/configuration.mdx does not link there yet.',
    probe: { kind: 'doc-links-prefix', doc: 'configuration', prefix: '/lp/' },
  },
  'CollectionInput.indexForbiddenUnder': {
    kind: 'unshowable',
    reason: 'Build-time validation rule forbidding index.mdx under named folders; invisible on a valid site.',
  },
  'CollectionInput.indexForbiddenAtRoot': {
    kind: 'unshowable',
    reason: 'Build-time validation rule forbidding index.mdx at a collection root; invisible on a valid site.',
  },
  'CollectionInput.reserved': {
    kind: 'owed',
    reason: 'Not configured on any collection in examples/next/figatellultimate.config.ts yet.',
    probe: { kind: 'preset-or-collection-property', property: 'reserved' },
  },
  'CollectionInput.maxNameLength': {
    kind: 'unshowable',
    reason: 'Build-time validation limit on segment and slug character length; invisible on a valid site.',
  },
  'CollectionInput.references': {
    kind: 'shown',
    page: '/authors/napoleon',
    doc: 'configuration',
    section: { fr: 'Taxonomies', en: 'Taxonomies' },
    proofs: [{ kind: 'taxonomy-term', taxonomy: 'authors', term: 'napoleon' }],
  },
  'CollectionInput.draft': {
    kind: 'unshowable',
    reason: 'Excludes unpublished draft entries from production builds; a published site has no draft page to link.',
  },
  'CollectionInput.testOnly': {
    kind: 'unshowable',
    reason: 'Excludes test-only entries from production builds; a published site has no test-only page to link.',
  },
  'CollectionInput.shared': {
    kind: 'owed',
    reason: 'Configured on pages and blog in examples/next, but docs/languages.mdx links no live example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'languages' },
  },
  'CollectionInput.messages': {
    kind: 'owed',
    reason: 'Active via pagesCollection and blogPreset, but docs/messages.mdx links no live example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'messages' },
  },
  'CollectionInput.metadata': {
    kind: 'shown',
    page: '/',
    doc: 'seo',
    section: { fr: 'Titre et description', en: 'Title and description' },
    proofs: [
      { kind: 'frontmatter-field', field: 'title', bothLocales: true },
      { kind: 'frontmatter-field', field: 'metadescription', bothLocales: true },
    ],
  },
  'CollectionInput.searchable': {
    kind: 'owed',
    reason: 'Active via landingPagesCollection (searchable: false), but docs/search.mdx links no live example yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'search' },
  },
  'CollectionInput.indexed': {
    kind: 'owed',
    reason: 'Set to false on blogPreset in examples/next, but docs/seo.mdx does not link to /blog yet.',
    probe: { kind: 'doc-links-prefix', doc: 'seo', prefix: '/blog' },
  },
  'CollectionInput.strict': {
    kind: 'owed',
    reason: 'Not configured on any collection in examples/next/figatellultimate.config.ts yet.',
    probe: { kind: 'preset-or-collection-property', property: 'strict' },
  },
  'CollectionInput.llms': {
    kind: 'owed',
    reason: 'Configured on pages in examples/next, but docs/llms.mdx does not link to a live example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'llms' },
  },
  'CollectionInput.mounted': {
    kind: 'shown',
    page: '/authors/napoleon',
    doc: 'blog',
    proofs: [{ kind: 'unmounted-bio', author: 'napoleon' }],
  },
  'CollectionInput.folderPages': {
    kind: 'shown',
    page: '/blog/maquis/vigils',
    doc: 'configuration',
    section: { fr: 'Pages de dossier', en: 'Folder pages' },
    proofs: [{ kind: 'blog-folder' }],
  },
  'CollectionInput.related': {
    kind: 'shown',
    page: '/blog/maquis/vigils/legend-of-invalidated-cache',
    doc: 'configuration',
    section: { fr: 'Entrées liées', en: 'Related entries' },
    proofs: [{ kind: 'blog-related' }],
  },

  // MetadataFields (13)
  'MetadataFields.title': {
    kind: 'shown',
    page: '/',
    doc: 'seo',
    section: { fr: 'Titre et description', en: 'Title and description' },
    proofs: [{ kind: 'frontmatter-field', field: 'title', bothLocales: true }],
  },
  'MetadataFields.metaTitle': {
    kind: 'shown',
    page: '/',
    doc: 'seo',
    section: { fr: 'Titre et description', en: 'Title and description' },
    proofs: [{ kind: 'frontmatter-field', field: 'metaTitle', bothLocales: true }],
  },
  'MetadataFields.description': {
    kind: 'shown',
    page: '/',
    doc: 'seo',
    section: { fr: 'Titre et description', en: 'Title and description' },
    proofs: [{ kind: 'frontmatter-field', field: 'metadescription', bothLocales: true }],
  },
  'MetadataFields.image': {
    kind: 'shown',
    page: '/',
    doc: 'seo',
    proofs: [{ kind: 'frontmatter-field', field: 'featuredPictureUrl' }],
  },
  'MetadataFields.publishedTime': {
    kind: 'owed',
    reason: 'Active via blogPreset (publishedTime: date), but docs/seo.mdx does not link to a blog post yet.',
    probe: { kind: 'doc-links-prefix', doc: 'seo', prefix: '/blog/' },
  },
  'MetadataFields.modifiedTime': {
    kind: 'owed',
    reason: 'Configured (updated) on blog posts in examples/next, but docs/seo.mdx does not link to one yet.',
    probe: { kind: 'doc-links-prefix', doc: 'seo', prefix: '/blog/' },
  },
  'MetadataFields.tags': {
    kind: 'shown',
    page: '/blog/maquis/vigils/legend-of-invalidated-cache',
    doc: 'configuration',
    proofs: [{ kind: 'frontmatter-field', field: 'tags' }],
  },
  'MetadataFields.robots': {
    kind: 'owed',
    reason: 'Used on /lp/launch-v1 in examples/next, but docs/seo.mdx does not link to /lp/launch-v1 yet.',
    probe: { kind: 'doc-links-prefix', doc: 'seo', prefix: '/lp/' },
  },
  'MetadataFields.noindex': {
    kind: 'owed',
    reason: 'Used on /archive in examples/next, but docs/seo.mdx does not link to /archive yet.',
    probe: { kind: 'doc-links-prefix', doc: 'seo', prefix: '/archive' },
  },
  'MetadataFields.canonical': {
    kind: 'owed',
    reason: 'Mapped in examples/next config, but no content file sets canonical in frontmatter yet.',
    probe: { kind: 'any-frontmatter-field', field: 'canonical' },
  },
  'MetadataFields.order': {
    kind: 'owed',
    reason:
      'Used on docs pages in examples/next, but the Page order section of docs/configuration.mdx has no link yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'configuration',
      section: { fr: 'Ordre des pages', en: 'Page order' },
    },
  },
  'MetadataFields.type': {
    kind: 'owed',
    reason:
      'Active via blogPreset (type: article), but the Shared link preview section of docs/seo.mdx has no link yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'seo',
      section: { fr: 'Aperçu d’un lien partagé', en: 'Shared link preview' },
    },
  },
  'MetadataFields.schema': {
    kind: 'owed',
    reason: 'Active via blogPreset (BlogPosting), but the Structured data section of docs/seo.mdx has no link yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'seo',
      section: { fr: 'Données structurées', en: 'Structured data' },
    },
  },

  // MdxTransformOptions (12)
  'MdxTransformOptions.compile': {
    kind: 'unshowable',
    reason: 'Build-time MDX compiler callback (e.g. compileMDX); compilation plumbing invisible on rendered pages.',
  },
  'MdxTransformOptions.origin': {
    kind: 'owed',
    reason:
      'Passed to createMdxTransform in examples/next, but the Links to other sites section of docs/seo.mdx has no link yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'seo',
      section: { fr: 'Liens vers d’autres sites', en: 'Links to other sites' },
    },
  },
  'MdxTransformOptions.codeGroups': {
    kind: 'owed',
    reason:
      'Passed to createMdxTransform in examples/next, but the Code groups section of docs/configuration.mdx has no live link yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'configuration',
      section: { fr: 'Groupes de code en onglets', en: 'Code groups as tabs' },
    },
  },
  'MdxTransformOptions.evaluation': {
    kind: 'unshowable',
    reason:
      'Build-time CPU and memory sandbox limits for MDX expressions; produces no visible difference on valid pages.',
  },
  'MdxTransformOptions.callouts': {
    kind: 'owed',
    reason:
      'Active by default in examples/next, but the Callouts section of docs/content.mdx does not link to a live non-docs example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'content', section: { fr: 'Encadrés', en: 'Callouts', level: 3 } },
  },
  'MdxTransformOptions.figures': {
    kind: 'owed',
    reason:
      'Active by default in examples/next, but the Images section of docs/content.mdx does not link to a live non-docs example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'content', section: { fr: 'Images', en: 'Images', level: 3 } },
  },
  'MdxTransformOptions.llmExclude': {
    kind: 'owed',
    reason:
      'Active by default and used in docs/tailwind.mdx, but docs/llms.mdx does not link to a live example page yet.',
    probe: { kind: 'doc-has-any-example-link', doc: 'llms' },
  },
  'MdxTransformOptions.footnotes': {
    kind: 'shown',
    page: '/quotable-example',
    doc: 'quotable-pages',
    section: { fr: 'Chiffres, dates et sources', en: 'Figures, dates and sources' },
    proofs: [
      { kind: 'config-property', file: 'content-collections', property: 'footnotes' },
      { kind: 'mdx-syntax', syntax: 'footnote' },
    ],
  },
  'MdxTransformOptions.externalLinks': {
    kind: 'owed',
    reason: 'Not explicitly configured in examples/next/content-collections.ts yet (uses default behavior).',
    probe: { kind: 'config-property', file: 'content-collections', property: 'externalLinks' },
  },
  'MdxTransformOptions.remarkPlugins': {
    kind: 'owed',
    reason:
      'Configured in examples/next/content-collections.ts, but the MDX content section of docs/configuration.mdx has no link yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'configuration',
      section: { fr: 'Contenu MDX', en: 'MDX content' },
    },
  },
  'MdxTransformOptions.rehypePlugins': {
    kind: 'owed',
    reason:
      'Configured in examples/next/content-collections.ts, but the MDX content section of docs/configuration.mdx has no link yet.',
    probe: {
      kind: 'doc-has-any-example-link',
      doc: 'configuration',
      section: { fr: 'Contenu MDX', en: 'MDX content' },
    },
  },
  'MdxTransformOptions.rehypePluginsBefore': {
    kind: 'owed',
    reason: 'Not configured in examples/next/content-collections.ts yet.',
    probe: { kind: 'config-property', file: 'content-collections', property: 'rehypePluginsBefore' },
  },
};

/** Parsed AST view of `examples/next`'s configs and demo data, reused across all checks. */
interface ExampleWorkspace {
  readonly root: string;
  readonly exampleDir: string;
  readonly defineConfigProps: ReadonlyMap<string, ts.Expression>;
  readonly mdxTransformProps: ReadonlyMap<string, ts.Expression>;
  readonly blogPresetProps: ReadonlyMap<string, ts.Expression>;
  readonly collectionCallProps: ReadonlySet<string>;
  readonly mdxClientComponents: readonly string[];
  readonly authors: ReadonlySet<string>;
  readonly tags: ReadonlySet<string>;
  readonly series: ReadonlySet<string>;
  readonly allFrontmatterFields: ReadonlySet<string>;
}

/** Validation summary returned by `validatePublicOptions`. */
interface ValidationResult {
  readonly discoveredOptions: readonly string[];
  readonly errors: readonly string[];
}

/** Options for `validatePublicOptions`. */
interface ValidateOptions {
  readonly types?: readonly PublicOptionType[];
  readonly registry?: OptionRegistry;
  readonly allowedOwed?: readonly string[];
}

const propertyNameOf = (name: ts.PropertyName): string | undefined => {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;

  return undefined;
};

/** Extracts every property name of a named TypeScript interface (or object type alias) using the TS AST. */
function extractInterfaceProperties(sourceText: string, fileName: string, typeName: string): readonly string[] {
  const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const properties: string[] = [];
  let found = false;

  for (const statement of source.statements) {
    if (ts.isInterfaceDeclaration(statement) && statement.name.text === typeName) {
      found = true;

      for (const member of statement.members) {
        if (!ts.isPropertySignature(member)) continue;

        const prop = propertyNameOf(member.name);

        if (prop !== undefined) properties.push(prop);
      }
    } else if (
      ts.isTypeAliasDeclaration(statement) &&
      statement.name.text === typeName &&
      ts.isTypeLiteralNode(statement.type)
    ) {
      found = true;

      for (const member of statement.type.members) {
        if (!ts.isPropertySignature(member)) continue;

        const prop = propertyNameOf(member.name);

        if (prop !== undefined) properties.push(prop);
      }
    }
  }

  if (!found) throw new Error(`${fileName}: public option type "${typeName}" not found`);

  if (properties.length === 0) throw new Error(`${fileName}: public option type "${typeName}" has no properties`);

  return properties;
}

/** Extracts `<TypeName>.<optionName>` keys for all configured public option types in a repository root. */
function extractPublicOptions(
  root: string,
  types: readonly PublicOptionType[] = PUBLIC_OPTION_TYPES,
): readonly string[] {
  return types.flatMap(({ name, file }) => {
    const fullPath = join(root, file);

    if (!existsSync(fullPath)) throw new Error(`Public option source file missing: ${file}`);

    return extractInterfaceProperties(readFileSync(fullPath, 'utf8'), file, name).map((prop) => `${name}.${prop}`);
  });
}

function objectPropsOf(expr: ts.Expression | undefined): ReadonlyMap<string, ts.Expression> {
  const result = new Map<string, ts.Expression>();

  if (expr === undefined || !ts.isObjectLiteralExpression(expr)) return result;

  for (const prop of expr.properties) {
    if (ts.isPropertyAssignment(prop)) {
      const key = propertyNameOf(prop.name);

      if (key !== undefined) result.set(key, prop.initializer);
    } else if (ts.isShorthandPropertyAssignment(prop)) {
      result.set(prop.name.text, prop.name);
    }
  }

  return result;
}

function callObjectArgs(source: ts.SourceFile, calleeNames: ReadonlySet<string>): ts.ObjectLiteralExpression[] {
  const found: ts.ObjectLiteralExpression[] = [];

  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      calleeNames.has(node.expression.text) &&
      node.arguments[0] !== undefined &&
      ts.isObjectLiteralExpression(node.arguments[0])
    ) {
      found.push(node.arguments[0]);
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return found;
}

function stringArrayElements(expr: ts.Expression | undefined): string[] {
  if (expr === undefined) return [];

  const unwrapped = ts.isAsExpression(expr) || ts.isSatisfiesExpression(expr) ? expr.expression : expr;

  if (!ts.isArrayLiteralExpression(unwrapped)) return [];

  return unwrapped.elements.flatMap((element) => (ts.isStringLiteral(element) ? [element.text] : []));
}

function extractConstStringArray(source: ts.SourceFile, variableName: string): Set<string> {
  const values = new Set<string>();

  const visit = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === variableName &&
      node.initializer !== undefined
    ) {
      for (const item of stringArrayElements(node.initializer)) values.add(item);
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return values;
}

/** Splits YAML frontmatter from an MDX/Markdown document, returning key -> raw trimmed value. */
function parseFrontmatter(text: string): ReadonlyMap<string, string> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  const fields = new Map<string, string>();

  if (match?.[1] === undefined) return fields;

  for (const line of match[1].split(/\r?\n/)) {
    const entry = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);

    if (entry?.[1] !== undefined) fields.set(entry[1], (entry[2] ?? '').trim());
  }

  return fields;
}

function stripFrontmatter(text: string): string {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
}

/** Removes fenced code blocks line by line so code snippets never count as prose links or MDX syntax. */
function stripFencedCodeBlocks(text: string): string {
  const kept: string[] = [];
  let fence: string | undefined;

  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*(`{3,})/.exec(line);

    if (match?.[1] !== undefined) {
      if (fence === undefined) {
        fence = match[1];
        continue;
      }

      if (line.trim() === fence) {
        fence = undefined;
        continue;
      }
    }

    if (fence === undefined) kept.push(line);
  }

  return kept.join('\n');
}

/** Extracts an H2 or H3 section (`## <heading>` / `### <heading>` until the next heading of same or higher level). */
function extractSection(text: string, heading: string, level: 2 | 3 = 2): string | undefined {
  const lines = stripFrontmatter(text).split(/\r?\n/);
  const captured: string[] = [];
  let fence: string | undefined;
  let inSection = false;

  for (const line of lines) {
    const fenceMatch = /^\s*(`{3,})/.exec(line);

    if (fenceMatch?.[1] !== undefined) {
      if (fence === undefined) fence = fenceMatch[1];
      else if (line.trim() === fence) fence = undefined;
    }

    if (fence === undefined) {
      const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);

      if (match?.[1] !== undefined && match[2] !== undefined) {
        const headingLevel = match[1].length;

        if (inSection && headingLevel <= level) break;

        if (!inSection && headingLevel === level && match[2] === heading) {
          inSection = true;
          continue;
        }
      }
    }

    if (inSection) captured.push(line);
  }

  return inSection ? captured.join('\n') : undefined;
}

/** Extracts prose link targets (Markdown links and JSX `href="..."`) outside fenced code blocks and inline code spans. */
function extractProseLinks(text: string): readonly string[] {
  const prose = withoutCode(stripFrontmatter(text), 'x');
  const links: string[] = [];

  for (const match of prose.matchAll(/(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+[^)]*)?\)/g)) {
    if (match[1] !== undefined) links.push(match[1]);
  }

  for (const match of prose.matchAll(/<(?:a|Link)\b[^>]*\bhref="([^"]+)"/g)) {
    if (match[1] !== undefined) links.push(match[1]);
  }

  return links;
}

/** Derives the English URL for a French/default-locale route path (`/` -> `/en`, `/blog` -> `/en/blog`). */
function englishUrlOf(frenchPath: string): string {
  return frenchPath === '/' ? '/en' : `/en${frenchPath}`;
}

/** Strips query string and hash fragment from a route path. */
function stripQueryAndHash(url: string): string {
  return url.split(/[?#]/, 1)[0] ?? url;
}

function walkContentFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];

  const out: string[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);

    if (entry.isDirectory()) out.push(...walkContentFiles(full));
    else if (entry.isFile() && /\.(?:mdx|md)$/.test(entry.name)) out.push(full);
  }

  return out;
}

function readSourceOrEmpty(path: string): ts.SourceFile {
  const text = existsSync(path) ? readFileSync(path, 'utf8') : '';

  return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
}

function loadExampleWorkspace(root: string): ExampleWorkspace {
  const exampleDir = join(root, 'examples', 'next');
  const figSource = readSourceOrEmpty(join(exampleDir, 'figatellultimate.config.ts'));
  const ccSource = readSourceOrEmpty(join(exampleDir, 'content-collections.ts'));
  const demoSource = readSourceOrEmpty(join(exampleDir, 'demo-data.ts'));

  const defineConfigProps = objectPropsOf(callObjectArgs(figSource, new Set(['defineConfig']))[0]);
  const mdxTransformProps = objectPropsOf(callObjectArgs(ccSource, new Set(['createMdxTransform']))[0]);
  const blogPresetProps = objectPropsOf(callObjectArgs(figSource, new Set(['blogPreset']))[0]);

  const collectionCallProps = new Set<string>();

  for (const arg of callObjectArgs(
    figSource,
    new Set(['defineCollection', 'pagesCollection', 'landingPagesCollection', 'blogPreset']),
  )) {
    for (const key of objectPropsOf(arg).keys()) collectionCallProps.add(key);
  }

  const mdxProps = objectPropsOf(defineConfigProps.get('mdx'));
  const clientComponentsProps = objectPropsOf(mdxProps.get('clientComponents'));
  const mdxClientComponents = [...clientComponentsProps.keys()];

  const authors = extractConstStringArray(demoSource, 'DEMO_AUTHOR_KEYS');
  const tags = extractConstStringArray(demoSource, 'DEMO_TAGS');

  const seriesProps = objectPropsOf(blogPresetProps.get('series'));
  const series = new Set<string>(stringArrayElements(seriesProps.get('terms')));

  const allFrontmatterFields = new Set<string>();

  for (const file of walkContentFiles(join(exampleDir, 'content'))) {
    const fm = parseFrontmatter(readFileSync(file, 'utf8'));

    for (const [key, value] of fm) {
      if (value !== '') allFrontmatterFields.add(key);
    }
  }

  return {
    root,
    exampleDir,
    defineConfigProps,
    mdxTransformProps,
    blogPresetProps,
    collectionCallProps,
    mdxClientComponents,
    authors,
    tags,
    series,
    allFrontmatterFields,
  };
}

/** Resolves the FR and EN content files of a page path when it is backed by content entries. */
function resolveContentFiles(
  workspace: ExampleWorkspace,
  pagePath: string,
): { readonly fr: string; readonly en: string } | undefined {
  const clean = stripQueryAndHash(pagePath);
  const contentDir = join(workspace.exampleDir, 'content');

  if (clean === '/') {
    return {
      fr: join(contentDir, 'pages', 'index.mdx'),
      en: join(contentDir, 'pages', 'en', 'index.mdx'),
    };
  }

  const segments = clean.replace(/^\//, '').split('/');

  if (segments[0] === 'blog' && segments.length === 4 && segments[2] !== 'page') {
    const [, category = '', subcategory = '', slug = ''] = segments;

    return {
      fr: join(contentDir, 'blog', category, subcategory, `${slug}.mdx`),
      en: join(contentDir, 'blog', category, subcategory, 'en', `${slug}.mdx`),
    };
  }

  if (segments[0] === 'lp' && segments.length === 2) {
    const lpDir = join(contentDir, 'landing-pages');
    const joined = segments[1] ?? '';

    if (existsSync(lpDir)) {
      for (const entry of readdirSync(lpDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;

        const prefix = `${entry.name}-`;

        if (joined.startsWith(prefix)) {
          const slug = joined.slice(prefix.length);

          return {
            fr: join(lpDir, entry.name, `${slug}.mdx`),
            en: join(lpDir, entry.name, 'en', `${slug}.mdx`),
          };
        }
      }
    }

    return undefined;
  }

  if (segments[0] !== 'blog' && segments[0] !== 'authors' && segments[0] !== 'series' && segments[0] !== 'tags') {
    return {
      fr: join(contentDir, 'pages', ...segments) + '.mdx',
      en: join(contentDir, 'pages', 'en', ...segments) + '.mdx',
    };
  }

  return undefined;
}

function hasMdxFiles(dir: string): boolean {
  return existsSync(dir) && statSync(dir).isDirectory() && walkContentFiles(dir).length > 0;
}

/** Verifies that a live page path actually exists in `examples/next` (content entry, folder page, or taxonomy term). */
function examplePageExists(workspace: ExampleWorkspace, pagePath: string): boolean {
  const clean = stripQueryAndHash(pagePath);
  const contentFiles = resolveContentFiles(workspace, clean);

  if (contentFiles !== undefined) return existsSync(contentFiles.fr) && existsSync(contentFiles.en);

  const segments = clean.replace(/^\//, '').split('/');
  const appLocale = join(workspace.exampleDir, 'app', '[locale]');

  if (segments[0] === 'blog') {
    if (!existsSync(join(appLocale, 'blog', '[[...url]]', 'page.tsx'))) return false;

    const withoutPage =
      segments.length >= 3 && segments.at(-2) === 'page' && /^\d+$/.test(segments.at(-1) ?? '')
        ? segments.slice(0, -2)
        : segments;

    const folderDir = join(workspace.exampleDir, 'content', 'blog', ...withoutPage.slice(1));

    return hasMdxFiles(folderDir);
  }

  if (segments[0] === 'authors' && segments.length === 2) {
    return existsSync(join(appLocale, 'authors', '[...url]', 'page.tsx')) && workspace.authors.has(segments[1] ?? '');
  }

  if (segments[0] === 'series' && segments.length === 2) {
    return existsSync(join(appLocale, 'series', '[...url]', 'page.tsx')) && workspace.series.has(segments[1] ?? '');
  }

  if (segments[0] === 'tags') {
    if (segments.length === 1) return existsSync(join(appLocale, 'tags', 'page.tsx'));

    return (
      segments.length === 2 &&
      existsSync(join(appLocale, 'tags', '[...url]', 'page.tsx')) &&
      workspace.tags.has(segments[1] ?? '')
    );
  }

  return false;
}

function isFalseLiteral(expr: ts.Expression | undefined): boolean {
  return expr !== undefined && expr.kind === ts.SyntaxKind.FalseKeyword;
}

function isTrueLiteral(expr: ts.Expression | undefined): boolean {
  return expr !== undefined && expr.kind === ts.SyntaxKind.TrueKeyword;
}

function hasMdxSyntax(text: string, syntax: Extract<UsageProof, { readonly kind: 'mdx-syntax' }>['syntax']): boolean {
  const withoutFm = stripFrontmatter(text);

  if (syntax === 'code-group') {
    return /^```\w+\s+[a-z0-9-]+/m.test(withoutFm);
  }

  const prose = stripFencedCodeBlocks(withoutFm).replace(/`[^`]*`/g, '');

  switch (syntax) {
    case 'callout':
      return /^>\s*\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/m.test(prose);
    case 'figure':
      return /^!\[[^\]]*\]\([^)\s]+\s+["'][^"']+["']\)\s*$/m.test(prose);
    case 'llm-exclude':
      return /<llm-exclude\b/.test(prose);
    case 'footnote':
      return /\[\^[^\]]+\]/.test(prose);
    case 'external-link':
      return /(?<!!)\[[^\]]+\]\(https?:\/\//.test(prose) || /<a\b[^>]*\bhref="https?:\/\//.test(prose);
  }
}

function verifyProof(workspace: ExampleWorkspace, pagePath: string, proof: UsageProof): string | undefined {
  switch (proof.kind) {
    case 'config-property': {
      const map = proof.file === 'figatellultimate' ? workspace.defineConfigProps : workspace.mdxTransformProps;
      const expr = map.get(proof.property);

      if (expr === undefined || isFalseLiteral(expr)) {
        return `${proof.file} config does not enable "${proof.property}"`;
      }

      return undefined;
    }

    case 'split-route': {
      if (!isTrueLiteral(workspace.defineConfigProps.get('splitRoutes'))) {
        return 'figatellultimate.config.ts does not set splitRoutes: true';
      }

      if (!existsSync(join(workspace.exampleDir, proof.routeFile))) {
        return `split route file "${proof.routeFile}" does not exist`;
      }

      return undefined;
    }

    case 'taxonomy-term': {
      const known =
        proof.taxonomy === 'authors'
          ? workspace.authors
          : proof.taxonomy === 'series'
            ? workspace.series
            : workspace.tags;

      if (!known.has(proof.term)) return `taxonomy "${proof.taxonomy}" does not declare term "${proof.term}"`;

      const blogFiles = walkContentFiles(join(workspace.exampleDir, 'content', 'blog'));

      const referenced = blogFiles.some((file) => {
        const value = parseFrontmatter(readFileSync(file, 'utf8')).get(proof.taxonomy);

        return value !== undefined && new RegExp(`\\b${proof.term}\\b`).test(value);
      });

      return referenced ? undefined : `no blog post references ${proof.taxonomy} term "${proof.term}"`;
    }

    case 'unmounted-bio': {
      const authorsProps = objectPropsOf(workspace.blogPresetProps.get('authors'));
      const bios = authorsProps.get('bios');

      if (bios === undefined || isFalseLiteral(bios)) {
        return 'blogPreset does not enable authors.bios';
      }

      const bioFile = join(workspace.exampleDir, 'content', 'authors', `${proof.author}.mdx`);

      return existsSync(bioFile) ? undefined : `unmounted author bio "${proof.author}.mdx" does not exist`;
    }

    case 'blog-folder': {
      if (isFalseLiteral(workspace.blogPresetProps.get('folderPages'))) {
        return 'blogPreset disables folderPages';
      }

      const clean = stripQueryAndHash(pagePath);

      if (!clean.startsWith('/blog')) return `page "${pagePath}" is not under /blog`;

      return undefined;
    }

    case 'blog-grammar': {
      const files = resolveContentFiles(workspace, pagePath);

      if (files === undefined || !stripQueryAndHash(pagePath).startsWith('/blog/')) {
        return `page "${pagePath}" is not a category/subcategory/slug blog post`;
      }

      return existsSync(files.fr) && existsSync(files.en) ? undefined : `blog post files for "${pagePath}" are missing`;
    }

    case 'blog-related': {
      if (isFalseLiteral(workspace.blogPresetProps.get('related'))) {
        return 'blogPreset disables related entries';
      }

      const files = resolveContentFiles(workspace, pagePath);

      if (files === undefined || !existsSync(files.fr)) return `page "${pagePath}" has no content file`;

      const fm = parseFrontmatter(readFileSync(files.fr, 'utf8'));
      const hasTerms = (fm.get('tags') ?? '') !== '' || (fm.get('authors') ?? '') !== '';

      return hasTerms ? undefined : `page "${pagePath}" sets neither tags nor authors for related entries`;
    }

    case 'mdx-client-component': {
      if (workspace.mdxClientComponents.length === 0) {
        return 'figatellultimate.config.ts declares no mdx.clientComponents';
      }

      const files = resolveContentFiles(workspace, pagePath);

      if (files === undefined || !existsSync(files.fr) || !existsSync(files.en)) {
        return `page "${pagePath}" has no bilingual MDX content files`;
      }

      const frBody = stripFencedCodeBlocks(stripFrontmatter(readFileSync(files.fr, 'utf8')));
      const enBody = stripFencedCodeBlocks(stripFrontmatter(readFileSync(files.en, 'utf8')));

      const used = workspace.mdxClientComponents.some(
        (tag) => new RegExp(`<${tag}\\b`).test(frBody) && new RegExp(`<${tag}\\b`).test(enBody),
      );

      return used
        ? undefined
        : `page "${pagePath}" renders none of mdx.clientComponents (${workspace.mdxClientComponents.join(', ')}) in both locales`;
    }

    case 'frontmatter-field': {
      const files = resolveContentFiles(workspace, pagePath);

      if (files === undefined || !existsSync(files.fr) || !existsSync(files.en)) {
        return `page "${pagePath}" has no bilingual content files`;
      }

      const frValue = parseFrontmatter(readFileSync(files.fr, 'utf8')).get(proof.field) ?? '';

      if (frValue === '') return `French page "${pagePath}" does not set frontmatter field "${proof.field}"`;

      if (proof.bothLocales === true) {
        const enValue = parseFrontmatter(readFileSync(files.en, 'utf8')).get(proof.field) ?? '';

        if (enValue === '') return `English page "${pagePath}" does not set frontmatter field "${proof.field}"`;
      }

      return undefined;
    }

    case 'mdx-syntax': {
      const files = resolveContentFiles(workspace, pagePath);

      if (files === undefined || !existsSync(files.fr) || !existsSync(files.en)) {
        return `page "${pagePath}" has no bilingual MDX content files`;
      }

      const frOk = hasMdxSyntax(readFileSync(files.fr, 'utf8'), proof.syntax);
      const enOk = hasMdxSyntax(readFileSync(files.en, 'utf8'), proof.syntax);

      return frOk && enOk ? undefined : `page "${pagePath}" does not contain ${proof.syntax} syntax in both locales`;
    }
  }
}

function isLiveExampleLink(href: string, locale: 'fr' | 'en'): boolean {
  if (!href.startsWith('/')) return false;

  const clean = stripQueryAndHash(href);

  if (locale === 'fr') {
    return clean !== '/docs' && !clean.startsWith('/docs/') && clean !== '/en' && !clean.startsWith('/en/');
  }

  return clean === '/en' || (clean.startsWith('/en/') && clean !== '/en/docs' && !clean.startsWith('/en/docs/'));
}

function readDocScope(
  workspace: ExampleWorkspace,
  doc: string,
  locale: 'fr' | 'en',
  section?: SectionTitles,
): { readonly path: string; readonly text?: string; readonly error?: string } {
  const rel = locale === 'fr' ? `docs/${doc}.mdx` : `en/docs/${doc}.mdx`;
  const full = join(workspace.exampleDir, 'content', 'pages', rel);

  if (!existsSync(full)) return { path: rel, error: `documentation page "${rel}" does not exist` };

  const raw = readFileSync(full, 'utf8');

  if (section === undefined) return { path: rel, text: raw };

  const heading = section[locale];
  const level = section.level ?? 2;
  const hashes = '#'.repeat(level);
  const scoped = extractSection(raw, heading, level);

  if (scoped === undefined)
    return { path: rel, error: `documentation page "${rel}" is missing section "${hashes} ${heading}"` };

  return { path: rel, text: scoped };
}

interface OwedProbeResult {
  readonly completed?: string;
  readonly docErrors?: readonly string[];
}

function probeOwedCompleted(workspace: ExampleWorkspace, probe: OwedCompletionProbe): OwedProbeResult {
  switch (probe.kind) {
    case 'config-property': {
      const map = probe.file === 'figatellultimate' ? workspace.defineConfigProps : workspace.mdxTransformProps;

      return map.has(probe.property) ? { completed: `${probe.file} config now sets "${probe.property}"` } : {};
    }

    case 'preset-or-collection-property':
      return workspace.collectionCallProps.has(probe.property)
        ? { completed: `figatellultimate.config.ts now sets "${probe.property}"` }
        : {};

    case 'any-frontmatter-field':
      return workspace.allFrontmatterFields.has(probe.field)
        ? { completed: `examples/next content now sets frontmatter field "${probe.field}"` }
        : {};

    case 'doc-has-any-example-link': {
      const fr = readDocScope(workspace, probe.doc, 'fr', probe.section);
      const en = readDocScope(workspace, probe.doc, 'en', probe.section);
      const docErrors = [fr.error, en.error].filter((error): error is string => error !== undefined);

      if (docErrors.length > 0) return { docErrors };

      if (fr.text === undefined || en.text === undefined) return {};

      const frLink = extractProseLinks(fr.text).find((href) => isLiveExampleLink(href, 'fr'));
      const enLink = extractProseLinks(en.text).find((href) => isLiveExampleLink(href, 'en'));

      if (frLink !== undefined && enLink !== undefined) {
        return { completed: `${fr.path} (${frLink}) and ${en.path} (${enLink}) now link to a live example` };
      }

      return {};
    }

    case 'doc-links-prefix': {
      const fr = readDocScope(workspace, probe.doc, 'fr');
      const en = readDocScope(workspace, probe.doc, 'en');
      const docErrors = [fr.error, en.error].filter((error): error is string => error !== undefined);

      if (docErrors.length > 0) return { docErrors };

      if (fr.text === undefined || en.text === undefined) return {};

      const enPrefix = englishUrlOf(probe.prefix);
      const frMatch = extractProseLinks(fr.text).find((href) => stripQueryAndHash(href).startsWith(probe.prefix));
      const enMatch = extractProseLinks(en.text).find((href) => stripQueryAndHash(href).startsWith(enPrefix));

      if (frMatch !== undefined && enMatch !== undefined) {
        return { completed: `${fr.path} (${frMatch}) and ${en.path} (${enMatch}) now link to a matching live example` };
      }

      return {};
    }
  }
}

function isSingleLineReason(reason: string): boolean {
  const trimmed = reason.trim();

  return trimmed.length >= 10 && !/[\r\n]/.test(trimmed);
}

/**
 * Validates every public option across the four target types against `examples/next` and its bilingual docs.
 *
 * @param root - Repository root containing `packages/` and `examples/next/`.
 * @param options - Optional overrides for types, registry, and owed baseline (used by unit tests).
 * @returns The discovered option keys and any rule violations.
 */
export function validatePublicOptions(root: string, options: ValidateOptions = {}): ValidationResult {
  const types = options.types ?? PUBLIC_OPTION_TYPES;
  const registry = options.registry ?? PUBLIC_OPTION_EXAMPLES;
  const allowedOwed = new Set(options.allowedOwed ?? OWED_OPTIONS_BASELINE);

  const discoveredOptions = extractPublicOptions(root, types);
  const discoveredSet = new Set(discoveredOptions);
  const workspace = loadExampleWorkspace(root);
  const errors: string[] = [];

  for (const optionKey of discoveredOptions) {
    if (!Object.hasOwn(registry, optionKey)) {
      errors.push(
        `${optionKey}: not listed in PUBLIC_OPTION_EXAMPLES. Add a live example on examples/next linked from both languages' docs (kind: 'shown'), or explain in one line why no page can show it (kind: 'unshowable').`,
      );
    }
  }

  const activeOwed = new Set<string>();

  for (const [optionKey, entry] of Object.entries(registry)) {
    if (!discoveredSet.has(optionKey)) {
      errors.push(`${optionKey}: listed in PUBLIC_OPTION_EXAMPLES, but not declared on its public type. Remove it.`);
      continue;
    }

    if (entry.kind === 'unshowable') {
      if (!isSingleLineReason(entry.reason)) {
        errors.push(`${optionKey}: unshowable option must state why in one non-empty line.`);
      }

      continue;
    }

    if (entry.kind === 'owed') {
      activeOwed.add(optionKey);

      if (!isSingleLineReason(entry.reason)) {
        errors.push(`${optionKey}: owed option must state its reason in one non-empty line.`);
      }

      if (!allowedOwed.has(optionKey)) {
        errors.push(
          `${optionKey}: cannot be added to the owed list. Show it on examples/next and link it from both languages' docs instead.`,
        );
      }

      const probeResult = probeOwedCompleted(workspace, entry.probe);

      for (const docError of probeResult.docErrors ?? []) {
        errors.push(`${optionKey}: ${docError}.`);
      }

      if (probeResult.completed !== undefined) {
        errors.push(
          `${optionKey}: still listed as owed, but is now shown (${probeResult.completed}). Move it to kind: 'shown' and remove it from OWED_OPTIONS_BASELINE.`,
        );
      }

      continue;
    }

    // kind === 'shown'
    if (entry.proofs.length === 0) {
      errors.push(`${optionKey}: shown option must declare at least one usage proof.`);
    }

    if (!examplePageExists(workspace, entry.page)) {
      errors.push(
        `${optionKey}: declared example page "${entry.page}" does not exist in examples/next (was it renamed or removed?).`,
      );
    } else {
      for (const proof of entry.proofs) {
        const failure = verifyProof(workspace, entry.page, proof);

        if (failure !== undefined) {
          errors.push(`${optionKey}: declared example page "${entry.page}" no longer uses this option (${failure}).`);
        }
      }
    }

    const frDoc = readDocScope(workspace, entry.doc, 'fr', entry.section);

    if (frDoc.error !== undefined) {
      errors.push(`${optionKey}: ${frDoc.error}.`);
    } else if (frDoc.text !== undefined) {
      const frLinks = extractProseLinks(frDoc.text);

      if (!frLinks.includes(entry.page)) {
        errors.push(`${optionKey}: ${frDoc.path} must link to live example "${entry.page}".`);
      }
    }

    const enTarget = englishUrlOf(entry.page);
    const enDoc = readDocScope(workspace, entry.doc, 'en', entry.section);

    if (enDoc.error !== undefined) {
      errors.push(`${optionKey}: ${enDoc.error}.`);
    } else if (enDoc.text !== undefined) {
      const enLinks = extractProseLinks(enDoc.text);

      if (!enLinks.includes(enTarget)) {
        errors.push(`${optionKey}: ${enDoc.path} must link to live example "${enTarget}".`);
      }
    }
  }

  for (const key of allowedOwed) {
    if (!activeOwed.has(key)) {
      errors.push(
        `${key}: no longer in owed, so remove it from OWED_OPTIONS_BASELINE too so the owed list can only shrink.`,
      );
    }
  }

  return { discoveredOptions, errors };
}
