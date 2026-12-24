/**
 * The blog section: dated posts in categories, with tags, authors, filters, an RSS feed, author and tag pages, the
 * list of the tags.
 *
 * Key design decisions:
 *     - The example's blog through `blogPreset`, with one level of categories: a demo shows a category, tags and an
 *       author without the weight of subcategories or series, which a project adds in its configuration.
 *     - Demo content: one category (`news`), two posts, two tags and one author, in every locale; the default
 *       locale at the category's root, the others in their folder.
 *     - The demo's names, which make its URLs, are English whatever the locales (`/blog/news/first-post`): neutral
 *       and the same on every site, where names in the default locale's language would vary with it.
 *     - Each text the blog shows is added to the messages beside the base's (`messages.ts`), and the folder and term
 *       labels its content asks for, so a scaffolded blog builds at once.
 *     - The feed is served at `/feed.xml` for the default locale: the blog adds it to the proxy's matcher, and
 *       announces it in every page's `<head>`.
 *     - Each post's oEmbed response has its route: the kit announces it in the post's `<head>`.
 *
 * Invariants, checked by `catalog.test.ts`:
 *     - The plan of every selection applies without conflict to an empty folder.
 */
import { defineFeature, type Feature, type PlannedFile, type Selection } from '../features/define.js';

import { localeFolder } from './locales.js';
import { interfaceEdits, messageEdits, type Texts } from './messages.js';
import { BLOG_SEARCH_LABEL } from './search.js';
import { blogTexts, isFrench } from './texts.js';

const CONFIG = 'figatellultimate.config.ts';
const ROUTES = 'lib/routes.ts';

/** The tags of the demo posts. */
const TAGS = ['announcement', 'guide'] as const;

/** The author of the demo posts. */
const AUTHOR = 'editors';

/** The category of the demo posts. */
const CATEGORY = 'news';

/** A blog with categories, tags, authors and a feed. */
export const blog: Feature<'blog'> = defineFeature({
  id: 'blog',
  kind: 'section',
  summary: 'A blog with categories, tags, authors and a feed',
  requires: ['pages'],
  files: ({ selection }) => [
    { path: 'lib/blog.ts', content: BLOG_KIT },
    { path: 'app/[locale]/blog/[[...url]]/page.tsx', content: pageRoute('blogRoute') },
    { path: 'app/[locale]/authors/[...url]/page.tsx', content: pageRoute('authorsRoute') },
    {
      path: 'app/[locale]/listing/[[...folder]]/route.ts',
      content: staticRoute('blogListingRoute', 'GET, generateStaticParams'),
    },
    {
      path: 'app/[locale]/author-listing/[...term]/route.ts',
      content: staticRoute('authorListingRoute', 'GET, generateStaticParams'),
    },
    { path: 'app/[locale]/tags/page.tsx', content: TAG_LIST },
    { path: 'app/[locale]/tags/[...url]/page.tsx', content: pageRoute('tagsRoute') },
    {
      path: 'app/[locale]/tag-listing/[...term]/route.ts',
      content: staticRoute('tagListingRoute', 'GET, generateStaticParams'),
    },
    { path: 'app/[locale]/feed.xml/route.ts', content: staticRoute('feedRoute', 'generateStaticParams, GET') },
    { path: 'app/[locale]/oembed/[...url]/route.ts', content: staticRoute('oembedRoute', 'GET, generateStaticParams') },
    { path: `public/authors/${AUTHOR}.svg`, content: AVATAR },
    { path: 'public/covers/placeholder-1.jpeg', content: { cover: '1' } },
    { path: 'public/covers/placeholder-2.jpeg', content: { cover: '2' } },
    ...posts(selection),
  ],
  edits: ({ selection, has }) => [
    { kind: 'import', file: CONFIG, from: '@figatellultimate/core', names: ['blogPreset'] },
    { kind: 'statement', file: CONFIG, code: PRESET },
    {
      kind: 'item',
      file: CONFIG,
      root: { kind: 'default-export' },
      path: ['collections'],
      value: '...blog.collections',
    },
    { kind: 'item', file: CONFIG, root: { kind: 'default-export' }, path: ['taxonomies'], value: '...blog.taxonomies' },
    { kind: 'item', file: CONFIG, root: { kind: 'default-export' }, path: ['navigation'], value: '...blog.navigation' },
    { kind: 'statement', file: 'content-collections.ts', code: COLLECTION },
    {
      kind: 'item',
      file: 'content-collections.ts',
      root: { kind: 'default-export' },
      path: ['content'],
      value: 'blog',
    },
    { kind: 'import', file: ROUTES, from: '@figatellultimate/next16/kit/routes', names: ['createNextBlogRoutes'] },
    {
      kind: 'statement',
      file: ROUTES,
      code: '// The blog’s listings, filters and feed.\nexport const blogRoutes = createNextBlogRoutes(siteCore, siteManifest.collections.blog);',
    },
    {
      kind: 'entry',
      file: 'lib/site.tsx',
      root: { kind: 'const', name: 'siteKit' },
      path: ['head'],
      key: 'feedSegment',
      value: "'feed.xml'",
    },
    {
      kind: 'entry',
      file: 'lib/site.tsx',
      root: { kind: 'const', name: 'siteKit' },
      path: ['head'],
      key: 'feedCollection',
      value: "'blog'",
    },
    ...(has('search') ? [BLOG_SEARCH_LABEL] : []),
    {
      kind: 'item',
      file: 'proxy.ts',
      root: { kind: 'const', name: 'config' },
      path: ['matcher'],
      value: "'/feed.xml'",
    },
    ...interfaceEdits(selection, blogTexts),
    ...messageEdits(selection, (locale) => blogMessages(locale)),
  ],
  detect: [{ kind: 'import', file: CONFIG, name: 'blogPreset' }],
});

/** The labels the blog's content asks for: its navigation entry, its category, its tags and its author. */
function blogMessages(locale: string): Texts {
  const french = isFrench(locale);

  return {
    nav: { blog: 'Blog' },
    content: {
      blog: {
        $: { description: french ? 'Les nouvelles du site.' : 'News from the site.' },
        [CATEGORY]: {
          $: {
            title: french ? 'Actualités' : 'News',
            description: french
              ? 'Les annonces et les guides de la rédaction.'
              : 'Announcements and guides from the editors.',
          },
        },
      },
    },
    taxonomies: {
      tags: {
        announcement: { label: french ? 'Annonce' : 'Announcement' },
        guide: { label: 'Guide' },
      },
      authors: {
        [AUTHOR]: {
          name: french ? 'La rédaction' : 'The editors',
          bio: french ? 'Celles et ceux qui écrivent ce blog.' : 'The people who write this blog.',
        },
      },
    },
  };
}

function posts(selection: Selection): PlannedFile[] {
  return selection.locales.flatMap((locale) => {
    const folder = `content/blog/${CATEGORY}/${localeFolder(selection, locale)}`;
    const french = isFrench(locale);

    return [
      post(`${folder}first-post.mdx`, {
        title: french ? 'Premier billet' : 'First post',
        description: french ? 'Le premier billet du blog.' : 'The first post of the blog.',
        cover: '1',
        date: '2026-01-05',
        tags: ['announcement'],
        body: french
          ? 'Chaque fichier MDX de `content/blog/<catégorie>` devient un billet, daté et rangé dans sa catégorie.'
          : 'Each MDX file in `content/blog/<category>` becomes a post, dated and filed in its category.',
      }),
      post(`${folder}second-post.mdx`, {
        title: french ? 'Second billet' : 'Second post',
        description: french ? 'Les tags et les auteurs d’un billet.' : 'A post’s tags and authors.',
        cover: '2',
        date: '2026-01-12',
        tags: [...TAGS],
        body: french
          ? 'Les tags et les auteurs viennent du frontmatter. Leurs libellés sont dans les messages de chaque langue.'
          : 'Tags and authors come from the frontmatter. Their labels are in each locale’s messages.',
      }),
    ];
  });
}

function post(
  path: string,
  {
    title,
    description,
    cover,
    date,
    tags,
    body,
  }: {
    readonly title: string;
    readonly description: string;
    readonly cover: '1' | '2';
    readonly date: string;
    readonly tags: readonly string[];
    readonly body: string;
  },
): PlannedFile {
  const frontmatter = [
    `title: '${title.replaceAll("'", "''")}'`,
    `metadescription: '${description.replaceAll("'", "''")}'`,
    `featuredPictureUrl: /covers/placeholder-${cover}.jpeg`,
    `date: ${date}`,
    `authors: [${AUTHOR}]`,
    `tags: [${tags.join(', ')}]`,
  ];

  return { path, content: `---\n${frontmatter.join('\n')}\n---\n\n# ${title}\n\n${body}\n` };
}

/** The page of `/tags`: one per locale, which the layout already generates. */
const TAG_LIST = `import { blog } from '../../../lib/blog';

export const { generateMetadata } = blog.tagListRoute;
export default blog.tagListRoute.Page;
`;

function pageRoute(route: string): string {
  return `import { blog } from '../../../../lib/blog';

export const { generateStaticParams, generateMetadata } = blog.${route};
export default blog.${route}.Page;
`;
}

function staticRoute(route: string, exports: string): string {
  const depth = route === 'feedRoute' ? '../../../' : '../../../../';

  return `import { blogRoutes } from '${depth}lib/routes';

export const { ${exports} } = blogRoutes.${route};
`;
}

const PRESET = `// The blog: its collection, its taxonomies and its navigation entry.
const blog = blogPreset({
  metadata,
  shared: ['featuredPictureUrl', 'date', 'authors', 'tags', 'updated'],
  levels: ['category'],
  pagination: 10,
  tags: [${TAGS.map((tag) => `'${tag}'`).join(', ')}],
  authors: { terms: { ${AUTHOR}: { avatar: '/authors/${AUTHOR}.svg' } } },
  navLabel: 'nav.blog',
});`;

const COLLECTION = `const blog = withFigatellultimate(
  defineCollection({
    name: 'blog',
    directory: 'content/blog',
    include: '**/*.mdx',
    schema: v.object({
      ...common,
      date: v.string(),
      tags: v.array(v.string()),
      authors: v.array(v.string()),
    }),
    transform,
  }),
);`;

/** The demo author's avatar: a disc with an initial, in the theme's neutral tones. */
const AVATAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <circle cx="32" cy="32" r="32" fill="#5b6b5a"/>
  <text x="32" y="41" font-family="system-ui, sans-serif" font-size="26" fill="#f4f1ea" text-anchor="middle">R</text>
</svg>
`;

const BLOG_KIT = `import { createNextBlog } from '@figatellultimate/next16/kit/blog';

import { blogRoutes } from './routes';
import { siteKit } from './site';

// The blog's pages: posts, categories, authors, tags.
export const blog = createNextBlog(siteKit, blogRoutes);
`;
