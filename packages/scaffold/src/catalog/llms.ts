/**
 * The pages for language models: `llms.txt`, `llms-full.txt`, and each exposed page as Markdown at `<page>.md`.
 *
 *     content/pages/docs/** ──> pages collection's `llms` ──> /llms.txt        (an index per locale)
 *                                                         ──> /llms-full.txt   (every page, one file)
 *                                                         ──> /docs/….md       (a page, through the proxy)
 *
 * Key design decisions:
 *     - The example's routes (`siteCore.llmsRoutes`): static, one set per locale, the default locale's unprefixed.
 *     - A collection exposes the keys it lists (`llms.include`), and figatellultimate has no pattern for every key:
 *       the brick exposes a `docs` section, as the example does, and adds its first page per locale. A page is
 *       exposed by writing it under `content/pages/docs`; other keys are added to `include`. Its first page has an
 *       English name whatever the locales (`docs/getting-started`), as the blog's demo has (`blog.ts`).
 *     - The base's proxy already serves `<page>.md`: the brick only adds the llms paths to its matcher.
 *     - No agent catalog: it describes skills a project writes for itself.
 *
 * Invariants, checked by `catalog.test.ts`:
 *     - The plan of every selection applies without conflict to an empty folder.
 */
import { defineFeature, type Feature, type PlannedFile, type Selection } from '../features/define.js';

import { localeFolder, localePrefix } from './locales.js';
import type { ItemEdit } from '../features/edits.js';

import { messageEdits } from './messages.js';
import { isFrench } from './texts.js';

/** `llms.txt`, `llms-full.txt` and per-page Markdown. */
export const llms: Feature<'llms'> = defineFeature({
  id: 'llms',
  kind: 'addon',
  summary: 'llms.txt, llms-full.txt and each page as Markdown',
  requires: ['pages'],
  files: ({ selection }) => [
    { path: 'app/[locale]/llms.txt/route.ts', content: route('txt', '../../../') },
    { path: 'app/[locale]/llms-full.txt/route.ts', content: route('full', '../../../') },
    { path: 'app/[locale]/llms/[[...url]]/route.ts', content: route('markdown', '../../../../') },
    { path: 'public/covers/placeholder-77.jpeg', content: { cover: '77' } },
    ...docsPages(selection),
  ],
  edits: ({ selection }) => [
    {
      kind: 'entry',
      file: 'figatellultimate.config.ts',
      root: { kind: 'default-export' },
      path: ['collections', 'pages'],
      key: 'llms',
      value: "{ include: ['docs', 'docs/*'], exclude: 'llmExclude' }",
    },
    ...["'/llms.txt'", "'/llms-full.txt'", "'/((?!_next|pagefind).*\\\\.md)'"].map((value): ItemEdit => ({
      kind: 'item',
      file: 'proxy.ts',
      root: { kind: 'const', name: 'config' },
      path: ['matcher'],
      value,
    })),
    // A folder of pages is named in every locale's messages.
    ...messageEdits(selection, () => ({ content: { pages: { docs: { $: { title: 'Documentation' } } } } })),
  ],
  detect: [{ kind: 'file', path: 'app/[locale]/llms.txt/route.ts' }],
});

function route(name: 'txt' | 'full' | 'markdown', depth: string): string {
  return `import { siteCore } from '${depth}lib/routes';

export const { generateStaticParams, GET } = siteCore.llmsRoutes.${name};
`;
}

function docsPages(selection: Selection): PlannedFile[] {
  return selection.locales.flatMap((locale) => {
    const folder = localeFolder(selection, locale);
    const prefix = localePrefix(selection, locale);
    const french = isFrench(locale);

    const index = french
      ? [
          'Documentation',
          'La documentation du site.',
          `Chaque page de \`content/pages/${folder}docs\` est lisible en Markdown.`,
        ]
      : [
          'Documentation',
          'The site’s documentation.',
          `Each page under \`content/pages/${folder}docs\` can be read as Markdown.`,
        ];

    const first = french
      ? [
          'Premiers pas',
          'Publier une première page et la retrouver dans l’index Markdown du site.',
          `Modifiez cette page dans \`content/pages/${folder}docs\`, puis enregistrez le fichier. Retrouvez-la dans \`${prefix}/llms.txt\` et consultez sa version Markdown à \`${prefix}/docs/getting-started.md\`.`,
        ]
      : [
          'Getting started',
          'Publish your first page and find it in the site’s Markdown index.',
          `Edit this page under \`content/pages/${folder}docs\` and save the file. Find it in \`${prefix}/llms.txt\` and read its Markdown version at \`${prefix}/docs/getting-started.md\`.`,
        ];

    return [
      { path: `content/pages/${folder}docs/index.mdx`, content: mdx(index) },
      { path: `content/pages/${folder}docs/getting-started.mdx`, content: mdx(first, '/covers/placeholder-77.jpeg') },
    ];
  });
}

function mdx([title, description, body]: readonly string[], cover?: string): string {
  const image = cover === undefined ? '' : `featuredPictureUrl: ${cover}\n`;

  return `---\ntitle: '${title ?? ''}'\nmetadescription: '${description ?? ''}'\n${image}---\n\n# ${title ?? ''}\n\n${body ?? ''}\n`;
}
