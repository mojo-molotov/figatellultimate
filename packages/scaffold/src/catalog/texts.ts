/**
 * Interface texts: what a scaffolded site says around its content (skip link, menus, search, errors), in French and
 * English, for the messages of each locale.
 *
 * Key design decisions:
 *     - The texts of the example site, so a new project reads as the documented one; each feature brings the texts
 *       of its own components (the blog its pager of series, the search its dialog).
 *     - A locale other than French or English starts from the English texts, which `figatellultimate build` then
 *       lists as the locale's to translate; a project builds from its first minute.
 *     - French text is spaced the French way (a no-break space before `:`, `;`, `!` and `?`) and its apostrophes are
 *       typographic.
 */
import type { Printable } from './code.js';
import type { Texts } from './messages.js';

const FR: Texts = {
  archive: { showAll: 'Tout afficher', paginate: 'Paginer' },
  card: { tags: 'Tags', authors: 'Auteurs', more: 'Autres tags' },
  llms: { summary: 'Les pages de ce site, en Markdown.', docs: 'Documentation' },
  pagination: {
    nav: 'Pagination',
    previous: 'Précédent',
    next: 'Suivant',
    page: 'Page {page}',
    current: 'Page {page} sur {pages}, page actuelle',
    more: 'Pages {from} à {to}',
    jump: 'Aller à la page',
    short: '{page} / {pages}',
    spoken: 'Page {page} sur {pages}',
  },
  batches: { unavailable: 'Les pages suivantes n’ont pas pu être chargées.', retry: 'Réessayer', more: 'Charger plus' },
  skip: 'Aller au contenu',
  breadcrumb: { nav: 'Fil d’Ariane' },
  toc: { title: 'Sur cette page', toggle: 'Sommaire' },
  code: { copy: 'Copier le code', copied: 'Code copié', tabs: 'Gestionnaire de paquets' },
  image: { open: 'Agrandir l’image : {alt}', close: 'Fermer l’image' },
  navbar: { nav: 'Navigation principale', menu: 'Menu' },
  locales: { language: 'Langue :' },
  appearance: {
    trigger: 'Apparence',
    layouts: 'Mise en page',
    centered: 'Centré',
    full: 'Plein',
    brightness: 'Luminosité',
    system: 'Système',
    light: 'Clair',
    dark: 'Sombre',
    colors: 'Couleurs',
    close: 'Fermer',
    maquis: 'Maquis',
    calanque: 'Calanque',
    scandola: 'Scandola',
  },
  footer: { nav: 'Plan du site', made: 'Fait avec', love: 'amour' },
  pager: { nav: 'Pages précédente et suivante', previous: 'Précédent', next: 'Suivant' },
  section: { nav: 'Section : {title}', progress: 'Page {position} sur {total}', overview: 'Voir toute la section' },
  callout: { note: 'Remarque', tip: 'Astuce', important: 'Important', warning: 'Attention', caution: 'Prudence' },
  notFound: {
    title: 'Page introuvable',
    text: 'Cette page n’existe pas, ou plus : elle a peut-être été déplacée.',
    home: 'Retour à l’accueil',
  },
  error: {
    title: 'Une erreur est survenue',
    text: 'Impossible d’afficher cette page pour le moment.',
    retry: 'Réessayer',
    home: 'Retour à l’accueil',
  },
  collections: { pages: 'Pages' },
  search: {
    trigger: 'Rechercher',
    shortcut: { mac: '⌘K', other: 'Ctrl K' },
    title: 'Recherche sur le site',
    close: 'Fermer la recherche',
    input: 'Termes de recherche',
    placeholder: 'Rechercher…',
    results: 'Résultats',
    more: 'Voir plus',
    pause: ', ',
    tooShort: 'Tapez au moins {minimum} caractères.',
    searching: 'Recherche…',
    unavailable: 'La recherche est indisponible.',
    found: '{count, plural, =0 {Aucun résultat} one {# résultat} many {# de résultats} other {# résultats}}',
    sort: { trigger: 'Trier les résultats', relevance: 'Pertinence' },
  },
  sort: {
    'date-desc': 'Plus récents',
    'date-asc': 'Plus anciens',
    'title-asc': 'A → Z',
    'title-desc': 'Z → A',
    spoken: { 'title-asc': 'Ordre alphabétique', 'title-desc': 'Ordre antialphabétique' },
  },
};

const EN: Texts = {
  archive: { showAll: 'Show all', paginate: 'Paginate' },
  card: { tags: 'Tags', authors: 'Authors', more: 'More tags' },
  llms: { summary: 'The pages of this site, as Markdown.', docs: 'Documentation' },
  pagination: {
    nav: 'Pagination',
    previous: 'Previous',
    next: 'Next',
    page: 'Page {page}',
    current: 'Page {page} of {pages}, current page',
    more: 'Pages {from} to {to}',
    jump: 'Go to page',
    short: '{page} / {pages}',
    spoken: 'Page {page} of {pages}',
  },
  batches: { unavailable: 'The next pages could not load.', retry: 'Retry', more: 'Load more' },
  skip: 'Skip to content',
  breadcrumb: { nav: 'Breadcrumb' },
  toc: { title: 'On this page', toggle: 'Contents' },
  code: { copy: 'Copy the code', copied: 'Code copied', tabs: 'Package manager' },
  image: { open: 'Enlarge the image: {alt}', close: 'Close the image' },
  navbar: { nav: 'Main navigation', menu: 'Menu' },
  locales: { language: 'Language:' },
  appearance: {
    trigger: 'Appearance',
    layouts: 'Layout',
    centered: 'Centered',
    full: 'Full',
    brightness: 'Brightness',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    colors: 'Colors',
    close: 'Close',
    maquis: 'Maquis',
    calanque: 'Calanque',
    scandola: 'Scandola',
  },
  footer: { nav: 'Site map', made: 'Made with', love: 'love' },
  pager: { nav: 'Previous and next pages', previous: 'Previous', next: 'Next' },
  section: { nav: 'Section: {title}', progress: 'Page {position} of {total}', overview: 'View the whole section' },
  callout: { note: 'Note', tip: 'Tip', important: 'Important', warning: 'Warning', caution: 'Caution' },
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist, or no longer does: it may have moved.',
    home: 'Back to the home page',
  },
  error: {
    title: 'Something went wrong',
    text: 'This page could not be rendered right now.',
    retry: 'Try again',
    home: 'Back to the home page',
  },
  collections: { pages: 'Pages' },
  search: {
    trigger: 'Search',
    shortcut: { mac: '⌘K', other: 'Ctrl K' },
    title: 'Search the website',
    close: 'Close the search',
    input: 'Search terms',
    placeholder: 'Search…',
    results: 'Results',
    more: 'See more',
    pause: ', ',
    tooShort: 'Type at least {minimum} characters.',
    searching: 'Searching…',
    unavailable: 'Search is unavailable.',
    found: '{count, plural, =0 {No result} one {# result} other {# results}}',
    sort: { trigger: 'Sort results', relevance: 'Relevance' },
  },
  sort: {
    'date-desc': 'Newest',
    'date-asc': 'Oldest',
    'title-asc': 'A → Z',
    'title-desc': 'Z → A',
    spoken: { 'title-asc': 'Alphabetical order', 'title-desc': 'Reverse alphabetical order' },
  },
};

/**
 * The interface texts of a locale.
 *
 * @param locale - A locale code.
 * @returns The French texts for `fr` and its regions, the English ones otherwise.
 *
 * @example
 * interfaceTexts('fr-ca'); // the French texts
 */
export function interfaceTexts(locale: string): Texts {
  return isFrench(locale) ? FR : EN;
}

/**
 * Combines text catalogs recursively, so a feature's group adds to the base's group instead of replacing it.
 *
 * @param sources - The catalogs, from the most general to the most specific.
 * @returns A catalog containing every nested key, with later leaves winning.
 *
 * @example
 * mergeTexts(interfaceTexts('en'), blogTexts('en'));
 */
export function mergeTexts(...sources: readonly Texts[]): Texts {
  const merged: Record<string, Printable> = {};

  for (const source of sources) {
    for (const [key, value] of Object.entries(source)) {
      const previous = merged[key];

      merged[key] = previous !== undefined && isTexts(previous) && isTexts(value) ? mergeTexts(previous, value) : value;
    }
  }

  return merged;
}

/**
 * Labels required by the built-in package-manager code group.
 *
 * @param locale - A locale code.
 * @returns The French labels for `fr` and its regions, the English ones otherwise.
 */
export function codeGroupTexts(locale: string): Texts {
  return {
    'package-manager': {
      label: isFrench(locale) ? 'Gestionnaire de paquets' : 'Package manager',
      tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' },
    },
  };
}

/**
 * The schema of the interface texts: their keys, each text an empty hole.
 *
 * @returns The keys of the texts, as the messages' schema declares them.
 */
export function interfaceSchema(): Texts {
  return holes(EN);
}

function holes(texts: Texts): Texts {
  return Object.fromEntries(Object.entries(texts).map(([key, value]) => [key, isTexts(value) ? holes(value) : '']));
}

function isTexts(value: Printable): value is Texts {
  return typeof value === 'object' && !Array.isArray(value);
}

const BLOG_FR: Texts = {
  folder: { more: '{count, plural, one {Voir le billet} many {Voir les # billets} other {Voir les # billets}}' },
  meta: { writtenBy: 'Écrit par' },
  series: {
    nav: 'Série\u00a0: {title}',
    progress: 'Partie {position} sur {total}',
    overview: 'Voir toute la série',
    badge: '{title} · {position}/{total}',
    pager: 'Parties précédente et suivante de la série',
  },
  article: { reading: '{minutes} min de lecture', updated: 'Mis à jour le {date}' },
  share: { share: 'Partager', copy: 'Copier le lien', copied: 'Lien copié' },
  related: { title: 'À lire aussi' },
  feed: { title: 'Le blog', description: 'Les derniers billets.' },
  collections: { blog: 'Blog' },
  facets: {
    tags: {
      trigger: '{count, plural, =0 {Tags} one {Tags (#)} many {Tags (#)} other {Tags (#)}}',
      filter: 'Filtrer les tags',
      list: 'Tags',
      empty: 'Aucun tag',
      clear: 'Réinitialiser les tags',
    },
    authors: {
      trigger: '{count, plural, =0 {Auteurs} one {Auteurs (#)} many {Auteurs (#)} other {Auteurs (#)}}',
      filter: 'Filtrer les auteurs',
      list: 'Auteurs',
      empty: 'Aucun auteur',
      clear: 'Réinitialiser les auteurs',
    },
    unit: '{count, plural, one {billet} many {billets} other {billets}}',
    unavailable: 'Les filtres n’ont pas pu être chargés.',
  },
  listing: { total: '{count, plural, =0 {Aucun billet} one {# billet} many {# billets} other {# billets}}' },
  reset: 'Réinitialiser les filtres',
  options: {
    trigger:
      '{count, plural, =0 {Filtres et tri} one {Filtres et tri, # filtre actif} many {Filtres et tri, # filtres actifs} other {Filtres et tri, # filtres actifs}}',
    content: 'Filtres et tri',
  },
  sort: { trigger: 'Trier les billets' },
};

const BLOG_EN: Texts = {
  folder: { more: '{count, plural, one {See the post} other {See the # posts}}' },
  meta: { writtenBy: 'Written by' },
  series: {
    nav: 'Series: {title}',
    progress: 'Part {position} of {total}',
    overview: 'See the whole series',
    badge: '{title} · {position}/{total}',
    pager: 'Previous and next parts of the series',
  },
  article: { reading: '{minutes} min read', updated: 'Updated on {date}' },
  share: { share: 'Share', copy: 'Copy link', copied: 'Link copied' },
  related: { title: 'Read next' },
  feed: { title: 'The blog', description: 'The latest posts.' },
  collections: { blog: 'Blog' },
  facets: {
    tags: {
      trigger: '{count, plural, =0 {Tags} one {Tags (#)} other {Tags (#)}}',
      filter: 'Filter tags',
      list: 'Tags',
      empty: 'No tag',
      clear: 'Clear tags',
    },
    authors: {
      trigger: '{count, plural, =0 {Authors} one {Authors (#)} other {Authors (#)}}',
      filter: 'Filter authors',
      list: 'Authors',
      empty: 'No author',
      clear: 'Clear authors',
    },
    unit: '{count, plural, one {post} other {posts}}',
    unavailable: 'The filters could not load.',
  },
  listing: { total: '{count, plural, =0 {No posts} one {# post} other {# posts}}' },
  reset: 'Reset filters',
  options: {
    trigger:
      '{count, plural, =0 {Filters and sort} one {Filters and sort, # filter on} other {Filters and sort, # filters on}}',
    content: 'Filters and sort',
  },
  sort: { trigger: 'Sort posts' },
};

/**
 * The blog's interface texts of a locale, added to the base's.
 *
 * @param locale - A locale code.
 * @returns The French texts for `fr` and its regions, the English ones otherwise.
 */
export function blogTexts(locale: string): Texts {
  return isFrench(locale) ? BLOG_FR : BLOG_EN;
}

/**
 * Whether a locale is French, or one of its regions: the locales that get the French texts.
 *
 * @param locale - A locale code.
 * @returns Whether it is `fr` or `fr-*`.
 */
export function isFrench(locale: string): boolean {
  return locale === 'fr' || locale.startsWith('fr-');
}
