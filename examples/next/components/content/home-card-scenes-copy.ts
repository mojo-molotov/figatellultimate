/**
 * Texts and figures of the previews on the home page's cards (`home-card-scenes.tsx`): a travel magazine made up for
 * them, with the titles, the table and the chart that a site of that kind publishes.
 *
 * Not the posts of this site's blog: those are placeholders, and a visitor who reads « La farine du build » on a card
 * looks for a meaning instead of seeing what the card shows. `home-cards.test.ts` keeps them out. The texts are not in
 * the messages, which the page itself carries: a preview is loaded with the first card.
 */

/** A post of the magazine: its cover shows what its title says. */
export interface ScenePost {
  readonly cover: string;
  readonly title: string;
  readonly summary: string;
}

/** The six posts of the magazine. */
export type ScenePostName = 'aurora' | 'train' | 'reef' | 'ski' | 'birds' | 'lakes';

/** The texts of the previews in one language. */
export interface CardScenesCopy {
  readonly nav: { readonly docs: string; readonly blog: string };
  readonly posts: Readonly<Record<ScenePostName, ScenePost>>;
  readonly read: string;
  readonly brand: {
    readonly group: string;
    readonly color: string;
    readonly font: string;
    readonly corners: string;
    /** In the order of `BRANDS`. */
    readonly names: readonly [string, string, string];
  };
  readonly table: { readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] };
  readonly layouts: { readonly centered: string; readonly full: string; readonly text: string };
  readonly footer: { readonly theirs: string; readonly yours: string; readonly sign: string; readonly note: string };
  readonly chart: {
    readonly title: string;
    readonly before: string;
    readonly after: string;
    /** What the button asks, on a weekday then at the weekend: it leads to the other one. */
    readonly asks: readonly [string, string];
    readonly units: readonly [string, string];
  };
  readonly share: { readonly author: string; readonly message: string; readonly domain: string };
  readonly search: { readonly query: string; readonly keys: string };
  /** What the button of the code block leads to: its Markdown, then its rendering. */
  readonly code: { readonly asks: readonly [string, string] };
  readonly feed: { readonly name: string; readonly dates: readonly [string, string, string] };
  /** In the menu, then in the results of a search engine. */
  readonly seo: { readonly short: string; readonly long: string; readonly menu: string; readonly results: string };
  readonly llms: { readonly heading: string };
}

/** Visits by hour, in thousands, on a weekday then at the weekend. */
export const VISITS = [
  { hour: 8, visits: [4, 1] },
  { hour: 12, visits: [3, 6] },
  { hour: 16, visits: [2, 5] },
  { hour: 20, visits: [6, 4] },
  { hour: 22, visits: [5, 3] },
] as const;

/** Three styles a reader could like, each a color, a font and a radius. */
export const BRANDS = [
  { accent: '#0f766e', font: "Georgia, 'Times New Roman', serif", fontName: 'Georgia', radius: 0.25 },
  {
    accent: '#be185d',
    font: "ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif",
    fontName: 'Rounded',
    radius: 1.4,
  },
  { accent: '#4338ca', font: 'ui-monospace, Menlo, Consolas, monospace', fontName: 'Mono', radius: 0.7 },
] as const;

/** The previews' texts, by language. */
export const CARD_SCENES_COPY: Readonly<Record<'en' | 'fr', CardScenesCopy>> = {
  fr: {
    nav: { docs: 'Documentation', blog: 'Blog' },
    posts: {
      aurora: {
        cover: '/covers/placeholder-63.jpeg',
        title: 'Voir les aurores boréales sans se ruiner',
        summary: 'Où aller, quand partir et combien prévoir pour une semaine en Laponie.',
      },
      train: {
        cover: '/covers/placeholder-59.jpeg',
        title: 'Traverser l’Europe en train de nuit',
        summary: 'Les lignes, les couchettes, et ce qu’il faut réserver à l’avance.',
      },
      reef: {
        cover: '/covers/placeholder-226.jpeg',
        title: 'Débuter la plongée\u00a0: le guide',
        summary: 'Les niveaux, le matériel et les bons endroits pour une première fois.',
      },
      ski: {
        cover: '/covers/placeholder-34.jpeg',
        title: 'Apprendre à skier à l’âge adulte',
        summary: 'Choisir sa station, ses cours et son matériel dès le premier jour.',
      },
      birds: {
        cover: '/covers/placeholder-238.jpeg',
        title: 'Photographier les oiseaux\u00a0: les bases',
        summary: 'Les réglages, la distance et les heures où la lumière vous aide.',
      },
      lakes: {
        cover: '/covers/placeholder-256.jpeg',
        title: 'Cinq lacs où passer l’été',
        summary: 'Baignade, randonnées et campings, loin de la foule.',
      },
    },
    read: 'Lire l’article',
    brand: {
      group: 'Style affiché',
      color: 'Couleur',
      font: 'Police',
      corners: 'Arrondi',
      names: ['Sapin', 'Framboise', 'Encre'],
    },
    table: {
      head: ['Niveau', 'Profondeur', 'Durée'],
      rows: [
        ['Baptême', '6 m', '30 minutes'],
        ['Open Water', '18 m', '4 jours'],
        ['Advanced', '30 m', '2 jours'],
      ],
    },
    layouts: {
      centered: 'Centré',
      full: 'Plein',
      text: 'Commencez dans un parc. Les oiseaux y laissent approcher les promeneurs.',
    },
    footer: {
      theirs: 'Le pied de page du thème',
      yours: 'Le vôtre',
      sign: 'Carnets de route',
      note: 'Un voyage par mois, dans votre boîte mail.',
    },
    chart: {
      title: 'À quelle heure nos lecteurs nous lisent',
      before: 'Un mois de visites, heure par heure.',
      after: 'Le week-end, le pic passe du soir à midi.',
      asks: ['Et le week-end\u00a0?', 'Et en semaine\u00a0?'],
      units: ['milliers de visites, en semaine', 'milliers de visites, le week-end'],
    },
    share: {
      author: 'Igor',
      message: 'Une semaine en Laponie sans vider son compte\u00a0? On a fait le calcul.',
      domain: 'votre-site.fr',
    },
    search: { query: 'lac', keys: 'Entrée' },
    code: { asks: ['Voir le Markdown', 'Voir le rendu'] },
    feed: { name: 'Carnets de route', dates: ['Aujourd’hui', 'Mardi', '12 mars'] },
    seo: {
      short: 'Laponie',
      long: 'Aurores boréales en Laponie\u00a0: une semaine à petit prix',
      menu: 'Dans votre menu',
      results: 'Dans les résultats de recherche',
    },
    llms: { heading: 'Articles' },
  },
  en: {
    nav: { docs: 'Documentation', blog: 'Blog' },
    posts: {
      aurora: {
        cover: '/covers/placeholder-63.jpeg',
        title: 'See the northern lights on a budget',
        summary: 'Where to go, when to leave and what a week in Lapland costs.',
      },
      train: {
        cover: '/covers/placeholder-59.jpeg',
        title: 'Across Europe by night train',
        summary: 'The routes, the berths, and what to book ahead.',
      },
      reef: {
        cover: '/covers/placeholder-226.jpeg',
        title: 'Learn to dive: the guide',
        summary: 'The levels, the gear and the right places for a first time.',
      },
      ski: {
        cover: '/covers/placeholder-34.jpeg',
        title: 'Learning to ski as an adult',
        summary: 'Pick your resort, your lessons and your gear from day one.',
      },
      birds: {
        cover: '/covers/placeholder-238.jpeg',
        title: 'Bird photography: the basics',
        summary: 'The settings, the distance and the hours when the light helps you.',
      },
      lakes: {
        cover: '/covers/placeholder-256.jpeg',
        title: 'Five lakes for the summer',
        summary: 'Swimming, hikes and campsites, away from the crowds.',
      },
    },
    read: 'Read the post',
    brand: {
      group: 'Style shown',
      color: 'Color',
      font: 'Font',
      corners: 'Corners',
      names: ['Pine', 'Raspberry', 'Ink'],
    },
    table: {
      head: ['Level', 'Depth', 'Time'],
      rows: [
        ['First dive', '6 m', '30 minutes'],
        ['Open Water', '18 m', '4 days'],
        ['Advanced', '30 m', '2 days'],
      ],
    },
    layouts: {
      centered: 'Centered',
      full: 'Full',
      text: 'Start in a park. The birds there let walkers come close.',
    },
    footer: {
      theirs: 'The theme’s footer',
      yours: 'Yours',
      sign: 'Travel notes',
      note: 'One trip a month, in your inbox.',
    },
    chart: {
      title: 'When our readers read us',
      before: 'A month of visits, hour by hour.',
      after: 'At the weekend, the peak moves from evening to noon.',
      asks: ['And at the weekend?', 'And on weekdays?'],
      units: ['thousand visits, on weekdays', 'thousand visits, at the weekend'],
    },
    share: {
      author: 'Igor',
      message: 'A week in Lapland without emptying your account? We did the maths.',
      domain: 'your-site.com',
    },
    search: { query: 'lake', keys: 'Enter' },
    code: { asks: ['See the Markdown', 'See the result'] },
    feed: { name: 'Travel notes', dates: ['Today', 'Tuesday', 'March 12'] },
    seo: {
      short: 'Lapland',
      long: 'Northern lights in Lapland: a week on a small budget',
      menu: 'In your menu',
      results: 'In search results',
    },
    llms: { heading: 'Posts' },
  },
};
