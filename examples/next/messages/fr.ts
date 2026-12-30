// The French messages, written against the schema and the reference for ICU arguments.
import type { AppMessages } from './schema.ts';

const SHARED = { blog: 'Blog' } as const;

const nav = { blog: SHARED.blog } as const satisfies AppMessages['nav'];

// From figatellultimate's skeleton: a new folder or term breaks this section until it is translated.
const content = {
  pages: { docs: { $: { title: 'Documentation' } } },
  blog: {
    $: { description: 'Les nouvelles de l’Empire d’Igoristan, de ses décrets à ses îles, de son académie au maquis.' },
    court: {
      $: {
        title: 'La cour impériale',
        description: 'L’étiquette et les banquets de la cour, où l’on trinque au build vert.',
      },
      etiquette: {
        $: {
          title: 'Étiquette',
          description: 'Comment s’adresser aux linters, saluer un build vert et prendre place à la table des commits.',
        },
      },
      banquets: {
        $: {
          title: 'Banquets',
          description: 'Cent figatelli, un kvas millésimé et un toast levé au cache, servis en production.',
        },
      },
    },
    islands: {
      $: { title: 'Les îles', description: 'Elbe, la Sardaigne et tout ce qui flotte autour de l’Empire.' },
      elba: {
        $: {
          title: 'Elbe',
          description: 'L’exil du serveur de préproduction, le phare de Portoferraio et l’origine des erreurs d’Elbe.',
        },
      },
      sardinia: {
        $: {
          title: 'Sardaigne',
          description:
            'Les voisins qui déploient le vendredi, le câble sous-marin vers Bonifacio et le traité du brocciu.',
        },
      },
    },
    academy: {
      $: { title: 'L’Académie', description: 'Où l’on apprend TypeScript et le lint, une règle écrite puis vérifiée.' },
      typescript: {
        $: {
          title: 'TypeScript',
          description: 'Des types stricts, des génériques et des unions discriminées, jusqu’au diplôme sans any.',
        },
      },
      linting: {
        $: {
          title: 'L’art du lint',
          description: 'Les imports triés, les lignes aérées et le concours du zéro avertissement.',
        },
      },
    },
    empire: {
      $: {
        title: 'L’Empire',
        description: 'Les décrets et les chroniques de l’Empire d’Igoristan, gravés puis versionnés.',
      },
      decrees: {
        $: {
          title: 'Décrets impériaux',
          description:
            'Les décrets, circulaires et ordonnances de l’Empereur, du figatellu obligatoire à la sieste de deux heures.',
        },
      },
      registry: {
        $: {
          title: 'Le grand registre',
          description: 'Tout ce que l’Empire a compté, des ânes de Corte aux siestes de Calvi, entrée par entrée.',
        },
      },
      chronicles: {
        $: {
          title: 'Chroniques',
          description: 'Les jours qui ont marqué l’Empire, racontés par leurs témoins et retenus par la postérité.',
        },
      },
      firewall: {
        $: {
          title: 'Pare-feu impérial',
          description: 'Les selfies flous refoulés à la frontière et les paquets npm venus du continent.',
        },
      },
      tribunal: {
        $: {
          title: 'Tribunal du linter',
          description: 'Les procès du point-virgule manquant, de l’any implicite et des tabulations.',
        },
      },
      harbour: {
        $: {
          title: 'Affaires portuaires',
          description:
            'Les douanes des imports circulaires, les ferries chargés de dépendances et le phare devenu serveur.',
        },
      },
      diplomacy: {
        $: {
          title: 'Diplomatie',
          description: 'Les traités de paix avec les navigateurs et le sommet des fuseaux horaires.',
        },
      },
      archives: {
        $: {
          title: 'Archives impériales',
          description: 'Le premier commit de l’Empire, la carte perdue du maquis et la disquette de saint Igor.',
        },
      },
      ceremonies: {
        $: {
          title: 'Cérémonies',
          description:
            'Le couronnement du build vert, la bénédiction des branches et la parade des tests de non-régression.',
        },
      },
    },
    maquis: {
      $: { title: 'Le maquis', description: 'Les Corsicamons et la cuisine de l’île, entre deux verres de kvas.' },
      corsicamon: {
        $: {
          title: 'Corsicamon',
          description:
            'Le Corsicadex, les forces et faiblesses de chaque Corsicamon, et comment l’attraper sans renverser son kvas.',
        },
      },
      kitchen: {
        $: {
          title: 'Cuisine impériale',
          description: 'Les recettes impériales de l’île, du brocciu au figatellu, servies en production.',
        },
      },
      donkeys: {
        $: {
          title: 'Les ânes',
          description: 'Les ânes du maquis, qui relisent les pull requests et gardent leur sérénité le vendredi.',
        },
      },
      'chestnut-grove': {
        $: {
          title: 'La châtaigneraie',
          description: 'Les châtaignes compilées à la main et l’arbre aux mille branches git.',
        },
      },
      shepherds: {
        $: { title: 'Bergers', description: 'Les bergers qui comptent en binaire et la transhumance des serveurs.' },
      },
      scrub: {
        $: {
          title: 'Les broussailles',
          description: 'Des billets sans auteur ni étiquette, poussés tout seuls dans le maquis.',
        },
      },
      vigils: { $: { title: 'Veillées', description: 'Les contes du soir, du chargement éternel au cache invalidé.' } },
      tramontane: {
        $: { title: 'La tramontane', description: 'Le vent qui emporte les tests, le cache et la météo des builds.' },
      },
    },
  },
} as const satisfies AppMessages['content'];

// From figatellultimate's skeleton: a new folder or term breaks this section until it is translated.
const taxonomies = {
  tags: {
    accordion: { label: 'Accordéon', description: 'Les articles du blog au son de l’accordéon.' },
    bagpipes: { label: 'Cornemuse', description: 'Les articles du blog au son de la cornemuse.' },
    balalaika: { label: 'Balalaïka', description: 'Les articles du blog au son de la balalaïka.' },
    banjo: { label: 'Banjo', description: 'Les articles du blog au son du banjo.' },
    bassoon: { label: 'Basson', description: 'Les articles du blog au son du basson.' },
    cajon: { label: 'Cajón', description: 'Les articles du blog au son du cajón.' },
    cello: { label: 'Violoncelle', description: 'Les articles du blog au son du violoncelle.' },
    clarinet: { label: 'Clarinette', description: 'Les articles du blog au son de la clarinette.' },
    didgeridoo: { label: 'Didgeridoo', description: 'Les articles du blog au son du didgeridoo.' },
    drums: { label: 'Batterie', description: 'Les articles du blog au son de la batterie.' },
    flute: { label: 'Flûte', description: 'Les articles du blog au son de la flûte.' },
    guitar: { label: 'Guitare', description: 'Les articles du blog au son de la guitare.' },
    harmonica: { label: 'Harmonica', description: 'Les articles du blog au son de l’harmonica.' },
    harp: { label: 'Harpe', description: 'Les articles du blog au son de la harpe.' },
    harpsichord: { label: 'Clavecin', description: 'Les articles du blog au son du clavecin.' },
    horn: { label: 'Cor', description: 'Les articles du blog au son du cor.' },
    kalimba: { label: 'Kalimba', description: 'Les articles du blog au son de la kalimba.' },
    lute: { label: 'Luth', description: 'Les articles du blog au son du luth.' },
    mandolin: { label: 'Mandoline', description: 'Les articles du blog au son de la mandoline.' },
    marimba: { label: 'Marimba', description: 'Les articles du blog au son du marimba.' },
    oboe: { label: 'Hautbois', description: 'Les articles du blog au son du hautbois.' },
    organ: { label: 'Orgue', description: 'Les articles du blog au son de l’orgue.' },
    piano: { label: 'Piano', description: 'Les articles du blog au son du piano.' },
    saxophone: { label: 'Saxophone', description: 'Les articles du blog au son du saxophone.' },
    sitar: { label: 'Sitar', description: 'Les articles du blog au son du sitar.' },
    theremin: { label: 'Thérémine', description: 'Les articles du blog au son du thérémine.' },
    trombone: { label: 'Trombone', description: 'Les articles du blog au son du trombone.' },
    trumpet: { label: 'Trompette', description: 'Les articles du blog au son de la trompette.' },
    tuba: { label: 'Tuba', description: 'Les articles du blog au son du tuba.' },
    ukulele: { label: 'Ukulélé', description: 'Les articles du blog au son de l’ukulélé.' },
    violin: { label: 'Violon', description: 'Les articles du blog au son du violon.' },
    xylophone: { label: 'Xylophone', description: 'Les articles du blog au son du xylophone.' },
  },
  authors: {
    igor: { name: 'Igor', bio: 'Règne sur l’Igoristan, le cœur et la codegen.' },
    napoleon: { name: 'Napoléon', bio: 'Pare-feu impérial des guides et du design system.' },
  },
  series: {
    'type-discipline': {
      title: 'La discipline des types',
      description:
        'L’Académie impériale enseigne TypeScript dans l’ordre : les types stricts, l’adieu à any, les unions discriminées, puis les génériques.',
    },
    'vigil-tales': {
      title: 'Contes de veillée',
      description:
        'Les frayeurs des développeurs, racontées au coin du feu : un cache invalidé, un déploiement du vendredi, un loader éternel et un formulaire chaotique.',
    },
  },
} as const satisfies AppMessages['taxonomies'];

const ui = {
  folder: {
    more: '{count, plural, one {Voir le billet} many {Voir les # billets} other {Voir les # billets}}',
  },
  batches: { unavailable: 'Les pages suivantes n’ont pas pu être chargées.', retry: 'Réessayer', more: 'Charger plus' },
  archive: { showAll: 'Tout afficher', paginate: 'Paginer' },
  skip: 'Aller au contenu',
  backToTop: 'Revenir en haut de page',
  breadcrumb: { nav: 'Fil d’Ariane' },
  toc: { title: 'Sur cette page', toggle: 'Sommaire' },
  code: { copy: 'Copier le code', copied: 'Code copié', tabs: 'Gestionnaire de paquets' },
  image: { open: 'Agrandir l’image : {alt}', close: 'Fermer l’image' },
  card: { tags: 'Tags', authors: 'Auteurs', more: 'Autres tags' },
  meta: { writtenBy: 'Écrit par' },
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
  footer: { nav: 'Plan du site', made: 'Fait avec', love: 'amour', backToTop: 'Retour haut de page' },
  pager: { nav: 'Pages précédente et suivante', previous: 'Précédent', next: 'Suivant' },
  section: { nav: 'Section : {title}', progress: 'Page {position} sur {total}', overview: 'Voir toute la section' },
  series: {
    nav: 'Série : {title}',
    progress: 'Partie {position} sur {total}',
    overview: 'Voir toute la série',
    badge: '{title} · {position}/{total}',
    pager: 'Parties précédente et suivante de la série',
  },
  article: { reading: '{minutes} min de lecture', updated: 'Mis à jour le {date}' },
  callout: { note: 'Remarque', tip: 'Astuce', important: 'Important', warning: 'Attention', caution: 'Prudence' },
  share: { share: 'Partager', copy: 'Copier le lien', copied: 'Lien copié' },
  related: { title: 'À lire aussi' },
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
  feed: { title: 'Le blog de Figatellultimate', description: 'Les nouvelles de l’Empire d’Igoristan.' },
  llms: {
    summary:
      'figatellultimate : du contenu MDX typé, dans des dossiers, traduit et cherchable, pour Next.js. Chaque page de sa documentation, en Markdown.',
    docs: 'Documentation',
  },
  collections: { pages: 'Pages', blog: SHARED.blog },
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
    unavailable: 'La recherche est indisponible (lancez figatellultimate search après le build).',
    found: '{count, plural, =0 {Aucun résultat} one {# résultat} many {# de résultats} other {# résultats}}',
    filter: 'Filtrer',
    sort: { trigger: 'Trier les résultats', relevance: 'Pertinence' },
  },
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
    unit: '{count, plural, one {article} many {articles} other {articles}}',
    unavailable: 'Les filtres n’ont pas pu être chargés.',
  },
  listing: { total: '{count, plural, =0 {Aucun article} one {# article} many {# articles} other {# articles}}' },
  reset: 'Réinitialiser les filtres',
  options: {
    trigger:
      '{count, plural, =0 {Filtres et tri} one {Filtres et tri, # filtre actif} many {Filtres et tri, # filtres actifs} other {Filtres et tri, # filtres actifs}}',
    content: 'Filtres et tri',
  },
  sort: {
    trigger: 'Trier les articles',
    'date-desc': 'Plus récents',
    'date-asc': 'Plus anciens',
    'title-asc': 'A → Z',
    'title-desc': 'Z → A',
    spoken: { 'title-asc': 'Ordre alphabétique', 'title-desc': 'Ordre antialphabétique' },
  },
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
} as const satisfies AppMessages['ui'];

const codeGroups = {
  'package-manager': {
    label: 'Gestionnaire de paquets',
    tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' },
  },
  routes: {
    label: 'Organisation des routes',
    tabs: {
      'one-route': 'Une route',
      'route-per-base': 'Une route par base',
    },
  },
  dev: {
    label: 'Lancement avec Next',
    tabs: {
      'next-plugin': 'Plugin Next',
      'dev-command': 'Commande dev',
    },
  },
  build: {
    label: 'Script de build',
    tabs: {
      'single-build': 'Un seul script',
      'with-prebuild': 'Avec prebuild',
    },
  },
  verdict: {
    label: 'Résultat',
    tabs: { valid: 'Correct', invalid: 'Invalide' },
  },
  formats: {
    label: 'Formats du contenu',
    tabs: {
      'mdx-only': 'MDX seul',
      'mdx-and-md': 'MDX et Markdown',
      'md-only': 'Markdown seul',
    },
  },
} as const satisfies AppMessages['codeGroups'];

// The whole locale, composed from its sections and locked by the schema: a missing or extra key does not compile.
const fr = { nav, content, taxonomies, codeGroups, ui } as const satisfies AppMessages;

export default fr;

/** Home page copy in reading order. */
export const journey = {
  menu: 'Aller à une étape',
  action: 'Créer mon site',
  search: 'Rechercher',
  appearance: 'Apparence',
  hint: 'Une commande.\nVotre site tourne chez vous en quelques minutes.',
  music: {
    label: 'Musique',
    enable: 'Activer la musique',
    mute: 'Couper la musique',
  },
  intro: {
    label: 'Un site que vous aimez créer',
    title: 'Retrouvez vos dimanches.',
    promise: 'De l’idée à votre propre site',
    bubbles: [
      'Écrivez dans de simples fichiers',
      'Chaque lien vérifié',
      'Traduisez à votre rythme',
      'Retrouvez vos dimanches',
    ],
    tv: {
      playLabel: 'Cliquez, on vous explique',
      channel: 'CH 01 · EN DIRECT',
      nextHint: 'Cliquez pour la réplique suivante',
      closeLabel: 'Revenir au logo',
      lines: [
        {
          mood: 'grinning',
          text: 'Bienvenue sur Figatellu TV\u00a0! Vos dossiers deviennent un vrai site Next.js en une commande.',
        },
        {
          mood: 'winking',
          text: 'Écrivez en Markdown ou MDX, dans autant de langues que vous voulez, sans base de données.',
        },
        {
          mood: 'smug',
          text: 'Chaque lien et chaque image est vérifié avant publication, avec recherche intégrée.',
        },
        {
          mood: 'surprised',
          text: 'Thèmes, SEO, flux RSS et fichiers 100\u00a0% à vous dans Git. Prêt à lancer votre site\u00a0?',
        },
      ],
    },
  },
  customize: {
    label: 'Un style qui vous ressemble',
    title: 'Donnez votre couleur à votre site.',
  },
  dialogue: {
    title: 'La bande du maquis a son mot à dire.',
    lead: 'Cliquez sur un Corsicamon pour l’écouter, puis cliquez encore pour faire défiler ses répliques.',
    cast: {
      figatellu: {
        name: 'Figatellu',
        lines: [
          {
            mood: 'grinning',
            text: 'Une commande crée votre site sur votre ordinateur\u00a0: ouvrez-le et remplacez le premier titre par le vôtre.',
          },
          {
            mood: 'winking',
            text: 'Votre dernier CMS demandait douze extensions. Ici, un dossier suffit, une page à la fois.',
          },
          { mood: 'smug', text: 'Tout sort en HTML prêt à l’emploi, jamais de serveur qui transpire.' },
          { mood: 'furious', text: 'Qui a poussé sans lancer la vérification\u00a0? Qu’il se dénonce\u00a0!' },
        ],
      },
      'donkey-sausage': {
        name: 'Donkey Sausage',
        lines: [
          {
            mood: 'smiling',
            text: 'Pas besoin de connaître React pour écrire\u00a0: un simple fichier texte et j’avance tout seul.',
          },
          {
            mood: 'thinking',
            text: 'Vous avez déjà un ancien blog\u00a0? On le migre proprement sans réécrire vos phrases.',
          },
          { mood: 'winking', text: 'Vos séries d’articles s’enchaînent toutes seules, chapitre après chapitre.' },
          {
            mood: 'grinning',
            text: 'Même votre assistant IA s’y retrouve\u00a0: la doc et les types lui montrent le chemin.',
          },
        ],
      },
      castagna: {
        name: 'Castagna',
        lines: [
          {
            mood: 'smiling',
            text: 'Ajoutez une page dans son dossier et elle rejoint aussitôt le menu, le sommaire et le fil d’Ariane.',
          },
          {
            mood: 'surprised',
            text: 'Écrivez aujourd’hui, traduisez à votre rythme\u00a0: rangez chaque langue dans son dossier, aucun souci.',
          },
          { mood: 'winking', text: 'Ouvrez une même page en deux langues pour comparer le résultat côte à côte.' },
          { mood: 'grinning', text: 'Votre guide reste clair et lisible même avec mille articles en rayon.' },
        ],
      },
      'casu-martzu': {
        name: 'Casu Martzu',
        lines: [
          {
            mood: 'suspicious',
            text: 'Une image manque ou un lien est cassé\u00a0? Je vous indique le fichier exact à corriger.',
          },
          { mood: 'mocking', text: 'Deux pages sur la même adresse\u00a0? Pas sous mon nez, merci.' },
          { mood: 'smug', text: 'Quand mon build est vert, vous pouvez fermer l’ordinateur pour le week-end.' },
          { mood: 'angry', text: 'Pas de champ mystère ni de date bancale dans mon registre.' },
        ],
      },
      pietra: {
        name: 'Pietra',
        lines: [
          {
            mood: 'thinking',
            text: 'Cherchez «\u00a0installation\u00a0» en haut de cette page\u00a0: vos lecteurs auront la même recherche sur votre site.',
          },
          {
            mood: 'smiling',
            text: 'Trois lettres tapées et ils tombent pile sur la bonne page, sans abonnement mensuel caché.',
          },
          {
            mood: 'winking',
            text: 'Un article ajouté, un build lancé, et l’index dans le navigateur est déjà à jour.',
          },
          { mood: 'grinning', text: 'Même vos anciens billets retrouvent la lumière en un instant.' },
        ],
      },
      coppa: {
        name: 'Coppa',
        lines: [
          { mood: 'smug', text: 'Clair, sombre, Maquis ou Scandola\u00a0: votre contenu ne bouge pas d’un poil.' },
          { mood: 'smiling', text: 'Changez la palette en haut de l’écran, le contraste reste carré.' },
          { mood: 'mocking', text: 'Des styles qui se battent entre eux\u00a0? On a rangé ça en couches nettes.' },
          { mood: 'winking', text: 'Gardez votre propre CSS, ajoutez vos composants et faites-en votre site.' },
        ],
      },
      fiadone: {
        name: 'Fiadone',
        lines: [
          {
            mood: 'smiling',
            text: 'Léger comme un brocciu frais\u00a0: vos pages s’affichent avant même que le café refroidisse.',
          },
          { mood: 'winking', text: 'Pas de serveur à réveiller ni de cache capricieux, tout est déjà cuit au build.' },
          {
            mood: 'surprised',
            text: 'Mille billets en rayon et le navigateur ne bronche même pas\u00a0? Goûtez voir.',
          },
          { mood: 'grinning', text: 'Un zeste de MDX, deux dossiers propres, et votre site fond dans la bouche.' },
        ],
      },
      prisuttu: {
        name: 'Prisuttu',
        lines: [
          {
            mood: 'grinning',
            text: 'Affiné dans votre dépôt Git\u00a0: vos textes vieillissent bien et restent toujours à vous.',
          },
          {
            mood: 'smug',
            text: 'Flux RSS, plan du site et cartes de partage\u00a0? Servis d’office, sans supplément.',
          },
          { mood: 'furious', text: 'Un CMS qui prend vos articles en otage\u00a0? Hors de ma cave\u00a0!' },
          { mood: 'winking', text: 'Licence MIT et zéro dépendance cachée\u00a0: vous gardez la clé du séchoir.' },
        ],
      },
    },
  },
  prompts: {
    title: 'Confiez la suite à votre assistant IA.',
    siteNameLabel: 'Le nom de votre site',
    siteNamePlaceholder: 'Votre site',
    items: [
      {
        label: 'Créer le site',
        hint: 'À coller dans votre assistant',
        text: `Crée mon site avec figatellultimate. Lance cette commande telle quelle, elle ne pose aucune question\u00a0:

{command}

Ensuite, dans le dossier {folder}\u00a0:
1. Mets «\u00a0{name}\u00a0» comme nom du site dans site.ts.
2. Lance le site avec npm run dev et vérifie que la page d’accueil s’ouvre.
3. Donne-moi l’adresse à ouvrir et le fichier à modifier pour changer cette page.`,
      },
      {
        label: 'Créer le site et écrire la première page',
        hint: 'À coller dans votre assistant',
        text: `Crée mon site avec figatellultimate, puis écris sa page d’accueil avec moi. Lance d’abord cette commande telle quelle, elle ne pose aucune question\u00a0:

{command}

Ensuite, dans le dossier {folder}\u00a0:
1. Mets «\u00a0{name}\u00a0» comme nom du site dans site.ts.
2. Demande-moi en trois questions au plus de quoi parle le site et à qui il s’adresse.
3. Écris la page d’accueil avec mes réponses, sans rien inventer.
4. Lance npm run build, corrige ce qu’il signale et montre-moi la page.`,
      },
      {
        label: 'Reprendre mes articles existants',
        hint: 'À coller dans votre assistant',
        text: `Migre mon site actuel pour passer à figatellultimate, sans toucher aux fichiers d’origine. Il est dans le dossier ouvert\u00a0; sinon, demande-moi où il est.
1. Lis https://figatellultimate.vercel.app/docs/migration.md et suis ses étapes.
2. Montre-moi ton plan et attends mon accord.
3. Crée le nouveau site avec cette commande telle quelle, elle ne pose aucune question\u00a0:

{command}

4. Mets «\u00a0{name}\u00a0» comme nom du site dans {folder}/site.ts.
5. Copie mes textes et mes images sans réécrire mes phrases.
6. Lance npm run build, corrige ce qu’il signale et liste les adresses qui ont changé.`,
      },
      {
        label: 'Sans assistant, juste la commande',
        hint: 'À coller dans votre terminal',
        text: '{command}',
      },
    ],
    copy: 'Copier le texte',
    copied: 'Texte copié',
  },
  showcase: {
    title: 'Tout est déjà dans votre site.',
    lead: 'Rien à installer en plus, rien à relier vous-même.',
    items: [
      {
        title: 'Contenu MDX typé',
        badge: 'Zéro champ fantôme',
        summary: 'Chaque article est vérifié avant le build\u00a0: date, auteur, résumé et étiquettes.',
      },
      {
        title: 'Traductions à votre rythme',
        badge: 'FR · EN et plus',
        summary: 'Rangez chaque langue dans son dossier et publiez sans attendre que tout soit traduit.',
      },
      {
        title: 'Recherche dans le navigateur',
        badge: 'Sans abonnement',
        summary: 'Vos lecteurs filtrent toute votre documentation en temps réel sans serveur externe.',
      },
      {
        title: 'Liens et images vérifiés',
        badge: 'Avant publication',
        summary: 'Une image absente ou un lien mort est signalé avant qu’un visiteur tombe dessus.',
      },
      {
        title: 'Thèmes et palettes',
        badge: 'Clair · Sombre',
        summary: 'Changez de mise en page ou de couleurs sans réécrire un seul de vos articles.',
      },
      {
        title: 'Séries et chapitres',
        badge: 'Navigation guidée',
        summary: 'Reliez plusieurs articles dans un ordre précis avec liens précédent et suivant.',
      },
      {
        title: 'Flux RSS et plan du site',
        badge: 'SEO prêt',
        summary: 'Sitemap, flux RSS, flux JSON et cartes de partage suivent vos pages automatiquement.',
      },
      {
        title: 'Pages légères au chargement',
        badge: 'Prérendu Next.js',
        summary: 'Chaque liste ne charge que sa tranche de cartes, même avec mille articles.',
      },
      {
        title: 'Fichiers 100\u00a0% à vous',
        badge: 'Licence MIT',
        summary: 'Vos textes vivent dans votre dépôt Git, sans base de données ni abonnement bloquant.',
      },
    ],
  },
  aiReady: {
    eyebrow: 'Prêt pour l’IA',
    verbs: ['Swarm-moi', 'Megacook-moi', 'Zerg it-moi'],
    suffix: 'ça comme xQc',
    picture: 'xQc lève la main vers la caméra\u00a0: «\u00a0Be quiet, let Claude cook\u00a0».',
    chat: {
      label: 'Une discussion avec un assistant IA\u00a0: «\u00a0Okay, Claude, MEGACOOK my blog\u00a0».',
      placeholder: 'Demandez ce que vous voulez',
    },
  },
  faq: { label: 'Vos derniers doutes', title: 'Qu’est-ce qui vous retient encore\u00a0?' },
  launch: {
    label: 'Lancez votre site ce soir',
    lead: 'Prêt à lancer votre site pour {year}\u00a0?',
    slogan: 'Approuvé par Napoléon.',
    copyright: '© {year} figatellultimate · Licence MIT · Respectez l’Empire et l’Empire vous respectera',
  },
} as const;
