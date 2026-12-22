---
"@figatellultimate/codegen": minor
"@figatellultimate/core": minor
"@figatellultimate/next16": minor
"@figatellultimate/scaffold": minor
"@figatellultimate/site": minor
"@figatellultimate/themes": patch
---

Give each tag of a `blogPreset` blog a page of its own, with its filters, its pagination, its feed and its schema.org `CollectionPage`. Serve them with the Next.js kit's `tagsRoute` (`app/[locale]/tags/[...url]/page.tsx`) and `tagListingRoute` (`app/[locale]/tag-listing/[...term]/route.ts`), or write `tags: { terms, pages: false }` to have none: a tag that is not a lowercase URL segment needs one or the other.

A site that already has a page at `/tags`, or under it, moves the new ones with `tags: { terms, pages: { base: 'topics' } }`, or has none with `pages: false`: with split routes, `figatellultimate build` stops on two pages for one address.

They stay out of the search engines, the sitemap and the LLM artifacts unless `tags.pages` asks for them: `indexed: true` for the first two, `llms: true` for the last. `defineTaxonomy`'s `pages` takes `llms` too, off by default, with `metadata.title` naming a term.
