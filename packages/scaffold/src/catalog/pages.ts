/**
 * The pages section: free pages in folders, the home page among them, served by the site's catch-all route.
 *
 * Key design decisions:
 *     - Always in a project: it owns `/` and the catch-all route, so the other sections require it and a site
 *       always has a home page.
 *     - Its folders become sections, each listing its pages in batches (`section-batches`), as on the example site.
 *     - Demo content is a home page per locale, in that locale's words for French and English, the default locale at
 *       the root and the others in their folder.
 *
 * Invariants, checked by `catalog.test.ts`:
 *     - The plan of every selection applies without conflict to an empty folder.
 */
import { defineFeature, type Feature, type PlannedFile, type Selection } from '../features/define.js';

import { localeFolder } from './locales.js';
const CONFIG = 'figatellultimate.config.ts';
const ROUTES = 'lib/routes.ts';

/** Free pages and the home page. */
export const pages: Feature<'pages'> = defineFeature({
  id: 'pages',
  kind: 'section',
  summary: 'Pages in folders, the home page among them',
  requires: ['base'],
  files: ({ selection }) => [
    { path: 'app/[locale]/[[...url]]/page.tsx', content: PAGE_ROUTE },
    { path: 'app/[locale]/section-batches/[...slug]/route.ts', content: BATCHES_ROUTE },
    { path: 'lib/sections.ts', content: SECTIONS },
    ...homePages(selection),
  ],
  edits: () => [
    { kind: 'import', file: CONFIG, from: '@figatellultimate/core', names: ['pagesCollection'] },
    {
      kind: 'entry',
      file: CONFIG,
      root: { kind: 'default-export' },
      path: ['collections'],
      key: 'pages',
      value: "pagesCollection({ metadata: { ...metadata, order: 'order' }, shared: ['featuredPictureUrl', 'order'] })",
    },
    {
      kind: 'item',
      file: CONFIG,
      root: { kind: 'default-export' },
      path: ['navigation'],
      value: "{ collection: 'pages', depth: 1, menus: false }",
    },
    { kind: 'statement', file: 'content-collections.ts', code: COLLECTION },
    {
      kind: 'item',
      file: 'content-collections.ts',
      root: { kind: 'default-export' },
      path: ['content'],
      value: 'pages',
    },
    { kind: 'import', file: ROUTES, from: '@figatellultimate/next16/kit/routes', names: ['createNextSectionBatches'] },
    {
      kind: 'statement',
      file: ROUTES,
      code: '// A section’s further pages, loaded in batches.\nexport const sectionBatches = createNextSectionBatches(siteCore, siteManifest.collections.pages, { batchSize: 12 });',
    },
  ],
  detect: [{ kind: 'key', file: CONFIG, root: { kind: 'default-export' }, path: ['collections'], key: 'pages' }],
});

function homePages(selection: Selection): PlannedFile[] {
  return selection.locales.map((locale) => {
    const folder = localeFolder(selection, locale);
    const french = locale === 'fr' || locale.startsWith('fr-');

    const [title, description, body] = french
      ? [
          'Accueil',
          'La page d’accueil du site.',
          `Bienvenue. Cette page est \`content/pages/${folder}index.mdx\`&nbsp;: chaque fichier MDX de \`content/pages\` devient une page.`,
        ]
      : [
          'Home',
          'The home page of the site.',
          `Welcome. This page is \`content/pages/${folder}index.mdx\`: each MDX file in \`content/pages\` becomes a page.`,
        ];

    return {
      path: `content/pages/${folder}index.mdx`,
      content: `---\ntitle: '${title}'\nmetadescription: '${description}'\n---\n\n# ${title}\n\n${body}\n`,
    };
  });
}

const COLLECTION = `const pages = withFigatellultimate(
  defineCollection({
    name: 'pages',
    directory: 'content/pages',
    include: '**/*.mdx',
    schema: v.object(common),
    transform,
  }),
);`;

const PAGE_ROUTE = `import { sections } from '../../../lib/sections';

export const dynamicParams = true;

export const { generateStaticParams, generateMetadata } = sections.pagesRoute;
export default sections.pagesRoute.Page;
`;

const BATCHES_ROUTE = `import { sectionBatches } from '../../../../lib/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = sectionBatches.sectionBatchesRoute;
`;

const SECTIONS = `import { createNextSections } from '@figatellultimate/next16/kit/sections';

import { sectionBatches } from './routes';
import { siteKit } from './site';

// The pages' route: a page, or a folder listing its pages.
export const sections = createNextSections(siteKit, sectionBatches, { base: '' });
`;
