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
  action: 'Créer mon premier site',
  hint: 'Une commande. Ton site tourne chez toi en quelques minutes.',
  music: {
    label: 'Musique',
    enable: 'Activer la musique',
    mute: 'Couper la musique',
  },
  intro: {
    label: 'Un site que tu aimes créer',
    title: 'Retrouve tes dimanches.',
    promise: 'De l’idée à ton propre site en ligne',
    pain: 'Tu passes ton samedi à installer des extensions. Le dimanche, tes traductions ont déjà pris du retard et une mise à jour met ton site en panne.',
    solution:
      'Avec figatellultimate, tu écris ton blog ou ta documentation dans de simples fichiers. Tu vois le résultat et tu repères les erreurs avant de publier.',
    bubbles: [
      'Écris dans de simples fichiers',
      'Chaque lien vérifié',
      'Traduis à ton rythme',
      'Retrouve tes dimanches',
    ],
  },
  start: {
    label: 'Ton premier aperçu en quelques minutes',
    title: 'De l’idée à ton propre site en ligne, une page à la fois.',
    text: 'Une commande crée un petit site sur ton ordinateur. Ouvre la page dans ton navigateur et remplace le premier titre par le tien.',
    link: 'Prépare ton premier site',
  },
  write: {
    label: 'Tes mots dans toutes les langues',
    title: 'Écris aujourd’hui. Traduis à ton rythme.',
    text: 'Range chaque langue dans son dossier. Ouvre une page en deux langues pour comparer le résultat. Une image manque\u00a0? La vérification t’indique le fichier à corriger.',
    link: 'Lis ce guide en français',
    other: 'Lis la version anglaise',
  },
  customize: {
    label: 'Un style qui te ressemble',
    title: 'Donne ta couleur à ton site.',
    text: 'Commence par ton logo et tes couleurs. Change la mise en page en haut de cet écran pour voir le même texte sous un autre jour.',
    link: 'Choisis ton style',
  },
  dialogue: {
    title: 'La bande du maquis a son mot à dire.',
    lead: 'Clique sur un Corsicamon pour l’écouter, puis clique encore pour faire défiler ses répliques.',
    discoveredLabel: 'Répliques découvertes',
    promptLabel: 'Et toi, comment tu t’appelles\u00a0?',
    promptPlaceholder: 'Ton prénom…',
    promptSubmit: 'Sonner au village',
    promptEmpty: 'Entre un prénom pour recevoir ton accueil du maquis.',
    visitorReplies: [
      'Bienvenue au village, {name}\u00a0! Pose tes fichiers MDX ici et garde ton dimanche.',
      'Salut {name}\u00a0! Igor a déjà vérifié tes liens, tu peux publier tranquille.',
      'Tiens, {name} débarque dans le maquis\u00a0! Un café, une commande et ton site tourne.',
    ],
    cast: {
      figatellu: {
        name: 'Figatellu',
        role: 'Chef du grill',
        lines: [
          { mood: 'grinning', text: 'Ici on sert du HTML prêt à l’emploi, jamais de serveur qui transpire.' },
          { mood: 'smug', text: 'Un lien cassé\u00a0? Je le grille avant qu’il sorte de la cuisine.' },
          { mood: 'winking', text: 'Ton dernier CMS demandait douze extensions. Moi, un dossier suffit.' },
          { mood: 'furious', text: 'Qui a poussé sans lancer la vérification\u00a0? Qu’il se dénonce\u00a0!' },
        ],
      },
      castagna: {
        name: 'Castagna',
        role: 'Gardienne du guide',
        lines: [
          { mood: 'smiling', text: 'Range une page dans son dossier, elle trouve sa place toute seule.' },
          { mood: 'surprised', text: 'Tu écris en français aujourd’hui et en anglais jeudi\u00a0? Aucun souci.' },
          { mood: 'winking', text: 'Un sommaire propre, un fil d’Ariane net et personne ne se perd.' },
          { mood: 'grinning', text: 'Ton guide reste lisible même avec mille articles en rayon.' },
        ],
      },
      'casu-martzu': {
        name: 'Casu Martzu',
        role: 'Inspecteur des builds',
        lines: [
          { mood: 'suspicious', text: 'J’ai flairé une image manquante à trois kilomètres. Corrige-la.' },
          { mood: 'mocking', text: 'Deux pages sur la même adresse\u00a0? Pas sous mon nez, merci.' },
          { mood: 'smug', text: 'Quand mon build est vert, tu peux fermer l’ordinateur pour le week-end.' },
          { mood: 'angry', text: 'Pas de champ mystère ni de date bancale dans mon registre.' },
        ],
      },
      pietra: {
        name: 'Pietra',
        role: 'Éclaireuse de recherche',
        lines: [
          { mood: 'thinking', text: 'Tes lecteurs tapent trois lettres et tombent pile sur la bonne page.' },
          { mood: 'smiling', text: 'L’index tourne dans le navigateur, sans abonnement mensuel caché.' },
          { mood: 'winking', text: 'Un article ajouté, un build lancé, et la recherche est déjà à jour.' },
          { mood: 'grinning', text: 'Même tes anciens billets retrouvent la lumière en un instant.' },
        ],
      },
      coppa: {
        name: 'Coppa',
        role: 'Tailleur de thèmes',
        lines: [
          { mood: 'smug', text: 'Clair, sombre, Maquis ou Scandola\u00a0: ton contenu ne bouge pas d’un poil.' },
          { mood: 'smiling', text: 'Change la palette en haut de l’écran, le contraste reste carré.' },
          { mood: 'mocking', text: 'Des styles qui se battent entre eux\u00a0? On a rangé ça en couches nettes.' },
          { mood: 'winking', text: 'Garde ton propre CSS, ajoute tes composants et fais-en ton site.' },
        ],
      },
      visitor: {
        name: 'Toi\u00a0?',
        role: 'Nouveau voisin',
        lines: [
          { mood: 'surprised', text: 'Tape ton prénom juste dessous pour entrer dans la conversation.' },
          { mood: 'winking', text: 'Le maquis adore les nouveaux sites rapides et bien rangés.' },
          { mood: 'grinning', text: 'Prêt à laisser ton ancien CMS au musée\u00a0?' },
        ],
      },
    },
  },
  playground: {
    title: 'Configure ton futur site en direct.',
    lead: 'Choisis un nom, une palette, tes langues et ton compagnon. L’aperçu et le fichier de départ se mettent à jour aussitôt.',
    tabsLabel: 'Options du site',
    tabs: {
      identity: 'Identité',
      style: 'Style',
      content: 'Contenu',
      personality: 'Compagnon',
    },
    siteNameLabel: 'Nom de ton site',
    siteNamePlaceholder: 'Mon site du maquis',
    paletteLabel: 'Palette de couleurs',
    palettes: {
      maquis: 'Maquis',
      calanque: 'Calanque',
      scandola: 'Scandola',
    },
    shapeLabel: 'Type de site',
    shapes: {
      docs: 'Documentation',
      blog: 'Blog',
      both: 'Docs et blog',
    },
    localesLabel: 'Langues publiées',
    locales: {
      fr: 'Français',
      en: 'Anglais',
      both: 'Français et anglais',
    },
    mascotLabel: 'Corsicamon compagnon',
    mascots: {
      none: 'Aucun',
      castagna: 'Castagna',
      figatellu: 'Figatellu',
      pietra: 'Pietra',
      coppa: 'Coppa',
    },
    randomize: 'Surprends-moi',
    randomizedStatus: 'Nouvelle combinaison prête pour {name}.',
    previewHeading: 'Ton contenu, prêt à publier.',
    previewTagline: 'Des pages prérendues, vérifiées avant chaque mise en ligne.',
    meters: {
      speed: 'Vitesse',
      personality: 'Personnalité',
      peace: 'Dimanches tranquilles',
    },
    outputTitle: 'Démarrage prêt à copier',
    copy: 'Copier',
    copiedStatus: 'Configuration copiée dans le presse-papiers.',
    copyFailedStatus: 'Copie indisponible dans ce navigateur.',
    launchAction: 'Lancer mon site',
    presetsLabel: 'Configurations prêtes',
    presets: {
      blog: 'Blog personnel',
      docs: 'Docs bilingues',
      full: 'Site complet',
    },
    sampleNames: ['Carnets du Maquis', 'Guide Calanque', 'Atelier Scandola', 'Chroniques de Corte'],
  },
  explore: {
    label: 'Tes lecteurs trouvent leur chemin',
    title: 'Donne une porte d’entrée à chaque page.',
    text: 'Ajoute une page à ton guide et elle rejoint le menu. Cherche «\u00a0installation\u00a0» en haut de cette page. Tes lecteurs auront la même recherche sur ton site.',
    link: 'Explore le guide',
  },
  showcase: {
    title: 'Zappe entre neuf capacités clés.',
    lead: 'Clique sur une chaîne ou tape un chiffre de 1 à 9 sur ton clavier pour changer d’aperçu.',
    shortcutHint: 'Touches 1 à 9',
    gridLabel: 'Sélecteur de capacités',
    items: [
      {
        title: 'Contenu MDX typé',
        badge: 'Zéro champ fantôme',
        summary: 'Chaque article est vérifié avant le build\u00a0: date, auteur, résumé et étiquettes.',
        detail: 'Une faute de frappe dans un champ bloque la mise en ligne avec le fichier exact à ouvrir.',
      },
      {
        title: 'Traductions à ton rythme',
        badge: 'FR · EN et plus',
        summary: 'Range chaque langue dans son dossier et publie sans attendre que tout soit traduit.',
        detail: 'Les liens d’alternance et les adresses canoniques se mettent en place automatiquement.',
      },
      {
        title: 'Recherche dans le navigateur',
        badge: 'Sans abonnement',
        summary: 'Tes lecteurs filtrent toute ta documentation en temps réel sans serveur externe.',
        detail: 'L’index est construit avec ton site et servi comme de simples fichiers statiques.',
      },
      {
        title: 'Liens et images vérifiés',
        badge: 'Avant publication',
        summary: 'Une image absente ou un lien mort est signalé avant qu’un visiteur tombe dessus.',
        detail: 'Plus besoin de cliquer partout après un déploiement du vendredi soir.',
      },
      {
        title: 'Thèmes et palettes',
        badge: 'Clair · Sombre',
        summary: 'Change de mise en page ou de couleurs sans réécrire un seul de tes articles.',
        detail: 'Le contraste et la lecture au clavier restent propres dans chaque thème.',
      },
      {
        title: 'Séries et chapitres',
        badge: 'Navigation guidée',
        summary: 'Relie plusieurs articles dans un ordre précis avec liens précédent et suivant.',
        detail: 'Tes lecteurs suivent un parcours complet sans jamais se demander quoi lire après.',
      },
      {
        title: 'Flux RSS et plan du site',
        badge: 'SEO prêt',
        summary: 'Sitemap, flux RSS, flux JSON et cartes de partage suivent tes pages automatiquement.',
        detail: 'Chaque nouvel article publié apparaît partout sans configuration répétitive.',
      },
      {
        title: 'Pages légères au chargement',
        badge: 'Prérendu Next.js',
        summary: 'Chaque liste ne charge que sa tranche de cartes, même avec mille articles.',
        detail: 'Le navigateur reçoit du HTML prêt à lire dès le premier affichage.',
      },
      {
        title: 'Fichiers 100\u00a0% à toi',
        badge: 'Licence MIT',
        summary: 'Tes textes vivent dans ton dépôt Git, sans base de données ni abonnement bloquant.',
        detail: 'Tu choisis ton hébergeur aujourd’hui et tu peux en changer demain.',
      },
    ],
  },
  intercomFaq: {
    title: 'Parle à l’interphone du maquis.',
    panelLabel: 'Questions à l’interphone',
    entries: [
      {
        question: 'Combien de temps pour voir mon premier site\u00a0?',
        speaker: 'Pietra',
        answer:
          'Quelques minutes. Une commande crée le dossier, lance l’aperçu local et affiche déjà ta première page.',
      },
      {
        question: 'Je peux garder mon design existant\u00a0?',
        speaker: 'Castagna',
        answer: 'Oui. Tu réutilises tes composants React et ton CSS sans te battre avec un thème verrouillé.',
      },
      {
        question: 'Et si je publie seulement en français au début\u00a0?',
        speaker: 'Coppa',
        answer: 'Aucun souci. Commence dans une langue, puis ajoute la seconde quand tes textes sont prêts.',
      },
      {
        question: 'Mes visiteurs peuvent chercher sans compte externe\u00a0?',
        speaker: 'Figatellu',
        answer: 'Oui. L’index de recherche tourne directement dans leur navigateur, sans clé API ni facture surprise.',
      },
      {
        question: 'Qui repère les liens cassés avant la mise en ligne\u00a0?',
        speaker: 'Casu Martzu',
        answer:
          'Le build lui-même. Si une image ou un lien manque, il t’indique le fichier exact avant le déploiement.',
      },
      {
        question: 'Mon site tiendra la route avec mille articles\u00a0?',
        speaker: 'Fiadone',
        answer:
          'Oui. Chaque page ne charge que son propre contenu, donc le millième article reste aussi vif que le premier.',
      },
    ],
  },
  aiReady: {
    eyebrow: 'Prêt pour l’IA',
    verbs: ['Swarm-moi', 'Megacook-moi', 'Zerg it-moi'],
    suffix: 'ça comme xQc',
    lead: 'Tes pages vivent en texte brut dans ton dépôt. Ton assistant de code lit la documentation, modifie un fichier et vérifie le résultat avant toute mise en ligne.',
    points: [
      'Documentation lisible en Markdown brut et prête pour les agents.',
      'Vérifications automatiques des liens, images et traductions avant publication.',
      'Règles du dépôt claires pour collaborer sans casser ta mise en page.',
    ],
  },
  deploy: {
    label: 'Tu sais ce que tu publies',
    title: 'Repère les erreurs avant tes lecteurs.',
    text: 'Vérifie les liens et les images avant de remplacer ton site en ligne. Ton hébergeur sert des pages déjà prêtes, avec des titres et des descriptions pour les moteurs de recherche.',
    link: 'Mets ton site en ligne',
  },
  license: {
    title: 'Gratuit et open source.',
    lead: 'Commence sur ton ordinateur sans compte ni carte bancaire. Tes fichiers restent à toi, où que tu les héberges.',
    needs: 'Ce qu’il te faut',
    tools: ['Node.js 24 ou plus récent', 'Ton éditeur de texte', 'Un dossier pour ton site'],
    badge: 'Gratuit · Licence MIT',
    benefits: ['Modifie le code', 'Garde tes textes', 'Choisis ton hébergeur', 'Pars quand tu veux'],
    start: 'Commencer',
    source: 'Voir sur GitHub',
  },
  faq: { label: 'Tes derniers doutes', title: 'Qu’est-ce qui te retient encore\u00a0?' },
  launch: {
    label: 'Lance ton site ce soir',
    lead: 'Prêt à lancer ton site en {year}\u00a0?',
    slogan: 'Approuvé par Napoléon.',
    docsLink: 'Documentation',
    blogLink: 'Blog',
    sourceLink: 'GitHub',
    copyright: '© {year} figatellultimate · Licence MIT',
    disclaimer: 'Aucun CMS radioactif n’a été blessé pendant la création de cette page.',
  },
} as const;
