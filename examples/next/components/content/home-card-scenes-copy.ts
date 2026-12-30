/**
 * Texts and figures of the previews on the home page's cards (`home-card-scenes.tsx`).
 *
 * The posts shown are posts of this site: `home-cards.test.ts` compares their titles, pictures and summaries with the
 * content. They are not in the messages, which the page itself carries: a preview is loaded with the first card.
 */

/** A post of this site, as its frontmatter gives it. */
export interface ScenePost {
  /** Its file under `content/blog`, without its language nor its extension. */
  readonly file: string;
  readonly cover: string;
  readonly title: string;
  readonly summary: string;
}

/** The texts of the previews in one language. */
export interface CardScenesCopy {
  readonly nav: { readonly docs: string; readonly blog: string };
  readonly posts: Readonly<Record<'harbor' | 'chestnut' | 'harvest' | 'fiadone' | 'flour' | 'coppa', ScenePost>>;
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
  readonly layouts: { readonly centered: string; readonly full: string };
  readonly footer: { readonly theirs: string; readonly yours: string; readonly sign: string; readonly note: string };
  readonly chart: {
    readonly title: string;
    readonly before: string;
    readonly after: string;
    readonly days: readonly [string, string];
    readonly unit: string;
  };
  readonly share: { readonly author: string; readonly message: string };
}

/** Naps a day, on a weekday then on a Sunday. */
export const NAPS = [
  { id: 'figatellu', naps: [2, 4] },
  { id: 'castagna', naps: [1, 3] },
  { id: 'casu-martzu', naps: [3, 5] },
  { id: 'pietra', naps: [2, 6] },
  { id: 'fiadone', naps: [4, 5] },
] as const;

/** Three brands a site could have, each a color, a font and a radius. */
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
      harbor: {
        file: 'maquis/corsicamon/castagna-in-a-tournament',
        cover: '/covers/placeholder-63.jpeg',
        title: 'Castagna en tournoi',
        summary: 'Tout sur Castagna\u00a0: son habitat dans le maquis, ses attaques, et le kvas qu’il préfère.',
      },
      chestnut: {
        file: 'maquis/chestnut-grove/chestnut-compiled-by-hand',
        cover: '/covers/placeholder-208.jpeg',
        title: 'La châtaigne compilée à la main',
        summary: 'Dans la châtaigneraie, la châtaigne compilée à la main.',
      },
      harvest: {
        file: 'maquis/chestnut-grove/harvest-that-delayed-work',
        cover: '/covers/placeholder-256.jpeg',
        title: 'La récolte qui a retardé le chantier',
        summary: 'Dans la châtaigneraie, la récolte qui a retardé le chantier.',
      },
      fiadone: {
        file: 'maquis/corsicamon/evolving-fiadone-without-spilling-your-kvass',
        cover: '/covers/placeholder-142.jpeg',
        title: 'Faire évoluer Fiadone sans renverser son kvas',
        summary: 'Tout sur Fiadone\u00a0: son habitat dans le maquis, ses attaques, et le kvas qu’il préfère.',
      },
      flour: {
        file: 'maquis/chestnut-grove/flour-of-build',
        cover: '/covers/placeholder-158.jpeg',
        title: 'La farine du build',
        summary: 'Dans la châtaigneraie, la farine du build.',
      },
      coppa: {
        file: 'maquis/corsicamon/coppa-strengths-and-weaknesses',
        cover: '/covers/placeholder-59.jpeg',
        title: 'Coppa\u00a0: forces et faiblesses',
        summary: 'Tout sur Coppa\u00a0: son habitat dans le maquis, ses attaques, et le kvas qu’il préfère.',
      },
    },
    read: 'Lire l’article',
    brand: {
      group: 'Essayer une marque',
      color: 'Couleur',
      font: 'Police',
      corners: 'Arrondi',
      names: ['Sapin', 'Framboise', 'Encre'],
    },
    table: {
      head: ['Corsicamon', 'Type', 'Attaque favorite'],
      rows: [
        ['Figatellu', 'Charcuterie', 'Grillade éternelle'],
        ['Pietra', 'Boisson, dessert', 'Mousse dorée'],
        ['Casu Martzu', 'Fromage, insecte', 'Bug en production'],
      ],
    },
    layouts: { centered: 'Centré', full: 'Plein' },
    footer: {
      theirs: 'Le pied de page du thème',
      yours: 'Le vôtre',
      sign: 'Fait à Corte',
      note: 'Entre deux siestes et trois figatelli.',
    },
    chart: {
      title: 'Qui fait le plus de siestes\u00a0?',
      before: 'Nous avons compté pendant un mois, depuis la place Paoli.',
      after: 'Le dimanche, Pietra prend la tête sans se lever.',
      days: ['En semaine', 'Le dimanche'],
      unit: 'siestes par jour',
    },
    share: { author: 'Igor', message: 'Le tournoi que personne n’a vu venir. Les photos valent le détour.' },
  },
  en: {
    nav: { docs: 'Documentation', blog: 'Blog' },
    posts: {
      harbor: {
        file: 'maquis/corsicamon/castagna-in-a-tournament',
        cover: '/covers/placeholder-63.jpeg',
        title: 'Castagna in a tournament',
        summary: 'All about Castagna: its habitat in the maquis, its moves, and the kvass it prefers.',
      },
      chestnut: {
        file: 'maquis/chestnut-grove/chestnut-compiled-by-hand',
        cover: '/covers/placeholder-208.jpeg',
        title: 'The chestnut compiled by hand',
        summary: 'In the chestnut grove, the chestnut compiled by hand.',
      },
      harvest: {
        file: 'maquis/chestnut-grove/harvest-that-delayed-work',
        cover: '/covers/placeholder-256.jpeg',
        title: 'The harvest that delayed the work',
        summary: 'In the chestnut grove, the harvest that delayed the work.',
      },
      fiadone: {
        file: 'maquis/corsicamon/evolving-fiadone-without-spilling-your-kvass',
        cover: '/covers/placeholder-142.jpeg',
        title: 'Evolving Fiadone without spilling your kvass',
        summary: 'All about Fiadone: its habitat in the maquis, its moves, and the kvass it prefers.',
      },
      flour: {
        file: 'maquis/chestnut-grove/flour-of-build',
        cover: '/covers/placeholder-158.jpeg',
        title: 'The flour of the build',
        summary: 'In the chestnut grove, the flour of the build.',
      },
      coppa: {
        file: 'maquis/corsicamon/coppa-strengths-and-weaknesses',
        cover: '/covers/placeholder-59.jpeg',
        title: 'Coppa: strengths and weaknesses',
        summary: 'All about Coppa: its habitat in the maquis, its moves, and the kvass it prefers.',
      },
    },
    read: 'Read the post',
    brand: {
      group: 'Try a brand',
      color: 'Color',
      font: 'Font',
      corners: 'Corners',
      names: ['Pine', 'Raspberry', 'Ink'],
    },
    table: {
      head: ['Corsicamon', 'Type', 'Favourite move'],
      rows: [
        ['Figatellu', 'Charcuterie', 'Eternal grill'],
        ['Pietra', 'Drink, dessert', 'Golden froth'],
        ['Casu Martzu', 'Cheese, bug', 'Bug in production'],
      ],
    },
    layouts: { centered: 'Centered', full: 'Full' },
    footer: {
      theirs: 'The theme’s footer',
      yours: 'Yours',
      sign: 'Made in Corte',
      note: 'Between two naps and three figatelli.',
    },
    chart: {
      title: 'Who takes the most naps?',
      before: 'We counted for a month, from Paoli square.',
      after: 'On Sundays, Pietra takes the lead without getting up.',
      days: ['Weekdays', 'Sundays'],
      unit: 'naps a day',
    },
    share: { author: 'Igor', message: 'The tournament nobody saw coming. Worth it for the pictures alone.' },
  },
};
