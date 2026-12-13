/**
 * `@figatellultimate/next16/kit/messages`: composable message schema fragments matching the `ui.*` keys read by
 * `createNextSiteCore`, `createNextSite`, `createNextBlogRoutes`, `createNextBlog`, and `createNextSections`.
 *
 *     schema.ts ──> { ...skeleton, ui: { ...siteUiMessageSchema, ...blogUiMessageSchema, ...sectionsUiMessageSchema } }
 *
 * Key design decision: a pure data entry point with zero React or Next.js imports, so `messages/schema.ts` stays light
 * for `tsc` and build-time tooling without pulling UI or router modules. Every leaf is typed as the literal `''`
 * hole so `MessagesOf<typeof schema>` preserves every key statically.
 *
 * Invariants, checked by `required-messages.test-d.ts`:
 *     - Spreading `siteUiMessageSchema` satisfies `createNextSiteCore` and `createNextSite`.
 *     - Spreading `siteUiMessageSchema` + `blogUiMessageSchema` (plus `nav.blog`) satisfies `createNextBlogRoutes` and
 *       `createNextBlog`.
 *     - Spreading `siteUiMessageSchema` + `sectionsUiMessageSchema` satisfies `createNextSections`.
 *     - Spreading `siteUiMessageSchema`, `blogUiMessageSchema`, then `sectionsUiMessageSchema` satisfies all three.
 */

/**
 * Message schema fragment for the `ui` namespace required by `createNextSiteCore` and `createNextSite` (layout chrome,
 * appearance picker, search dialog, callouts, LLMs index, 404 and error pages).
 */
export const siteUiMessageSchema: {
  readonly skip: '';
  readonly breadcrumb: { readonly nav: '' };
  readonly toc: { readonly title: ''; readonly toggle: '' };
  readonly code: { readonly copy: ''; readonly copied: ''; readonly tabs: '' };
  readonly image: { readonly open: ''; readonly close: '' };
  readonly navbar: { readonly nav: ''; readonly menu: '' };
  readonly locales: { readonly language: '' };
  readonly appearance: {
    readonly trigger: '';
    readonly layouts: '';
    readonly centered: '';
    readonly full: '';
    readonly brightness: '';
    readonly system: '';
    readonly light: '';
    readonly dark: '';
    readonly colors: '';
    readonly close: '';
    readonly maquis: '';
    readonly calanque: '';
    readonly scandola: '';
  };
  readonly footer: { readonly nav: ''; readonly made: ''; readonly love: '' };
  readonly callout: {
    readonly note: '';
    readonly tip: '';
    readonly important: '';
    readonly warning: '';
    readonly caution: '';
  };
  readonly llms: { readonly summary: ''; readonly docs: '' };
  readonly notFound: { readonly title: ''; readonly text: ''; readonly home: '' };
  readonly error: { readonly title: ''; readonly text: ''; readonly retry: ''; readonly home: '' };
  readonly search: {
    readonly trigger: '';
    readonly shortcut: { readonly mac: ''; readonly other: '' };
    readonly title: '';
    readonly close: '';
    readonly input: '';
    readonly placeholder: '';
    readonly results: '';
    readonly more: '';
    readonly pause: '';
    readonly tooShort: '';
    readonly searching: '';
    readonly unavailable: '';
    readonly found: '';
    readonly sort: { readonly trigger: ''; readonly relevance: '' };
  };
  readonly sort: {
    readonly 'date-desc': '';
    readonly 'date-asc': '';
    readonly 'title-asc': '';
    readonly 'title-desc': '';
    readonly spoken: { readonly 'title-asc': ''; readonly 'title-desc': '' };
  };
} = {
  skip: '',
  breadcrumb: { nav: '' },
  toc: { title: '', toggle: '' },
  code: { copy: '', copied: '', tabs: '' },
  image: { open: '', close: '' },
  navbar: { nav: '', menu: '' },
  locales: { language: '' },
  appearance: {
    trigger: '',
    layouts: '',
    centered: '',
    full: '',
    brightness: '',
    system: '',
    light: '',
    dark: '',
    colors: '',
    close: '',
    maquis: '',
    calanque: '',
    scandola: '',
  },
  footer: { nav: '', made: '', love: '' },
  callout: { note: '', tip: '', important: '', warning: '', caution: '' },
  llms: { summary: '', docs: '' },
  notFound: { title: '', text: '', home: '' },
  error: { title: '', text: '', retry: '', home: '' },
  search: {
    trigger: '',
    shortcut: { mac: '', other: '' },
    title: '',
    close: '',
    input: '',
    placeholder: '',
    results: '',
    more: '',
    pause: '',
    tooShort: '',
    searching: '',
    unavailable: '',
    found: '',
    sort: { trigger: '', relevance: '' },
  },
  sort: {
    'date-desc': '',
    'date-asc': '',
    'title-asc': '',
    'title-desc': '',
    spoken: { 'title-asc': '', 'title-desc': '' },
  },
};

/**
 * Message schema fragment for the `ui` namespace required by `createNextBlogRoutes` and `createNextBlog` (cards,
 * folders, series, share, related posts, RSS feed, facets, sort trigger and pagination). Spread after
 * `siteUiMessageSchema` so `ui.sort` keeps `trigger` alongside the search sort labels, and add top-level `nav: { blog: '' }`.
 */
export const blogUiMessageSchema: {
  readonly folder: { readonly more: '' };
  readonly batches: { readonly retry: ''; readonly more: '' };
  readonly card: { readonly tags: ''; readonly authors: ''; readonly more: '' };
  readonly meta: { readonly writtenBy: '' };
  readonly pager: { readonly previous: ''; readonly next: '' };
  readonly series: {
    readonly nav: '';
    readonly progress: '';
    readonly overview: '';
    readonly badge: '';
    readonly pager: '';
  };
  readonly article: { readonly reading: ''; readonly updated: '' };
  readonly share: { readonly share: ''; readonly copy: ''; readonly copied: '' };
  readonly related: { readonly title: '' };
  readonly feed: { readonly title: ''; readonly description: '' };
  readonly facets: {
    readonly tags: {
      readonly trigger: '';
      readonly filter: '';
      readonly list: '';
      readonly empty: '';
      readonly clear: '';
    };
    readonly authors: {
      readonly trigger: '';
      readonly filter: '';
      readonly list: '';
      readonly empty: '';
      readonly clear: '';
    };
    readonly unit: '';
    readonly unavailable: '';
  };
  readonly reset: '';
  readonly options: { readonly trigger: ''; readonly content: '' };
  readonly sort: {
    readonly trigger: '';
    readonly 'date-desc': '';
    readonly 'date-asc': '';
    readonly 'title-asc': '';
    readonly 'title-desc': '';
    readonly spoken: { readonly 'title-asc': ''; readonly 'title-desc': '' };
  };
  readonly listing: { readonly total: '' };
  readonly pagination: {
    readonly nav: '';
    readonly previous: '';
    readonly next: '';
    readonly page: '';
    readonly current: '';
    readonly more: '';
    readonly jump: '';
    readonly short: '';
    readonly spoken: '';
  };
} = {
  folder: { more: '' },
  batches: { retry: '', more: '' },
  card: { tags: '', authors: '', more: '' },
  meta: { writtenBy: '' },
  pager: { previous: '', next: '' },
  series: { nav: '', progress: '', overview: '', badge: '', pager: '' },
  article: { reading: '', updated: '' },
  share: { share: '', copy: '', copied: '' },
  related: { title: '' },
  feed: { title: '', description: '' },
  facets: {
    tags: { trigger: '', filter: '', list: '', empty: '', clear: '' },
    authors: { trigger: '', filter: '', list: '', empty: '', clear: '' },
    unit: '',
    unavailable: '',
  },
  reset: '',
  options: { trigger: '', content: '' },
  sort: {
    trigger: '',
    'date-desc': '',
    'date-asc': '',
    'title-asc': '',
    'title-desc': '',
    spoken: { 'title-asc': '', 'title-desc': '' },
  },
  listing: { total: '' },
  pagination: {
    nav: '',
    previous: '',
    next: '',
    page: '',
    current: '',
    more: '',
    jump: '',
    short: '',
    spoken: '',
  },
};

/**
 * Message schema fragment for the `ui` namespace required by `createNextSections` (section box, reading-order pager,
 * batches, chronological archive toggle, entry cards and pagination). When combining with `blogUiMessageSchema`, spread
 * `sectionsUiMessageSchema` after it so `ui.batches.unavailable` and `ui.pager.nav` are kept.
 */
export const sectionsUiMessageSchema: {
  readonly card: { readonly tags: ''; readonly authors: ''; readonly more: '' };
  readonly batches: { readonly unavailable: ''; readonly retry: ''; readonly more: '' };
  readonly archive: { readonly showAll: ''; readonly paginate: '' };
  readonly pager: { readonly nav: ''; readonly previous: ''; readonly next: '' };
  readonly section: { readonly nav: ''; readonly progress: ''; readonly overview: '' };
  readonly pagination: {
    readonly nav: '';
    readonly previous: '';
    readonly next: '';
    readonly page: '';
    readonly current: '';
    readonly more: '';
    readonly jump: '';
    readonly short: '';
    readonly spoken: '';
  };
} = {
  card: { tags: '', authors: '', more: '' },
  batches: { unavailable: '', retry: '', more: '' },
  archive: { showAll: '', paginate: '' },
  pager: { nav: '', previous: '', next: '' },
  section: { nav: '', progress: '', overview: '' },
  pagination: {
    nav: '',
    previous: '',
    next: '',
    page: '',
    current: '',
    more: '',
    jump: '',
    short: '',
    spoken: '',
  },
};
