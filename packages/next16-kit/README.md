# @figatellultimate/next16-kit

Opinionated Next.js 16 turnkey blocks composing `@figatellultimate/next16`, `@figatellultimate/ui`, `@figatellultimate/themes`, `@figatellultimate/effects`, `@figatellultimate/search-react`, `@figatellultimate/facets-react`, and `@figatellultimate/use-intl/format`.

Use this kit when you want ready-made Next.js 16 domain composition roots (`createNextSiteCore`, `createNextSectionBatches`, `createNextBlogRoutes` for pure Route Handlers, and `createNextSite`, `createNextSections`, `createNextBlog` for React pages), or individual turnkey blocks (locale document, site shell, entry page, header/footer, post card, paginated section listing, blog folder/author/series pages, post chrome, and MDX component registry) without writing adapter glue by hand. Stay on the individual `runtime` and `adapter` packages when you need full control over every slot or a different stack.

## Entry points

- `@figatellultimate/next16-kit/routes` — `createNextSiteCore`, `createNextSectionBatches`, `createNextArchiveBatches`, `createNextBlogRoutes` (pure server route-handler factories consuming `#figatellultimate/site`'s `siteManifest` directly, with zero React, `next/link` or client imports: LLMs, ARD, sitemap, robots, `section-batches`, `archive-batches`, RSS, oEmbed, static listings)
- `@figatellultimate/next16-kit` — `createNextSite` (React UI site kit: layout, 404, header/footer, MDX, entry pages), `NextLocaleDocument`, `NextUiProvider`, `NextSiteShell`, `NextSiteFooter`, `NextEntryPage`, `NextPostCard`, `NextSectionList`, `NextSectionPages`
- `@figatellultimate/next16-kit/sections` — `createNextSections` (paged section and archive pages, isolated from non-section bundles), `NextSectionList`, `NextSectionPages`, `NextArchiveList`, `NextArchivePages`
- `@figatellultimate/next16-kit/blog` — `createNextBlog` (blog, author and series pages, isolated from non-blog bundles), `NextBlogPosts`, `NextBlogFolderSections`, `NextBlogFolderPage`, `NextAuthorPage`, `NextSeriesPage`, `NextPostMeta`, `NextPostFooter`, `NextPostSeries`, `NextPostSeriesPager`, `renderBlogCards`, `BLOG_CARD_PRIORITY`
- `@figatellultimate/next16-kit/mdx` — `createNextMdxComponents`
- `@figatellultimate/next16-kit/header` — `NextSiteHeader`, `NextHeaderBar`
