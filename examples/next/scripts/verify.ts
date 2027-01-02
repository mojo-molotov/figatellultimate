// Acceptance on the real `next build`: every mounted URL is prerendered with its metadata, the draft is absent in
// production, the sitemap lists every mounted URL.
// Run after `pnpm example:build`: `pnpm example:verify` (plain Node). The checks hold in both modes of Next, with and
// without Cache Components (`CACHE_COMPONENTS=1 pnpm example:build`): the page a reader gets is the same.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createSearch, type SearchResult, type SearchSort } from '@figatellultimate/search';
import { localeLinksOf, markdownUrlOf, sectionOf } from '@figatellultimate/site';

import { defaultLocale, locales } from '#figatellultimate/locales';
import { navigationOf } from '#figatellultimate/navigation';

import { blogIndex } from '#figatellultimate/blog';
import { taxonomies } from '#figatellultimate/taxonomies';
import { findAuthorsTermByUrl, findTagsTermByUrl, tagsTermLists } from '#figatellultimate/terms';
import { mountedUrls, segmentsOf } from '#figatellultimate/urls';

import bibliography from '../bibliography.json' with { type: 'json' };
import en from '../messages/en.ts';
import fr from '../messages/fr.ts';
import { THEME_SWATCHES as SWATCHES } from '@figatellultimate/themes';
import redirects from '../redirects.json' with { type: 'json' };
import { BAVELLA_PALETTE, site } from '../site.ts';
import { findBlogFolderByUrl } from '#figatellultimate/blog';
import { listingFacets } from '@figatellultimate/site/blog';

import { createAcceptanceSuite } from './acceptance.ts';
import { serve } from './served.ts';

const ORIGIN = site.origin;
const app = join(import.meta.dirname, '..', '.next', 'server', 'app');
const suite = createAcceptanceSuite();
const { check } = suite;

/**
 * The prerendered HTML of a public URL. With next-intl's `app/[locale]`, Next writes every locale under its own
 * folder, the default one included: `/docs` is `fr/docs.html`, `/en/docs` is `en/docs.html`.
 */
const htmlOf = (url: string): string | undefined => {
  const prefixed = locales.some((l) => l !== defaultLocale && (url === `/${l}` || url.startsWith(`/${l}/`)));
  const built = prefixed ? url : `/${defaultLocale}${url === '/' ? '' : url}`;
  const path = join(app, `${built}.html`);

  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
};

const absolute = (url: string): string => `${ORIGIN}${url}`;

/** A text as XML writes it, its five special characters escaped. */
const xmlEscaped = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** Every link of a slot in some HTML, by its href, whatever the order of its attributes (`next/link` puts `href` last). */
const hrefsOf = (html: string, slot: string): string[] =>
  [...html.matchAll(/<a\b[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes(`data-slot="${slot}"`))
    .map((tag) => /\shref="([^"]+)"/.exec(tag)?.[1] ?? '');

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** A JSON object's object field, `{}` when absent: read files are checked, not cast. */
const objectAt = (value: unknown, key: string): Readonly<Record<string, unknown>> => {
  const field = isRecord(value) ? value[key] : undefined;

  return isRecord(field) ? field : {};
};

// Static generation: nothing of a prerendered route is left to the server. With Cache Components, Next names every page
// `PARTIALLY_STATIC`, whole or not; what a page leaves to the request is its `postponed` state, beside its HTML.
suite.group('Rendering', 'Static routes and prerender manifest');
const manifest: unknown = JSON.parse(readFileSync(join(app, '..', '..', 'prerender-manifest.json'), 'utf8'));

for (const route of Object.keys(objectAt(manifest, 'routes'))) {
  const meta = join(app, `${route === '/' ? 'index' : route}.meta`);
  const state: unknown = existsSync(meta) ? JSON.parse(readFileSync(meta, 'utf8')) : undefined;

  check(isRecord(state), `${route}: prerendered without its metadata`);
  check(!isRecord(state) || state['postponed'] === undefined, `${route}: a part of it is left to the server`);
}

check(mountedUrls.length >= 10, `expected every content route, found ${String(mountedUrls.length)} mounted URLs`);

for (const item of mountedUrls) {
  suite.group('Rendering', 'Mounted URLs are prerendered');
  const html = htmlOf(item.url);

  check(html !== undefined, `${item.url}: not prerendered`);

  if (html === undefined) continue;

  suite.group('Metadata', 'Canonical URLs');
  check(
    html.includes(`<link rel="canonical" href="${absolute(item.url)}"/>`),
    `${item.url}: wrong or missing canonical`,
  );

  suite.group('Accessibility', 'Skip link and main landmark');
  // The keyboard's first stop, past the header (WCAG 2.4.1): the skip link first in <body> (after Next's own hidden
  // element and React's comments, which hold nothing to reach), to the one `#content`.
  check(
    /<body[^>]*>(?:<div hidden="">(?:<!--[^>]*-->)*<\/div>|<!--[^>]*-->)*<a data-slot="skip-link" href="#content">/.test(
      html,
    ),
    `${item.url}: the skip link is not the body's first element`,
  );
  check(
    [...html.matchAll(/<main id="content"/g)].length === 1,
    `${item.url}: the skip link's target is not its one <main id="content">`,
  );

  suite.group('Metadata', 'Language alternates and x-default');

  for (const [locale, url] of Object.entries(item.alternates)) {
    check(
      html.includes(`hrefLang="${locale}" href="${absolute(url ?? '')}"`),
      `${item.url}: missing alternate ${locale}`,
    );
  }

  const xDefault = item.alternates.fr;

  check(
    xDefault === undefined
      ? !html.includes('hrefLang="x-default"')
      : html.includes(`hrefLang="x-default" href="${absolute(xDefault)}"`),
    `${item.url}: wrong x-default`,
  );

  // Reciprocity: every advertised translation alternate must exist and link back to this URL for `item.locale`.
  for (const [locale, targetUrl] of Object.entries(item.alternates)) {
    const target = mountedUrls.find((candidate) => candidate.url === targetUrl);

    check(
      target !== undefined && target.alternates[item.locale] === item.url,
      `${item.url}: alternate ${locale} (${String(targetUrl)}) is missing or non-reciprocal`,
    );
  }

  suite.group('Metadata', 'Open Graph and publication dates');
  check(html.includes(`<meta property="og:url" content="${absolute(item.url)}"`), `${item.url}: missing og:url`);
  check(
    html.includes(item.kind === 'entry' ? `data-collection="${item.collection}"` : 'data-folder=') ||
      html.includes('data-listing='),
    `${item.url}: not rendered by the catch-all`,
  );

  if (item.kind === 'entry' && item.collection === 'blog') {
    suite.group('Metadata', 'Open Graph URLs and article metadata');
    check(html.includes('<meta property="og:type" content="article"'), `${item.url}: not an article`);
    check(html.includes('<meta property="article:published_time"'), `${item.url}: missing published time`);
    // Its tags as metadata, when it has any: a post without one carries none.
    check(
      html.includes('<meta property="article:tag"') ===
        (blogIndex.find((post) => post.url === item.url)?.terms.tags.length ?? 0) > 0,
      `${item.url}: its tags' metadata not as its tags`,
    );
  }
}

suite.group('Rendering', 'Drafts excluded from production');
check(htmlOf('/blog/maquis/corsicamon/castagna-in-a-tournament') === undefined, 'the draft is published in production');

// The page sizes, as the configuration sets them (`perPage` of `folderPages`): the checks follow it.
const sizeOf = (url: string): number => {
  const size = findBlogFolderByUrl(url)?.perPage;

  if (size === undefined) throw new Error(`${url}: not a paged folder page`);

  return size;
};

const perPost = sizeOf('/blog/empire/decrees');
const perSection = sizeOf('/blog/empire');

// The subcategory page: the default view prerendered in full, with real pagination links.
suite.group('Listings', 'Default cards and pagination links');

for (const [listing, expectedFirst] of [
  ['/blog/empire/decrees', '/blog/empire/decrees/amending-decree-on-pushing-to-main-without-review'],
  ['/en/blog/empire/decrees', '/en/blog/empire/decrees/amending-decree-on-pushing-to-main-without-review'],
] as const) {
  const html = htmlOf(listing);

  if (html === undefined) {
    check(false, `${listing}: listing not prerendered`);
    continue;
  }

  const cards = [...html.matchAll(/data-key="([^"]*)"/g)].map((match) => match[1]);
  const main = /<main\b[^>]*>[\s\S]*?<\/main>/.exec(html)?.[0] ?? '';
  const mainCards = [...main.matchAll(/data-key="([^"]*)"/g)].length;

  check(cards[0] === expectedFirst, `${listing}: the newest post is not first (default sort)`);
  check(cards.length === perPost, `${listing}: wrong first page size`);
  check(
    mainCards === perPost,
    `${listing}: expected ${String(perPost)} cards directly inside <main> on first paint (no deferred Suspense template), found ${String(mainCards)}`,
  );
  check(new Set(cards).size === cards.length, `${listing}: a card is rendered twice`);
}

const french = htmlOf('/blog/empire/decrees') ?? '';

check([...french.matchAll(/data-key="/g)].length === perPost, '/blog/empire/decrees: not a page of cards');
check(french.includes('href="/blog/empire/decrees/page/2"'), '/blog/empire/decrees: no real link to page 2');

// Each further page is prerendered with its own slice and title; the listing's index holds every post, once.
suite.group('Listings', 'Prerendered pages and listing index');

const decrees = blogIndex.filter(
  (item) => item.locale === 'fr' && !item.reserved && item.url.startsWith('/blog/empire/decrees/'),
);

const keysOf = (html: string): string[] => [...html.matchAll(/data-key="([^"]*)"/g)].map((match) => match[1] ?? '');
const second = htmlOf('/blog/empire/decrees/page/2') ?? '';
const last = Math.ceil(decrees.length / perPost);

const englishLast = Math.ceil(
  blogIndex.filter((item) => item.locale === 'en' && !item.reserved && item.url.startsWith('/en/blog/empire/decrees/'))
    .length / perPost,
);

check(keysOf(second).length === perPost, '/blog/empire/decrees/page/2: not a page of cards');
check(
  keysOf(second).every((key) => !keysOf(french).includes(key)),
  '/blog/empire/decrees/page/2: a card of the first page',
);
check(
  second.includes(`<title>Décrets impériaux · ${site.name ?? ''}</title>`),
  "/blog/empire/decrees/page/2: not its folder's title, then the site's name",
);
check(
  second.includes(`aria-label="Page 2 sur ${String(last)}, page actuelle"`),
  '/blog/empire/decrees/page/2: not marked as page 2',
);
check(
  keysOf(htmlOf(`/blog/empire/decrees/page/${String(last)}`) ?? '').length === decrees.length - (last - 1) * perPost,
  '/blog/empire/decrees: the last page does not hold the remaining posts',
);
check(htmlOf(`/blog/empire/decrees/page/${String(last + 1)}`) === undefined, '/blog/empire/decrees: a page too many');

const index: unknown = JSON.parse(readFileSync(join(app, 'fr', 'listing', 'empire', 'decrees.body'), 'utf8'));

const indexed =
  typeof index === 'object' && index !== null && 'items' in index && Array.isArray(index.items) ? index.items : [];

check(indexed.length === decrees.length, "/listing/empire/decrees: the listing's index does not hold every post");
check(
  typeof index === 'object' && index !== null && 'strategy' in index && index.strategy === 'whole',
  '/listing/empire/decrees: a small listing whose index is not whole',
);

// A large listing's index is split by volume: numbers only, its cards in chunks beside it, every post in one of them.
suite.group('Listings', 'Large listing chunks');
{
  const registry = blogIndex.filter(
    (item) => item.locale === 'fr' && !item.reserved && item.url.startsWith('/blog/empire/registry/'),
  );

  const read = (...path: string[]): unknown => {
    try {
      return JSON.parse(readFileSync(join(app, 'fr', 'listing', 'empire', ...path), 'utf8'));
    } catch {
      return undefined;
    }
  };

  const split = read('registry.body');

  const field = (value: unknown, name: string): unknown =>
    typeof value === 'object' && value !== null ? Reflect.get(value, name) : undefined;

  const base = String(field(split, 'base'));
  const rows = field(split, 'items');

  const urls = Array.isArray(rows)
    ? rows.map((row: unknown) => `${base}${String(Array.isArray(row) ? row[0] : '')}`)
    : [];

  const size = Number(field(split, 'chunk'));
  const chunks = Math.ceil(urls.length / size);

  const chunked = Array.from({ length: chunks }, (_, chunk) =>
    Object.keys(field(read('registry', 'cards', `${String(chunk)}.body`), 'cards') ?? {}),
  ).flat();

  check(registry.length > 200, '/blog/empire/registry: too few posts to split its index');
  check(field(split, 'strategy') === 'split', '/listing/empire/registry: a large listing whose index is not split');
  check(
    urls.length === registry.length && new Set(urls).size === urls.length,
    '/listing/empire/registry: the split index does not hold every post once',
  );
  check(
    chunked.length === urls.length && chunked.every((url, position) => urls[position] === url),
    '/listing/empire/registry: its chunks do not hold every card once, by default position',
  );
  check(
    read('registry', 'cards', `${String(chunks)}.body`) === undefined,
    '/listing/empire/registry: a chunk past the last',
  );
  check(
    !JSON.stringify(split).includes('"title"'),
    '/listing/empire/registry: the split index carries titles, its cards’ weight',
  );
}

// A listing has one batch per ten pages, each a run of the default view's keys and cards, the first from page 1.
suite.group('Listings', 'Batches of listing cards');
{
  const folder = findBlogFolderByUrl('/blog/empire/decrees');
  const pages = folder?.pages ?? 0;

  const batchOf = (from: number): unknown => {
    try {
      return JSON.parse(
        readFileSync(join(app, 'fr', 'listing', 'empire', 'decrees', 'pages', `${String(from)}.body`), 'utf8'),
      );
    } catch {
      return undefined;
    }
  };

  const starts = Array.from({ length: Math.ceil(pages / 10) }, (_, index) => index * 10 + 1);
  const first = batchOf(1);

  const keys =
    typeof first === 'object' && first !== null && 'keys' in first && Array.isArray(first.keys) ? first.keys : [];

  const pageOne = [...(htmlOf('/blog/empire/decrees') ?? '').matchAll(/data-key="([^"]+)"/g)].map((match) => match[1]);

  check(pages > 0, '/blog/empire/decrees: no page');
  check(
    starts.every((from) => batchOf(from) !== undefined),
    '/listing/empire/decrees: a batch missing',
  );
  check(batchOf((starts.at(-1) ?? 0) + 10) === undefined, '/listing/empire/decrees: a batch past the last page');
  check(
    pageOne.length > 0 && pageOne.every((key, index) => keys[index] === key),
    "/listing/empire/decrees/pages/1: not page 1's posts first",
  );
}

// The blog root's own index: every post of the locale, for an address that filters it (`/blog?authors=…`).
suite.group('Listings', 'Index of the blog root');

for (const locale of ['fr', 'en']) {
  const served = join(app, locale, 'listing.body');
  const index: unknown = existsSync(served) ? JSON.parse(readFileSync(served, 'utf8')) : undefined;
  const items = isRecord(index) && Array.isArray(index['items']) ? index['items'].length : 0;
  const expected = blogIndex.filter((item) => item.locale === locale && !item.reserved).length;

  check(
    expected > 0 && items === expected,
    `${locale}: the blog root's index holds ${String(items)} posts of ${String(expected)}`,
  );
}

// The folder pages' batches: the blog's and a category's runs of sections, each section's link on its prerendered page.
suite.group('Listings', 'Batches of folder sections');

for (const url of ['/blog', '/blog/maquis']) {
  const folder = findBlogFolderByUrl(url);
  const segments = Object.values(folder?.segments ?? {});

  const batchOf = (from: number): unknown => {
    try {
      return JSON.parse(readFileSync(join(app, 'fr', 'listing', ...segments, 'pages', `${String(from)}.body`), 'utf8'));
    } catch {
      return undefined;
    }
  };

  const first = batchOf(1);

  const keys =
    typeof first === 'object' && first !== null && 'keys' in first && Array.isArray(first.keys) ? first.keys : [];

  const sections: unknown =
    typeof first === 'object' && first !== null && 'sections' in first ? first.sections : undefined;

  const hrefs = keys.map((key: unknown) => {
    const section: unknown =
      typeof sections === 'object' && sections !== null ? Reflect.get(sections, String(key)) : undefined;

    return typeof section === 'object' && section !== null && 'href' in section ? section.href : undefined;
  });

  const page = (number: number): string => htmlOf(number === 1 ? url : `${url}/page/${String(number)}`) ?? '';
  const perPage = folder?.perPage ?? 1;

  check((folder?.pages ?? 0) > 1, `${url}: a single page`);
  check(
    keys.length === folder?.subfolders.length || keys.length === perPage * 10,
    `${url}: its first batch misses sections`,
  );
  check(
    hrefs.every(
      (href: unknown, index: number) =>
        typeof href === 'string' && page(Math.floor(index / perPage) + 1).includes(`href="${href}"`),
    ),
    `${url}: a section of its first batch is not on its prerendered page`,
  );
  check(
    batchOf(11 + 10 * Math.floor(((folder?.pages ?? 1) - 1) / 10)) === undefined,
    `${url}: a batch past the last page`,
  );
}

// The unstyled components are prerendered: the pagination's real links, the sort, the gear holding the facets, and the
// look of the page select, which loads on demand.
suite.group('Listings', 'Prerendered controls and translations');

for (const slot of [
  'sort-select-trigger',
  'listing-options-trigger',
  'page-select-fallback',
  'pagination',
  'pagination-link',
])
  check(french.includes(`data-slot="${slot}"`), `/blog/empire/decrees: no prerendered ${slot}`);

check(
  french.includes(`aria-label="Page 1 sur ${String(last)}, page actuelle"`),
  '/blog/empire/decrees: pagination not in French',
);
check(french.includes('aria-label="Trier les articles"'), '/blog/empire/decrees: sort select not in French');
check(french.includes('aria-label="Filtres et tri"'), '/blog/empire/decrees: the filters gear not in French');
const english = htmlOf('/en/blog/empire/decrees') ?? '';

check(english.includes('aria-label="Sort posts"'), '/en/blog/empire/decrees: sort select not in English');
check(english.includes('aria-label="Filters and sort"'), '/en/blog/empire/decrees: the filters gear not in English');
check(
  english.includes(`aria-label="Page 1 of ${String(englishLast)}, current page"`),
  '/en/blog/empire/decrees: pagination not in English',
);
check(french.includes('data-slot="pagination"'), '/blog/empire/decrees: no pagination');

// The site's icons (`app/icon.svg`, `app/apple-icon.png`, and `public/icons/*.png`): linked, served, valid PNGs,
// and referenced by `manifest.webmanifest`.
suite.group('Metadata', 'Site icon');
const blogHtml = htmlOf('/blog') ?? '';

check(
  /<link rel="icon" href="\/icon\.svg[^"]*"[^>]*type="image\/svg\+xml"/.test(blogHtml) &&
    existsSync(join(app, 'icon.svg.body')),
  '/blog: no site icon',
);
check(
  /<link rel="apple-touch-icon" href="\/apple-icon\.png[^"]*"/.test(blogHtml) &&
    existsSync(join(app, 'apple-icon.png.body')),
  '/blog: missing apple-touch-icon link or served asset',
);

{
  const manifestFile = join(app, 'manifest.webmanifest.body');
  const raw = existsSync(manifestFile) ? readFileSync(manifestFile, 'utf8') : '';
  const parsed: unknown = raw === '' ? undefined : JSON.parse(raw);

  const expectedIcons: readonly { readonly src: string; readonly sizes: string; readonly type: string }[] = [
    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
  ];

  const icons = isRecord(parsed) && Array.isArray(parsed['icons']) ? parsed['icons'] : undefined;

  check(
    isRecord(parsed) &&
      parsed['name'] === (site.name ?? 'figatellultimate') &&
      parsed['start_url'] === '/' &&
      icons !== undefined &&
      expectedIcons.every((req) =>
        icons.some(
          (icon: unknown) =>
            isRecord(icon) && icon['src'] === req.src && icon['sizes'] === req.sizes && icon['type'] === req.type,
        ),
      ),
    'manifest.webmanifest: missing, invalid, or missing required icon entries',
  );

  const publicIcons: readonly { readonly path: string; readonly size: number }[] = [
    { path: join(process.cwd(), 'public', 'icons', 'icon-32.png'), size: 32 },
    { path: join(process.cwd(), 'public', 'icons', 'icon-192.png'), size: 192 },
    { path: join(process.cwd(), 'public', 'icons', 'icon-512.png'), size: 512 },
    { path: join(app, 'apple-icon.png.body'), size: 180 },
  ];

  for (const icon of publicIcons) {
    const bytes = existsSync(icon.path) ? readFileSync(icon.path) : new Uint8Array();
    const view = bytes.length >= 24 ? new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength) : undefined;

    const validPng =
      view !== undefined &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      view.getUint32(16, false) === icon.size &&
      view.getUint32(20, false) === icon.size;

    check(validPng, `${icon.path}: missing or invalid ${String(icon.size)}x${String(icon.size)} PNG`);
  }
}

const sitemap = readFileSync(join(app, 'sitemap.xml.body'), 'utf8');

// Every indexed mounted URL; the noindex ones are checked absent below.
suite.group('Metadata', 'Mounted URLs in sitemap');

for (const item of mountedUrls.filter((candidate) => candidate.indexed))
  check(sitemap.includes(`<loc>${absolute(item.url)}</loc>`), `sitemap: missing ${item.url}`);

check(new Set(mountedUrls.map((item) => item.url)).size === mountedUrls.length, 'a URL is mounted twice');

// The list of the tags, which no mounted URL holds: a page per language, out of the search engines, leading to every
// tag a post carries and to nothing else.
suite.group('Navigation', 'List of the tags');
check(tagsTermLists.length === locales.length, `/tags: ${String(tagsTermLists.length)} list(s)`);

for (const list of tagsTermLists) {
  const html = htmlOf(list.url) ?? '';
  const linked = hrefsOf(html, 'term-list-link');
  const used = mountedUrls.filter((item) => item.collection === 'tags' && item.locale === list.locale);
  const tagPages = used.map(({ url }) => url).filter((url) => !url.includes('/page/'));

  check(tagPages.length > 0, `${list.url}: no tag page to lead to`);
  check(
    [...linked].sort().join() === [...tagPages].sort().join(),
    `${list.url}: ${String(linked.length)} links for ${String(tagPages.length)} tag pages`,
  );
  check(html.includes('<meta name="robots" content="noindex"/>'), `${list.url}: no robots meta`);
  check(!sitemap.includes(`<loc>${absolute(list.url)}</loc>`), `sitemap: lists ${list.url}`);

  for (const url of tagPages)
    check(
      hrefsOf(htmlOf(url) ?? '', 'breadcrumb-link').includes(list.url),
      `${url}: no link to ${list.url} in its breadcrumb`,
    );
}

// The minimal design system: every page has the navbar generated from the content, in its own language,
// and the locale switcher never leads to a URL that is not mounted.
suite.group('Navigation', 'Navbar and locale links');
const mountedSet = new Set(mountedUrls.map((item) => item.url));

for (const item of mountedUrls) {
  const html = htmlOf(item.url) ?? '';

  check(html.includes('data-slot="navbar"'), `${item.url}: no navbar`);
  check(html.includes(`<html lang="${item.locale}"`), `${item.url}: <html lang> is not ${item.locale}`);
  check(
    html.includes(`aria-label="${item.locale === 'fr' ? 'Navigation principale' : 'Main navigation'}"`),
    `${item.url}: navbar not in its language`,
  );

  for (const link of localeLinksOf(item.url, mountedUrls, locales))
    check(mountedSet.has(link.url), `${item.url}: the switcher links ${link.url}, which is not mounted`);
}

check(
  navigationOf('en').every((node) => node.kind !== 'entry' || mountedSet.has(node.url)),
  'navigation: an English entry link is not mounted',
);
check(french.includes('data-slot="navbar"'), '/blog/empire/decrees: the listing has no navbar');
check(french.includes('>Décrets impériaux</h1>'), '/blog/empire/decrees: the listing title is not translated');
// The breadcrumb: static, real links, on the listing and on a post, in each page's language.
suite.group('Navigation', 'Prerendered breadcrumbs');
check(french.includes('aria-label="Fil d’Ariane"'), '/blog/empire/decrees: no breadcrumb');
const post = htmlOf('/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors') ?? '';

check(
  post.includes('aria-label="Fil d’Ariane"') && post.includes('href="/blog/empire/decrees"'),
  '/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors: no breadcrumb linking its listing',
);
check(
  (htmlOf('/en/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors') ?? '').includes(
    'aria-label="Breadcrumb"',
  ),
  '/en/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors: the breadcrumb is not in English',
);

// Folder pages: the blog, a category and a subcategory, from the single catch-all, in both
// locales where they hold posts; every breadcrumb step of a post is a link; the navbar links the categories.
suite.group('Navigation', 'Folder pages and translated hierarchy');

for (const url of [
  '/blog',
  '/blog/empire',
  '/blog/empire/decrees',
  '/blog/maquis/kitchen',
  '/en/blog',
  '/en/blog/empire',
  '/en/blog/empire/decrees',
  '/en/blog/maquis/kitchen',
])
  check(
    mountedUrls.some((item) => item.kind === 'folder' && item.url === url) && htmlOf(url) !== undefined,
    `${url}: folder page not mounted or not prerendered`,
  );

// Every folder page exists in both locales: the whole site is translated (a list's further pages follow each
// locale's own count of posts).
for (const item of mountedUrls.filter(
  (entry) => entry.kind === 'folder' && entry.locale === 'fr' && !/\/page\/\d+$/.test(entry.url),
))
  check(
    mountedUrls.some((other) => other.kind === 'folder' && other.locale === 'en' && other.key === item.key),
    `${item.url}: no English folder page`,
  );

// A category's subcategories, a page at a time (`perPage.category`): a page of sections, the rest further on.
suite.group('Listings', 'Category pagination and facets');
const sectionsOf = (url: string): number => [...(htmlOf(url) ?? '').matchAll(/data-slot="folder-section"/g)].length;

// A listing's options hold the facets its posts carry, and nothing without one: neither the gear nor a facet's list.
for (const item of mountedUrls.filter((entry) => entry.kind === 'folder' || entry.kind === 'term')) {
  const folder = findBlogFolderByUrl(item.url);
  const author = findAuthorsTermByUrl(item.url);
  const listing = folder !== undefined && folder.subfolders.length === 0 ? folder : author;
  const html = htmlOf(item.url);

  if (listing === undefined || html === undefined || listing.pages <= 1) continue;

  const offered = listingFacets(listing.facets).length;

  const shown = ['listing-options-trigger', 'facet-options-trigger'].some((slot) =>
    html.includes(`data-slot="${slot}"`),
  );

  check(
    shown === offered > 0,
    `${item.url}: options shown ${String(shown)} for ${String(offered)} facet(s) its posts carry`,
  );
}

const subcategories = findBlogFolderByUrl('/blog/empire')?.subfolders.length ?? 0;
const sectionPages = Math.ceil(subcategories / perSection);

check(sectionPages > 1, '/blog/empire: a single page of subcategories, its pagination untested');
check(
  sectionsOf('/blog/empire') === perSection && (htmlOf('/blog/empire') ?? '').includes('href="/blog/empire/page/2"'),
  '/blog/empire: not a page of subcategories with a link to page 2',
);
check(
  sectionsOf(`/blog/empire/page/${String(sectionPages)}`) === subcategories - (sectionPages - 1) * perSection,
  '/blog/empire: the last page does not hold the remaining subcategories',
);
check(htmlOf(`/blog/empire/page/${String(sectionPages + 1)}`) === undefined, '/blog/empire: a page too many');
// A further page's breadcrumb: its first page's, the folder its current step, without a number of its own.
check(
  /href="\/blog"[^>]*>Blog<\/a>.*aria-current="page"[^>]*>L’Empire</s.test(htmlOf('/blog/empire/page/2') ?? '') &&
    !/data-slot="breadcrumb".*?>Page 2</s.test(htmlOf('/blog/empire/page/2') ?? ''),
  '/blog/empire/page/2: not the breadcrumb of its first page',
);

/** Every page of a folder page, its further pages included (`…/page/N`), as one text. */
const allPagesOf = (url: string): string =>
  Array.from({ length: findBlogFolderByUrl(url)?.pages ?? 1 }, (_, index) =>
    htmlOf(index === 0 ? url : `${url}/page/${String(index + 1)}`),
  ).join('');

const blogHome = allPagesOf('/blog');

// Images: every one served, and none twice within a category, its posts' covers and bodies alike (a post and its
// translation share theirs); the categories' own images all differ.
suite.group('Images', 'Image availability and reuse');
const blogDir = join(import.meta.dirname, '..', 'content', 'blog');

/** A post's path under the blog, from its file, with forward slashes whatever the system (`/academy/linting/x`). */
const postPathOf = (file: string): string =>
  `/${relative(blogDir, file)
    .split(sep)
    .join('/')
    .replace(/\.mdx$/, '')}`;

const imagesOf = (file: string): string[] =>
  [...readFileSync(file, 'utf8').matchAll(/^featuredPictureUrl: '?([^'\n]+)'?$|\]\((\/covers\/[^)]+)\)/gm)].map(
    (match) => match[1] ?? match[2] ?? '',
  );

const frenchFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? entry.name === 'en'
        ? []
        : frenchFiles(join(dir, entry.name))
      : entry.name.endsWith('.mdx')
        ? [join(dir, entry.name)]
        : [],
  );

for (const category of readdirSync(blogDir)) {
  // The great registry excepted: generated for its volume (`registry.ts`), its posts outnumber the covers.
  const images = frenchFiles(join(blogDir, category))
    .filter((file) => !file.includes(join('empire', 'registry')))
    .flatMap(imagesOf);

  check(images.length > 0, `${category}: no image`);
  check(new Set(images).size === images.length, `${category}: an image shown twice`);

  for (const image of images)
    check(existsSync(join(import.meta.dirname, '..', 'public', image)), `${category}: ${image} is not served`);
}

const categoryImages = (findBlogFolderByUrl('/blog')?.subfolders ?? []).map((subfolder) => subfolder.image);

check(
  categoryImages.every((image) => image !== undefined) && new Set(categoryImages).size === categoryImages.length,
  '/blog: a category without an image of its own',
);

check(blogHome.includes('href="/blog/empire"') && blogHome.includes('data-folder="root"'), '/blog: no category');

// "See the n posts" only leads to a list of posts: a category's section links its page by its heading alone.
suite.group('Navigation', 'Links to category and documentation pages');

const moreOf = (url: string): string[] =>
  [...(htmlOf(url) ?? '').matchAll(/data-slot="folder-more"[^>]*>([^<]*)</g)].map((m) => m[1] ?? '');

check(moreOf('/en/blog').length === 0, '/en/blog: a category has a "see more" link');
// Documentation is a link, not a menu, and its page lists its pages.
const docs = htmlOf('/docs') ?? '';

check(
  /data-slot="navbar-link"[^>]*href="\/docs"|href="\/docs"[^>]*data-slot="navbar-link"/.test(docs) &&
    !/data-slot="navbar-trigger"[^>]*>Documentation</.test(docs),
  '/docs: Documentation is not a plain navbar link',
);
check(/data-slot="folder-list".*href="\/docs\/installation"/s.test(docs), '/docs: the page does not list its pages');

// The blog's own pages list its categories, a page at a time, with their descriptions, as previews linking their pages, and no post.
suite.group('Listings', 'Blog category previews');

for (const [url, description] of [
  ['/blog', 'Les décrets et les chroniques de l’Empire d’Igoristan, gravés puis versionnés.'],
  ['/en/blog', 'The decrees and chronicles of the Empire of Igoristan, carved, then versioned.'],
] as const) {
  const html = allPagesOf(url);
  // Its previews are its categories (their own pages, two segments under the blog), never a post.
  const links = hrefsOf(html, 'entry-card-link');
  const categories = links.every((link) => /^(\/en)?\/blog\/[^/]+$/.test(link));

  check(html.includes(description) && links.length > 0 && categories, `${url}: not its categories only`);
}

check(
  moreOf('/en/blog/empire').length > 0 && moreOf('/en/blog/empire').every((text) => /^See the \d+ posts$/.test(text)),
  "/en/blog/empire: a subcategory's link does not count its posts",
);

const crumbs =
  (htmlOf('/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors') ?? '').match(
    /data-slot="breadcrumb-list".*?<\/ol>/s,
  )?.[0] ?? '';

for (const href of ['/', '/blog', '/blog/empire', '/blog/empire/decrees'])
  check(
    crumbs.includes(`href="${href}"`),
    `/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors: breadcrumb step ${href} is not a link`,
  );

check(
  !crumbs.includes('data-slot="breadcrumb-text"'),
  '/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors: a breadcrumb step without a link',
);

// Every post and documentation page prerenders a table of contents matching its h2 to h4 ids in order.
// These headings also link to themselves.
suite.group('Content', 'Table of contents and heading anchors');

for (const item of mountedUrls.filter(
  (entry) => entry.kind === 'entry' && (entry.collection === 'blog' || entry.key.startsWith('docs/')),
)) {
  const html = htmlOf(item.url) ?? '';
  const toc = html.match(/<nav[^>]*data-slot="toc".*?<\/nav>/s)?.[0] ?? '';
  const body = html.match(/data-pagefind-body.*/s)?.[0] ?? '';

  const ids = [...body.matchAll(/<h[2-4]([^>]*)>/g)]
    .filter((m) => !/\bclass="[^"]*\bsr-only\b/.test(m[1] ?? '') && !/\bid="footnote-label"/.test(m[1] ?? ''))
    .flatMap((m) => {
      const id = /\bid="([^"]+)"/.exec(m[1] ?? '')?.[1];

      return id === undefined ? [] : [id];
    });

  const links = [...toc.matchAll(/href="#([^"]+)"/g)].map((m) => decodeURIComponent(m[1] ?? ''));

  check(
    links.length >= 2 && links.join() === ids.join(),
    `${item.url}: table of contents [${links.join()}] ≠ headings [${ids.join()}]`,
  );
  check(
    ids.every((id) => body.includes(`href="#${id}"`)),
    `${item.url}: a heading does not link to itself`,
  );
}

// The headings' outline, on every page: a single h1, and never a level skipped on the way down (a card's title right
// under the page's is an h2, under a section's heading an h3).
suite.group('Accessibility', 'Semantic heading order');

for (const item of mountedUrls) {
  const html = htmlOf(item.url);

  if (html === undefined) continue;

  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  const skips = levels.some((level, index) => level > (index === 0 ? 1 : (levels[index - 1] ?? 0) + 1));

  check(
    levels.filter((level) => level === 1).length === 1 && !skips,
    `${item.url}: headings h${levels.join(', h')}, not one h1 then no level skipped`,
  );
}

// Authors' pages: one per author in every locale where they wrote a post, and nowhere else, a page per slice of
// their posts (`perPage`), each prerendered with its slice only (an author's page once held every post, megabytes);
// every card's author links their page in the card's locale.
suite.group('Content', 'Author and tag pages, and pagination');
const authorPages = mountedUrls.filter((item) => item.kind === 'term' && item.collection === 'authors');

for (const author of taxonomies.authors.terms) {
  for (const locale of locales) {
    const posts = blogIndex.filter(
      (item) => item.locale === locale && !item.reserved && item.terms.authors.includes(author),
    );

    const pages = authorPages
      .filter((item) => item.key === author && item.locale === locale)
      .flatMap((item) => findAuthorsTermByUrl(item.url) ?? [])
      .sort((a, b) => a.page - b.page);

    const perPage = pages[0]?.perPage ?? posts.length;

    check(pages.length > 0 === posts.length > 0, `${locale} ${author}: an author page iff they wrote a post`);

    if (pages.length === 0) continue;

    check(
      pages.length === Math.ceil(posts.length / perPage) && pages.every((page, index) => page.page === index + 1),
      `${locale} ${author}: ${String(pages.length)} pages for ${String(posts.length)} posts, ${String(perPage)} a page`,
    );
    check(pages[0]?.url === pages[0]?.first, `${locale} ${author}: the first page is not at the author's URL`);

    for (const page of pages) {
      const html = htmlOf(page.url) ?? '';

      check(html !== '', `${page.url}: not prerendered`);
      // On their own page, the author is a plain name on the cards: no link to the page itself, no preview.
      check(
        !hrefsOf(html, 'entry-card-author').includes(page.first) &&
          /<span data-slot="entry-card-author"(?![^>]*tabindex)/.test(html),
        `${page.url}: the author is still a link or a preview on their own page`,
      );
      // The listing says how many posts it holds, every page of it, not its slice's.
      const total = html.match(/data-slot="listing-total"[^>]*>([^<]+)</)?.[1] ?? '';

      check(
        total.startsWith(`${String(posts.length)} `),
        `${page.url}: the listing says "${total}", not ${String(posts.length)} posts`,
      );
      // The page lists its own slice of posts and no other.
      const slice = page.entries.slice((page.page - 1) * perPage, page.page * perPage).map((entry) => entry.item.url);
      const listed = hrefsOf(html, 'entry-card-link');

      check(
        listed.length === slice.length && listed.every((url) => slice.includes(url)),
        `${page.url}: lists [${listed.join()}], not its slice of the author's posts`,
      );
    }
  }
}

// A page per tag a post carries, in its locale, its posts shared out between its pages.
for (const tag of taxonomies.tags.terms) {
  for (const locale of locales) {
    const posts = blogIndex.filter((item) => item.locale === locale && !item.reserved && item.terms.tags.includes(tag));

    const pages = mountedUrls.filter(
      (item) => item.collection === 'tags' && item.key === tag && item.locale === locale,
    );

    const listed = pages.flatMap((item) => hrefsOf(htmlOf(item.url) ?? '', 'entry-card-link'));
    const perPage = findTagsTermByUrl(pages[0]?.url ?? '')?.perPage ?? posts.length;

    check(
      pages.length === (posts.length === 0 ? 0 : Math.ceil(posts.length / perPage)),
      `${locale} ${tag}: ${String(pages.length)} pages for ${String(posts.length)} posts`,
    );
    check(
      listed.length === posts.length && posts.every((post) => listed.includes(post.url)),
      `${locale} ${tag}: its pages do not list each of its posts once`,
    );
  }
}

check(authorPages.length >= 3, `authors: only ${String(authorPages.length)} pages`);

for (const item of mountedUrls.filter((entry) => entry.kind === 'folder' || entry.kind === 'term')) {
  for (const link of hrefsOf(htmlOf(item.url) ?? '', 'entry-card-author')) {
    const target = authorPages.find((page) => page.url === link);

    check(target?.locale === item.locale, `${item.url}: an author links ${link}, not their page here`);
  }
}

// A section's page lists its pages, and the blog its categories, as post previews: an image and a description each;
// every folder page carries its image in its Open Graph metadata.
suite.group('Content', 'Folder previews and Open Graph images');

for (const [url, count] of [
  // First batch prerendered; the remaining cards live in static JSON batches (`section-batches`).
  ['/docs', 4],
  ['/en/docs', 4],
  // A page of categories, as `perPage.root` sets it.
  ['/blog', Math.min(sizeOf('/blog'), findBlogFolderByUrl('/blog')?.subfolders.length ?? 0)],
  ['/en/blog', Math.min(sizeOf('/en/blog'), findBlogFolderByUrl('/en/blog')?.subfolders.length ?? 0)],
] as const) {
  const cards = [...(htmlOf(url) ?? '').matchAll(/<article data-slot="entry-card".*?<\/article>/gs)].map((m) => m[0]);

  check(cards.length === count, `${url}: lists ${String(cards.length)} previews, expected ${String(count)}`);
  check(
    cards.every(
      (card) => card.includes('data-slot="entry-card-image"') && card.includes('data-slot="entry-card-description"'),
    ),
    `${url}: a preview without its image or its description`,
  );
}

for (const item of mountedUrls.filter((entry) => entry.kind === 'folder')) {
  check(
    /<meta property="og:image" content="[^"]+"/.test(htmlOf(item.url) ?? ''),
    `${item.url}: a folder page without an Open Graph image`,
  );
}

check(
  (htmlOf('/blog/empire') ?? '').includes(findBlogFolderByUrl('/blog/empire')?.image ?? '/nothing'),
  '/blog/empire: not the image declared for its folder',
);

// The MDX registry: every primitive of every body goes through it (its `data-slot`), none left as is.
suite.group('MDX', 'Rendered primitives and post attribution');
let primitives = 0;

for (const item of mountedUrls.filter((entry) => entry.kind === 'entry')) {
  // The body only: up to the section's list of pages, a post's footer or the end of the main content, rendered
  // by the app.
  const body =
    ((htmlOf(item.url) ?? '').match(/<div data-slot="mdx">.*/s)?.[0] ?? '').split(
      /<ul data-slot="folder-list"|<footer data-slot="post-footer"|<\/main>/,
    )[0] ?? '';

  check(body !== '', `${item.url}: no MDX body`);
  primitives += [...body.matchAll(/<(?:h[1-6]|p|a|ul|ol|li|blockquote|table|tr|th|td|hr)\b[^>]*data-slot="mdx-/g)]
    .length;

  // A table is the registry's own wrapper's child (`mdx-table`, which scrolls it): bare there, by design.
  const bare = body
    .replaceAll(/(<div data-slot="mdx-table"[^>]*>)<table\b[^>]*>/g, '$1')
    .match(/<(h[1-6]|p|ul|ol|li|blockquote|table|hr)(?=[\s>])(?![^>]*data-slot=)[^>]*>/);

  check(bare === null, `${item.url}: a bare <${bare?.[1] ?? ''}> in the body, outside the MDX registry`);
}

check(primitives > 100, `MDX registry: only ${String(primitives)} primitives found`);

// A post ends with its date, its tags and its authors, each author linking their page in the post's locale.
for (const post of blogIndex.filter((item) => !item.reserved)) {
  const footer = (htmlOf(post.url) ?? '').match(/<footer data-slot="post-footer">.*?<\/footer>/s)?.[0] ?? '';

  check(
    /<time data-slot="entry-card-date" dateTime="[^"]+">[^<]+<\/time>/.test(footer),
    `${post.url}: its footer shows no date`,
  );
  const tags = [...footer.matchAll(/data-tag="([^"]+)"/g)].map((m) => m[1] ?? '');

  check(tags.join() === post.terms.tags.join(), `${post.url}: its footer shows tags [${tags.join()}]`);
  const links = hrefsOf(footer, 'entry-card-author');

  const expected = post.terms.authors.map(
    (author) => authorPages.find((page) => page.key === author && page.locale === post.locale)?.url ?? '?',
  );

  check(links.join() === expected.join(), `${post.url}: its footer links authors [${links.join()}]`);
}

// Image zoom: the content's images are prerendered as plain images (the button only arrives on a
// desktop, once hydrated); precondition: the posts hold some.
suite.group('Images', 'Prerendered content images');
let images = 0;

for (const item of mountedUrls.filter((entry) => entry.kind === 'entry')) {
  const body = (htmlOf(item.url) ?? '').match(/data-pagefind-body.*/s)?.[0] ?? '';

  images += [...body.matchAll(/<img[^>]*data-slot="image-zoom-image"/g)].length;
  check(!body.includes('data-slot="image-zoom-trigger"'), `${item.url}: an image prerendered as a zoom button`);
}

check(images >= 4, `image zoom: only ${String(images)} content images found`);

// Code blocks: every prerendered block is highlighted by Shiki with both themes' variables
// and wrapped with its copy button; precondition: the posts hold some (a vacuous pass is impossible).
// `LazyCodeBlock` streams a static `<Suspense>` fallback without the button first and its resolved `<CodeBlock>`
// (with `data-slot="code-block-copy"`) in the matching `<div hidden id="S:…">` chunk; strip the fallback shell so
// every resolved block is verified without crossing element boundaries.
suite.group('MDX', 'Code highlighting and copy controls');
let blocks = 0;

for (const item of mountedUrls.filter((entry) => entry.kind === 'entry')) {
  const html = htmlOf(item.url) ?? '';

  const resolved = html.replaceAll(
    /<!--\$\?--><template id="B:[0-9a-f]+"><\/template><div data-slot="code-block"><pre[\s\S]*?<\/pre><\/div><!--\/\$-->/g,
    '',
  );

  for (const block of resolved.matchAll(/<div data-slot="code-block">(<pre\b.*?<\/pre>)(.*?)<\/div>/gs)) {
    blocks += 1;
    const [, pre = '', rest = ''] = block;

    check(/<pre[^>]*class="shiki/.test(pre), `${item.url}: a code block is not highlighted`);
    check(pre.includes('--shiki-light:') && pre.includes('--shiki-dark:'), `${item.url}: a code block lacks a theme`);
    check(rest.includes('data-slot="code-block-copy"'), `${item.url}: a code block has no copy button`);
  }

  check(!/<pre(?![^>]*data-slot="code-block-pre")/.test(html), `${item.url}: a code block without CodeBlock`);
}

check(blocks >= 4, `code blocks: only ${String(blocks)} found in the posts`);

// Local search: one Pagefind bundle per locale, holding exactly its mounted, searchable entries.
suite.group('Search', 'Pagefind bundles and indexed entries');
const bundles = join(import.meta.dirname, '..', 'public', 'pagefind');

for (const locale of ['fr', 'en']) {
  const entryFile = join(bundles, locale, 'pagefind-entry.json');

  if (!existsSync(entryFile)) {
    check(false, `search: no bundle for ${locale} (run figatellultimate search)`);
    continue;
  }

  const languages = objectAt(JSON.parse(readFileSync(entryFile, 'utf8')), 'languages');
  const pages: unknown = objectAt(languages, locale)['page_count'];
  const expected = mountedUrls.filter((item) => item.searchable && item.locale === locale).length;

  check(Object.keys(languages).join() === locale, `search: the ${locale} bundle holds other languages`);
  check(pages === expected, `search: the ${locale} bundle has ${String(pages)} pages, expected ${String(expected)}`);
}

check(
  mountedUrls.some((item) => item.collection === 'landingPages' && !item.searchable),
  'search: landing pages should not be searchable',
);

// Search acceptance: the bundles searched like a browser would (Pagefind's own `pagefind.js`, figatellultimate's client),
// `fetch` reading the bundle's `file:` URLs. Each locale finds its own entries only, with its stemming; landing pages
// are not searchable; the collection filter applies.
suite.group('Search', 'Search queries, stemming and collection filters');
const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);

  if (!url.startsWith('file:')) return realFetch(input, init);

  return new Response(await readFile(fileURLToPath(url.split('?')[0] ?? url)));
};

const searchers = Object.fromEntries(
  ['fr', 'en'].map((locale) => [
    locale,
    createSearch({
      collections: ['pages', 'blog'],
      locale,
      base: pathToFileURL(bundles).href,
      throttle: 0,
      load: (url) => import(url),
    }),
  ]),
);

const found = async (locale: string, term: string, collections?: readonly ('pages' | 'blog')[]): Promise<string[]> => {
  const page = await searchers[locale]?.query(term, { collections });

  if (page?.status !== 'done') return [`(${page?.status ?? 'superseded'})`];

  return page.results.map((result) => result.url).sort();
};

const expectations: readonly [string, string, readonly string[], (readonly ('pages' | 'blog')[])?][] = [
  ['fr', 'dimanches cliquez', ['/']],
  ['en', 'dimanches cliquez', []],
  // Two words keep each query unique even with Pagefind’s shorter prefix fallback.
  ['en', 'doubts weekends', ['/en']],
  ['fr', 'doubts weekends', []],
  ['fr', 'délimiter', ['/docs/search']],
  ['en', 'attached', ['/en/docs/search']],
];

for (const [locale, term, expected, collections] of expectations) {
  const urls = await found(locale, term, collections);

  check(
    urls.join() === expected.join(),
    `search: "${term}" in ${locale}${collections === undefined ? '' : ` (${collections.join()})`} found [${urls.join(', ')}], expected [${expected.join(', ')}]`,
  );
}

// What a reader of the documentation types leads to the page answering it, the first result.
suite.group('Search', 'Documentation pages ranked first');

const answers: readonly [string, string, string][] = [
  ['fr', 'installation', '/docs/installation'],
  ['fr', 'tailwind', '/docs/tailwind'],
  ['fr', 'facettes', '/docs/faceted-collections'],
  ['fr', 'noindex', '/docs/seo'],
  ['fr', 'désindexation', '/docs/seo'],
  ['fr', 'palette sombre', '/docs/interface'],
  ['en', 'installation', '/en/docs/installation'],
  ['en', 'facets', '/en/docs/faceted-collections'],
  ['en', 'noindex', '/en/docs/seo'],
  ['en', 'deindexing', '/en/docs/seo'],
];

for (const [locale, term, expected] of answers) {
  const page = await searchers[locale]?.query(term);
  const first = page?.status === 'done' ? page.results[0]?.url : undefined;

  check(first === expected, `search: "${term}" in ${locale} leads to ${first ?? 'nothing'} first, not ${expected}`);
}

suite.group('Search', 'Search queries, stemming and collection filters');

// The archive's list out of the index: a word of one post's title alone (`transhumance`) finds that post, never the
// archive that lists every title; a single result, so that the archive could not hide beyond the first batch.
for (const [locale, archive] of [
  ['fr', '/archive'],
  ['en', '/en/archive'],
] as const) {
  const urls = await found(locale, 'transhumance');

  check(urls.length === 1 && !urls.includes(archive), `search: "transhumance" in ${locale} found [${urls.join(', ')}]`);
}

// The collection filter: the blog's Igoristan in the blog only, none of it among the pages.
suite.group('Search', 'Collection filters and search metadata');
{
  const inBlog = await found('fr', 'igoristan', ['blog']);

  check(
    inBlog.length > 3 && inBlog.every((url) => url.startsWith('/blog/')),
    `search: "igoristan" in the blog [${inBlog.join(', ')}]`,
  );
  check((await found('fr', 'igoristan', ['pages'])).length === 0, 'search: "igoristan" found among the pages');
}

// Landing pages are not searchable: their own words never lead to them (other pages may still match by prefix).
for (const [locale, term] of [
  ['fr', 'figée'],
  ['en', 'frozen'],
] as const)
  check(
    !(await found(locale, term)).some((url) => url.includes('/lp/')),
    `search: "${term}" in ${locale} leads to a landing page`,
  );

// Each result carries its page's breadcrumb (Pagefind metadata): without the home nor the page itself.
for (const [locale, term, url, trail] of [
  ['fr', 'délimiter', '/docs/search', 'Documentation'],
  ['en', 'attached', '/en/docs/search', 'Documentation'],
] as const) {
  const page = await searchers[locale]?.query(term);
  const result = page?.status === 'done' ? page.results.find((item) => item.url === url) : undefined;

  check(result?.meta['breadcrumb'] === trail, `search: ${url} has the trail "${result?.meta['breadcrumb'] ?? ''}"`);
}

// Sorted search: every result of "igoristan", loaded to the last, in the order each sort promises.
suite.group('Search', 'Sorting and dates on search results');

const everything = async (sort: SearchSort): Promise<readonly SearchResult<'pages' | 'blog'>[]> => {
  let page = await searchers['fr']?.query('igoristan', { sort });

  while (page?.more !== undefined) page = await page.more();

  return page?.status === 'done' ? page.results : [];
};

const plain = (title: string): string =>
  title
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const isOrdered = (values: readonly string[], order: 'asc' | 'desc'): boolean =>
  values.every(
    (value, index) => index === 0 || (order === 'asc' ? values[index - 1]! <= value : values[index - 1]! >= value),
  );

const titlesAsc = (await everything('title-asc')).map((result) => plain(result.title));

check(titlesAsc.length > 3 && isOrdered(titlesAsc, 'asc'), `search: A → Z not in order [${titlesAsc.join(' | ')}]`);
check(
  isOrdered(
    (await everything('title-desc')).map((result) => plain(result.title)),
    'desc',
  ),
  'search: Z → A not in order',
);

const dates = new Map(
  await Promise.all(blogIndex.map(async (item) => [item.url, String((await item.load()).data.date)] as const)),
);

const dated = (results: readonly SearchResult<'pages' | 'blog'>[]): string[] =>
  results.map((result) => dates.get(result.url) ?? '');

const newest = dated(await everything('date-desc'));

check(
  isOrdered(
    newest.filter((date) => date !== ''),
    'desc',
  ),
  `search: newest first not in order [${newest.join(', ')}]`,
);

// Each result carries its date: a post's publication date, none for a page.
for (const result of await everything('date-desc'))
  check(result.date === dates.get(result.url), `search: ${result.url} has the date ${String(result.date)}`);

// Undated results (pages) come after every dated one, both ways.
for (const order of [newest, dated(await everything('date-asc'))])
  check(
    order.indexOf('') === -1 || order.slice(order.indexOf('')).every((date) => date === ''),
    'search: an undated result before a dated one',
  );

globalThis.fetch = realFetch;

// SEO: structured data on every page, the blog's feed per locale, robots.txt, dated sitemap
// entries, and a `noindex` page mounted but kept from crawlers.
suite.group('Metadata', 'Sitemap exclusions, structured data, feeds and robots');

/** Every JSON-LD object of a page, parsed: a page's data must be valid JSON. */
const structuredDataOf = (html: string): Readonly<Record<string, unknown>>[] =>
  [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].flatMap((match) => {
    const parsed: unknown = JSON.parse(match[1] ?? 'null');

    return (Array.isArray(parsed) ? parsed : [parsed]).filter(isRecord);
  });

for (const item of mountedUrls) {
  const html = htmlOf(item.url) ?? '';
  const types = structuredDataOf(html).map((data) => data['@type']);

  const expected =
    item.kind === 'term'
      ? // An author described as a person, a series as a series of works, a tag as a collection.
        [item.collection === 'series' ? 'CreativeWorkSeries' : item.collection === 'tags' ? 'CollectionPage' : 'Person']
      : item.kind === 'folder'
        ? ['BreadcrumbList']
        : item.collection === 'blog'
          ? ['BlogPosting', 'BreadcrumbList']
          : ['WebPage', 'BreadcrumbList'];

  check(
    types.join() === expected.join(),
    `${item.url}: structured data [${types.join(', ')}], expected [${expected.join(', ')}]`,
  );
}

const posting =
  structuredDataOf(htmlOf('/en/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors') ?? '')[0] ?? {};

check(posting['headline'] === 'Imperial decree on the banning of CORS errors', 'BlogPosting: no headline');
check(
  posting['datePublished'] === '2024-01-08' && posting['dateModified'] === '2024-01-28',
  'BlogPosting: wrong dates',
);
check(
  JSON.stringify(posting['author']) ===
    JSON.stringify([
      { '@type': 'Person', name: 'Igor', url: absolute('/en/authors/igor') },
      { '@type': 'Person', name: 'Napoléon', url: absolute('/en/authors/napoleon') },
    ]),
  `BlogPosting: wrong authors ${JSON.stringify(posting['author'])}`,
);
// The messages are precompiled (`i18n/precompile.ts`): no client chunk ships the ICU parser, whose error kinds are
// strings in its code.
suite.group('Payload', 'Client bundles omit message and content registries');
const chunks = join(import.meta.dirname, '..', '.next', 'static', 'chunks');

const parsing = readdirSync(chunks).filter(
  (name) => name.endsWith('.js') && readFileSync(join(chunks, name), 'utf8').includes('EXPECT_ARGUMENT_CLOSING_BRACE'),
);

check(parsing.length === 0, `the ICU parser is shipped to the browser: ${parsing.join(', ')}`);

// No client component imports next-intl (`i18n/precompiled.ts`): no chunk ships use-intl's runtime (its error codes are
// strings in its code), and no page carries the catalog of messages.
const intl = readdirSync(chunks).filter(
  (name) => name.endsWith('.js') && readFileSync(join(chunks, name), 'utf8').includes('MISSING_MESSAGE'),
);

check(intl.length === 0, `use-intl's runtime is shipped to the browser: ${intl.join(', ')}`);

// The lists load apart (`#kit/lists` of the kit): a list's page announces its script, so that it arrives with the others,
// and a page served by the same route without showing the list never loads it.
for (const [slot, shown, others] of [
  [
    'facet-options-trigger',
    ['/blog', '/blog/empire/decrees', '/authors/igor'],
    ['/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors'],
  ],
  ['archive-toggle', ['/archive'], ['/', '/docs/cli']],
] as const) {
  const scripts = readdirSync(chunks).filter(
    (name) => name.endsWith('.js') && readFileSync(join(chunks, name), 'utf8').includes(`"${slot}"`),
  );

  const loads = (url: string): boolean => scripts.some((name) => (htmlOf(url) ?? '').includes(`/chunks/${name}"`));

  check(scripts.length > 0, `no client script holds the list's ${slot}`);

  for (const url of shown) check(loads(url), `${url}: the script of its list (${slot}) is not announced in the page`);

  for (const url of others) check(!loads(url), `${url}: loads the script of a list it does not show (${slot})`);
}

// No client component imports `#figatellultimate/urls` or a generated content index: no client chunk ships the site's
// URL map or content slugs.
const leakedIndex = readdirSync(chunks).filter(
  (name) =>
    name.endsWith('.js') &&
    readFileSync(join(chunks, name), 'utf8').includes('imperial-decree-on-banning-of-cors-errors'),
);

check(leakedIndex.length === 0, `a generated content index is shipped to the browser: ${leakedIndex.join(', ')}`);

for (const url of ['/docs/cli', '/en/blog/empire/chronicles', '/'])
  check(
    // A missing page fails too.
    !(htmlOf(url) ?? String.raw`\"messages\":`).includes(String.raw`\"messages\":`),
    `${url}: the messages are serialized in the page`,
  );

// The default layout and palette load by default via `:not([data-site-theme])` and `:not([data-site-palette])` until
// the visitor's choice (`lib/site-themes.ts`); `<html>` must hardcode neither, otherwise switching locales re-renders
// `[locale]/layout.tsx` and resets the visitor's appearance. The appearance button sits in the header, not in the
// footer.
suite.group('Appearance', 'Theme, palette and appearance controls');

for (const url of ['/', '/en/docs/cli']) {
  const html = htmlOf(url) ?? '';

  check(
    !/<html[^>]*data-site-(theme|palette)=/.test(html),
    `${url}: <html> must not hardcode data-site-theme nor data-site-palette (would reset them on locale switch)`,
  );
  check(html.includes('data-slot="appearance-trigger"'), `${url}: no appearance button in the header`);
  check(!html.includes('data-slot="site-theme"'), `${url}: the footer still has the former theme picker`);
  check(html.includes('/themes/'), `${url}: siteAppearanceScript missing the lazy stylesheets' prefix`);
  check(html.includes('/palettes/bavella.css'), `${url}: siteAppearanceScript missing custom bavella palette`);
}

const noindex = mountedUrls.filter((item) => !item.indexed);
const noindexUrls = noindex.map((item) => item.url);

// Demo blog (posts, folders, authors, tags, series), archive and launch-v1 are noindex; documentation and home stay indexed.
check(noindexUrls.includes('/lp/launch-v1') && noindexUrls.includes('/en/lp/launch-v1'), 'noindex: missing launch-v1');
check(noindexUrls.includes('/archive') && noindexUrls.includes('/en/archive'), 'noindex: missing archive');
check(
  mountedUrls
    .filter((item) => ['blog', 'authors', 'tags', 'series'].includes(item.collection))
    .every((item) => !item.indexed),
  'noindex: every blog, author, tag and series URL must be noindex',
);

const docsAndHome = mountedUrls.filter((item) => item.collection === 'pages' && item.key !== 'archive');

check(
  docsAndHome.length > 0 && docsAndHome.every((item) => item.indexed),
  'indexed: every doc and home page must stay indexed',
);

for (const item of docsAndHome) {
  check(
    !htmlOf(item.url)?.includes('<meta name="robots" content="noindex"'),
    `${item.url}: documentation/home must never emit noindex`,
  );
  check(sitemap.includes(`<loc>${absolute(item.url)}</loc>`), `sitemap: missing indexed page ${item.url}`);
}

for (const url of noindexUrls) {
  check(htmlOf(url)?.includes('<meta name="robots" content="noindex"/>') === true, `${url}: no robots meta`);
  check(!sitemap.includes(`<loc>${absolute(url)}</loc>`), `sitemap: lists ${url}, which is noindex`);
}

check(
  mountedUrls.find((item) => item.url === '/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors')
    ?.modified === '2024-01-28',
  'seo: the updated post keeps its modification date',
);

// The feeds, run at each request: read as a feed reader does. An author's, the one their page announces, holds their
// posts only.
const feedPath = (locale: string, query = '', type = 'xml'): string =>
  `${locale === 'fr' ? '' : `/${locale}`}/feed.${type}${query}`;

const BY_AUTHOR = '?authors=igor';
const OF_SERIES = '?series=type-discipline';
const GONE = '?authors=nobody';

const served = await serve(
  [
    ...locales.flatMap((locale) => [
      ...['', BY_AUTHOR, OF_SERIES, GONE].map((query) => feedPath(locale, query)),
      feedPath(locale, '', 'json'),
    ]),
    ...redirects.map(({ from }) => from),
  ],
  3197,
);

// The old address of a renamed article leads to the page it has today, in one hop.
check(redirects.length > 0, 'redirects: none to check');

for (const { from, to } of redirects) {
  const answer = served.get(from);

  check(
    answer?.status === 308 && answer.location === to && mountedUrls.some(({ url }) => url === to),
    `redirect ${from}: answers ${String(answer?.status)} to ${String(answer?.location)}, not ${to}`,
  );
}

for (const locale of locales) {
  const own = blogIndex.filter(
    (item) => item.locale === locale && !item.reserved && item.terms.authors.includes('igor'),
  );

  const byAuthor = served.get(feedPath(locale, BY_AUTHOR))?.body ?? '';
  const authored = [...byAuthor.matchAll(/<item><title>[^<]*<\/title><link>([^<]*)<\/link>/g)].map((match) => match[1]);

  check(
    authored.length === Math.min(20, own.length) &&
      authored.every((link) => own.some((item) => absolute(item.url) === link)),
    `feed ${locale}: ${BY_AUTHOR} does not hold that author's posts`,
  );
  check(served.get(feedPath(locale, GONE))?.status === 404, `feed ${locale}: ${GONE} is not a 404`);

  // A reader given the page's address follows the first feed it announces: theirs, before the site's.
  const announced = [
    ...(htmlOf(`${locale === 'fr' ? '' : `/${locale}`}/authors/igor`) ?? '').matchAll(
      /<link rel="alternate" type="application\/rss\+xml"[^>]*href="([^"]*)"/g,
    ),
  ].map((match) => match[1]);

  check(
    announced.join(' ') === `${absolute(feedPath(locale, BY_AUTHOR))} ${absolute(feedPath(locale))}`,
    `feed ${locale}: the author's page announces ${announced.join(', ')}, not their feed, then the site's`,
  );

  const ofSeries = served.get(feedPath(locale, OF_SERIES))?.body ?? '';
  const seriesPage = absolute(`${locale === 'fr' ? '' : `/${locale}`}/series/type-discipline`);

  check(ofSeries.includes(`<link>${seriesPage}</link>`), `feed ${locale}: ${OF_SERIES} does not lead to its page`);

  const feed = served.get(feedPath(locale))?.body ?? '';
  const links = [...feed.matchAll(/<item><title>[^<]*<\/title><link>([^<]*)<\/link>/g)].map((match) => match[1]);
  const posts = blogIndex.filter((item) => item.locale === locale && !item.reserved);

  check(links.length === Math.min(20, posts.length), `feed ${locale}: ${String(links.length)} items`);
  check(new Set(links).size === links.length, `feed ${locale}: an item twice`);
  const dates = [...feed.matchAll(/<pubDate>([^<]*)<\/pubDate>/g)].map((match) => Date.parse(match[1] ?? ''));

  check(
    dates.every((date, index) => index === 0 || (dates[index - 1] ?? 0) >= date),
    `feed ${locale}: not newest first`,
  );
  check(feed.includes(`<language>${locale}</language>`), `feed ${locale}: no language`);

  const jsonFeedRaw = served.get(feedPath(locale, '', 'json'))?.body ?? '';
  const jsonFeedParsed: unknown = jsonFeedRaw === '' ? undefined : JSON.parse(jsonFeedRaw);

  check(
    isRecord(jsonFeedParsed) &&
      jsonFeedParsed['version'] === 'https://jsonfeed.org/version/1.1' &&
      jsonFeedParsed['language'] === locale &&
      Array.isArray(jsonFeedParsed['items']) &&
      jsonFeedParsed['items'].length === links.length &&
      jsonFeedParsed['items'].every((item: unknown) => isRecord(item) && typeof item['content_text'] === 'string'),
    `feed.json ${locale}: missing, invalid version/language, item count mismatch, or an item without content`,
  );

  // Each item filed as the site files it: its tags, then its category and subcategory, then its series, every title
  // read from the app's messages.
  const messages = locale === 'fr' ? fr : en;
  const blogTitles: Readonly<Record<string, unknown>> = messages.content.blog;

  const titleAt = (path: readonly string[]): string | undefined => {
    const folder: unknown = path.reduce<unknown>((node, key) => (isRecord(node) ? node[key] : undefined), blogTitles);
    const own = isRecord(folder) ? folder['$'] : undefined;
    const title = isRecord(own) ? own['title'] : undefined;

    return typeof title === 'string' ? title : undefined;
  };

  const items = [...feed.matchAll(/<item><title>[^<]*<\/title><link>([^<]*)<\/link>.*?<\/item>/gs)];

  for (const [whole, link = ''] of items) {
    const url = link.slice(ORIGIN.length);
    const post = posts.find((item) => item.url === url);
    const { category = '', subcategory = '' } = post?.segments ?? {};

    const expected = [
      titleAt([category]),
      titleAt([category, subcategory]),
      ...(post?.terms.series ?? []).map((key) => messages.taxonomies.series[key].title),
    ];

    const filed = [...whole.matchAll(/<category>([^<]*)<\/category>/g)].map((match) => match[1] ?? '');

    check(
      expected.every((title) => title !== undefined) &&
        filed.slice(-expected.length).join('|') === expected.map((title) => xmlEscaped(title ?? '')).join('|'),
      `feed ${locale}: ${url} filed under ${filed.join(', ')}, not its category, subcategory and series`,
    );
  }
}

// What the site exposes to LLMs (llms.txt): exactly the documentation pages the configuration exposes, its own page
// left out by its frontmatter (`llmExclude`); per locale, an llms.txt after the proposal (its H1, its summary, its
// documentation's list), each link the served Markdown of an exposed page, and an llms-full.txt holding them all.
suite.group('Discovery', 'Localized llms.txt and Markdown links');
const exposed = mountedUrls.filter((item) => item.llms);
const readBody = (path: string): string => (existsSync(path) ? readFileSync(path, 'utf8') : '');

check(
  exposed.length > 0 && exposed.every((item) => item.collection === 'pages' && item.key.startsWith('docs/')),
  `llms: exposes ${exposed.map((item) => item.url).join(', ')}, not the documentation's pages`,
);
check(
  mountedUrls.some((item) => item.key === 'docs') && !exposed.some((item) => item.key === 'docs'),
  'llms: the documentation’s own page is exposed despite its llmExclude',
);

for (const locale of locales) {
  const llms = readBody(join(app, locale, 'llms.txt.body'));
  const full = readBody(join(app, locale, 'llms-full.txt.body'));
  const lines = llms.split('\n');
  const links = [...llms.matchAll(/^- \[[^\]]+\]\(([^)]+)\): \S/gm)].map((match) => match[1] ?? '');

  const expected = exposed
    .filter((item) => item.locale === locale)
    .map((item) => absolute(markdownUrlOf(item.url)))
    .sort();

  check(
    lines[0]?.startsWith('# ') === true && lines[2]?.startsWith('> ') === true && /^## \S/m.test(llms),
    `${locale}/llms.txt: not an H1, a summary, then a file list`,
  );
  check(
    [...links].sort().join() === expected.join(),
    `${locale}/llms.txt: links [${links.join()}] ≠ the exposed pages' Markdown [${expected.join()}]`,
  );

  for (const item of exposed.filter((page) => page.locale === locale)) {
    const markdown = readBody(join(app, locale, 'llms', ...segmentsOf(item.url, locale)) + '.body');

    check(markdown.startsWith('# '), `${markdownUrlOf(item.url)}: no Markdown served`);
    check(full.includes(`Source: ${absolute(markdownUrlOf(item.url))}`), `${locale}/llms-full.txt: no ${item.url}`);
  }
}

// `<llm-exclude>`: shown in the page without its tag, gone from the Markdown; an exposed page links its Markdown and
// its locale's llms.txt (the proposal's discovery), a page left out links neither.
suite.group('Discovery', 'Markdown content exclusions');
const installation = htmlOf('/docs/installation') ?? '';
const tailwind = htmlOf('/docs/tailwind') ?? '';
const tailwindMarkdown = readBody(join(app, 'fr', 'llms', 'docs', 'tailwind.body'));

check(
  !tailwind.includes('llm-exclude') && tailwind.includes('n’utilise que des utilitaires'),
  '/docs/tailwind: <llm-exclude> left in the page, or its content gone from it',
);
check(
  tailwindMarkdown.includes('## Installation') &&
    !tailwindMarkdown.includes('n’utilise que des utilitaires') &&
    !tailwindMarkdown.includes('llm-exclude'),
  '/docs/tailwind.md: what <llm-exclude> holds is exposed',
);
check(
  installation.includes('<link rel="alternate" type="text/markdown" href="/docs/installation.md"/>') &&
    installation.includes('<link rel="describedby" href="/llms.txt"/>') &&
    htmlOf('/en/docs/cli')?.includes('<link rel="describedby" href="/en/llms.txt"/>') === true,
  '/docs/installation, /en/docs/cli: no link to their Markdown or their llms.txt',
);
check(htmlOf('/docs')?.includes('text/markdown') === false, '/docs: links a Markdown version it leaves out');

// The page documenting the tag shows it, in code, never applies it: its Markdown keeps what follows its mentions.
for (const [locale, after] of [
  ['fr', '## Composants en Markdown'],
  ['en', '## Components in Markdown'],
] as const) {
  const documented = readBody(join(app, locale, 'llms', 'docs', 'llms.body'));

  check(
    documented.includes('<llm-exclude>') && documented.includes(after),
    `${locale}, /docs/llms.md: a tag in code applied, the page after it lost`,
  );
}

// What the site offers AI agents (ARD): one manifest at ARD's well-known path and AI Catalog's, the same document
// and media type, listing the agent skill with an identifier ARD's pattern accepts and a URL the site serves; the skill
// served as the repository holds it; every page pointing agents to the manifest (`rel="ard"`).
suite.group('Discovery', 'Agent manifest and skill');
const ard = readBody(join(app, '.well-known', 'ard.json.body'));
const catalog: unknown = ard === '' ? undefined : JSON.parse(ard);
const entries: unknown = typeof catalog === 'object' && catalog !== null ? Reflect.get(catalog, 'entries') : undefined;
const [entry]: readonly unknown[] = Array.isArray(entries) ? entries : [];

const field = (name: string): unknown =>
  typeof entry === 'object' && entry !== null ? Reflect.get(entry, name) : undefined;

const skillPath = join(import.meta.dirname, '..', 'public', 'skills', 'use-figatellultimate', 'SKILL.md');
const skillFile = existsSync(skillPath) ? readFileSync(skillPath, 'utf8') : '';

check(
  /^urn:air:[a-zA-Z0-9.-]+(:[a-zA-Z0-9._-]+)+$/.test(String(field('identifier'))) &&
    typeof field('displayName') === 'string' &&
    field('type') === 'application/agent-skills+md' &&
    field('url') === absolute('/skills/use-figatellultimate/SKILL.md'),
  `/.well-known/ard.json: not an ARD entry for the agent skill (${ard})`,
);
check(
  readBody(join(app, '.well-known', 'ai-catalog.json.body')) === ard,
  '/.well-known/ai-catalog.json: not the same manifest as ard.json',
);

for (const name of ['ard.json', 'ai-catalog.json'])
  check(
    readBody(join(app, '.well-known', `${name}.meta`)).includes('"content-type":"application/ai-catalog+json'),
    `/.well-known/${name}: not served as application/ai-catalog+json`,
  );

check(
  skillFile.startsWith('---\nname: use-figatellultimate\n'),
  '/skills/use-figatellultimate/SKILL.md: missing or invalid skill in public/',
);
check(
  htmlOf('/en/docs/cli')?.includes('<link rel="ard" href="/.well-known/ard.json"/>') === true,
  '/en/docs/cli: no link to the ARD manifest',
);

for (const page of ['/en', '/en/docs', '/en/docs/page/2', '/en/blog'])
  check(
    /<link rel="alternate" type="application\/rss\+xml"[^>]*href="([^"]*)"/.exec(htmlOf(page) ?? '')?.[1] ===
      absolute('/en/feed.xml'),
    `${page}: no link to its feed`,
  );

const robotsFile = join(app, 'robots.txt.body');
const robotsTxt = existsSync(robotsFile) ? readFileSync(robotsFile, 'utf8') : '';

check(robotsTxt.includes(`Sitemap: ${absolute('/sitemap.xml')}`), 'robots.txt: no sitemap');
check(robotsTxt.includes('Disallow: /_next/image\n'), 'robots.txt: crawlers may convert every picture');

// Sparkles: loaded on demand on desktops, so never in the prerendered HTML; the stylesheet shows them on
// listing pages only, which carry its markers (a folder or author page's `main`, a section's list of pages).
suite.group('Effects', 'Desktop effects outside prerendered HTML');

for (const item of mountedUrls)
  check(!(htmlOf(item.url) ?? '').includes('data-slot="sparkles"'), `${item.url}: sparkles prerendered`);

const listingMarker = /<main[^>]*data-(listing|folder)=|data-slot="folder-list"/;

for (const url of ['/blog', '/blog/empire', '/blog/empire/decrees', '/docs', '/authors/igor', '/en/blog'])
  check(listingMarker.test(htmlOf(url) ?? ''), `${url}: not marked as a listing, no sparkles`);

for (const url of ['/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors', '/docs/installation'])
  check(!listingMarker.test(htmlOf(url) ?? ''), `${url}: marked as a listing`);

// Authors' long bios: on their page under the short one where written (Napoléon has none in English), never a page.
suite.group('Content', 'Author bios and Markdown tables');

for (const url of ['/authors/igor', '/en/authors/igor', '/authors/napoleon'])
  check(htmlOf(url)?.includes('data-slot="author-bio"') === true, `${url}: no long bio`);

for (const url of mountedUrls.map((item) => item.url).filter((url) => url.startsWith('/en/authors/napoleon')))
  check(htmlOf(url)?.includes('data-slot="author-bio"') !== true, `${url}: a long bio that was never written`);

// Never a page of its own (the types already keep it out of `mountedUrls`): nothing built at its path.
for (const url of ['/igor', '/en/igor', '/napoleon']) check(htmlOf(url) === undefined, `${url}: a long bio has a page`);

// GitHub's Markdown: a table in the content is a real table (remark-gfm), styled as the theme's.
for (const url of ['/docs/faceted-collections', '/en/docs/cli'])
  check(/<div data-slot="mdx-table"[^>]*><table/.test(htmlOf(url) ?? ''), `${url}: a table left as text`);

// The documentation in its reading order (`order`), and each page linking the previous and next ones; its place in
// the section, and the section's other pages, in a box as a series' (open on the first page, closed on the next ones,
// linking the section), never in the pager.
suite.group('Content', 'Documentation order, pager and section box');
{
  const order = hrefsOf(htmlOf('/docs') ?? '', 'entry-card-link');

  check(
    order.slice(0, 4).join() === '/docs/overview,/docs/installation,/docs/existing-project,/docs/migration',
    `/docs: not in its reading order [${order.join(', ')}]`,
  );

  for (const [prefix, progress] of [
    ['', (total: number) => `Page 2 sur ${String(total)}`],
    ['/en', (total: number) => `Page 2 of ${String(total)}`],
  ] as const) {
    const first = htmlOf(`${prefix}/docs/overview`) ?? '';
    const url = `${prefix}/docs/installation`;
    const html = htmlOf(url) ?? '';
    const pager = html.match(/<nav[^>]*data-slot="pager".*?<\/nav>/s)?.[0] ?? '';

    check(
      first.includes('<details data-slot="series-details" open=""'),
      `${prefix}/docs/overview: the first page's section box should start open`,
    );

    check(
      new RegExp(`href="${prefix}/docs/overview"[^>]*rel="prev"|rel="prev"[^>]*href="${prefix}/docs/overview"`).test(
        pager,
      ) &&
        new RegExp(
          `href="${prefix}/docs/existing-project"[^>]*rel="next"|rel="next"[^>]*href="${prefix}/docs/existing-project"`,
        ).test(pager),
      `${url}: no previous and next pages`,
    );
    check(!pager.includes('data-slot="pager-progress"'), `${url}: the pager still shows the page's place`);

    const pages = (sectionOf(navigationOf(prefix === '' ? 'fr' : 'en'), `${prefix}/docs`)?.children ?? []).flatMap(
      (node) => (node.kind === 'entry' ? [node.url] : []),
    );

    check(
      pages.length > 2 && html.includes(`data-slot="series-progress">${progress(pages.length)}<`),
      `${url}: no box with its place, ${progress(pages.length)}`,
    );
    check(
      JSON.stringify(hrefsOf(html, 'series-link')) === JSON.stringify(pages.filter((other) => other !== url)),
      `${url}: the box does not link every other page of the section in order`,
    );
    check(
      html.includes(`data-slot="series-overview" href="${prefix}/docs"`) &&
        html.includes('<details data-slot="series-details">') &&
        !html.includes('"isPartOf":{"@type":"CreativeWorkSeries"'),
      `${url}: the box does not link the section, starts open, or the page claims a series`,
    );
  }
}

// A section's own page is an index of its pages, and a home page the site's front, whose headings are its parts: the
// plain layout, never the article's table of contents.
suite.group('Content', 'Home and section headings');

for (const url of ['/docs', '/en/docs', '/', '/en']) {
  const html = htmlOf(url) ?? '';

  check(
    html !== '' && !html.includes('data-layout="article"') && !html.includes('data-slot="toc"'),
    `${url}: shown with a sidebar, or missing`,
  );
}

// A heading is not a sentence: none ends with a period, on any page. Three dots stay.
for (const { url } of mountedUrls) {
  const headings = [...(htmlOf(url) ?? '').matchAll(/<h([1-6])\b[^>]*>(.*?)<\/h\1>/gs)];
  const texts = headings.map(([, , inner = '']) => inner.replaceAll(/<[^>]+>/g, '').trim());

  for (const text of texts.filter((heading) => /[^.]\.$/.test(heading)))
    check(false, `${url}: the heading "${text}" ends with a period`);
}

// A home page's headings are its parts, not sections to link to: none links to itself (`createNextSite`).
for (const url of ['/', '/en']) {
  const body = htmlOf(url)?.match(/data-pagefind-body.*/s)?.[0] ?? '';

  check(
    /<h2[^>]*data-slot="mdx-h2"/.test(body) && !/<h[2-4][^>]*data-slot="mdx-h[2-4]"[^>]*><a /.test(body),
    `${url}: a heading links to itself, or the page has no section heading`,
  );

  const anchors = [...body.matchAll(/<section id="([^"]+)" data-slot="journey-step"/g)].map((match) => match[1]);

  check(
    anchors.join(',') === 'intro,customize,ai,faq,launch' && body.match(/<h1\b/g)?.length === 1,
    url + ': missing, duplicated or misplaced home stage or title',
  );

  const logo = body.match(/<img[^>]*data-slot="home-logo-image"[^>]*>/)?.[0] ?? '';
  const title = body.indexOf('data-slot="mdx-h1"');

  check(
    /<section id="intro"[^>]*><div data-slot="home-hero"><div data-slot="home-hero-tv"/.test(body) &&
      body.includes('<span data-slot="hero-tv-logo-stage"><span data-slot="home-logo"') &&
      logo.includes('alt="figatellultimate"') &&
      logo.includes('figatellultimate-logo.png') &&
      logo.length > 0 &&
      title > body.indexOf(logo),
    `${url}: the home logo is missing, not first, or not followed by its title`,
  );
}

// Package manager commands: one block in tabs (npm, pnpm, yarn, bun), every variant prerendered, npm shown first.
suite.group('MDX', 'Prerendered code tabs');

for (const url of ['/docs/installation', '/en/docs/cli', '/docs/nextjs']) {
  const html = htmlOf(url) ?? '';
  const tabs = [...html.matchAll(/data-slot="code-tabs-trigger"[^>]*>([^<]+)</g)].map((match) => match[1]);

  check(tabs.slice(0, 4).join() === 'npm,pnpm,yarn,bun', `${url}: no package manager tabs (${tabs.join()})`);
  check(
    html.includes('pnpm add -D') || html.includes('pnpm exec') || html.includes('figatellultimate'),
    `${url}: a variant missing`,
  );
}

// Printed, each page carries its title in its margins (the maquis theme's `@top-right`).
suite.group('Appearance', 'Print title');
check(
  (htmlOf('/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors') ?? '').includes(
    `--fig-print-title:"Décret impérial sur l’interdiction des erreurs CORS"`,
  ),
  'a printed page without its title',
);

// The footer: on every page, out of the search, with links to the navigation's sections.
suite.group('Navigation', 'Footer links and search exclusion');

for (const item of mountedUrls) {
  const html = htmlOf(item.url) ?? '';

  check(/<footer[^>]*data-slot="site-footer"[^>]*data-pagefind-ignore="all"/.test(html), `${item.url}: no footer`);
  check(
    /data-slot="site-footer-links"[\s\S]*href="[^"]*\/blog"/.test(html),
    `${item.url}: no section links in the footer`,
  );
  check(
    html.includes('href="https://github.com/mojo-molotov/figatellultimate"'),
    `${item.url}: missing GitHub repository link`,
  );
}

// Images through `next/image` (`components/providers.tsx`): the cards' covers and the authors' avatars resized, every
// local content image with its measured size (`rehypeImageSizes`), so that its room is reserved before it loads.
suite.group('Images', 'Optimized images and responsive preloads');
{
  // A crawler that follows every `srcset` converts all of these, in one format at least, and the host's free plan
  // converts 5,000 a month: one crawl may take half of them.
  const conversions = new Set(
    mountedUrls.flatMap((item) => (htmlOf(item.url) ?? '').match(/\/_next\/image\?url=[^"\s,\\&]+&amp;w=\d+/g) ?? []),
  );

  check(
    conversions.size > 0 && conversions.size <= 2500,
    `the pages offer ${String(conversions.size)} picture sizes to convert, over 2500 (or none was read)`,
  );

  const imagesOf = (html: string, slot: string): string[] =>
    [...html.matchAll(new RegExp(`<img[^>]*data-slot="${slot}"[^>]*>`, 'g'))].map((match) => match[0]);

  const listing = htmlOf('/blog/maquis/corsicamon') ?? '';
  const covers = imagesOf(listing, 'entry-card-image');
  const avatars = imagesOf(listing, 'entry-card-avatar');

  check(covers.length > 0 && avatars.length > 0, '/blog/maquis/corsicamon: no card cover or avatar to check');
  check(
    [...covers, ...avatars].every((tag) => tag.includes('/_next/image?url=')),
    '/blog/maquis/corsicamon: a card image not served by next/image',
  );

  const contentImages = mountedUrls
    .flatMap((item) => imagesOf(htmlOf(item.url) ?? '', 'image-zoom-image'))
    .filter((tag) => /src="\/(?!\/)/.test(tag) || tag.includes('/_next/image?url='));

  check(contentImages.length > 0, 'no local content image to check');
  check(
    contentImages.every((tag) => / width="\d+"/.test(tag) && / height="\d+"/.test(tag)),
    'a local content image without its measured width and height',
  );

  // The cards a desktop shows on arrival but a phone does not (`lib/priority.ts`): each lazy image is preloaded
  // for a desktop only, with its own `srcset` and `sizes`, so that the browser fetches it once.
  const attributeOf = (tag: string, name: string): string | undefined =>
    new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag)?.[1];

  const preloadsOf = (html: string): string[] =>
    [...html.matchAll(/<link[^>]*rel="preload"[^>]*>/g)]
      .map((match) => match[0])
      .filter((tag) => attributeOf(tag, 'as') === 'image' && attributeOf(tag, 'media') !== undefined);

  let preloaded = 0;

  for (const item of mountedUrls) {
    const html = htmlOf(item.url) ?? '';
    const cards = imagesOf(html, 'entry-card-image');

    for (const preload of preloadsOf(html)) {
      const image = cards.find((tag) => attributeOf(tag, 'srcset') === attributeOf(preload, 'imagesrcset'));

      preloaded += 1;
      check(
        attributeOf(preload, 'media') === '(min-width: 64rem)' && attributeOf(preload, 'fetchpriority') === 'high',
        `${item.url}: a card's preload not for a desktop only, with a high priority`,
      );
      check(
        image !== undefined && attributeOf(image, 'sizes') === attributeOf(preload, 'imagesizes'),
        `${item.url}: a card's preload not the image's own srcset and sizes (fetched twice)`,
      );
      check(
        image === undefined || attributeOf(image, 'loading') === 'lazy',
        `${item.url}: a card preloaded for a desktop, already loaded at once`,
      );
    }
  }

  check(
    preloaded > 0 && preloadsOf(htmlOf('/blog') ?? '').length > 0,
    "/blog: no card's image preloaded for a desktop",
  );
}

// The documentation's section list (`components/sections/section-list.tsx`): only the first four cards are in the prerendered
// HTML; the rest live in static JSON batches (`app/[locale]/section-batches/[...slug]/route.ts`) fetched on scroll.
suite.group('Listings', 'Documentation section batches');
{
  const docs = htmlOf('/docs') ?? '';
  const docsMain = /<main\b[^>]*>[\s\S]*?<\/main>/.exec(docs)?.[0] ?? '';
  const initialCards = [...docs.matchAll(/data-slot="entry-card"/g)].length;
  const mainCards = [...docsMain.matchAll(/data-slot="entry-card"/g)].length;
  const batch0Path = join(app, 'fr', 'section-batches', 'docs', '0.body');
  const batch1Path = join(app, 'fr', 'section-batches', 'docs', '1.body');
  const batch2Path = join(app, 'fr', 'section-batches', 'docs', '2.body');
  const batch0: unknown = existsSync(batch0Path) ? JSON.parse(readFileSync(batch0Path, 'utf8')) : [];
  const batch1: unknown = existsSync(batch1Path) ? JSON.parse(readFileSync(batch1Path, 'utf8')) : [];
  const batch2: unknown = existsSync(batch2Path) ? JSON.parse(readFileSync(batch2Path, 'utf8')) : [];

  check(initialCards === 4, `/docs: expected 4 prerendered cards, found ${String(initialCards)}`);
  check(
    mainCards === 4,
    `/docs: expected 4 cards directly inside <main> on first paint (not deferred behind Suspense), found ${String(mainCards)}`,
  );

  // Every further `/docs/page/N` route is prerendered with its own slice of cards, canonical/alternates, and excluded
  // from Pagefind so the search index never duplicates `/docs`.
  for (const [url, expectedCards, otherLocale] of [
    ['/docs/page/2', 4, '/en/docs/page/2'],
    ['/docs/page/3', 4, '/en/docs/page/3'],
    ['/en/docs/page/2', 4, '/docs/page/2'],
    ['/en/docs/page/3', 4, '/docs/page/3'],
  ] as const) {
    const html = htmlOf(url) ?? '';
    const cards = [...html.matchAll(/data-slot="entry-card"/g)].length;

    check(
      html !== '' && cards > 0 && cards <= expectedCards,
      `${url}: missing or empty prerendered section page (${String(cards)} cards)`,
    );
    check(
      html.includes(`rel="canonical" href="${ORIGIN}${url}"`) && html.includes(`href="${ORIGIN}${otherLocale}"`),
      `${url}: missing canonical or locale alternate (${otherLocale})`,
    );
    check(html.includes('data-pagefind-ignore="all"'), `${url}: pagination slice must stay out of Pagefind`);
  }

  // Every subcategory and author listing renders its cards directly inside `<main>` on first paint (never an empty
  // boundary, whose content would come last, which would place the footer at the top of the viewport and cause mobile
  // CLS). With Cache Components, the boundary is there with its cards inside.
  for (const url of ['/blog/academy/linting', '/en/blog/academy/linting', '/authors/igor', '/en/authors/napoleon']) {
    const html = htmlOf(url) ?? '';
    const main = /<main\b[^>]*>[\s\S]*?<\/main>/.exec(html)?.[0] ?? '';

    check(
      main.includes('data-slot="entry-card"') && !/<template id="B:[^"]*"><\/template><!--\/\$-->/.test(main),
      `${url}: cards must be rendered directly inside <main>, never left to the end of the page`,
    );
  }

  check(docs.includes('data-slot="section-list"'), '/docs: missing section list wrapper');
  check(
    Array.isArray(batch0) &&
      batch0.length === 4 &&
      Array.isArray(batch1) &&
      batch1.length === 4 &&
      Array.isArray(batch2) &&
      batch2.length > 0,
    '/docs: missing or empty static JSON section batches',
  );
}

// The SEO of pages without frontmatter (`folderPages.metadata`, `pages.metadata`): every category, subcategory and
// author page, the blog's own page too (`messages.$root`), each of its further pages too, in each locale, has a meta description.
suite.group('Metadata', 'Folder and author descriptions');
{
  const descriptionOf = (html: string): string | undefined =>
    /<meta name="description" content="([^"]*)"/.exec(html)?.[1];

  const described = mountedUrls.filter((item) => item.kind === 'folder' || item.kind === 'term');

  const missing = described.filter((item) => {
    const html = htmlOf(item.url);

    return html !== undefined && (descriptionOf(html) ?? '') === '';
  });

  check(described.length > 0, 'no folder or author page to check');
  check(
    missing.length === 0,
    `pages without a meta description: ${missing
      .map((item) => item.url)
      .slice(0, 5)
      .join(', ')}`,
  );

  // Plain spaces in every meta description and Open Graph's: the French spacing is the page's, never a search result's.
  const typeset = mountedUrls.filter((item) =>
    /<meta (?:name="description"|property="og:description") content="[^"]*[\u00a0\u202f]|"description":"[^"]*[\u00a0\u202f]/.test(
      htmlOf(item.url) ?? '',
    ),
  );

  check(
    typeset.length === 0,
    `no-break spaces in a meta description: ${typeset
      .map((item) => item.url)
      .slice(0, 5)
      .join(', ')}`,
  );
}

// External links in MDX (`rehypeExternalLinks`): every external link carries `rel="nofollow"`, internal links do not.
suite.group('MDX', 'External link attributes');
{
  const mdxLinksOf = (html: string): string[] =>
    [...html.matchAll(/<a\b[^>]*data-slot="mdx-a"[^>]*>/g)].map((match) => match[0]);

  const external = mountedUrls
    .flatMap((item) => mdxLinksOf(htmlOf(item.url) ?? ''))
    .filter((tag) => /href="https?:\/\//i.test(tag) && !tag.includes(`href="${site.origin}`));

  const internal = mountedUrls
    .flatMap((item) => mdxLinksOf(htmlOf(item.url) ?? ''))
    .filter((tag) => /href="(?:\/(?!\/)|#)/.test(tag));

  check(external.length > 0, 'no external MDX link to check for rel="nofollow"');
  check(
    external.every((tag) => /\brel="[^"]*\bnofollow\b[^"]*"/.test(tag)),
    `an external MDX link is missing rel="nofollow": ${external.find((tag) => !/\brel="[^"]*\bnofollow\b[^"]*"/.test(tag)) ?? ''}`,
  );
  check(internal.length > 0, 'no internal MDX link to check');
  check(
    internal.every((tag) => !/\brel="[^"]*\bnofollow\b[^"]*"/.test(tag)),
    `an internal MDX link unexpectedly has rel="nofollow": ${internal.find((tag) => /\brel="[^"]*\bnofollow\b[^"]*"/.test(tag)) ?? ''}`,
  );
}

// The appearance: every non-default layout and palette is statically emitted under `/themes/<name>.css`, each gated
// by its own attribute.
suite.group('Appearance', 'Static theme sheets and palette swatches');

for (const [name, attr, value] of [
  ['scandola', 'data-site-theme', 'scandola'],
  ['palette-calanque', 'data-site-palette', 'calanque'],
  ['palette-scandola', 'data-site-palette', 'scandola'],
] as const) {
  const file = join(import.meta.dirname, '..', `.next/server/app/themes/${name}.css.body`);
  let css = '';

  try {
    css = readFileSync(file, 'utf8');
  } catch {
    // Missing prerendered route body, caught by the check below.
  }

  check(
    new RegExp(`\\[${attr}=['"]?${value}['"]?\\]`).test(css),
    `/themes/${name}.css: static stylesheet missing or ungated`,
  );
}

check(
  !existsSync(join(import.meta.dirname, '..', '.next/server/app/themes/calanque.css.body')),
  '/themes/calanque.css: the former theme still served',
);

// The example's own custom palette stylesheet lives in `public/palettes/bavella.css` and is gated on its name.
{
  const bavellaCss = readFileSync(join(import.meta.dirname, '..', 'public', 'palettes', 'bavella.css'), 'utf8');

  check(
    /\[data-site-palette=['"]?bavella['"]?\]/.test(bavellaCss),
    '/palettes/bavella.css: custom palette stylesheet missing or ungated',
  );
}

// The picker's swatches are each palette's own colors: its page by day and by night, each one's accent, its navbar by
// day (its own bar's color, the page's otherwise), as its stylesheet sets them (the maquis palette's, the design
// system's tokens).
{
  const css = (path: string): string =>
    readFileSync(join(import.meta.dirname, '..', 'node_modules', '@figatellultimate', path), 'utf8');

  const normalizeHex = (raw: string | undefined): string | undefined => {
    if (raw === undefined) return undefined;

    if (raw.length === 4) {
      const [, r = '', g = '', b = ''] = raw;

      return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
    }

    return raw.toLowerCase();
  };

  const token = (source: string, selector: RegExp, name: string): string | undefined => {
    const match = selector.exec(source);

    if (match === null) return undefined;

    const open = source.indexOf('{', match.index);
    const block = open === -1 ? '' : source.slice(open, source.indexOf('}', open));

    return normalizeHex(new RegExp(`${name}:\\s*(#[0-9a-f]{3,6})(?:;|\\}|\\s)`, 'i').exec(block)?.[1]);
  };

  const paletteSwatches = {
    ...SWATCHES,
    [BAVELLA_PALETTE.name]: BAVELLA_PALETTE.swatches,
  };

  for (const [palette, swatch] of Object.entries(paletteSwatches)) {
    const source =
      palette === 'maquis'
        ? css('ui/dist/styles.css')
        : palette === BAVELLA_PALETTE.name
          ? readFileSync(
              join(import.meta.dirname, '..', 'public', ...BAVELLA_PALETTE.stylesheet.replace(/^\/+/, '').split('/')),
              'utf8',
            )
          : css(`themes/dist/palette-${palette}.css`);

    const gate =
      palette === 'maquis'
        ? ':root'
        : `:root:where\\(:not\\(\\[data-site-palette\\]\\),\\s*\\[data-site-palette=['"]?${palette}['"]?\\]\\)`;

    const light = token(source, new RegExp(`${gate}\\s*\\{`), '--fig-bg');

    const actual = {
      light,
      dark: token(source, new RegExp(`${gate}\\[data-theme=['"]?dark['"]?\\]\\s*\\{`), '--fig-bg'),
      accent: token(source, new RegExp(`${gate}\\s*\\{`), '--fig-accent'),
      nightAccent: token(source, new RegExp(`${gate}\\[data-theme=['"]?dark['"]?\\]\\s*\\{`), '--fig-accent'),
      bar: token(source, new RegExp(`${gate}\\s+\\[data-slot=['"]?navbar['"]?\\]\\s*\\{`), 'background') ?? light,
    };

    check(
      JSON.stringify(actual) === JSON.stringify(swatch),
      `the ${palette} palette's swatch is not its colors (${JSON.stringify({ swatch, actual })})`,
    );
  }
}

// Series: read from the content's frontmatter (`series`, `seriesOrder`), never from the generated code. Each series'
// page lists its parts in reading order, in both locales; each part shows its box (its place, the others linked, the
// series' page), the pager to its neighbors and `isPartOf` with its position; its box opens only when the post asks
// (`seriesOpened`); its card carries its badge. Precondition: the example has series.
suite.group('Content', 'Series order, badges and structured data');
const seriesParts = new Map<string, { slug: string; order: number; opened: boolean }[]>();

for (const file of frenchFiles(blogDir)) {
  const text = readFileSync(file, 'utf8');
  const series = /^series: ([a-z0-9-]+)$/m.exec(text)?.[1];
  const order = Number(/^seriesOrder: (\d+)$/m.exec(text)?.[1]);

  if (series === undefined) continue;

  const slug = postPathOf(file);

  seriesParts.set(series, [
    ...(seriesParts.get(series) ?? []),
    { slug, order, opened: /^seriesOpened: true$/m.test(text) },
  ]);
}

check(seriesParts.size >= 2, `series: ${String(seriesParts.size)} in the content, the example shows two`);

for (const [series, unordered] of seriesParts) {
  const parts = [...unordered].sort((a, b) => a.order - b.order);

  for (const [prefix, progress] of [
    ['', (position: number) => `Partie ${String(position)} sur ${String(parts.length)}`],
    ['/en', (position: number) => `Part ${String(position)} of ${String(parts.length)}`],
  ] as const) {
    const urls = parts.map((part) => `${prefix}/blog${part.slug}`);
    const page = htmlOf(`${prefix}/series/${series}`) ?? '';

    check(
      JSON.stringify(hrefsOf(page, 'entry-card-link')) === JSON.stringify(urls),
      `${prefix}/series/${series}: parts not listed in reading order (${hrefsOf(page, 'entry-card-link').join(', ')})`,
    );
    check(page.includes('"@type":"CreativeWorkSeries"'), `${prefix}/series/${series}: no CreativeWorkSeries data`);

    for (const [index, url] of urls.entries()) {
      const html = htmlOf(url) ?? '';
      const opened = prefix === '' && parts[index]?.opened === true;

      check(html.includes('data-slot="series"'), `${url}: no series box`);
      check(html.includes(`data-slot="series-progress">${progress(index + 1)}<`), `${url}: series progress missing`);
      check(
        JSON.stringify(hrefsOf(html, 'series-link')) === JSON.stringify(urls.filter((other) => other !== url)),
        `${url}: the series box does not link every other part in order`,
      );
      check(html.includes(`data-slot="series-overview" href="${prefix}/series/${series}"`), `${url}: no series link`);
      check(
        html.includes(opened ? '<details data-slot="series-details" open=""' : '<details data-slot="series-details">'),
        `${url}: the series box should start ${opened ? 'open' : 'closed'}`,
      );
      check(
        html.includes(`"isPartOf":{"@type":"CreativeWorkSeries"`) &&
          html.includes(`"url":"${absolute(`${prefix}/series/${series}`)}"`) &&
          html.includes(`"position":${String(index + 1)}`),
        `${url}: isPartOf missing, or without the series' URL or its position`,
      );

      // The pager to its neighbors in the series, in reading order.
      for (const neighbor of [urls[index - 1], urls[index + 1]])
        if (neighbor !== undefined) check(html.includes(`href="${neighbor}"`), `${url}: no link to ${neighbor}`);
    }

    // The badge on the parts' cards, in their subcategory's listing.
    const listing = htmlOf(urls[0]?.replace(/\/[^/]+$/, '') ?? '') ?? '';
    const badges = [...listing.matchAll(/data-slot="entry-card-series-badge" href="([^"]+)">([^<]+)</g)];

    check(
      badges.length === parts.length && badges.every(([, href]) => href === `${prefix}/series/${series}`),
      `${prefix}/series/${series}: its parts' cards do not all carry the series badge (${String(badges.length)})`,
    );
  }
}

// Each post's oEmbed response, what Discord shows its authors from: announced in its head by an absolute URL, served
// for it in its locale, naming every author its page names (`article:author`), linked to their page (its `rel="author"`)
// or, for several, to the blog filtered on them all, in its own language. Precondition: some posts have several authors.
suite.group('Metadata', 'Localized oEmbed and authors');
let coWritten = 0;

for (const item of mountedUrls.filter((page) => page.kind === 'entry' && page.collection === 'blog')) {
  const html = htmlOf(item.url) ?? '';
  const head = html.slice(0, html.indexOf('</head>'));
  const href = /<link rel="alternate" type="application\/json\+oembed" href="([^"]+)"/.exec(head)?.[1];
  const names = [...head.matchAll(/<meta property="article:author" content="([^"]+)"/g)].map((match) => match[1] ?? '');
  const firstAuthor = /<link rel="author" href="([^"]+)"/.exec(head)?.[1];

  if (names.length > 1) coWritten += 1;

  if (href === undefined || !href.startsWith(`${ORIGIN}/`)) {
    check(false, `${item.url}: no oEmbed link in its head`);
    continue;
  }

  const served = join(app, item.locale, `${segmentsOf(href.slice(ORIGIN.length), item.locale).join('/')}.body`);
  const embed: unknown = existsSync(served) ? JSON.parse(readFileSync(served, 'utf8')) : undefined;
  const field = (name: string): unknown => (isRecord(embed) ? embed[name] : undefined);
  const authorName = field('author_name');

  check(
    field('type') === 'link' && field('version') === '1.0',
    `${item.url}: its oEmbed response missing or not a link (${served})`,
  );
  // Its authors named; a post without an author, none.
  check(
    names.length === 0
      ? authorName === undefined
      : typeof authorName === 'string' && names.every((name) => authorName.includes(name)),
    `${item.url}: its oEmbed author "${String(authorName)}" does not name ${names.join(', ') || 'nobody'}`,
  );

  const keys = blogIndex.find((post) => post.url === item.url)?.terms.authors ?? [];
  const query = [...keys].sort().map((key) => `authors=${key}`);

  const authorLink =
    keys.length > 1 ? `${ORIGIN}${item.locale === 'fr' ? '' : `/${item.locale}`}/blog?${query.join('&')}` : firstAuthor;

  check(
    field('author_url') === authorLink,
    `${item.url}: its oEmbed author link is ${String(field('author_url'))}, not ${String(authorLink)}`,
  );
}

check(coWritten > 0, 'oEmbed: no post with several authors to check');

// Reading, related posts, an entry's end, callouts, figures and the archive, read from the content's frontmatter,
// never from the generated code. Each post shows its reading time above its title, its modification date only when
// it was updated since, at most three related posts each sharing a tag or an author with it and never a part of its
// series; every article its share button and no other page; the documentation its callouts and its
// figure; each locale's archive every post of its language once, newest year first. Preconditions: a post updated, a
// post with related posts.
suite.group('Content', 'Reading time, related posts, callouts and archive');

const frontmatterOf = (file: string) => {
  const text = readFileSync(file, 'utf8');

  const list = (field: string): string[] =>
    (new RegExp(`^${field}: \\[([^\\]]*)\\]$`, 'm').exec(text)?.[1] ?? '')
      .split(',')
      .map((term) => term.trim())
      .filter((term) => term !== '');

  const value = (field: string): string | undefined => new RegExp(`^${field}: '?([^'\\n]+)'?$`, 'm').exec(text)?.[1];

  return {
    tags: list('tags'),
    authors: list('authors'),
    series: value('series'),
    date: value('date'),
    updated: value('updated'),
  };
};

const frenchPosts = frenchFiles(blogDir).map((file) => ({
  url: `/blog${postPathOf(file)}`,
  ...frontmatterOf(file),
}));

const frenchPost = new Map(frenchPosts.map((one) => [one.url, one]));
let withRelated = 0;
let updatedShown = 0;

for (const one of frenchPosts) {
  const html = htmlOf(one.url);

  // A draft: left out of production.
  if (html === undefined) continue;

  const meta = /<p data-slot="post-meta"[^>]*>(.*?)<\/p>/s.exec(html)?.[1] ?? '';
  const updated = one.updated !== undefined && one.updated !== one.date;
  const related = hrefsOf(/<section data-slot="related-posts".*?<\/section>/s.exec(html)?.[0] ?? '', 'related-link');

  check(/data-slot="post-meta-reading">\d+ min de lecture</.test(meta), `${one.url}: no reading time above its title`);
  check(
    meta.includes('data-slot="post-meta-updated"') === updated,
    `${one.url}: its modification date ${updated ? 'missing' : 'shown, though it was not updated'}`,
  );
  check(html.includes('"wordCount":') && html.includes('"timeRequired":"PT'), `${one.url}: no length in its data`);
  check(related.length <= 3, `${one.url}: ${String(related.length)} related posts, 3 at most`);
  // A compact list, the post footer's last row: one low line a post, never a gallery to cross.
  check(
    related.length === 0 ||
      /<footer data-slot="post-footer">(?:(?!<\/footer>).)*<section data-slot="related-posts"[^>]*>.*?<ul data-slot="related-list">/s.test(
        html,
      ),
    `${one.url}: its related posts are not a compact list ending its footer`,
  );

  for (const link of related) {
    const other = frenchPost.get(link);

    check(
      other !== undefined &&
        link !== one.url &&
        (other.tags.some((tag) => one.tags.includes(tag)) || other.authors.some((who) => one.authors.includes(who))) &&
        (one.series === undefined || other.series !== one.series),
      `${one.url}: its related ${link} shares none of its tags nor authors, or is a part of its series`,
    );
  }

  if (updated) updatedShown += 1;

  if (related.length > 0) withRelated += 1;
}

check(updatedShown > 0, 'updated: no updated post to check');
check(withRelated > 0, 'related posts: none shown');
check(
  (htmlOf('/blog/empire/decrees') ?? '').includes('data-slot="entry-card-reading"'),
  '/blog/empire/decrees: its cards carry no reading time',
);

// The share button on a blog post only, once, at the end of its date's line: never on a documentation page, the home, a
// section's page nor the archive.
suite.group('Content', 'Share controls on blog posts only');
let shared = 0;

for (const item of mountedUrls.filter((entry) => entry.kind === 'entry')) {
  const html = htmlOf(item.url) ?? '';
  const post = item.collection === 'blog';
  const buttons = html.split('data-slot="share-button"').length - 1;

  check(
    post
      ? buttons === 1 &&
          /<div data-slot="post-meta-bar"[^>]*><p data-slot="post-meta".*?<\/p><div data-slot="post-share">/s.test(html)
      : buttons === 0,
    `${item.url}: ${post ? `${String(buttons)} share button(s), not one on its date's line` : 'a share button off a blog post'}`,
  );

  if (post) shared += 1;
}

check(shared > 0, 'share: no post to check');

// The archive out of the navbar, linked by the footer, in each locale.
suite.group('Navigation', 'Archive links and localized navigation');

for (const prefix of ['', '/en']) {
  const html = htmlOf(prefix === '' ? '/blog' : `${prefix}/blog`) ?? '';

  check(!hrefsOf(html, 'navbar-link').includes(`${prefix}/archive`), `${prefix}/blog: the archive in the navbar`);
  check(
    (/<footer data-slot="site-footer".*?<\/footer>/s.exec(html)?.[0] ?? '').includes(`href="${prefix}/archive"`),
    `${prefix}/blog: the archive missing from the footer`,
  );
}

for (const [url, tip, warning, caption] of [
  ['/docs/content', 'Astuce', 'Avant de migrer', 'Une légende sous l’image'],
  ['/en/docs/content', 'Tip', 'Before you migrate', 'A caption under the image'],
] as const) {
  const html = htmlOf(url) ?? '';

  check(
    /<div role="note" data-slot="callout" data-kind="tip">.*?<span>([^<]+)<\/span>/s.exec(html)?.[1] === tip,
    `${url}: no tip titled by its kind's label "${tip}"`,
  );
  check(
    /<div role="note" data-slot="callout" data-kind="warning"><p data-slot="callout-title">.*?<span>([^<]+)<\/span>/s.exec(
      html,
    )?.[1] === warning,
    `${url}: no warning titled "${warning}", shown whole`,
  );
  check(
    /<figure data-slot="figure">(?:(?!<\/figure>).)*?<img(?![^>]*\btitle=)[^>]*>.*?<figcaption data-slot="figure-caption">([^<]+)</s.exec(
      html,
    )?.[1] === caption,
    `${url}: no figure captioned "${caption}", its image without a title`,
  );
}

for (const [prefix, language] of [
  ['', 'fr'],
  ['/en', 'en'],
] as const) {
  const expected = mountedUrls
    .filter((entry) => entry.kind === 'entry' && entry.collection === 'blog' && entry.locale === language)
    .map((entry) => entry.url);

  const pages = Math.ceil(expected.length / 50);
  const page1Html = htmlOf(`${prefix}/archive`) ?? '';

  check(
    page1Html.includes('data-scroll-batches=""'),
    `${prefix}/archive: missing data-scroll-batches on paginated archive page 1`,
  );
  check(page1Html.includes('data-pagefind-ignore="all"'), `${prefix}/archive: archive list not excluded from Pagefind`);

  const listed: string[] = [];
  const allYears: number[] = [];

  for (let page = 1; page <= pages; page += 1) {
    const pageUrl = page === 1 ? `${prefix}/archive` : `${prefix}/archive/page/${String(page)}`;
    const html = htmlOf(pageUrl);

    check(html !== undefined, `${pageUrl}: archive page not prerendered`);

    const links = hrefsOf(html ?? '', 'archive-link');

    check(
      links.length === (page < pages ? 50 : expected.length - (pages - 1) * 50),
      `${pageUrl}: expected ${String(page < pages ? 50 : expected.length - (pages - 1) * 50)} archive links, got ${String(links.length)}`,
    );
    listed.push(...links);
    allYears.push(...[...(html ?? '').matchAll(/data-slot="page-h2"[^>]*>(\d{4})</g)].map((m) => Number(m[1])));

    const batchBody = readFileSync(join(app, language, 'archive-batches', `${String(page - 1)}.body`), 'utf8');
    const batchItems = JSON.parse(batchBody) as readonly { readonly url: string }[];

    check(
      batchItems.map((item) => item.url).join(',') === links.join(','),
      `${prefix}/archive-batches/${String(page - 1)}: JSON batch does not match prerendered page ${String(page)}`,
    );
  }

  check(
    listed.length === expected.length &&
      new Set(listed).size === listed.length &&
      expected.every((url) => listed.includes(url)),
    `${prefix}/archive: across ${String(pages)} pages lists ${String(listed.length)} posts, ${String(expected.length)} expected, each once`,
  );
  check(
    allYears.length > 1 && allYears.every((year, index) => index === 0 || (allYears[index - 1] ?? 0) >= year),
    `${prefix}/archive: its years not newest first (${allYears.join(', ')})`,
  );
}

// A home page's tab and preview titled by its meta title as written in its frontmatter, else by the site's name,
// never by its own title (the navigation's « Accueil »), in each locale.
suite.group('Metadata', 'Home page title and preview');

for (const [url, file] of [
  ['/', join(import.meta.dirname, '..', 'content', 'pages', 'index.mdx')],
  ['/en', join(import.meta.dirname, '..', 'content', 'pages', 'en', 'index.mdx')],
] as const) {
  const html = htmlOf(url) ?? '';
  const written = /^metaTitle: '([^'\n]+)'$/m.exec(readFileSync(file, 'utf8'))?.[1];
  const expected = xmlEscaped(written ?? site.name ?? '');

  check(
    html.includes(`<meta property="og:title" content="${expected}"/>`) && html.includes(`<title>${expected}</title>`),
    `${url}: its tab or its preview not titled "${expected}"`,
  );

  // Its preview's own image, in large: a file of the site, never a page without a picture to share.
  const image = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? '';

  check(
    image.startsWith(`${ORIGIN}/`) &&
      existsSync(join(import.meta.dirname, '..', 'public', image.slice(ORIGIN.length))) &&
      html.includes('<meta name="twitter:card" content="summary_large_image"/>'),
    `${url}: its preview has no image of its own, in large (${image})`,
  );
}

// Quotable pages guide and its live complete example page: reachable from docs, out of the navbar, with localized
// footnotes, bibliography citations, backlinks and dateModified structured data.
suite.group('Content', 'Quotable pages guide and example');

for (const [guideUrl, exampleUrl, heading, backLabel] of [
  ['/docs/quotable-pages', '/quotable-example', 'Notes', 'Retour à la référence'],
  ['/en/docs/quotable-pages', '/en/quotable-example', 'Footnotes', 'Back to reference'],
] as const) {
  const guideHtml = htmlOf(guideUrl) ?? '';
  const exampleHtml = htmlOf(exampleUrl) ?? '';

  check(guideHtml.includes(`href="${exampleUrl}"`), `${guideUrl}: missing link to ${exampleUrl}`);
  check(!hrefsOf(exampleHtml, 'navbar-link').includes(exampleUrl), `${exampleUrl}: shown in the navbar`);
  check(
    exampleHtml.includes('data-footnotes="true"') &&
      exampleHtml.includes(`id="footnote-label">${heading}</h2>`) &&
      !exampleHtml.includes('href="#footnote-label"') &&
      exampleHtml.includes(`aria-label="${backLabel} 1"`),
    `${exampleUrl}: missing localized footnotes, unlinked sr-only label, or backlinks`,
  );
  check(
    exampleHtml.includes('"dateModified":"2027-01-02"'),
    `${exampleUrl}: missing dateModified structured data from updated frontmatter`,
  );
}

// Footnotes and bibliography citations on the example blog post and documentation page: bidirectional ref <-> backref
// links (including multiple backlinks for a source cited twice), localized labels in FR and EN, links from content.mdx,
// and matching sources in the generated Markdown (.md and llms-full.txt).
suite.group('Content', 'Footnotes, citations and Markdown sources');

const attrOf = (tag: string, name: string): string | undefined => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];

const checkFootnotes = (
  url: string,
  heading: string,
  backLabel: string,
  expectedNotes: readonly { readonly text: string; readonly mentions: number }[],
): void => {
  const html = htmlOf(url) ?? '';
  const section = /<section[^>]*data-footnotes="true"[^>]*>[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';

  check(section !== '', `${url}: missing <section data-footnotes="true">`);

  const headingMatch = /<h2([^>]*)>([^<]*)<\/h2>/.exec(section);
  const headingAttrs = headingMatch?.[1] ?? '';

  check(
    attrOf(headingAttrs, 'id') === 'footnote-label' &&
      /\bsr-only\b/.test(attrOf(headingAttrs, 'class') ?? '') &&
      headingMatch?.[2] === heading &&
      !html.includes('href="#footnote-label"'),
    `${url}: missing unlinked sr-only footnote heading "${heading}"`,
  );

  const refs = [...html.matchAll(/<a\b[^>]*data-footnote-ref\b[^>]*>/g)].map((match) => ({
    id: attrOf(match[0], 'id') ?? '',
    target: (attrOf(match[0], 'href') ?? '').replace(/^#/, ''),
    describedBy: attrOf(match[0], 'aria-describedby') ?? '',
  }));

  const expectedTotalMentions = expectedNotes.reduce((sum, note) => sum + note.mentions, 0);

  check(
    refs.length === expectedTotalMentions &&
      refs.every((ref) => ref.id !== '' && ref.target !== '' && ref.describedBy === 'footnote-label'),
    `${url}: expected ${String(expectedTotalMentions)} footnote reference(s) with id, target and aria-describedby="footnote-label", found ${String(refs.length)}`,
  );

  const items = [...section.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map((match) => ({
    id: attrOf(match[1] ?? '', 'id') ?? '',
    body: match[2] ?? '',
    backrefs: [...(match[2] ?? '').matchAll(/<a\b[^>]*data-footnote-backref\b[^>]*>/g)].map((back) => ({
      target: (attrOf(back[0], 'href') ?? '').replace(/^#/, ''),
      label: attrOf(back[0], 'aria-label') ?? '',
    })),
  }));

  check(
    items.length === expectedNotes.length,
    `${url}: expected ${String(expectedNotes.length)} note item(s), found ${String(items.length)}`,
  );

  const itemIds = new Set(items.map((item) => item.id));

  check(
    refs.every((ref) => itemIds.has(ref.target)),
    `${url}: a footnote reference points to a missing note id`,
  );

  for (const [index, expected] of expectedNotes.entries()) {
    const item = items[index];
    const number = index + 1;

    if (item === undefined) continue;

    const matchingRefs = refs.filter((ref) => ref.target === item.id).map((ref) => ref.id);
    const backrefTargets = item.backrefs.map((back) => back.target);

    const expectedLabels = Array.from(
      { length: expected.mentions },
      (_, mention) => `${backLabel} ${String(number)}${mention === 0 ? '' : `-${String(mention + 1)}`}`,
    );

    const actualLabels = item.backrefs.map((back) => back.label);

    check(item.body.includes(expected.text), `${url}: note ${String(number)} missing expected text "${expected.text}"`);
    check(
      matchingRefs.length === expected.mentions &&
        backrefTargets.length === expected.mentions &&
        backrefTargets.every((target, pos) => target === matchingRefs[pos]),
      `${url}: note ${String(number)} bidirectional links mismatch (refs [${matchingRefs.join()}] vs backrefs [${backrefTargets.join()}])`,
    );
    check(
      actualLabels.join('|') === expectedLabels.join('|'),
      `${url}: note ${String(number)} backlink labels [${actualLabels.join(', ')}] ≠ expected [${expectedLabels.join(', ')}]`,
    );
  }
};

for (const [docsUrl, postUrl, heading, backLabel, handwrittenText, sourceKey] of [
  [
    '/docs/content',
    '/blog/empire/archives/lost-map-of-maquis',
    'Notes',
    'Retour à la référence',
    'Voir la carte dépliante conservée aux archives d’Ajaccio',
    'maquis-atlas-fr',
  ],
  [
    '/en/docs/content',
    '/en/blog/empire/archives/lost-map-of-maquis',
    'Footnotes',
    'Back to reference',
    'See the folded map kept in the Ajaccio archives',
    'maquis-atlas-en',
  ],
] as const) {
  const docsHtml = htmlOf(docsUrl) ?? '';

  check(docsHtml.includes(`href="${postUrl}"`), `${docsUrl}: missing link to example post ${postUrl}`);
  checkFootnotes(postUrl, heading, backLabel, [
    { text: handwrittenText, mentions: 1 },
    { text: bibliography[sourceKey], mentions: 2 },
  ]);
}

const stripFenced = (markdown: string): string => markdown.replace(/^```[\s\S]*?^```/gm, '');

for (const [locale, docsUrl, heading, backLabel, key, citationId] of [
  ['fr', '/docs/quotable-pages', 'Notes', 'Retour à la référence', 'google-dates-fr', 'citation-google-2d-dates-2d-fr'],
  [
    'en',
    '/en/docs/quotable-pages',
    'Footnotes',
    'Back to reference',
    'google-dates-en',
    'citation-google-2d-dates-2d-en',
  ],
] as const) {
  const sourceText = bibliography[key];

  checkFootnotes(docsUrl, heading, backLabel, [{ text: sourceText, mentions: 1 }]);

  const docMd = readBody(join(app, locale, 'llms', 'docs', 'quotable-pages.body'));
  const fullMd = readBody(join(app, locale, 'llms-full.txt.body'));
  const normalizedDocMd = docMd.replaceAll('https\\://', 'https://');
  const normalizedFullMd = fullMd.replaceAll('https\\://', 'https://');
  const definitionLine = `[^${citationId}]: ${sourceText}`;

  check(
    !stripFenced(docMd).includes(`[@${key}]`) &&
      normalizedDocMd.includes(`[^${citationId}]`) &&
      normalizedDocMd.includes(definitionLine),
    `${docsUrl}.md: missing resolved citation [^${citationId}] or bibliography source`,
  );
  check(
    normalizedFullMd.includes(`[^${citationId}]`) && normalizedFullMd.includes(definitionLine),
    `${locale}/llms-full.txt: missing resolved citation [^${citationId}] or bibliography source`,
  );
}

suite.finish(process.env['EXAMPLE_VERIFY_REPORT']);
