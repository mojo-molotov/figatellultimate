# Next.js

## Routes

`splitRoutes`, required in the config, says how the app routes its pages. `false`: one optional catch-all per language serves every entry, folder page and term page, prerendered (below); simple, and any page may sit anywhere, but every page loads every page kind's client code. `true`: a route per base (`app/[locale]/blog/[[...url]]` with `generateStaticParams() { return routeParamsOf('blog'); }` and `findByUrl(urlOf(locale, ['blog', ...url]))`, the root route for base `''`), each page loading its own kind's code only; then a page under another route's prefix (a page at `/blog/about`) is a `route-shadowed` error: move it or change its collection's base.

```tsx
// app/[locale]/[[...url]]/page.tsx
import { notFound } from 'next/navigation';

import { isLocale } from '#figatellultimate/locales';
import { findByUrl, mountedUrls, segmentsOf, urlOf } from '#figatellultimate/urls';

export function generateStaticParams() {
  return mountedUrls.map((item) => ({ locale: item.locale, url: segmentsOf(item.url, item.locale) }));
}

export default async function Page(props: PageProps<'/[locale]/[[...url]]'>) {
  const { locale, url = [] } = await props.params;

  if (!isLocale(locale)) notFound();

  const found = await findByUrl(urlOf(locale, url));

  if (found === undefined) notFound(); // unknown URL, 404
  // found.kind: 'entry' (found.entry.data, found.entry.body), 'folder' or 'term'
}
```

next-intl's `localePrefix` (`i18n/routing.ts`) must agree with `urls.defaultLocale` in `figatellultimate.config.ts`: `'as-needed'` with `'implicit'` (the default), `'always'` with `'explicit'`. `figatellultimate build`, run by `withFigatellultimateNext`, refuses two that disagree.

Route files export no segment config: `dynamic`, `dynamicParams`, `revalidate` and `fetchCache` are not needed, and Next refuses them once `cacheComponents` is on. `generateStaticParams` beside `GET` or the page is what prerenders a route, with and without Cache Components.

With `partialPrefetching: true`, which `create-next-app` sets beside `cacheComponents: true`, Next answers 200 to an unknown URL unless the page asks for static navigations. Add the line to every page figatellultimate serves, or to a layout above them; without it `figatellultimate build`, run by `withFigatellultimateNext`, stops and names the pages:

```tsx
export const ensureStatic = 'navigation'; // only with cacheComponents: Next refuses it otherwise
```

`findByUrl` gives one of three kinds, each rendered by the app:

- **`'entry'`**: `found.collection` and `found.entry`: its `url`, `locale`, `alternates`, `data` (the frontmatter, `data.mdx` the compiled MDX) and `body` (the MDX source).
- **`'folder'`** (a collection's `folderPages`): `found.folder`: its `url`, `locale`, `segments`, `level` (`null` for the collection's own page), `messages` (the message keys of its title and description), `image`, `subfolders`, `entries` (light index items), and for a paginated listing `page`, `pages`, `first`, `index`.
- **`'term'`** (a taxonomy's `pages`): `found.term`: its `taxonomy`, `term`, `entries`, `page`, `pages`, `first`, `metadata.description` (a message key) and `content` (the term's long text, when written).

A folder or term page has no frontmatter: its title and description are messages, translated by the app, and its metadata comes from `pageMetadataOf`, not `metadataOf`:

```tsx
export async function generateMetadata(props: PageProps<'/[locale]/[[...url]]'>): Promise<Metadata> {
  const { locale, url } = await props.params;

  if (!isLocale(locale)) return {};

  const found = await findByUrl(urlOf(locale, url));

  if (found === undefined) return {};

  if (found.kind === 'entry') return toNextMetadata(metadataOf(found.entry, metadataFields[found.collection], site));

  const t = await getTranslations({ locale });
  const page = found.kind === 'folder' ? found.folder : found.term;
  const described = page.metadata.description;
  const description = described === undefined ? undefined : t(described);

  // A folder's title is its `title` message; a term's, the message field its taxonomy declares (here `name`).
  const title =
    found.kind === 'folder'
      ? found.folder.messages.title === undefined
        ? undefined
        : t(found.folder.messages.title)
      : t(`taxonomies.${found.term.taxonomy}.${found.term.term}.name`);

  return toNextMetadata(pageMetadataOf({ ...page, title, description }, site));
}
```

## What `@figatellultimate/site` computes and `@figatellultimate/next16` maps to Next

- **Metadata**: `toNextMetadata(metadataOf(found.entry, metadataFields[found.collection], site))` for an entry, `toNextPageMetadata` (over `pageMetadataOf`) for a folder or term page, with `site = { origin, name, defaultLocale }`.
- **Sitemap and robots**: `sitemapRoute({ urls: mountedUrls, site })` of `@figatellultimate/next16/routes` in `app/sitemap.xml/route.ts` (the kit's `siteCore.sitemapRoute`), `toNextRobots(site)` in `app/robots.ts`; `noindex` pages and pages whose `canonical` is another address are left out. Past 50,000 URLs, serve the sitemaps from your own route handlers: `sitemapChunksOf` of `@figatellultimate/site` splits `sitemapOf`'s entries into chunks of at most 50,000, `sitemapXmlOf(chunk)` writes each child sitemap, and `sitemapIndexXmlOf` writes the index that lists their URLs.
- **Languages**: each page's own `hreflang` tags name the translations that exist. Keep `alternateLinks: false` in next-intl's `defineRouting`: its `Link` header would announce every locale at every URL, missing translations included.
- **Structured data and feeds**: `structuredDataOf`, `breadcrumbListOf`, `translatedBreadcrumbListOf`, `collectionPageOf` (a listing's `CollectionPage`), `jsonLd`, `rssOf`, `jsonFeedOf` (JSON Feed 1.1), and `blogRssOf`, `blogJsonFeedOf`, `blogSeriesOf` of `@figatellultimate/site/blog`. `webManifestOf` gives the Web App Manifest, served as JSON by a route handler at `app/manifest.webmanifest/route.ts` with the `application/manifest+json` type, as the example does: its result does not type as Next's `MetadataRoute.Manifest` (readonly icons, an `'any maskable'` purpose), so it does not go in `app/manifest.ts`.
- **oEmbed**: `oEmbedOf` gives an entry's oEmbed response (Discord shows its authors from it, never from Open Graph), its author link the author's page, or, for several, `authorsUrl` (`authorsUrlOf` of the route; the blog kit gives `/blog?authors=ada&authors=leo`, which lists the posts of either), served by `oembedRoute` and announced by `<link rel="alternate" type="application/json+oembed">` (`oembedUrlOf`).
- To refuse training while allowing search, keep the general rule and sitemap from `toNextRobots` for `OAI-SearchBot` and `Claude-SearchBot`. Append `{ userAgent: ['GPTBot', 'ClaudeBot'], disallow: '/' }` to the rules. Check [OpenAI](https://developers.openai.com/api/docs/bots) and [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) for current names. Robots can ignore requests in `robots.txt`, including visits a user initiates through ChatGPT. Blocking [Google-Extended](https://developers.google.com/search/docs/fundamentals/gen-ai-controls) limits training and grounding in some Google AI products. Google Search has a separate generative AI control in Search Console for AI Overviews and AI Mode.
- Assistants can use `llms.txt` to find Markdown pages. [Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) ignores it. Publishing it has no effect on rankings.
- **llms.txt**: `llmsTxtOf`, `llmsFullOf`, `isLlmsExposed`, `exposedPagesOf`, `createLlms` and `markdownUrlOf` of `@figatellultimate/site` collect the exposed pages and write the files; `llmsMarkdownOf(entry.body, { components, remarkPlugins })` of `@figatellultimate/content-collections/llms` gives each page's Markdown, served at the page's URL plus `.md`; `remarkPlugins` takes the page's own remark plugins that change its content, synchronous ones only.
- **Redirects**: `toNextRedirects` of the `redirects.json` that `migrate` writes. `build` and `check` read `redirects.json` at the project's root: `invalid-redirect` is an error (a malformed address, a duplicate, a loop, a chain, a target missing under a collection's `base`; a draft or a scheduled article is accepted), `doubtful-redirect` warns of a target only the app can answer (any address outside the collections' bases, or under a taxonomy's; write a full `https://…` address to settle it) or written otherwise than the page's own address, and of a redirect that hides a page, `missing-redirect` warns of each page renamed, in Git, since the file was committed, with the line to add. A site without the file is told nothing: create it with `[]` to be warned. The functions behind it, for a script of your own, are `validateRedirects(table, urls)` and `findUnredirectedRenames(renames, table)` of `@figatellultimate/core`. For a host configured by file, `formatRedirectsFile(table)` writes Netlify's and Cloudflare Pages' `_redirects`, `formatVercelRedirects(table)` the `redirects` of `vercel.json`.
- **Security headers**: `createSecurityHeaders({ csp })` of `@figatellultimate/next16/config` in `next.config.ts` `headers()`, as the example does. Outside Next.js's config, `securityHeadersOf` (over `contentSecurityPolicyOf`) of `@figatellultimate/site` gives headers as a record, which `formatHeadersFile` writes as a `_headers` file and `formatVercelHeaders` as a `vercel.json` rule. Its policy is stricter than `createSecurityHeaders`', and a Next.js page does not run under it: `default-src 'self'` with no `script-src` or `style-src` blocks Next's inline scripts and styles, and HSTS is off. For a Next.js site, pass `csp: { 'script-src': ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'"], 'style-src': ["'self'", "'unsafe-inline'"], 'img-src': ["'self'", 'data:', 'blob:'] }` (raw directives, unlike next16's `CspExtensions`) and `hsts: true`.

## Page and route factories

- `@figatellultimate/next16/pages`: `contentPage` and `sectionPage` for App Router `page.tsx` files, without `generateStaticParams`, `pageAt`, `notFound()` or paged-section metadata to write; `ownPage` for an entry's own page (below).
- `@figatellultimate/next16/routes`: `blogFeedRoute`, `blogJsonFeedRoute` (`app/[locale]/feed.json/route.ts`, the kit's `blogRoutes.jsonFeedRoute`), both answering the listing's query (below), `llmsTxtRoute`, `llmsFullRoute`, `llmsMarkdownRoute`, `oembedRoute`, `oembedUrlOf`, `ardRoute`, `aiCatalogRoute`, `localeTextRoute`, `createMarkdownProxy` and `createPageResolver`.

## An entry's own page

An app gives one entry a page of its own by putting a `page.tsx` under `app/` at the entry's URL (`app/[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass/page.tsx`): Next serves the most specific route first, so it wins over the catch-all, with nothing to declare in figatellultimate. Each kit's `own(get, children?)` returns its `{ generateMetadata, Page }`: `get` receives the URL's locale and returns the entry, usually through the generated getter (`getBlogPost`, `getPage`, `getLandingPage`), which types it, so a misspelled segment or a language the entry is not written in does not compile; the entry is rendered as its route renders it, `children` added at its end; a locale outside the site's is a 404. `blog.own` serves a post, `sections.own` a page (a docs page, a section's first page), `siteKit.own` an entry route (landing pages); `ownPage` of `@figatellultimate/next16/pages` is the same for an app's own kit.

```tsx
// app/[locale]/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass/page.tsx
import { getBlogPost } from '#figatellultimate/<collection>'; // the blog collection's module

import { LazyCastagnaStroll } from '@/components/castagna-stroll-lazy';
import { blog } from '@/lib/blog';

const own = blog.own(
  (locale) =>
    getBlogPost({
      locale,
      category: 'maquis',
      subcategory: 'corsicamon',
      slug: 'evolving-castagna-without-spilling-your-kvass',
    }),
  <LazyCastagnaStroll />,
);

export const { generateMetadata } = own;
export default own.Page;
```

The entry stays mounted everywhere: sitemap, listings, language switcher, search and llms.txt. `reserved` (a collection option) instead takes an entry out of all of these, for an entry only its dedicated route serves; use `own` to enrich an entry that keeps its place in the site.

## The kit

`@figatellultimate/next16/kit` reduces every App Router file to a few lines, for sites with `splitRoutes: true`.

- **Route handlers**, pure and free of React, safe in `route.ts` and `robots.ts`: `createNextSiteCore`, `createNextSectionBatches`, `createNextArchiveBatches` and `createNextBlogRoutes` of `@figatellultimate/next16/kit/routes`.
- **Composition roots**: `createNextSite` (`@figatellultimate/next16/kit`), `createNextSections` (`@figatellultimate/next16/kit/sections`) and `createNextBlog` (`@figatellultimate/next16/kit/blog`).
- **The layout**: wrap it in `NextLocaleDocument` or `NextUiProvider` (or `UiProvider` of `@figatellultimate/ui` directly).
- **The header**: `NextSiteHeader` and `NextHeaderBar` of `@figatellultimate/next16/kit/header`. `createNextSite({ header: { navbar } })` places the navbar: `'page'` scrolls away with the page, `'sticky'` stays at the top without detaching, a function `({ locale, url })` decides page by page, `undefined` leaves it to the theme.
- **Search and feed**: `createNextSite` shows the search (button, dialog, Ctrl+K) only with its `search` option, for a site whose build runs `figatellultimate search`, and announces an RSS feed only with `head: { feedSegment: 'feed.xml' }`. With `feedCollection: 'blog'`, the blog it serves, author and series pages announce their own. The feed takes the filters of the blog's listing, `tags` and `authors`, and `series`: `/feed.xml?tags=release&authors=ada` holds the posts `/blog?tags=release&authors=ada` shows (any of a filter's terms, every filter), `/feed.xml?series=tour` those of a series, and a term no post carries answers 404. Other taxonomies are not filters. Write no route per tag, author or series: a page written by hand announces the site's with `siteKit.announceFeeds(metadata, locale)`, and `siteKit.feedUrlOf(locale, { tags: ['release'] })` gives any other's address.
- **MDX**: `createNextMdxComponents` of `@figatellultimate/next16/kit/mdx` gives the MDX components, code groups, links and images included, and passes `headingLinks` on to `createMdxComponents`.
- **Heading links**: `createNextSite(siteCore, { mdx: { render, headingLinks } })` makes section headings links to themselves when rendering, `h2` to `h4` by default (`[2, 3]` for other levels, `false` for none); no rehype plugin is needed. A language's home page gets none, as it gets no table of contents: its headings are its parts. `siteKit.EntryPage` and `siteKit.Body` take `headingLinks: true | false` to force the choice on one page.
- **Message schemas**: `siteUiMessageSchema`, `blogUiMessageSchema` and `sectionsUiMessageSchema` of `@figatellultimate/next16/kit/messages` provide composable `ui` schema fragments for `messages/schema.ts` with zero React or Next.js runtime imports.
- **Next config**: `withPrecompiledMessages`, `createSecurityHeaders` and `FIGATELLULTIMATE_IMAGES` of `@figatellultimate/next16/config` wire precompiled `next-intl` formatting (paired with `createPrecompiled` of `@figatellultimate/use-intl/precompile`, whose `requestMessages` is what `i18n/request.ts` loads), Pagefind-compatible security headers and responsive image defaults.
- **Building blocks**: `NextSiteShell`, `NextSiteFooter`, `NextErrorPage`, `NextGlobalError`, `NextEntryPage`, `NextPostCard`, `NextSectionPages`, `NextArchivePages`, `NextTagListPage`, `NextArchiveList`, `NextBlogPosts`, `NextBlogFolderSections`, `NextBlogFolderPage`, `NextTagPage`, `NextAuthorPage`, `NextSeriesPage`, `NextPostMeta`, `NextPostFooter`, `NextPostSeries`, `NextPostSeriesPager`. Pass `backToTop` to `createNextSite` to mount the floating and inline footer back-to-top buttons automatically.

## Images and themes

- `rehypeImageSizes` of `@figatellultimate/content-collections/images` measures content images at build time, so `next/image` reserves their room.
- `SiteBackdrop`, `cardImagePriority` and `preloadDesktopCards` of `@figatellultimate/next16/images` render responsive server backdrops and preload the cards a desktop shows on arrival, without changing what a phone loads.
- `themeStylesheetRoute` of `@figatellultimate/next16/themes` serves the layouts and palettes that are not the default, loaded on demand and matched by `siteAppearanceScript` and `AppearancePicker` (`stylesheetBase`).
- Custom palettes in `createNextSite`: `appearance.palettes` accepts shipped names (`'maquis'`, `'calanque'`, `'scandola'`) and/or custom palette objects `{ name, label, stylesheet, swatches? }` (`CustomPalette`), beside or instead of the shipped ones. When a custom palette is first in `palettes`, `NextLocaleDocument` emits its `<link rel="stylesheet">` in `<head>`; non-default custom palettes load lazily in `AppearancePicker` and render-blocking before first paint in `siteAppearanceScript`. Missing or invalid `name`, `label` or `stylesheet` throws an actionable error at `createNextSite` call time.
