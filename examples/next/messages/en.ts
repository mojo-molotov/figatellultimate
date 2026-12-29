// The English messages, written against the schema.
import type { AppMessages } from './schema.ts';

const SHARED = { blog: 'Blog' } as const;

const nav = { blog: SHARED.blog } as const satisfies AppMessages['nav'];

// From figatellultimate's skeleton: a new folder or term breaks this section until it is translated.
const content = {
  pages: { docs: { $: { title: 'Documentation' } } },
  blog: {
    $: {
      description:
        'News from the Empire of Igoristan, from its decrees to its islands, from its academy to the maquis.',
    },
    court: {
      $: {
        title: 'The imperial court',
        description: 'The court’s etiquette and banquets, where they toast the green build.',
      },
      etiquette: {
        $: {
          title: 'Etiquette',
          description: 'How to address linters, bow to a green build and take a seat at the commit table.',
        },
      },
      banquets: {
        $: {
          title: 'Banquets',
          description: 'A hundred figatelli, a vintage kvass and a toast raised to the cache, served in production.',
        },
      },
    },
    islands: {
      $: { title: 'The islands', description: 'Elba, Sardinia and everything afloat around the Empire.' },
      elba: {
        $: {
          title: 'Elba',
          description:
            'The exile of the staging server, the lighthouse of Portoferraio and the true origin of Elba errors.',
        },
      },
      sardinia: {
        $: {
          title: 'Sardinia',
          description:
            'The neighbours who deploy on Fridays, the undersea cable to Bonifacio and the treaty of brocciu.',
        },
      },
    },
    academy: {
      $: {
        title: 'The Academy',
        description: 'Where TypeScript and linting are taught, a rule written, then checked.',
      },
      typescript: {
        $: {
          title: 'TypeScript',
          description: 'Strict types, generics and discriminated unions, all the way to the diploma of banned any.',
        },
      },
      linting: {
        $: { title: 'The art of linting', description: 'Sorted imports, airy lines and the zero-warning contest.' },
      },
    },
    empire: {
      $: {
        title: 'The Empire',
        description: 'The decrees and chronicles of the Empire of Igoristan, carved, then versioned.',
      },
      decrees: {
        $: {
          title: 'Imperial decrees',
          description:
            'The Emperor’s decrees, circulars and ordinances, from mandatory figatellu to the two o’clock nap.',
        },
      },
      registry: {
        $: {
          title: 'The great registry',
          description:
            'Everything the Empire has counted, from the donkeys of Corte to the naps of Calvi, entry by entry.',
        },
      },
      chronicles: {
        $: {
          title: 'Chronicles',
          description: 'The days that marked the Empire, told by their eyewitnesses and kept by posterity.',
        },
      },
      firewall: {
        $: {
          title: 'Imperial Firewall',
          description: 'Blurry selfies turned back at the border and npm packages from the mainland.',
        },
      },
      tribunal: {
        $: {
          title: 'The linter’s court',
          description: 'The trials of the missing semicolon, of implicit any and of tabs.',
        },
      },
      harbour: {
        $: {
          title: 'Harbour affairs',
          description:
            'The customs of circular imports, ferries loaded with dependencies and the lighthouse turned server.',
        },
      },
      diplomacy: {
        $: { title: 'Diplomacy', description: 'Peace treaties with the browsers and the summit of time zones.' },
      },
      archives: {
        $: {
          title: 'Imperial archives',
          description: 'The Empire’s first commit, the lost map of the maquis and Saint Igor’s floppy disk.',
        },
      },
      ceremonies: {
        $: {
          title: 'Ceremonies',
          description:
            'The coronation of the green build, the blessing of branches and the parade of regression tests.',
        },
      },
    },
    maquis: {
      $: {
        title: 'The maquis',
        description: 'The Corsicamons and the island’s cooking, between two glasses of kvass.',
      },
      corsicamon: {
        $: {
          title: 'Corsicamon',
          description:
            'The Corsicadex, each Corsicamon’s strengths and weaknesses, and how to catch it without spilling your kvass.',
        },
      },
      kitchen: {
        $: {
          title: 'Imperial kitchen',
          description: 'The island’s imperial recipes, from brocciu to figatellu, served in production.',
        },
      },
      donkeys: {
        $: {
          title: 'The donkeys',
          description: 'The donkeys of the maquis, who review pull requests and keep their Friday serenity.',
        },
      },
      'chestnut-grove': {
        $: {
          title: 'The chestnut grove',
          description: 'Chestnuts compiled by hand and the tree of a thousand git branches.',
        },
      },
      shepherds: {
        $: { title: 'Shepherds', description: 'Shepherds who count in binary and the transhumance of servers.' },
      },
      scrub: {
        $: { title: 'The scrub', description: 'Posts without an author or a tag, grown on their own in the maquis.' },
      },
      vigils: {
        $: {
          title: 'Evening gatherings',
          description: 'Evening tales, from the eternal loader to the invalidated cache.',
        },
      },
      tramontane: {
        $: {
          title: 'The tramontane',
          description: 'The wind that blows tests away, the cache too, and the weather of builds.',
        },
      },
    },
  },
} as const satisfies AppMessages['content'];

// From figatellultimate's skeleton: a new folder or term breaks this section until it is translated.
const taxonomies = {
  tags: {
    accordion: { label: 'Accordion', description: 'The blog’s posts to the sound of the accordion.' },
    bagpipes: { label: 'Bagpipes', description: 'The blog’s posts to the sound of the bagpipes.' },
    balalaika: { label: 'Balalaika', description: 'The blog’s posts to the sound of the balalaika.' },
    banjo: { label: 'Banjo', description: 'The blog’s posts to the sound of the banjo.' },
    bassoon: { label: 'Bassoon', description: 'The blog’s posts to the sound of the bassoon.' },
    cajon: { label: 'Cajón', description: 'The blog’s posts to the sound of the cajón.' },
    cello: { label: 'Cello', description: 'The blog’s posts to the sound of the cello.' },
    clarinet: { label: 'Clarinet', description: 'The blog’s posts to the sound of the clarinet.' },
    didgeridoo: { label: 'Didgeridoo', description: 'The blog’s posts to the sound of the didgeridoo.' },
    drums: { label: 'Drums', description: 'The blog’s posts to the sound of the drums.' },
    flute: { label: 'Flute', description: 'The blog’s posts to the sound of the flute.' },
    guitar: { label: 'Guitar', description: 'The blog’s posts to the sound of the guitar.' },
    harmonica: { label: 'Harmonica', description: 'The blog’s posts to the sound of the harmonica.' },
    harp: { label: 'Harp', description: 'The blog’s posts to the sound of the harp.' },
    harpsichord: { label: 'Harpsichord', description: 'The blog’s posts to the sound of the harpsichord.' },
    horn: { label: 'Horn', description: 'The blog’s posts to the sound of the horn.' },
    kalimba: { label: 'Kalimba', description: 'The blog’s posts to the sound of the kalimba.' },
    lute: { label: 'Lute', description: 'The blog’s posts to the sound of the lute.' },
    mandolin: { label: 'Mandolin', description: 'The blog’s posts to the sound of the mandolin.' },
    marimba: { label: 'Marimba', description: 'The blog’s posts to the sound of the marimba.' },
    oboe: { label: 'Oboe', description: 'The blog’s posts to the sound of the oboe.' },
    organ: { label: 'Organ', description: 'The blog’s posts to the sound of the organ.' },
    piano: { label: 'Piano', description: 'The blog’s posts to the sound of the piano.' },
    saxophone: { label: 'Saxophone', description: 'The blog’s posts to the sound of the saxophone.' },
    sitar: { label: 'Sitar', description: 'The blog’s posts to the sound of the sitar.' },
    theremin: { label: 'Theremin', description: 'The blog’s posts to the sound of the theremin.' },
    trombone: { label: 'Trombone', description: 'The blog’s posts to the sound of the trombone.' },
    trumpet: { label: 'Trumpet', description: 'The blog’s posts to the sound of the trumpet.' },
    tuba: { label: 'Tuba', description: 'The blog’s posts to the sound of the tuba.' },
    ukulele: { label: 'Ukulele', description: 'The blog’s posts to the sound of the ukulele.' },
    violin: { label: 'Violin', description: 'The blog’s posts to the sound of the violin.' },
    xylophone: { label: 'Xylophone', description: 'The blog’s posts to the sound of the xylophone.' },
  },
  authors: {
    igor: { name: 'Igor', bio: 'Rules Igoristan, the core and the codegen.' },
    napoleon: { name: 'Napoléon', bio: 'Imperial firewall of the guides and the design system.' },
  },
  series: {
    'type-discipline': {
      title: 'Type discipline',
      description:
        'The Imperial Academy teaches TypeScript in order: strict types, farewell to any, discriminated unions, then generics.',
    },
    'vigil-tales': {
      title: 'Vigil tales',
      description:
        'Developers’ worst scares, told by the fire: an invalidated cache, a Friday deploy, an eternal loader and a chaotic form.',
    },
  },
} as const satisfies AppMessages['taxonomies'];

const ui = {
  folder: { more: '{count, plural, one {See the post} other {See the # posts}}' },
  batches: { unavailable: 'The next pages could not load.', retry: 'Retry', more: 'Load more' },
  archive: { showAll: 'Show all', paginate: 'Paginate' },
  skip: 'Skip to content',
  backToTop: 'Back to top',
  breadcrumb: { nav: 'Breadcrumb' },
  toc: { title: 'On this page', toggle: 'Contents' },
  code: { copy: 'Copy the code', copied: 'Code copied', tabs: 'Package manager' },
  image: { open: 'Enlarge the image: {alt}', close: 'Close the image' },
  card: { tags: 'Tags', authors: 'Authors', more: 'More tags' },
  meta: { writtenBy: 'Written by' },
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
  footer: { nav: 'Site map', made: 'Made with', love: 'love', backToTop: 'Back to top' },
  pager: { nav: 'Previous and next pages', previous: 'Previous', next: 'Next' },
  section: { nav: 'Section: {title}', progress: 'Page {position} of {total}', overview: 'View the whole section' },
  series: {
    nav: 'Series: {title}',
    progress: 'Part {position} of {total}',
    overview: 'See the whole series',
    badge: '{title} · {position}/{total}',
    pager: 'Previous and next parts of the series',
  },
  article: { reading: '{minutes} min read', updated: 'Updated on {date}' },
  callout: { note: 'Note', tip: 'Tip', important: 'Important', warning: 'Warning', caution: 'Caution' },
  share: { share: 'Share', copy: 'Copy link', copied: 'Link copied' },
  related: { title: 'Read next' },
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
  feed: { title: 'The Figatellultimate blog', description: 'News from the Empire of Igoristan.' },
  llms: {
    summary:
      'figatellultimate: typed MDX content, in folders, translated and searchable, for Next.js. Each page of its documentation, as Markdown.',
    docs: 'Documentation',
  },
  collections: { pages: 'Pages', blog: SHARED.blog },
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
    unavailable: 'Search is unavailable (run figatellultimate search after the build).',
    found: '{count, plural, =0 {No result} one {# result} other {# results}}',
    filter: 'Filter',
    sort: { trigger: 'Sort results', relevance: 'Relevance' },
  },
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
  sort: {
    trigger: 'Sort posts',
    'date-desc': 'Newest',
    'date-asc': 'Oldest',
    'title-asc': 'A → Z',
    'title-desc': 'Z → A',
    spoken: { 'title-asc': 'Alphabetical order', 'title-desc': 'Reverse alphabetical order' },
  },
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
} as const satisfies AppMessages['ui'];

const codeGroups = {
  'package-manager': {
    label: 'Package manager',
    tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' },
  },
  routes: {
    label: 'Route layout',
    tabs: {
      'one-route': 'One route',
      'route-per-base': 'One route per base',
    },
  },
  dev: {
    label: 'Start with Next',
    tabs: {
      'next-plugin': 'Next plugin',
      'dev-command': 'dev command',
    },
  },
  build: {
    label: 'Build script',
    tabs: {
      'single-build': 'One script',
      'with-prebuild': 'With prebuild',
    },
  },
  verdict: {
    label: 'Outcome',
    tabs: { valid: 'Valid', invalid: 'Invalid' },
  },
  formats: {
    label: 'Content formats',
    tabs: {
      'mdx-only': 'MDX only',
      'mdx-and-md': 'MDX and Markdown',
      'md-only': 'Markdown only',
    },
  },
} as const satisfies AppMessages['codeGroups'];

// The whole locale, composed from its sections and locked by the schema: a missing or extra key does not compile.
const en = { nav, content, taxonomies, codeGroups, ui } as const satisfies AppMessages;

export default en;

/** Home page copy in reading order. */
export const journey = {
  menu: 'Jump to a step',
  action: 'Create my first site',
  hint: 'One command. Runs locally in minutes.',
  music: {
    label: 'Music',
    enable: 'Enable music',
    mute: 'Mute music',
  },
  intro: {
    label: 'A site you enjoy building',
    title: 'Get your weekends back.',
    promise: 'From idea to your own live site',
    pain: 'You spend Saturday setting up plugins. By Sunday your translations are out of sync and one update takes your site offline.',
    solution:
      'With figatellultimate, you write your blog or docs in simple files, preview every change and catch mistakes before you publish.',
    bubbles: ['Write in plain files', 'Every link checked', 'Translate at your pace', 'Keep your weekends'],
  },
  start: {
    label: 'Your first preview in minutes',
    title: 'From idea to your own live site, one page at a time.',
    text: 'Run one command to create a small starter site on your computer. Open it in your browser and replace the first heading with your own.',
    link: 'Set up your first site',
  },
  write: {
    label: 'Your words in every language',
    title: 'Write once. Translate at your pace.',
    text: 'Put each language in its own folder. Open a page in two languages to compare the results. A missing picture? Your checks point you to the file.',
    link: 'See this guide in English',
    other: 'See it in French',
  },
  customize: {
    label: 'A look that feels like you',
    title: 'Make your site unmistakably yours.',
    text: 'Start with your logo and colours. Try the layout switcher at the top of this page to see how the same words feel in a different setting.',
    link: 'Choose your look',
  },
  dialogue: {
    title: 'The village crew has plenty to say.',
    lead: 'Click any Corsicamon to open their frame, then click again to cycle through their lines.',
    discoveredLabel: 'Lines discovered',
    promptLabel: 'Who are you?',
    promptPlaceholder: 'Your first name…',
    promptSubmit: 'Ring the village bell',
    promptEmpty: 'Enter a first name to get your maquis welcome.',
    visitorReplies: [
      'Welcome to the village, {name}! Drop your MDX files here and keep your Sunday.',
      'Hey {name}! Igor already checked your links, so you can ship without sweating.',
      'Look who just walked into the maquis, {name}! One command and your site is up.',
    ],
    cast: {
      figatellu: {
        name: 'Figatellu',
        role: 'Grill master',
        lines: [
          { mood: 'grinning', text: 'We serve ready-made HTML straight off the grill, no sweating server required.' },
          { mood: 'smug', text: 'A broken link? I roast it before it ever leaves the kitchen.' },
          { mood: 'winking', text: 'Your last CMS begged for twelve plugins. Around here one folder does the job.' },
          { mood: 'furious', text: 'Who pushed without running the check? Step forward right now!' },
        ],
      },
      castagna: {
        name: 'Castagna',
        role: 'Guide keeper',
        lines: [
          { mood: 'smiling', text: 'Drop a page into its folder and it finds its own seat in the menu.' },
          { mood: 'surprised', text: 'Writing in French today and English on Thursday? Nobody stops you.' },
          { mood: 'winking', text: 'A tidy table of contents, crisp breadcrumbs, and nobody gets lost.' },
          { mood: 'grinning', text: 'Your guide stays nimble even when a thousand posts line the shelf.' },
        ],
      },
      'casu-martzu': {
        name: 'Casu Martzu',
        role: 'Build inspector',
        lines: [
          { mood: 'suspicious', text: 'I smelled a missing image from three kilometres away. Fix it first.' },
          { mood: 'mocking', text: 'Two pages fighting over the same address? Not on my watch.' },
          { mood: 'smug', text: 'When my build turns green, you can close the laptop for the weekend.' },
          { mood: 'angry', text: 'No mystery fields and no crooked dates in my registry.' },
        ],
      },
      pietra: {
        name: 'Pietra',
        role: 'Search scout',
        lines: [
          { mood: 'thinking', text: 'Readers type three letters and land straight on the page they wanted.' },
          { mood: 'smiling', text: 'The index runs right in the browser with zero monthly search bill.' },
          { mood: 'winking', text: 'Add a post, run a build, and search already knows every heading.' },
          { mood: 'grinning', text: 'Even your oldest stories come back into the spotlight in a flash.' },
        ],
      },
      coppa: {
        name: 'Coppa',
        role: 'Theme tailor',
        lines: [
          { mood: 'smug', text: 'Light, dark, Maquis or Scandola: your prose never skips a beat.' },
          { mood: 'smiling', text: 'Flip the palette at the top of the screen and contrast stays rock solid.' },
          { mood: 'mocking', text: 'Styles brawling in the alley? We sorted them into clean cascade layers.' },
          { mood: 'winking', text: 'Bring your own CSS, plug in your components, and make it unmistakably yours.' },
        ],
      },
      visitor: {
        name: 'You?',
        role: 'New neighbour',
        lines: [
          { mood: 'surprised', text: 'Type your first name below to join the village banter.' },
          { mood: 'winking', text: 'The maquis always welcomes a fast, tidy new site.' },
          { mood: 'grinning', text: 'Ready to retire your old CMS to a museum?' },
        ],
      },
    },
  },
  playground: {
    title: 'Build your starter live.',
    lead: 'Pick a name, palette, languages and optional companion. Your preview card and starter config update right away.',
    tabsLabel: 'Site options',
    tabs: {
      identity: 'Identity',
      style: 'Style',
      content: 'Content',
      personality: 'Companion',
    },
    siteNameLabel: 'Site name',
    siteNamePlaceholder: 'My Maquis Site',
    paletteLabel: 'Colour palette',
    palettes: {
      maquis: 'Maquis',
      calanque: 'Calanque',
      scandola: 'Scandola',
    },
    shapeLabel: 'Site shape',
    shapes: {
      docs: 'Docs',
      blog: 'Blog',
      both: 'Docs + Blog',
    },
    localesLabel: 'Enabled languages',
    locales: {
      fr: 'French',
      en: 'English',
      both: 'French & English',
    },
    mascotLabel: 'Corsicamon companion',
    mascots: {
      none: 'None',
      castagna: 'Castagna',
      figatellu: 'Figatellu',
      pietra: 'Pietra',
      coppa: 'Coppa',
    },
    randomize: 'Surprise me',
    randomizedStatus: 'Fresh setup generated for {name}.',
    previewHeading: 'Your content, ready to ship.',
    previewTagline: 'Prerendered pages checked before every release.',
    meters: {
      speed: 'Speed',
      personality: 'Personality',
      peace: 'Weekend peace of mind',
    },
    outputTitle: 'Ready-to-copy starter',
    copy: 'Copy',
    copiedStatus: 'Starter config copied to clipboard.',
    copyFailedStatus: 'Copy is unavailable in this browser.',
    launchAction: 'Launch my site',
    presetsLabel: 'Curated presets',
    presets: {
      blog: 'Personal blog',
      docs: 'Bilingual docs',
      full: 'Full site',
    },
    sampleNames: ['Maquis Notes', 'Calanque Docs', 'Scandola Studio', 'Corte Chronicles'],
  },
  explore: {
    label: 'Your readers find their way',
    title: 'Give every page a way in.',
    text: 'Add a page to your guide and it joins the menu. Try searching for “installation” above. Your readers get that same search built in.',
    link: 'Explore the guide',
  },
  showcase: {
    title: 'Flip through nine core capabilities.',
    lead: 'Click any tile or press keys 1 to 9 on your keyboard to switch channels.',
    shortcutHint: 'Press 1–9',
    gridLabel: 'Capability selector',
    items: [
      {
        title: 'Typed MDX content',
        badge: 'Zero drift',
        summary: 'Every post is checked before build: dates, authors, summaries and declared tags.',
        detail: 'A typo in any field stops the release and points straight to the file to fix.',
      },
      {
        title: 'Translate at your pace',
        badge: 'EN · FR & more',
        summary: 'Keep each language in its own folder and publish pages as soon as they are ready.',
        detail: 'Alternates, canonical URLs and localized feeds stay aligned automatically.',
      },
      {
        title: 'Browser-side search',
        badge: 'No search bill',
        summary: 'Visitors search your whole docs or blog live without a paid search backend.',
        detail: 'The index builds right beside your pages and ships as plain static assets.',
      },
      {
        title: 'Checked links & images',
        badge: 'Before deploy',
        summary: 'Missing images and broken internal links fail locally before readers ever see them.',
        detail: 'No more frantic Friday-night link hunting after shipping an update.',
      },
      {
        title: 'Layouts & palettes',
        badge: 'Light · Dark',
        summary: 'Switch layouts or colour palettes without rewriting a single content file.',
        detail: 'Contrast, print output and keyboard navigation hold steady across every theme.',
      },
      {
        title: 'Guided series',
        badge: 'Ordered parts',
        summary: 'Chain multi-part tutorials together with automatic previous and next links.',
        detail: 'Readers always see where they are and what comes next in the sequence.',
      },
      {
        title: 'Feeds & sitemaps',
        badge: 'SEO ready',
        summary: 'Sitemaps, RSS feeds, JSON feeds and social previews update from your folders.',
        detail: 'Publish a new file once and every discovery endpoint updates in step.',
      },
      {
        title: 'Fast prerendered pages',
        badge: 'Next.js static',
        summary: 'Each listing page ships only its own slice of cards, even with a thousand posts.',
        detail: 'Browsers get ready-made HTML on the very first paint.',
      },
      {
        title: 'Files stay yours',
        badge: 'MIT License',
        summary: 'Your words live in plain Git files with no database lock-in and no hosted CMS.',
        detail: 'Host wherever you like today and move whenever you choose tomorrow.',
      },
    ],
  },
  intercomFaq: {
    title: 'Buzz the village intercom.',
    panelLabel: 'Intercom questions',
    entries: [
      {
        question: 'How fast can I see my first site?',
        speaker: 'Pietra',
        answer:
          'A few minutes. One command scaffolds the folder, starts the local preview and opens your starter page.',
      },
      {
        question: 'Can I keep my own design and components?',
        speaker: 'Castagna',
        answer: 'Yes. Bring your React components and CSS without fighting a rigid theme wrapper.',
      },
      {
        question: 'What if I only write in one language at first?',
        speaker: 'Coppa',
        answer: 'Start in one language today and drop in a second folder whenever your translations are ready.',
      },
      {
        question: 'Do my visitors get search without an external service?',
        speaker: 'Figatellu',
        answer: 'Yes. Search runs straight in their browser with zero API keys and zero monthly surprise.',
      },
      {
        question: 'Who catches broken links before I publish?',
        speaker: 'Casu Martzu',
        answer: 'The build itself. Any missing image or dead link names the exact file before your site goes live.',
      },
      {
        question: 'Will it stay nimble with a thousand posts?',
        speaker: 'Fiadone',
        answer: 'Yes. Every page loads only its own slice, so post one thousand stays just as crisp as post one.',
      },
    ],
  },
  aiReady: {
    eyebrow: 'AI-ready',
    verbs: ['Swarm', 'Megacook', 'Zerg'],
    suffix: 'it as xQc',
    lead: 'Your pages live as plain text files in your repository. Your coding assistant reads the docs, edits a file and runs the checks before anything goes live.',
    points: [
      'Plain Markdown documentation that coding assistants read directly.',
      'Predictable build checks for links, images and missing translations.',
      'Clear project structure and guardrails so agents stay on track.',
    ],
  },
  deploy: {
    label: 'You know what goes live',
    title: 'Catch mistakes before your readers do.',
    text: 'Check for broken links and missing images before you replace the live site. Your host serves ready-made pages with titles and descriptions for search engines.',
    link: 'Put your site online',
  },
  license: {
    title: 'Free and open source.',
    lead: 'Start on your computer without an account or a credit card. Your files stay yours, wherever you host them.',
    needs: 'What you need',
    tools: ['Node.js 24 or later', 'Your text editor', 'A folder for your site'],
    badge: 'Free · MIT License',
    benefits: ['Edit the code', 'Keep your content', 'Choose your host', 'Move at any time'],
    start: 'Get started',
    source: 'View on GitHub',
  },
  faq: { label: 'Your last doubts', title: 'What’s still holding you back?' },
  launch: {
    label: 'Launch your site tonight',
    lead: 'Ready to launch your site in {year}?',
    slogan: 'Approved by Napoleon.',
    docsLink: 'Documentation',
    blogLink: 'Blog',
    sourceLink: 'GitHub',
    copyright: '© {year} figatellultimate · MIT License',
    disclaimer: 'No radioactive CMS was harmed in the making of this page.',
  },
} as const;
