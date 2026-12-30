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
  action: 'Create my site',
  search: 'Search',
  appearance: 'Appearance',
  hint: 'One command.\nRuns locally in minutes.',
  music: {
    label: 'Music',
    enable: 'Enable music',
    mute: 'Mute music',
  },
  intro: {
    label: 'A site you enjoy building',
    title: 'Get your weekends back.',
    promise: 'From idea to your own site',
    bubbles: ['Write in plain files', 'Every link checked', 'Translate at your pace', 'Keep your weekends'],
    tv: {
      playLabel: 'Click, we’ll explain',
      channel: 'CH 01 · LIVE',
      nextHint: 'Click for the next line',
      closeLabel: 'Back to logo',
      lines: [
        {
          mood: 'grinning',
          text: 'Welcome to Figatellu TV! Your folders turn into a real Next.js site in one command.',
        },
        {
          mood: 'winking',
          text: 'Write in Markdown or MDX, in as many languages as you like, with no database or plugins.',
        },
        {
          mood: 'smug',
          text: 'Every link and picture is checked before publishing, with instant in-browser search built in.',
        },
        {
          mood: 'surprised',
          text: 'Themes, SEO, RSS feeds and files 100% yours in Git. Ready to launch your site?',
        },
      ],
    },
  },
  customize: {
    label: 'A look that feels like you',
    title: 'Make your site unmistakably yours.',
  },
  dialogue: {
    title: 'The maquis crew has plenty to say.',
    lead: 'Click any Corsicamon to open their frame, then click again to cycle through their lines.',
    cast: {
      figatellu: {
        name: 'Figatellu',
        lines: [
          {
            mood: 'grinning',
            text: 'One command, one folder, and your site is already running locally. Edit a heading, save, and you are live.',
          },
          {
            mood: 'smug',
            text: 'Every page is prerendered to static HTML at build time. Fast from the very first visit, with no server to tend.',
          },
          {
            mood: 'winking',
            text: 'Twelve plugins just to launch a blog? Here, one plain folder replaces the whole contraption.',
          },
          {
            mood: 'furious',
            text: 'Who pushed to production without running the local build again? Always verify before deploying!',
          },
        ],
      },
      'donkey-sausage': {
        name: 'Donkey Sausage',
        lines: [
          {
            mood: 'smiling',
            text: 'No React needed to publish: open a Markdown file, write your page, and the site follows.',
          },
          {
            mood: 'winking',
            text: 'Writing a multi-part series? Previous and next chapter links generate themselves automatically.',
          },
          {
            mood: 'thinking',
            text: 'Already running a blog elsewhere? Bring over your posts and pictures without changing a single comma.',
          },
          {
            mood: 'grinning',
            text: 'Even your AI assistants stay on track here: clear conventions, strict types, zero grey areas.',
          },
        ],
      },
      castagna: {
        name: 'Castagna',
        lines: [
          {
            mood: 'smiling',
            text: 'Drop a page into a folder: menu, table of contents and breadcrumbs update automatically.',
          },
          {
            mood: 'surprised',
            text: 'French today, English next week? Every language gets its own folder, so you publish at your own pace.',
          },
          {
            mood: 'winking',
            text: 'Open two versions of the same page side by side: spot what still needs translating at a glance.',
          },
          {
            mood: 'grinning',
            text: 'Ten pages or a thousand posts, navigation stays crystal clear from the top level down.',
          },
        ],
      },
      'casu-martzu': {
        name: 'Casu Martzu',
        lines: [
          {
            mood: 'suspicious',
            text: 'Missing picture or broken link? Caught at build time, down to the exact file and line.',
          },
          {
            mood: 'angry',
            text: 'Invalid date, missing author or unknown field? Stopped before launch, never discovered by your readers!',
          },
          {
            mood: 'mocking',
            text: 'Two pages claiming the same URL? Conflict flagged cleanly before anything ships.',
          },
          {
            mood: 'smug',
            text: 'When the build turns green, close your laptop in peace: nothing was left to chance.',
          },
        ],
      },
      pietra: {
        name: 'Pietra',
        lines: [
          {
            mood: 'thinking',
            text: 'Type “installation” in the search bar above: your readers get that exact same search on your site.',
          },
          {
            mood: 'smiling',
            text: 'Three letters are enough to land on the right page. Everything runs in the browser, with no paid service.',
          },
          {
            mood: 'winking',
            text: 'Publish a post, run a build, and the local index already knows every new heading.',
          },
          {
            mood: 'grinning',
            text: 'Even an older post buried deep in the archives surfaces in a quarter of a second.',
          },
        ],
      },
      coppa: {
        name: 'Coppa',
        lines: [
          {
            mood: 'smug',
            text: 'Light, dark, Maquis or Scandola: switch the entire look of the site without touching your writing.',
          },
          {
            mood: 'smiling',
            text: 'Try the palette picker at the top right: contrast and legibility hold up right out of the box.',
          },
          {
            mood: 'mocking',
            text: 'No more stylesheets fighting each other: everything is isolated in clean CSS cascade layers.',
          },
          {
            mood: 'winking',
            text: 'Want a custom look? Add your own CSS and React components, nothing stands in your way.',
          },
        ],
      },
      fiadone: {
        name: 'Fiadone',
        lines: [
          {
            mood: 'smiling',
            text: 'Lightweight pages that render instantly without making your visitors’ browser break a sweat.',
          },
          {
            mood: 'surprised',
            text: 'A thousand posts on your blog? Each listing page loads only its own cards, never the rest.',
          },
          {
            mood: 'winking',
            text: 'No database to host and no fragile cache to watch: everything is ready straight from the build.',
          },
          {
            mood: 'grinning',
            text: 'Two folders, Markdown or MDX, and your site handles traffic spikes without flinching.',
          },
        ],
      },
      prisuttu: {
        name: 'Prisuttu',
        lines: [
          {
            mood: 'grinning',
            text: 'Your articles live as plain files inside your Git repository: no proprietary database, everything stays yours.',
          },
          {
            mood: 'smug',
            text: 'Sitemap, RSS feed, JSON feed and social share cards? Generated automatically from your folders.',
          },
          {
            mood: 'furious',
            text: 'A CMS locking your own writing behind a monthly subscription? Out of the question!',
          },
          {
            mood: 'winking',
            text: 'Open source under the MIT license: you keep full control of your code and content for good.',
          },
        ],
      },
    },
  },
  prompts: {
    title: 'Hand the rest to your AI assistant.',
    siteNameLabel: 'Your site’s name',
    siteNamePlaceholder: 'Your site',
    items: [
      {
        label: 'Create the site',
        hint: 'Paste it into your assistant',
        text: `Create my site with figatellultimate. Run this command as it is, it asks no question:

{command}

Then, in the {folder} folder:
1. Set "{name}" as the site’s name in site.ts.
2. Start the site with npm run dev and check that the home page opens.
3. Give me the address to open and the file to edit to change that page.`,
      },
      {
        label: 'Create the site and write its first page',
        hint: 'Paste it into your assistant',
        text: `Create my site with figatellultimate, then write its home page with me. First run this command as it is, it asks no question:

{command}

Then, in the {folder} folder:
1. Set "{name}" as the site’s name in site.ts.
2. Ask me, in three questions at most, what the site is about and who it is for.
3. Write the home page from my answers, without making anything up.
4. Run npm run build, fix what it reports and show me the page.`,
      },
      {
        label: 'Bring my existing posts',
        hint: 'Paste it into your assistant',
        text: `Migrate my current site to figatellultimate, without touching the original files. It is in the open folder; if not, ask me where it is.
1. Read https://figatellultimate.vercel.app/en/docs/migration.md and follow its steps.
2. Show me your plan and wait for my approval.
3. Create the new site with this command as it is, it asks no question:

{command}

4. Set "{name}" as the site’s name in {folder}/site.ts.
5. Copy my text and pictures without rewriting my sentences.
6. Run npm run build, fix what it reports and list the addresses that changed.`,
      },
      {
        label: 'No assistant, just the command',
        hint: 'Paste it into your terminal',
        text: '{command}',
      },
    ],
    copy: 'Copy the text',
    copied: 'Text copied',
  },
  aiReady: {
    eyebrow: 'AI-ready',
    verbs: ['Swarm', 'Megacook', 'Zerg'],
    suffix: 'it as xQc',
    picture: 'xQc raises a hand to the camera: “Be quiet, let Claude cook”.',
    chat: {
      label: 'A chat with an AI assistant: “Okay, Claude, MEGACOOK my blog”.',
      placeholder: 'Ask anything',
    },
  },
  faq: { label: 'Your last doubts', title: 'What’s still holding you back?' },
  launch: {
    label: 'Launch your site tonight',
    lead: 'Ready to launch your site in {year}?',
    slogan: 'Approved by Napoleon.',
    copyright: '© {year} figatellultimate · MIT License · Respect the Empire and the Empire will respect you',
  },
} as const;
