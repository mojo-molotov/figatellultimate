// The French messages, written against the schema and the reference for ICU arguments.
import { migrationPrompt } from '../prompts/migration.fr.ts';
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
    title: 'Retrouvez vos dimanches',
    promise: 'Votre blog ou votre doc, sur Next.js',
    bubbles: [
      'Écrivez dans de simples fichiers',
      'Chaque lien vérifié',
      'Traduisez à votre rythme',
      'Gratuit, sans abonnement',
    ],
    tv: {
      playLabel: 'CLIQUEZ\u00a0!',
      channel: 'En direct',
      advert: 'Publicité',
      advertNote: 'Vous ne pouvez pas passer cette publicité',
      nextHint: 'Cliquez pour la réplique suivante',
      closeLabel: 'Revenir au logo',
      lines: [
        {
          mood: 'surprised',
          text: 'Reportage en urgence\u00a0: communiqué de Napoléon',
        },
        {
          mood: 'grinning',
          text: 'Dans une contrée lointaine, l’Empereur a découvert un outil qu’il a baptisé figatellultimate.',
        },
        {
          mood: 'smug',
          text: 'Désormais, il dicte ses ordres à ses agents IA, et ils créent ses sites internet.',
        },
        {
          mood: 'winking',
          text: 'Et vous\u00a0? Dites à vos agents ce que vous voulez publier. Ils l’écrivent dans des fichiers texte tout simples.',
        },
        {
          mood: 'grinning',
          text: 'Tout est vérifié avant publication, jusqu’à la moindre image et le moindre mot manquant dans les traductions.',
        },
        {
          mood: 'surprised',
          text: 'Tout reste à vous, pas de prise d’otage avec un abonnement débile.',
        },
        {
          mood: 'smug',
          text: 'Quant à l’Empereur, il vient de reconquérir ses week-ends. Sans livrer une seule bataille.',
        },
      ],
    },
  },
  customize: {
    label: 'Un style qui vous ressemble',
    title: 'Donnez votre couleur à votre site',
  },
  dialogue: {
    title: 'La bande du maquis a son mot à dire',
    lead: 'Cliquez sur un Corsicamon pour l’écouter, puis cliquez encore pour faire défiler ses répliques.',
    next: 'Suivant',
    cast: {
      figatellu: {
        name: 'Figatellu',
        lines: [
          {
            mood: 'grinning',
            text: 'Cliquez sur le petit éventail en haut à droite. Sur ordinateur, il est juste à gauche du bouton du son.',
          },
          {
            mood: 'smug',
            text: 'Sous «\u00a0Couleurs\u00a0», cliquez sur Maquis, puis sur Scandola.',
          },
          {
            mood: 'winking',
            text: 'Avant, j’avais essayé de faire mon site internet en assemblant moi-même tout un tas de briques…',
          },
          {
            mood: 'furious',
            text: 'ET ÇA MARCHAIT JAMAIS PUTAIN\u00a0!',
          },
        ],
      },
      'donkey-sausage': {
        name: 'Donkey Sausage',
        lines: [
          {
            mood: 'smiling',
            text: 'Vous avez une couleur préférée\u00a0? Vous l’écrivez à un seul endroit.',
          },
          {
            mood: 'winking',
            text: 'Les liens et les boutons la prennent sur toutes les pages.',
          },
          {
            mood: 'thinking',
            text: 'Et la police\u00a0? Et l’arrondi des cartes\u00a0? Ils se règlent au même endroit.',
          },
          {
            mood: 'grinning',
            text: 'Un bonus pour la fin\u00a0: dans un bloc de code, le nom du fichier en haut, et la ligne qui compte en couleur.',
          },
        ],
      },
      castagna: {
        name: 'Castagna',
        lines: [
          {
            mood: 'smiling',
            text: 'Ouvrez ce site sur votre téléphone. Le menu se range dans un bouton.',
          },
          {
            mood: 'surprised',
            text: 'Et si vos titres sont longs, il se range aussi sur un grand écran, dès que la ligne est pleine\u00a0!',
          },
          {
            mood: 'winking',
            text: 'Un tableau trop large\u00a0? Il défile dans son cadre, et la page reste en place.',
          },
          {
            mood: 'grinning',
            text: 'Une surprise pour vos lecteurs\u00a0: ils s’abonnent, et chaque nouvel article arrive dans leur lecteur de flux.',
          },
        ],
      },
      'casu-martzu': {
        name: 'Casu Martzu',
        lines: [
          {
            mood: 'suspicious',
            text: 'Un site tout blanc à deux heures du matin\u00a0? Ça me pique les yeux.',
          },
          {
            mood: 'mocking',
            text: 'Ici, chaque palette arrive avec sa version sombre. Vous n’avez pas à la dessiner.',
          },
          {
            mood: 'suspicious',
            text: 'Et celui qui veut lire en clair, même en pleine nuit\u00a0?',
          },
          {
            mood: 'smug',
            text: 'Un lien qui ne mène plus nulle part\u00a0? Le build vous le montre. Tenez, un petit plus.',
          },
        ],
      },
      pietra: {
        name: 'Pietra',
        lines: [
          {
            mood: 'thinking',
            text: 'Vous écrivez de longs textes, ou vous montrez de grandes photos\u00a0?',
          },
          {
            mood: 'smiling',
            text: 'Cliquez sur le petit éventail en haut à droite, puis sur «\u00a0Centré\u00a0». Le texte tient dans une colonne facile à lire.',
          },
          {
            mood: 'winking',
            text: 'Avec «\u00a0Plein\u00a0», vos listes d’articles prennent toute la largeur de l’écran.',
          },
          {
            mood: 'grinning',
            text: 'En prime, la liste de vos pages et de leurs traductions part vers les moteurs, à chaque build.',
          },
        ],
      },
      coppa: {
        name: 'Coppa',
        lines: [
          {
            mood: 'smug',
            text: 'Un thème que vous ne pouvez pas retoucher, c’est un costume de location.',
          },
          {
            mood: 'smiling',
            text: 'Ici, vous changez le pied de page, et le reste de la page ne bouge pas.',
          },
          {
            mood: 'mocking',
            text: 'Vos styles passent toujours devant ceux du thème. Pas besoin de vous battre avec lui.',
          },
          {
            mood: 'winking',
            text: 'Un titre oublié\u00a0? Le build s’arrête, et la version en ligne reste en place. C’est ma carte bonus.',
          },
        ],
      },
      fiadone: {
        name: 'Fiadone',
        lines: [
          {
            mood: 'smiling',
            text: 'Certaines choses se montrent mieux qu’elles ne se racontent.',
          },
          {
            mood: 'surprised',
            text: 'Un graphique, un quiz, une démonstration… Vos composants React se posent entre deux paragraphes\u00a0!',
          },
          {
            mood: 'winking',
            text: 'Seules les pages qui s’en servent les chargent. Les autres restent légères.',
          },
          {
            mood: 'grinning',
            text: 'Pour la route\u00a0: les assistants IA lisent vos pages en Markdown, sans le menu ni le décor.',
          },
        ],
      },
      prisuttu: {
        name: 'Prisuttu',
        lines: [
          {
            mood: 'grinning',
            text: 'Vous partagez un article sur LinkedIn\u00a0? Il arrive avec sa photo, son titre et son résumé.',
          },
          {
            mood: 'smug',
            text: 'Vous les écrivez une fois, en haut de votre fichier.',
          },
          {
            mood: 'winking',
            text: 'Votre menu garde un titre court, et Google peut en afficher un plus parlant.',
          },
          {
            mood: 'grinning',
            text: 'Le partage, c’est fait. En cadeau, ce que les moteurs de recherche gardent de chaque page.',
          },
        ],
      },
    },
  },
  cards: {
    title: 'Seize idées à piquer pour votre site',
    secret: 'Carte secrète',
    bonus: 'Carte bonus',
    listen: 'Écouter {name}',
    previous: 'Carte précédente',
    next: 'Carte suivante',
    position: 'Carte {rank} sur {count}\u00a0: {title}',
    unlocked: '{name} vous donne sa carte\u00a0: {title}',
    unlockedBonus: '{name} vous donne une carte bonus\u00a0: {title}',
    items: {
      figatellu: {
        title: 'Thèmes',
        text: 'Trois palettes en exemple. Ajoutez les vôtres, autant que vous voulez.',
      },
      'figatellu-bonus': {
        title: 'Recherche',
        text: 'Elle tourne dans le navigateur de vos lecteurs. Ni serveur, ni abonnement.',
      },
      'donkey-sausage': {
        title: 'À votre goût',
        text: 'Couleurs, polices, mise en page, composants\u00a0: tout se change, rien ne vous est imposé.',
      },
      'donkey-sausage-bonus': {
        title: 'Blocs de code',
        text: 'Le nom du fichier en haut, et la ligne qui compte en couleur.',
      },
      castagna: {
        title: 'Aussi beau sur mobile',
        text: 'Le menu tient dans un bouton, le grand tableau défile.',
      },
      'castagna-bonus': {
        title: 'Flux RSS',
        text: 'Vos abonnés reçoivent chaque article dans leur lecteur de flux.',
      },
      'casu-martzu': {
        title: 'Mode sombre',
        text: 'La même page, de jour et de nuit, aux couleurs déjà choisies.',
      },
      'casu-martzu-bonus': {
        title: 'Liens morts',
        text: 'Une page change d’adresse\u00a0? Le build montre les liens à corriger.',
      },
      pietra: {
        title: 'Mises en page',
        text: '«\u00a0Centré\u00a0» pour lire un article, «\u00a0Plein\u00a0» pour en parcourir cent.',
      },
      'pietra-bonus': {
        title: 'Sitemap',
        text: 'Vos pages et leurs traductions, déclarées aux moteurs à chaque build.',
      },
      coppa: {
        title: 'Vos composants',
        text: 'Votre pied de page prend la place de celui du thème.',
      },
      'coppa-bonus': {
        title: 'Contenu vérifié',
        text: 'Un titre oublié\u00a0? Le build s’arrête, et la version en ligne reste en place.',
      },
      fiadone: {
        title: 'React',
        text: 'Vos lecteurs jouent avec vos chiffres au lieu de les survoler.',
      },
      'fiadone-bonus': {
        title: 'llms.txt',
        text: 'Les assistants IA lisent vos pages en Markdown, sans menu ni décor.',
      },
      prisuttu: {
        title: 'Open Graph',
        text: 'Collez un lien\u00a0: la photo et le titre de l’article arrivent avec lui.',
      },
      'prisuttu-bonus': {
        title: 'SEO',
        text: 'Un titre court pour le menu, un plus parlant pour les moteurs de recherche.',
      },
    },
  },
  prompts: {
    title: 'Confiez la suite à votre assistant IA',
    siteNameLabel: 'Le nom de votre site',
    siteNamePlaceholder: migrationPrompt.siteName,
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
        text: migrationPrompt.text,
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
  aiReady: {
    eyebrow: 'Paré pour l’IA',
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
    label: 'À vous de jouer',
    lead: 'Prêt à lancer votre site pour {year}\u00a0?',
    slogan: 'Approuvé par Napoléon.',
    copyright: '© {year} figatellultimate · Licence MIT · Respectez l’Empire et l’Empire vous respectera',
  },
} as const;
