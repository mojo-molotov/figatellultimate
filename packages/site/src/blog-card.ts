/** Serializable blog previews, rendered alike from a static page and from a fetched batch. */
export interface CardData {
  readonly href: string;
  readonly title: string;
  readonly description?: string | undefined;
  readonly image?: string | undefined;
  readonly date?: string | undefined;
  readonly reading?: string | undefined;
  readonly locale: string;
  readonly tags: readonly { readonly key: string; readonly label: string }[];
  readonly authors: readonly {
    readonly key: string;
    readonly name: string;
    readonly avatar?: string | undefined;
    readonly bio?: string | undefined;
    readonly href?: string | undefined;
  }[];
  readonly labels: { readonly tags: string; readonly authors: string; readonly more: string };
  readonly series?: { readonly title: string; readonly label: string; readonly href: string } | undefined;
}

/** A localized category preview or a subcategory and its latest posts. */
export interface SectionData {
  readonly title: string;
  readonly href?: string | undefined;
  readonly description?: string | undefined;
  readonly image?: string | undefined;
  readonly posts: readonly CardData[];
  readonly more?: { readonly href: string; readonly text: string } | undefined;
}

/** A listing paginated in its path: its slice, its total and its static JSON index URL. */
export interface PagedListing {
  readonly page: number;
  readonly pages: number;
  readonly total: number;
  readonly perPage: number;
  readonly first: string;
  readonly segment: string;
  readonly index: string;
}

/** A folder page paginated in its path: its slice, its subfolders' total and its static JSON batches URL. */
export interface PagedFolder {
  readonly page: number;
  readonly pages: number;
  readonly total: number;
  readonly perPage: number;
  readonly first: string;
  readonly segment: string;
  readonly batches?: string | undefined;
}
