import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import type { UrlOptions } from '@figatellultimate/core';
import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import { nextAppProblem, type NextSettings } from '../next-app.js';

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '..', '.tmp', randomUUID()));

afterAll(() => folder.cleanup());

const PARTIAL: NextSettings = { trailingSlash: false, partialPrefetching: true };
const ENSURED = "export const ensureStatic = 'navigation';\n";

/** A page of the kit, one written over the generated getters, and one over the page factories. */
const KIT =
  "import { sections } from '@/lib/sections';\n\nexport const { generateStaticParams, generateMetadata } = sections.pagesRoute;\nexport default sections.pagesRoute.Page;\n";

const GENERATED =
  "import { findByUrl, mountedUrls } from '#figatellultimate/urls';\n\nexport const generateStaticParams = () => mountedUrls.map(() => ({}));\nexport default async function Page() {\n  return (await findByUrl('/'))?.kind;\n}\n";

const FACTORY =
  "import { contentPage } from '@figatellultimate/next16/pages';\n\nconst route = contentPage({});\n\nexport const { generateStaticParams } = route;\nexport default route.Page;\n";

/** A page of the reader's own, with nothing of figatellultimate's. */
const FOREIGN =
  "import { products } from '@/lib/shop';\n\nexport const generateStaticParams = () => products();\nexport default function Page() {\n  return null;\n}\n";

let count = 0;

/** An app's files, in a folder of its own: its problem under these settings of Next and these URL rules. */
async function problemOf(files: Readonly<Record<string, string>>, next: NextSettings = PARTIAL, urls?: UrlOptions) {
  const name = `app-${String((count += 1))}`;

  for (const [path, content] of Object.entries(files)) await folder.create(`${name}/${path}`, content);

  return nextAppProblem(urls === undefined ? {} : { urls }, next, join(folder.basePath, name));
}

describe('partial prefetching, under which Next answers 200 to an unknown URL', () => {
  it.each([
    ['of the kit', KIT],
    ['over the generated getters', GENERATED],
    ['over the page factories', FACTORY],
  ])('refuses a page %s that does not ask for static navigations @allure.label.severity:critical', async (_, page) => {
    const problem = await problemOf({ 'app/[locale]/[[...url]]/page.tsx': page });

    expect(problem?.message).toContain('app/[locale]/[[...url]]/page.tsx');
    expect(problem?.message).toContain('200 instead of 404');
    expect(problem?.hint).toContain("export const ensureStatic = 'navigation';");
  });

  it('names every such page, under src/app too, and no other', async () => {
    const problem = await problemOf({
      'src/app/[locale]/[[...url]]/page.tsx': KIT,
      'src/app/[locale]/blog/[[...url]]/page.jsx': KIT,
      'src/app/[locale]/lp/[...url]/page.tsx': `${ENSURED}${KIT}`,
      'src/app/shop/[product]/page.tsx': FOREIGN,
    });

    expect(problem?.message).toContain(
      'src/app/[locale]/[[...url]]/page.tsx, src/app/[locale]/blog/[[...url]]/page.jsx',
    );
    expect(problem?.message).not.toContain('lp');
    expect(problem?.message).not.toContain('shop');
  });

  it.each([
    ['in the page', { 'app/[[...url]]/page.tsx': `${ENSURED}${KIT}` }],
    ['in a layout above it', { 'app/[locale]/layout.tsx': ENSURED, 'app/[locale]/blog/[[...url]]/page.tsx': KIT }],
    ['in the root layout', { 'app/layout.tsx': ENSURED, 'app/[locale]/blog/[[...url]]/page.tsx': KIT }],
  ])('accepts the line %s', async (_, files) => {
    expect(await problemOf(files)).toBeUndefined();
  });

  it.each([
    ['a weaker level', "export const ensureStatic = 'shell';\n"],
    ['the line in a comment', `// ${ENSURED}`],
  ])('refuses %s', async (_, line) => {
    expect(await problemOf({ 'app/[[...url]]/page.tsx': `${line}${KIT}` })).toBeDefined();
  });

  it.each([
    ["pages of the reader's own only", { 'app/shop/[product]/page.tsx': FOREIGN }],
    ['a page at a fixed address', { 'app/about/page.tsx': GENERATED }],
    ['no app folder', { 'pages/index.tsx': KIT }],
  ])('asks nothing of %s', async (_, files) => {
    expect(await problemOf(files)).toBeUndefined();
  });

  it('asks nothing without partial prefetching', async () => {
    const files = { 'app/[[...url]]/page.tsx': KIT };

    expect(await problemOf(files)).toBeDefined();
    expect(await problemOf(files, { ...PARTIAL, partialPrefetching: false })).toBeUndefined();
  });
});

describe('the default language’s address, which next-intl must give as figatellultimate does', () => {
  const PLAIN: NextSettings = { trailingSlash: false, partialPrefetching: false };

  /** next-intl's routing file, over figatellultimate's languages. */
  const routing = (prefix: string, from = '#figatellultimate/locales'): string =>
    `import { defineRouting } from 'next-intl/routing';\n\nimport { defaultLocale, locales } from '${from}';\n\nexport const routing = defineRouting({ locales, defaultLocale, ${prefix} localeDetection: false });\n`;

  it.each<[string, UrlOptions | undefined, string, string]>([
    ['explicit, next-intl leaving it out', { defaultLocale: 'explicit' }, "localePrefix: 'as-needed',", 'always'],
    ['implicit, next-intl writing it', undefined, "localePrefix: 'always',", 'as-needed'],
    ['implicit, next-intl writing it by default', undefined, '', 'as-needed'],
    ['implicit, next-intl writing it in an object', undefined, "localePrefix: { mode: 'always' },", 'as-needed'],
    ['implicit, next-intl writing no language', undefined, "localePrefix: 'never',", 'as-needed'],
  ])('refuses two settings that disagree: %s', async (_, urls, prefix, expected) => {
    const problem = await problemOf({ 'i18n/routing.ts': routing(prefix) }, PLAIN, urls);

    expect(problem?.message).toContain('i18n/routing.ts');
    expect(problem?.hint).toContain(`localePrefix: '${expected}'`);
  });

  it.each<[string, UrlOptions | undefined, Readonly<Record<string, string>>]>([
    ['both explicit', { defaultLocale: 'explicit' }, { 'i18n/routing.ts': routing("localePrefix: 'always',") }],
    ['both explicit, by next-intl’s default', { defaultLocale: 'explicit' }, { 'i18n/routing.ts': routing('') }],
    ['both implicit, under src', undefined, { 'src/i18n/routing.ts': routing("localePrefix: 'as-needed',") }],
    ['a value computed elsewhere', undefined, { 'i18n/routing.ts': routing('localePrefix: prefixOf(env),') }],
    ['a routing of the reader’s own languages', undefined, { 'i18n/routing.ts': routing('', './languages') }],
    ['an app without next-intl', { defaultLocale: 'explicit' }, {}],
  ])('accepts %s', async (_, urls, files) => {
    expect(await problemOf({ 'app/page.tsx': FOREIGN, ...files }, PLAIN, urls)).toBeUndefined();
  });

  it('reads no setting in a comment', async () => {
    const commented = routing("// localePrefix: 'always'\n  localePrefix: 'as-needed',");

    expect(await problemOf({ 'i18n/routing.ts': commented }, PLAIN)).toBeUndefined();
  });
});
