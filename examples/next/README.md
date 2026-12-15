# figatellultimate example: Next.js 16

A site in French and English built with every figatellultimate package and Next.js 16.4 (App Router, static generation): pages, documentation, a blog with categories, tags, authors and series, and landing pages. French is served at the root, English under `/en`. Not published.

The site is written by configuration only: the library holds no code specific to its collections.

## Commands

```sh
pnpm --filter figatellultimate-example-next dev                # build the packages it uses, then next dev with the watch
pnpm --filter figatellultimate-example-next example:build      # build the packages, then next build (the content first) and the search index
pnpm --filter figatellultimate-example-next exec next start    # serve the build; ⌘K or Ctrl+K opens the search
pnpm --filter figatellultimate-example-next example:verify     # check the built HTML, sitemap, search bundles and navbar
pnpm --filter figatellultimate-example-next example:browse     # navigate the built site in Chromium
pnpm --filter figatellultimate-example-next example:load       # build with generated posts, against time and weight budgets
pnpm --filter figatellultimate-example-next example:registry   # rewrite the large generated subcategory of the blog
```

The `Example app` workflow builds and verifies it weekly, on Linux and Windows.

The load test requires [hyperfine](https://github.com/sharkdp/hyperfine) 2 on `PATH` (for example `brew install hyperfine` on macOS). Add `--runs 5` for repeated cold timings, `--warm` for incremental build/typecheck timings, `--baseline` to compare Next without the figatellultimate wrapper, `--profile` for V8 CPU and heap profiles in Speedscope, `--suite <all|pipeline|next-attribution|profiles>` to run a single benchmark shard, `--previous <benchmark.json>` for trend comparison, and `--skip-navigation` to skip the Chromium budgets.

## Map

| Path | Holds |
| --- | --- |
| `figatellultimate.config.ts` | The locales, the collections, the taxonomies and the navigation |
| `content-collections.ts` | The frontmatter schemas (valibot) and the MDX compilation |
| `content/` | The MDX content of every collection |
| `messages/` | Every text, one file per locale, checked against `schema.ts` |
| `i18n/`, `proxy.ts` | next-intl's routing and request configuration |
| `lib/routes.ts` | The route handlers, without React (sitemap, feeds, `llms.txt`, batches) |
| `lib/site.tsx`, `lib/sections.ts`, `lib/blog.ts` | The pages, assembled by the kit of `@figatellultimate/next16` |
| `app/` | Thin route files that re-export what `lib/` builds |
| `components/` | The app's own components: an icon and two MDX demos |
| `public/` | Post covers and author avatars |
| `scripts/` | The checks above, the load test and the registry's generator |

## Static generation, or Cache Components

Every route is prerendered, and `example:verify` checks it. An unknown URL is a real 404, rendered on demand in its locale's layout (`app/[locale]/not-found.tsx`).

Cache Components (the default in Next 17) stay off, because every page would become partially static: what reads the URL, such as a listing's controls and its pagination, leaves the prerendered HTML, and `example:verify` fails on it, its searches included. To try them, set `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`, remove the `dynamic` and `dynamicParams` exports, which they forbid, and export `ensureStatic = 'navigation'` from `app/[locale]/layout.tsx`: without it, an unknown URL answers 200.

## Limitations

- Landing pages are not searchable (`searchable: false`). Under `next dev` without a full build, the search box says the search is unavailable.
- The components are tested with happy-dom, axe-core, the keyboard and real browsers, not yet with a screen reader.
- A subcategory prerenders its default view; a filtered URL renders on the client.
