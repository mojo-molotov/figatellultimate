/**
 * The site helpers' types: structural, so that any generated entry, index item or mounted URL fits without a cast.
 */
/** The page and site names given to a function that formats a page's title. */
export interface TitleTemplateContext {
  readonly title: string;
  readonly name: string;
}

/** A page title template: placeholders, or a function free to write braces literally. */
export type TitleTemplate = string | ((context: TitleTemplateContext) => string);

/**
 * The published site: its origin, its name, and the default locale (for `x-default`).
 *
 * @example
 * const site: Site = { origin: 'https://example.com', name: 'figatellultimate', defaultLocale };
 */
export interface Site {
  /** E.g. `'https://example.com'`, without a trailing slash (one is tolerated). */
  readonly origin: string;
  /** Open Graph `site_name`, and what follows every page's title (see `titleTemplate`). */
  readonly name?: string | undefined;
  /**
   * How a page's title carries the site's name, `{title}` standing for the page's title and `{name}` for the site's:
   * `'{title} · {name}'` by default, or a function receiving both and returning the formatted title.
   * Without a name, a page's title stays alone.
   */
  readonly titleTemplate?: TitleTemplate | undefined;
  readonly defaultLocale: string;
}

/** What the helpers read of a generated entry or index item: structural, any collection. */
export interface SiteEntry {
  /** As the build produced it, unprefixed for the default locale. */
  readonly url: string;
  readonly locale: string;
  /** Existing translations, URL by locale (generated). */
  readonly alternates: Readonly<Partial<Record<string, string>>>;
  /** Its modification date, else its publication date (generated): the sitemap's `lastmod`. */
  readonly modified?: string | undefined;
  /** `false` when its robots directives forbid indexing (generated): left out of the sitemap. */
  readonly indexed?: boolean | undefined;
}

/** A mounted URL, as `#figatellultimate/urls` lists them (`mountedUrls`): what the locale switcher reads. */
export interface MountedUrl extends SiteEntry {
  /** Generated page kind, when provided by the caller. */
  readonly kind?: 'entry' | 'folder' | 'term' | undefined;
  readonly collection: string;
  /** The entry key, locale-independent: ancestors are its prefixes. */
  readonly key: string;
  /** Its locale's home, the route `/` (generated): never guessed from an empty key, which a folder's page has too. */
  readonly home?: true | undefined;
  /** Whether the entry is exposed to LLMs (`llms` on its collection, indexed, not excluded). */
  readonly llms?: boolean | undefined;
}

/** Where the locale switcher leads for one locale. */
export interface LocaleLink {
  readonly locale: string;
  readonly url: string;
  /** `entry`: the translation; `ancestor`: the nearest translated section; `home`: that locale's home. */
  readonly kind: 'entry' | 'ancestor' | 'home';
  readonly current: boolean;
}

/** A generated entry, with its frontmatter data. */
export interface SiteEntryWithData extends SiteEntry {
  readonly data: Readonly<Record<string, unknown>>;
  /** Its words of prose and the minutes they take to read (generated). */
  readonly reading?: { readonly words: number; readonly minutes: number } | undefined;
}

/** The frontmatter fields a collection declares for its metadata, as generated in `metadataFields`. */
export interface MetadataFields {
  readonly title?: string;
  /** A title for the metadata alone (the tab's, Open Graph's), as written, never followed by the site's name. */
  readonly metaTitle?: string;
  readonly description?: string;
  readonly image?: string;
  readonly publishedTime?: string;
  readonly modifiedTime?: string;
  readonly tags?: string;
  readonly robots?: string;
  readonly canonical?: string;
  /** The number placing an entry among its siblings (the navigation, a section's list, the previous and next links). */
  readonly order?: string;
  readonly type?: 'website' | 'article';
  readonly schema?: 'WebPage' | 'Article' | 'BlogPosting' | 'TechArticle' | 'NewsArticle';
}

/** An author or a term page's person: a name, and the page to find them. */
export interface Person {
  readonly name: string;
  readonly url?: string | undefined;
}

/** A series an entry belongs to: its translated title, optional overview URL, and 1-based position. */
export interface SeriesRef {
  readonly name: string;
  readonly url?: string | undefined;
  readonly position?: number | undefined;
}

/** Framework-free metadata of an entry: absolute URLs, frozen. */
export interface EntryMetadata {
  readonly title?: string;
  readonly description?: string;
  /** Unprefixed for the default locale, or the entry's declared canonical. */
  readonly canonical: string;
  /** The entry's robots directives, e.g. `'noindex'`. */
  readonly robots?: string;
  /** The entry's authors: display names and absolute profile URLs when given. */
  readonly authors?: readonly Person[];
  /** Additional meta tags (e.g. WordPress-style `twitter:label1` / `twitter:data1` author preview labels). */
  readonly other?: Readonly<Record<string, string>>;
  /** Existing translations only, absolute URL by locale. */
  readonly alternates: Readonly<Record<string, string>>;
  /** The default locale's URL, only when that translation exists. */
  readonly xDefault?: string;
  readonly openGraph: {
    readonly type: 'website' | 'article';
    readonly url: string;
    readonly locale: string;
    readonly alternateLocales: readonly string[];
    readonly title?: string;
    readonly description?: string;
    readonly siteName?: string;
    readonly images?: readonly string[];
    readonly publishedTime?: string;
    readonly modifiedTime?: string;
    readonly authors?: readonly string[];
    readonly tags?: readonly string[];
  };
}

/** One sitemap URL with its translations, `x-default` included when the default locale's exists. */
export interface SitemapEntry {
  readonly url: string;
  readonly alternates: Readonly<Record<string, string>>;
  /** A W3C date, when the page has one. */
  readonly lastModified?: string;
}

/** A schema.org object, ready for `jsonLd`. */
export interface StructuredData {
  readonly '@context'?: 'https://schema.org';
  readonly '@type': string;
  readonly [property: string]: unknown;
}
