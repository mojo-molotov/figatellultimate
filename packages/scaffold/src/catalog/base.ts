/**
 * The base: what every scaffolded project has, a Next.js 16 app wired to figatellultimate's kit, before its sections.
 *
 *     figatellultimate.config.ts  locales, messages, the content source  (sections add their collections)
 *     content-collections.ts      the frontmatter and the MDX pipeline   (sections add their collections)
 *     lib/routes.ts, lib/site.tsx the kit: site core, then the site      (sections add their routes)
 *     app/                        layout, errors, robots, sitemap, theme stylesheets
 *     messages/                   the schema and each locale's texts
 *
 * Key design decisions:
 *     - The wiring of the example site, kit style (`createNextSiteCore`, `createNextSite`): a scaffolded project is
 *       the documented one, minus its demonstrations.
 *     - Every module a section changes leaves an empty place for it (`collections: {}`, `taxonomies: {}`,
 *       `content: []`), and each section's edits fill it: the base never names a section.
 *     - Routes split per collection (`splitRoutes`): each section owns its route folder and can be added later.
 *     - The site's origin lives in its own module (`site-origin.ts`), read by the site and the MDX pipeline; a
 *       placeholder there says to change it.
 *     - Messages as one `messages` constant per locale and one `ui` object, the places features edit; `content`
 *       and `taxonomies` appear once the content has folders or terms, which `figatellultimate build` then asks for.
 *     - The proxy is the Markdown one (`createMarkdownProxy`) from the start: it serves a page's `<page>.md` only
 *       where the matcher lets it, so the llms brick adds paths to the matcher and rewrites no code.
 *     - Tailwind, when chosen at creation, is wired in the global stylesheet as the example does (`tailwind.ts`).
 *     - The chosen theme and palette are imported upfront and listed first in the site's appearance; the others stay
 *       offered by the appearance menu, served lazily (`app/themes`).
 *     - The site's name comes from the project's (`my-site` → `My site`), to be rewritten in `site.ts`.
 *     - Every option of the configuration is read from the start (`mdx.clientComponents`, `mdx.highlight`): one that
 *       nothing read would fail in silence the day its user writes it.
 *     - The header's search and the feed's link come with the bricks serving them: no button without an index, no link
 *       to a missing feed.
 *     - The project's own modules also answer to `@/` (`@/lib/blog`), the alias `create-next-app` writes: an example of
 *       the documentation pastes into any file, whatever its folder.
 *     - No analytics, no formatter, no linter: a project starts with what figatellultimate needs, and its owner adds
 *       their own tools.
 *
 * Invariants, checked by `catalog.test.ts` and the weekly scaffolding workflow:
 *     - The plan of every selection applies to an empty folder without conflict.
 *     - The result builds and typechecks.
 */
import { defineFeature, type Feature, type PlannedFile, type Selection } from '../features/define.js';
import { layoutId, OWN_PALETTE, PALETTES, PLACEHOLDER_ORIGIN, THEMES } from '../plan/selection.js';

import { printValue } from './code.js';
import { localeLabel } from './locales.js';
import { codeGroupTexts, interfaceSchema, interfaceTexts } from './texts.js';

/** The base of every project; the sections require it. */
export const base: Feature<'base'> = defineFeature({
  id: 'base',
  kind: 'addon',
  summary: 'A Next.js 16 app wired to figatellultimate',
  dependencies: [
    '@content-collections/core',
    '@content-collections/mdx',
    '@figatellultimate/cli',
    '@figatellultimate/content-collections',
    '@figatellultimate/core',
    '@figatellultimate/next16',
    '@figatellultimate/site',
    '@figatellultimate/themes',
    '@figatellultimate/ui',
    '@figatellultimate/use-intl',
    '@figatellultimate/visual-effects',
    '@shikijs/rehype',
    '@wrksz/themes',
    'icu-minify',
    'next',
    'next-intl',
    'react',
    'react-dom',
    'remark-gfm',
    'shiki',
    'valibot',
  ],
  devDependencies: ['@types/node', '@types/react', '@types/react-dom', 'typescript'],
  files: ({ selection, has }) => [
    packageJson(selection),
    { path: '.gitignore', content: GITIGNORE },
    { path: 'tsconfig.json', content: TSCONFIG },
    { path: 'global.d.ts', content: GLOBAL_TYPES },
    { path: 'next.config.ts', content: NEXT_CONFIG },
    { path: 'proxy.ts', content: PROXY },
    { path: 'site-origin.ts', content: siteOrigin(selection.origin) },
    { path: 'site.ts', content: site(selection) },
    { path: 'figatellultimate.config.ts', content: config(selection) },
    { path: 'content-collections.ts', content: CONTENT_COLLECTIONS },
    { path: 'i18n/routing.ts', content: ROUTING },
    { path: 'i18n/request.ts', content: REQUEST },
    { path: 'i18n/precompiled.ts', content: PRECOMPILED },
    { path: 'lib/routes.ts', content: ROUTES },
    { path: 'lib/site.tsx', content: SITE_KIT },
    { path: 'app/globals.css', content: globalsCss(selection, has('tailwind')) },
    { path: 'app/[locale]/layout.tsx', content: LAYOUT },
    { path: 'app/[locale]/error.tsx', content: ERROR },
    { path: 'app/[locale]/not-found.tsx', content: NOT_FOUND },
    { path: 'app/global-error.tsx', content: globalError(selection.defaultLocale) },
    {
      path: 'app/robots.ts',
      content: "import { siteCore } from '../lib/routes';\n\nexport default siteCore.robots;\n",
    },
    {
      path: 'app/sitemap.xml/route.ts',
      content:
        "import { siteCore } from '../../lib/routes';\n\nexport const { GET, generateStaticParams } = siteCore.sitemapRoute;\n",
    },
    { path: 'app/themes/[name]/route.ts', content: THEMES_ROUTE },
    { path: 'messages/schema.ts', content: MESSAGES_SCHEMA },
    ...selection.locales.map((locale) => ({ path: `messages/${locale}.ts`, content: messages(locale) })),
  ],
  detect: [{ kind: 'file', path: 'figatellultimate.config.ts' }],
  scripts: ({ has }) => ({
    // `withFigatellultimateNext` in next.config.ts runs the watch during next dev, and builds before next build.
    dev: 'next dev',
    // The search indexes the built pages, so it runs once Next has built them.
    build: `next build${has('search') ? ' && node scripts/search.ts' : ''}`,
    start: 'next start',
    typecheck: 'figatellultimate build && next typegen && tsc --noEmit',
  }),
});

function packageJson(selection: Selection): PlannedFile {
  const manifest = {
    name: selection.name,
    private: true,
    type: 'module',
    imports: { '#figatellultimate/*': './.figatellultimate/*/index.js' },
    // Filled by the features' scripts.
    scripts: {},
  };

  return { path: 'package.json', content: `${JSON.stringify(manifest, null, 2)}\n` };
}

function siteOrigin(origin: string): string {
  const note =
    origin === PLACEHOLDER_ORIGIN
      ? "// The site's public address: replace it before publishing.\n"
      : "// The site's public address.\n";

  return `${note}export const SITE_ORIGIN = ${printValue(origin)};\n`;
}

function config(selection: Selection): string {
  const list = Object.fromEntries(selection.locales.map((locale) => [locale, { label: localeLabel(locale) }]));

  const locales = printValue(
    {
      list,
      default: selection.defaultLocale,
      ...(selection.notation === 'explicit' ? { notation: 'explicit' } : {}),
    },
    '  ',
    '  locales: defineLocales('.length,
  );

  return `import { join } from 'node:path';

import { createContentCollectionsSource } from '@figatellultimate/content-collections';
import { defineConfig, defineLocales } from '@figatellultimate/core';

// Which frontmatter field holds each piece of a page's metadata.
const metadata = {
  title: 'title',
  metaTitle: 'metaTitle',
  description: 'metadescription',
  image: 'featuredPictureUrl',
  modifiedTime: 'updated',
  robots: 'robots',
  noindex: 'noindex',
  canonical: 'canonical',
} as const;

export default defineConfig({
  locales: defineLocales(${locales}),
  splitRoutes: true,
  collections: {},
  taxonomies: {},
  navigation: [],
  messages: { directory: 'messages', schema: 'schema.ts', runtime: 'use-intl' },
  // Your own MDX tags go in \`clientComponents\`; code blocks load only the languages the pages use.
  mdx: { runtime: 'next', clientComponents: {}, highlight: { languages: 'auto-optimized' } },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
`;
}

function messages(locale: string): string {
  const ui = printValue(interfaceTexts(locale));
  const codeGroups = printValue(codeGroupTexts(locale));

  return `import type { AppMessages } from './schema.ts';

const ui = ${ui} as const satisfies AppMessages['ui'];

const codeGroups = ${codeGroups} as const satisfies AppMessages['codeGroups'];

const messages = { ui, codeGroups } as const satisfies AppMessages;

export default messages;
`;
}

function globalError(locale: string): string {
  const french = locale === 'fr' || locale.startsWith('fr-');

  const labels = french
    ? {
        title: 'Une erreur est survenue',
        text: 'Impossible d’afficher le site pour le moment.',
        retry: 'Réessayer',
        home: 'Retour à l’accueil',
      }
    : {
        title: 'Something went wrong',
        text: 'The site cannot be shown right now.',
        retry: 'Try again',
        home: 'Back to the home page',
      };

  return `'use client';

import { NextGlobalError } from '@figatellultimate/next16/kit';
import type { ReactNode } from 'react';

const LABELS = ${printValue(labels)} as const;

// Shown when the root layout itself fails: no message, no theme, plain HTML.
export default function GlobalError({ reset }: { readonly reset: () => void }): ReactNode {
  return <NextGlobalError lang=${printValue(locale)} reset={reset} labels={LABELS} />;
}
`;
}

const GITIGNORE = `node_modules/
.next/
.figatellultimate/
.content-collections/
next-env.d.ts
public/pagefind/
`;

const TSCONFIG = `${JSON.stringify(
  {
    compilerOptions: {
      target: 'ES2022',
      lib: ['dom', 'dom.iterable', 'esnext'],
      allowJs: false,
      skipLibCheck: true,
      strict: true,
      noImplicitOverride: true,
      noUncheckedIndexedAccess: true,
      verbatimModuleSyntax: true,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      allowImportingTsExtensions: true,
      jsx: 'react-jsx',
      incremental: true,
      paths: { '@/*': ['./*'] },
      plugins: [{ name: 'next' }],
    },
    include: [
      'next-env.d.ts',
      '**/*.ts',
      '**/*.tsx',
      '.next/types/**/*.ts',
      '.figatellultimate/**/*.d.ts',
      '.next/dev/types/**/*.ts',
    ],
    exclude: ['node_modules'],
  },
  null,
  2,
)}\n`;

const GLOBAL_TYPES = `import type { Locale } from '#figatellultimate/locales';
import type { Messages } from '#figatellultimate/messages';

// The locales and messages next-intl type-checks against, generated from the content.
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
`;

const NEXT_CONFIG = `import { withFigatellultimateNext } from '@figatellultimate/cli/next';
import {
  createSecurityHeaders,
  FIGATELLULTIMATE_IMAGES,
  withPrecompiledMessages,
} from '@figatellultimate/next16/config';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const SECURITY_HEADERS = createSecurityHeaders();

const nextConfig: NextConfig = {
  headers: () => Promise.resolve([{ source: '/:path*', headers: SECURITY_HEADERS }]),
  images: FIGATELLULTIMATE_IMAGES,
};

// next dev also runs figatellultimate's watch, which rebuilds the generated code on every content change, and next
// build builds the content first.
export default withFigatellultimateNext(
  createNextIntlPlugin('./i18n/request.ts')(withPrecompiledMessages(nextConfig)),
);
`;

const PROXY = `import { createMarkdownProxy } from '@figatellultimate/next16/routes';
import createMiddleware from 'next-intl/middleware';

import { routing } from './i18n/routing';

// Finds each request's locale from its URL, and serves a page's Markdown at \`<page>.md\` where the matcher lets it.
export default createMarkdownProxy({
  locales: routing.locales,
  defaultLocale: routing.defaultLocale,
  fallback: createMiddleware(routing),
});

export const config = { matcher: ['/((?!_next|.*\\\\..*).*)'] };
`;

/**
 * The global stylesheet: the design system, the effects, the chosen theme and palette, and with Tailwind its theme,
 * the tokens' bridge and its utilities, in layers above every figatellultimate one.
 */
function globalsCss({ theme, palette }: Selection, tailwind: boolean): string {
  const css = GLOBALS_CSS.replace('THEME', layoutId(theme)).replace('PALETTE', palette);

  if (!tailwind) return css;

  return css
    .replace('@layer base,', '@layer theme, base,')
    .replace('components;\n', "components, utilities;\n\n@import 'tailwindcss/theme.css' layer(theme);")
    .concat(
      "@import '@figatellultimate/themes/tailwind.css';\n@import 'tailwindcss/utilities.css' layer(utilities);\n",
    );
}

/** The site, named after the project, and its appearance: the chosen theme and palette first, loaded upfront. */
function site({ name, theme, palette }: Selection): string {
  const named = SITE.replace("name: 'My site'", `name: ${printValue(siteName(name))}`);

  if (theme === THEMES[0] && palette === OWN_PALETTE[theme]) return named;

  const first = (chosen: string, all: readonly string[]): string =>
    printValue([chosen, ...all.filter((other) => other !== chosen)]);

  const own =
    palette === OWN_PALETTE[theme]
      ? ''
      : `\n  ownPalette: { ...THEME_OWN_PALETTE, ${layoutId(theme)}: ${printValue(palette)} },`;

  return named
    .replace('import { THEME_APPEARANCE,', `import { THEME_APPEARANCE,${own === '' ? '' : ' THEME_OWN_PALETTE,'}`)
    .replace(
      '  ...THEME_APPEARANCE,\n',
      `  ...THEME_APPEARANCE,\n  layouts: ${first(layoutId(theme), THEMES.map(layoutId))},\n  palettes: ${first(palette, PALETTES)},${own}\n`,
    );
}

/** A site's name from its package's: without the scope, words apart, capitalized (`@acme/my-site` → `My site`). */
function siteName(name: string): string {
  const words = name
    .replace(/^@[^/]+\//, '')
    .replaceAll(/[-._~]+/g, ' ')
    .trim();

  return words === '' ? name : words.charAt(0).toUpperCase() + words.slice(1);
}

const SITE = `import type { Site } from '@figatellultimate/site';
import { THEME_APPEARANCE, type SitePalette, type SiteTheme } from '@figatellultimate/themes';
import type { SiteAppearance } from '@figatellultimate/ui/scripts';

import { defaultLocale } from '#figatellultimate/locales';

import { SITE_ORIGIN } from './site-origin.ts';

export const site: Site = { origin: SITE_ORIGIN, name: 'My site', defaultLocale };

// The themes and palettes the appearance menu offers, their stylesheets served by app/themes.
export const APPEARANCE = {
  ...THEME_APPEARANCE,
  stylesheetBase: '/themes/',
} as const satisfies SiteAppearance<SiteTheme, SitePalette>;
`;

const CONTENT_COLLECTIONS = `import { resolve } from 'node:path';

import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMDX } from '@content-collections/mdx';
import { createMdxTransform, withFigatellultimate } from '@figatellultimate/content-collections/config';
import { rehypeImageSizes } from '@figatellultimate/content-collections/images';
import { rehypeHighlight } from '@figatellultimate/content-collections/shiki';
import remarkGfm from 'remark-gfm';
import * as v from 'valibot';

import config from './figatellultimate.config.ts';
import { SITE_ORIGIN } from './site-origin.ts';

// The frontmatter every page has.
const common = {
  title: v.string(),
  metadescription: v.string(),
  featuredPictureUrl: v.optional(v.string()),
  draft: v.optional(v.boolean(), false),
  updated: v.optional(v.string()),
  metaTitle: v.optional(v.string()),
  robots: v.optional(v.string()),
  noindex: v.optional(v.boolean()),
  canonical: v.optional(v.string()),
  order: v.optional(v.number()),
  llmExclude: v.optional(v.boolean(), false),
  content: v.string(),
};

// MDX compiled with its headings (for the table of contents), its code colored and its images measured.
const transform = createMdxTransform({
  compile: compileMDX,
  origin: SITE_ORIGIN,
  codeGroups: config.mdx?.codeGroups,
  evaluation: config.mdx?.evaluation,
  remarkPlugins: [remarkGfm],
  rehypePlugins: [
    [rehypeImageSizes, { publicDirectory: resolve('public') }],
    [
      rehypeHighlight,
      {
        languages: config.mdx?.highlight?.languages,
        themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
        defaultColor: false,
      },
    ],
  ],
});

export default defineConfig({ content: [] });
`;

const ROUTING = `import { defineRouting } from 'next-intl/routing';

import { defaultLocale, locales } from '#figatellultimate/locales';

// The default locale at the root, the others under their prefix (/en/…). Each page's own tags announce its
// translations: next-intl's header (alternateLinks) would announce every locale, missing translations included.
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
  localeDetection: false,
  alternateLinks: false,
});
`;

const REQUEST = `import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';

import { requestMessages } from './precompiled';
import { routing } from './routing';

export default getRequestConfig(async ({ locale: explicit }) => {
  const requested = explicit ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return { locale: requested, messages: await requestMessages(requested) };
});
`;

const PRECOMPILED = `import { createPrecompiled } from '@figatellultimate/use-intl/precompile';

import { loadMessages } from '#figatellultimate/messages';

// Each locale's messages compiled once, on the server.
export const { precompiledMessages, requestMessages, compiledFor } = createPrecompiled(loadMessages);
`;

const ROUTES = `import { llmsMarkdownOf } from '@figatellultimate/content-collections/llms';
import { createNextSiteCore } from '@figatellultimate/next16/kit/routes';
import { getLocale, getTranslations } from 'next-intl/server';

import { siteManifest } from '#figatellultimate/site';

import { compiledFor } from '../i18n/precompiled';
import { site } from '../site';

// What every route reads: the site, its translations, and its pages as Markdown.
export const siteCore = createNextSiteCore(siteManifest, {
  site,
  i18n: { getTranslations: (locale) => getTranslations({ locale }), getLocale, compileFor: compiledFor },
  toMarkdown: llmsMarkdownOf,
});
`;

const SITE_KIT = `import { MDXContent } from '@content-collections/mdx/react';
import { createNextSite } from '@figatellultimate/next16/kit';

import { lazyMdxComponents } from '#figatellultimate/mdx';

import { APPEARANCE } from '../site';
import { siteCore } from './routes';

// The site's layout, pages and components, from the kit.
export const siteKit = createNextSite(siteCore, {
  appearance: APPEARANCE,
  mdx: {
    render: (code, components) => <MDXContent code={code} components={components} />,
    lazyComponents: lazyMdxComponents,
  },
});
`;

const GLOBALS_CSS = `@layer base, fig.reset, fig.ui, fig.effects, fig.base, fig.layout, fig.palette, components;

@import '@figatellultimate/ui/styles.css';
@import '@figatellultimate/visual-effects/styles.css';
@import '@figatellultimate/themes/base.css';
@import '@figatellultimate/themes/THEME.css';
@import '@figatellultimate/themes/palette-PALETTE.css';
`;

const LAYOUT = `import type { ReactNode } from 'react';

import { siteKit } from '../../lib/site';

import '../globals.css';

export const generateStaticParams = siteKit.generateLocaleStaticParams;

export default function LocaleLayout(props: LayoutProps<'/[locale]'>): Promise<ReactNode> {
  return siteKit.LocaleLayout({ params: props.params, children: props.children });
}
`;

const ERROR = `'use client';

import { NextErrorPage, type NextErrorPageProps } from '@figatellultimate/next16/kit';
import type { ReactNode } from 'react';

export default function LocaleError(props: NextErrorPageProps): ReactNode {
  return <NextErrorPage {...props} />;
}
`;

const NOT_FOUND = `import type { ReactNode } from 'react';

import { siteKit } from '../../lib/site';

export default function NotFound(): Promise<ReactNode> {
  return siteKit.NotFound({});
}
`;

const THEMES_ROUTE = `import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

import { themeStylesheetRoute } from '@figatellultimate/next16/themes';
import { lazyStylesheetsOf } from '@figatellultimate/ui/scripts';

import { APPEARANCE } from '../../../site';

const resolveFromApp = createRequire(join(process.cwd(), 'package.json')).resolve;

// The stylesheet of each theme and palette, loaded when a reader picks it.
export const { GET, generateStaticParams } = themeStylesheetRoute({
  themes: lazyStylesheetsOf(APPEARANCE),
  read: (theme) => readFileSync(resolveFromApp(\`@figatellultimate/themes/\${theme}.css\`), 'utf8'),
});
`;

const MESSAGES_SCHEMA = `import { skeleton, type MessageSchema, type MessagesOf } from '#figatellultimate/messages';

const _ = '';

// The shape of every locale's messages: the skeleton derived from the content, then the site's own texts.
export const schema = {
  ...skeleton,
  ui: ${printValue(interfaceSchema(), '  ', '  ui: '.length).replaceAll("''", '_')},
} as const satisfies MessageSchema;

/** What every locale writes: the schema's keys, a text for each hole. */
export type AppMessages = MessagesOf<typeof schema>;
`;
