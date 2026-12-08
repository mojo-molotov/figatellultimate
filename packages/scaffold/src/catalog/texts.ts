/**
 * Interface texts: what a scaffolded site says around its content (skip link, menus, search, errors), in French and
 * English, for the messages of each locale.
 *
 * Key design decisions:
 *     - The texts of the example site, so a new project reads as the documented one; each feature brings the texts
 *       of its own components (the blog its pager of series, the search its dialog).
 *     - A locale other than French or English starts from the English texts, which `figatellultimate build` then
 *       lists as the locale's to translate; a project builds from its first minute.
 *     - French text is spaced the French way (a no-break space before `:`, a narrow one before `;`, `!` and `?`) and
 *       its apostrophes are typographic.
 */
import type { Printable } from './code.js';

type Texts = { readonly [key: string]: Printable };

const FR: Texts = {
  archive: { showAll: 'Tout afficher', paginate: 'Paginer' },
  card: { tags: 'Tags', authors: 'Auteurs', more: 'Autres tags' },
  llms: { summary: 'Les pages de ce site, en Markdown.', docs: 'Pages' },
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
  pager: {
    nav: 'Pages précédente et suivante',
    previous: 'Précédent',
    next: 'Suivant',
    progress: '{position} / {total}',
  },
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
  // The orders the search offers besides relevance.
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
  llms: { summary: 'The pages of this site, as Markdown.', docs: 'Pages' },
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
  pager: { nav: 'Previous and next pages', previous: 'Previous', next: 'Next', progress: '{position} / {total}' },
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
    title: 'Search the site',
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
  return locale === 'fr' || locale.startsWith('fr-') ? FR : EN;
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
