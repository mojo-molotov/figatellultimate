// The shape of every locale's messages, written once: figatellultimate's skeleton
// (`content` and `taxonomies`, derived from the content) spread first, then the app's own keys as holes.
// A new folder or taxonomy term enters through the skeleton: every locale stops compiling until it is translated.
import { skeleton, type MessageSchema, type MessagesOf } from '#figatellultimate/messages';

const _ = '';

export const schema = {
  ...skeleton,
  nav: { blog: _ },
  ui: {
    folder: { more: _ },
    // A section's further pages, when their batch cannot load: what is told, and the button that loads it again.
    batches: { unavailable: _, retry: _, more: _ },
    // The chronological archive's desktop mode toggle (all entries at once vs paginated).
    archive: { showAll: _, paginate: _ },
    // The skip link, the keyboard's first stop: past the header, to the page's content.
    skip: _,
    backToTop: _,
    breadcrumb: { nav: _ },
    // The table of contents' title, and its button's own name (an icon).
    toc: { title: _, toggle: _ },
    code: { copy: _, copied: _, tabs: _ },
    image: { open: _, close: _ },
    card: { tags: _, authors: _, more: _ },
    meta: { writtenBy: _ },
    navbar: { nav: _, menu: _ },
    locales: { language: _ },
    // The appearance picker: its button's name, its dialogs' texts, and the layouts' and palettes' names.
    appearance: {
      trigger: _,
      layouts: _,
      centered: _,
      full: _,
      brightness: _,
      system: _,
      light: _,
      dark: _,
      colors: _,
      close: _,
      maquis: _,
      calanque: _,
      scandola: _,
    },
    footer: { nav: _, made: _, love: _, backToTop: _ },
    pager: { nav: _, previous: _, next: _ },
    // A page of a section (a documentation's): its box's landmark, its place, and its section's link.
    section: { nav: _, progress: _, overview: _ },
    // A post's series: its box's landmark and progress, its page's link, a card's badge, and the parts' pager.
    series: { nav: _, progress: _, overview: _, badge: _, pager: _ },
    // A post's line above its title: its reading time and its modification date.
    article: { reading: _, updated: _ },
    // The callouts' default titles, by kind (`> [!NOTE]`): a callout's own title replaces it.
    callout: { note: _, tip: _, important: _, warning: _, caution: _ },
    // The end of an entry: its share button, and a post's related posts.
    share: { share: _, copy: _, copied: _ },
    related: { title: _ },
    feed: { title: _, description: _ },
    // What the site exposes to LLMs (`/llms.txt`, `/llms-full.txt`): its summary, and its documentation's list.
    llms: { summary: _, docs: _ },
    notFound: { title: _, text: _, home: _ },
    error: { title: _, text: _, retry: _, home: _ },
    collections: { pages: _, blog: _ },
    search: {
      trigger: _,
      // The trigger's shortcut, the keys of an Apple keyboard and of any other: seen after its label, never heard.
      shortcut: { mac: _, other: _ },
      title: _,
      close: _,
      input: _,
      placeholder: _,
      results: _,
      more: _,
      // Heard between a result's title, place and date, never seen.
      pause: _,
      tooShort: _,
      searching: _,
      unavailable: _,
      found: _,
      // The other sorts' names are the listings' (`ui.sort`): one text, shown and read alike everywhere.
      sort: { trigger: _, relevance: _ },
    },
    facets: {
      tags: { trigger: _, filter: _, list: _, empty: _, clear: _ },
      authors: { trigger: _, filter: _, list: _, empty: _, clear: _ },
      // What a term's count counts, heard after it ("Harpe, 17 articles"), not seen.
      unit: _,
      // Shown in a facet's popover when its list cannot load.
      unavailable: _,
    },
    reset: _,
    options: { trigger: _, content: _ },
    // Each sort's name as shown, and, where it reads badly aloud (an arrow), as a screen reader says it.
    sort: {
      trigger: _,
      'date-desc': _,
      'date-asc': _,
      'title-asc': _,
      'title-desc': _,
      spoken: { 'title-asc': _, 'title-desc': _ },
    },
    listing: { total: _ },
    // `short`, the page select's text; `spoken`, the same as a screen reader says it (no slash read aloud).
    pagination: { nav: _, previous: _, next: _, page: _, current: _, more: _, jump: _, short: _, spoken: _ },
  },
} as const satisfies MessageSchema;

/** What every locale writes, the default one included: the schema's keys, a text for each hole. */
export type AppMessages = MessagesOf<typeof schema>;
