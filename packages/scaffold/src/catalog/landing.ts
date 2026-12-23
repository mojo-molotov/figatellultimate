/**
 * The landing pages section: campaign pages at flat URLs (`/lp/<campaign>-<page>`), kept out of search engines and
 * of the local search.
 *
 * Key design decisions:
 *     - The example's landing pages (`landingPagesCollection`): a campaign folder and a page, mounted flat under `/lp`.
 *     - Demo content: one campaign page per locale, marked `noindex`, the default locale at the campaign's root and
 *       the others in their folder.
 *     - The demo's names are English whatever the locales (`/lp/launch-welcome`), as the blog's are (`blog.ts`).
 *     - No navigation entry: a landing page is reached from its links, as campaigns are.
 *
 * Invariants, checked by `catalog.test.ts`:
 *     - The plan of every selection applies without conflict to an empty folder.
 */
import { defineFeature, type Feature, type PlannedFile, type Selection } from '../features/define.js';

import { localeFolder, localePrefix } from './locales.js';
import { isFrench } from './texts.js';

const CONFIG = 'figatellultimate.config.ts';

/** The campaign of the demo page. */
const CAMPAIGN = 'launch';

/** Campaign pages at flat URLs. */
export const landing: Feature<'landing'> = defineFeature({
  id: 'landing',
  kind: 'section',
  summary: 'Landing pages at flat URLs, out of search engines',
  requires: ['pages'],
  files: ({ selection }) => [{ path: 'app/[locale]/lp/[...url]/page.tsx', content: ROUTE }, ...pagesOf(selection)],
  edits: () => [
    { kind: 'import', file: CONFIG, from: '@figatellultimate/core', names: ['landingPagesCollection'] },
    {
      kind: 'entry',
      file: CONFIG,
      root: { kind: 'default-export' },
      path: ['collections'],
      key: 'landingPages',
      value: 'landingPagesCollection({ metadata })',
    },
    { kind: 'statement', file: 'content-collections.ts', code: COLLECTION },
    {
      kind: 'item',
      file: 'content-collections.ts',
      root: { kind: 'default-export' },
      path: ['content'],
      value: 'landingPages',
    },
  ],
  detect: [{ kind: 'key', file: CONFIG, root: { kind: 'default-export' }, path: ['collections'], key: 'landingPages' }],
});

function pagesOf(selection: Selection): PlannedFile[] {
  return selection.locales.map((locale) => {
    const folder = localeFolder(selection, locale);

    const address = `${localePrefix(selection, locale)}/lp/${CAMPAIGN}-welcome`;

    const [title, description, body] = isFrench(locale)
      ? [
          'Lancement',
          'Une page de campagne.',
          `Une page de campagne, à l’adresse \`${address}\`, hors des moteurs de recherche.`,
        ]
      : ['Launch', 'A campaign page.', `A campaign page, at \`${address}\`, kept out of search engines.`];

    return {
      path: `content/landing-pages/${CAMPAIGN}/${folder}welcome.mdx`,
      content: `---\ntitle: '${title}'\nmetadescription: '${description}'\n# A campaign page: reached from its links, never listed by search engines.\nrobots: 'noindex'\n---\n\n# ${title}\n\n${body}\n`,
    };
  });
}

const COLLECTION = `const landingPages = withFigatellultimate(
  defineCollection({
    name: 'landingPages',
    directory: 'content/landing-pages',
    include: '**/*.mdx',
    schema: v.object(common),
    transform,
  }),
);`;

const ROUTE = `import { siteKit } from '../../../../lib/site';

// Landing pages, at /lp/<campaign>-<page>.
const route = siteKit.entryRoute('lp');

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
`;
