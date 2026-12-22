---
"@figatellultimate/codegen": minor
"@figatellultimate/core": minor
"@figatellultimate/next16": minor
"@figatellultimate/scaffold": minor
"@figatellultimate/site": minor
"@figatellultimate/themes": patch
---

Give each tag of a `blogPreset` blog a page of its own, with its filters, its pagination, its feed and its schema.org `CollectionPage`. Serve them with the Next.js kit's `tagsRoute` (`app/[locale]/tags/[...url]/page.tsx`) and `tagListingRoute` (`app/[locale]/tag-listing/[...term]/route.ts`), or write `tags: { terms, pages: false }` to have none: a tag that is not a lowercase URL segment needs one or the other.

A site can keep a page of its own at `/tags`, in its content or its app, beside `/tags/guide`: `figatellultimate build` warns of it until the config confirms it with `tags: { terms, pages: { ownRoot: true } }`. `defineTaxonomy`'s `pages` takes `ownRoot` too. The folder of the tag pages must then be `[...url]`: an optional `[[...url]]` would answer `/tags` itself, and the build stops on it (`route-shadowed`). A content page under `/tags/` is still an error with split routes: move it, or the tags with `pages: { base: 'topics' }`.

They stay out of the search engines, the sitemap and the LLM artifacts unless `tags.pages` asks for them: `indexed: true` for the first two, `llms: true` for the last. `defineTaxonomy`'s `pages` takes `llms` too, off by default, with `metadata.title` naming a term.
