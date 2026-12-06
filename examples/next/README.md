# figatellultimate example: Next.js 16

Pages, a blog and landing pages (`/…`, `/blog/<category>/<subcategory>/<slug>`, `/lp/<category>-<slug>`, French unprefixed, English under `/en`), rebuilt with figatellultimate and Next.js 16.4 (App Router, classic static generation) **by configuration only**: a route per base (`splitRoutes: true`: the pages, the blog, the landing pages, the authors, the series), each page loading its own kind's client code only, locale routing and every label by next-intl over figatellultimate's typed messages, a navbar generated from the content, no collection-specific code in the library. Not published.

```sh
pnpm --filter figatellultimate-example-next example:build      # the packages it uses (as a user installs them), then figatellultimate build && next build && figatellultimate search --locale-folders, from each indexed route's folder
pnpm --filter figatellultimate-example-next example:verify     # acceptance on the built HTML and bundles
pnpm --filter figatellultimate-example-next exec next start    # try it: ⌘K or Ctrl+K for the search, /en for English
pnpm --filter figatellultimate-example-next dev                # the packages it uses, then figatellultimate build && next dev
```

| File                                                             | Role                                                                                                                                                                                                                             |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `figatellultimate.config.ts`                                            | the four collections (`pages`, `blog`, `landingPages`, `authorBios`), their metadata fields and folder titles, the taxonomies (`tags`, `authors` with avatars, `series`), the navigation |
| `content-collections.ts`                                         | frontmatter schemas (valibot) and MDX compiled with its headings in one pass (`rehypeHeadings`), cached together                                                                                                  |
| `messages/schema.ts`                                             | the shape of every locale, written once: figatellultimate's `skeleton` spread (the content's folders and terms), then the app's own keys as holes                                                                               |
| `messages/fr.ts`, `messages/en.ts`                               | every text, in locked sections composed into the locale, each `satisfies` the schema: the content's folder titles, the taxonomies' names, the components' labels (`ui.*`), also checked by figatellultimate at build time |
| `i18n/`, `proxy.ts`, `global.d.ts`                               | next-intl: routing (`as-needed`, as figatellultimate's URLs), the locale from `next/root-params`, the request's messages from `#figatellultimate/messages`, its types from figatellultimate's                                                 |
| `app/[locale]/layout.tsx`, `error.tsx`, `app/global-error.tsx`   | `<html lang dir>`, the appearance and TOC scripts, the styles, and runtime error boundaries                                                                                                                         |
| `app/[locale]/[[...url]]/page.tsx`                               | the root route (`sectionPage` of `@figatellultimate/next16/pages`): pages (home, documentation) with previous/next links and paged `/page/N` sections                                                                  |
| `app/[locale]/blog/[[...url]]/page.tsx`, `lp/[...url]`, `authors/[...url]`, `series/[...url]` | the blog’s posts and folder pages, landing pages (`contentPage`), authors’ and series’ pages: 100 % SSG via `generateStaticParams` and `findByUrl`                                                      |
| `components/layout/` (`page-shell.tsx`, `site-header.tsx`, `header-bar.tsx`, `providers.tsx`, `crumbs.tsx`, `site-footer.tsx`, `print-margins.tsx`, `appearance-previews.tsx`) | shared 100 % SSG `<PageShell>` encapsulating `<SiteHeader>`, `<PrintMargins>`, `<StructuredDataScript>` and `<LazyTableOfContents>`; `Navbar`, `SearchDialog`, `LocaleSwitcher`, `AppearancePicker`, and `UiProvider` |
| `components/content/` (`entry-page.tsx`, `mdx.tsx`, `callout.tsx`, `code.tsx`, `zoom.tsx`, `tailwind-demo.tsx`) | shared entry layout/metadata (`SearchableContent` for Pagefind) and MDX component registry (`CodeBlock` as `pre`, `ImageZoom` with `openLabel` as `img`, `Callout`)                                      |
| `components/sections/` (`section-pages.tsx`, `section-list.tsx`, `section-pagination.tsx`, `section-pagination-preload.tsx`) | section page lists (`/docs`) backed by static JSON batches (`sectionBatchItemsOf`, `loadSectionBatch`, `ResponsiveBatchList`, `BatchPagination`, `lazyResilient`, `IdlePreload`)                        |
| `components/blog/` (`pages.tsx`, `post.tsx`, `views.tsx`, `cards.tsx`, `archive.tsx`) | blog folder/author/series pages, post view (`PostMeta`, `PostFooter`), and thin wrappers over `BlogListingView` and `BlogFolderSectionsView` (`@figatellultimate/facets-react/blog`)                     |
| `lib/` (`section-batches.ts`, `blog/{data,authors,series,labels}.ts`, `site-themes.ts`, `llms.ts`, `agents.ts`, `trail.ts`, `priority.ts`) | pure server data wiring over `@figatellultimate/site` and `@figatellultimate/site/blog` (`defineBlogListing`, `blogSectionsOf`, `blogSeriesOf`, `blogSeriesBadgeOf`, `sectionBatchItemsOf`, `translatedBreadcrumbListOf`) |
| `app/sitemap.ts`, `app/robots.ts`, `app/[locale]/feed.xml/route.ts`, `oembed/`, `llms*.txt` | SEO & protocols: sitemap with translations and `x-default`, `robots.txt`, RSS (`blogFeedRoute`), oEmbed (`oembedRoute`), `llms.txt` / `llms-full.txt` (`llmsTxtRoute`, `llmsFullRoute`), ARD manifest   |
| `@figatellultimate/effects`, `@figatellultimate/themes/maquis.css` | the effects (`Effects` in the layout, `Collector` around previews) and the maquis theme (page, glass, MDX typography, where the effects show) |
| `public/covers/`, `public/authors/`                              | post covers (pixel-art placeholders) and author avatars                                                                                                                                                             |
| `scripts/verify.ts`                                              | checks the prerendered HTML, the sitemap, the search bundles and the navbar (plain Node)                                                                                                                                   |
| `scripts/load-test.ts`                                           | `pnpm example:load --posts N`: the example copied to `.tmp/`, N generated posts per locale, build and typecheck times, page weights and a navigation's bytes in Chromium, against budgets; weekly in the `Load test` workflow |

Checked weekly on Linux and Windows by the `Example app` workflow.

## Static generation, or Cache Components

Every route is prerendered (`●` in `next build`), and `example:verify` checks that every route is static; an unknown URL is a real 404, rendered on demand in its locale's layout (`app/[locale]/not-found.tsx`). To try Cache Components instead (the default in Next 17), set `cacheComponents: true` in `next.config.ts` and remove the `dynamicParams` exports, which Cache Components forbid: pages stay complete at build time, but Next then reports them as partial prerendering and serves unknown URLs with status 200 and `noindex`.

## Accepted limitations

- Landing pages are not searchable (`searchable: false`). Under `next dev` without a full build, the search box says the search is unavailable.
- The components are checked by their packages' tests (happy-dom, axe-core, keyboard, and real browsers with `pnpm test:browser`) and a Node search of the real bundles; not yet with a screen reader.
- The subcategory page prerenders its default view (cards and pagination links); a filtered URL renders on the client. The interaction itself is tested by the hook's and components' tests.
