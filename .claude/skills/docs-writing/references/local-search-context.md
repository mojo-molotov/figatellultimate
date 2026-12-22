# Does repeating context improve local search?

Keep the current Pagefind index. Across 14 queries, the intended page ranked first 7 times and appeared in the first three results 13 times in **both** variants. One French result moved from third to second. Repeated labels took space from prose in nine first-result excerpts. This sample does not justify an implementation ticket.

## What changed

The [contextual retrieval experiment](https://www.anthropic.com/research/contextual-retrieval) motivated a narrower question here. Would a predictable document label help distinguish short sections without an external service?

The [CLI](../../../../packages/cli/src/pipeline/search.ts) supplies one rendered document per URL. [Indexing](../../../../packages/pagefind/src/index.ts) groups documents by language, uses the marked body and excludes code blocks and code-only tables. [Markers](../../../../packages/pagefind/src/markers.ts) supply collection and scope filters, date metadata and sort keys. A baseline Blog result returned title, breadcrumb and image metadata, collection `pages` and scope `docs`. Returning metadata does not establish that every field contributes to text ranking.

For the variant only, prepend the escaped page title, collection and locale to each rendered MDX level-two and level-three heading in the indexing input. For example, `Options` becomes `Blog · pages · en · Options`. Keep the original URL and body. This tests section context within Pagefind’s page unit. No independent chunk documents, embeddings or model calls were added.

## Results

Each expected destination represents a task. For the unqualified queries, assume the reader wants blog options or the search index. Other interpretations are possible. Results are ordered by relevance, with up to three URL slugs shown. Documentation slugs are relative to `/docs/` or `/en/docs/`. Registry entries are under the example blog. “Same” means the same ranked URLs.

| Locale and query | Expected | Current | With context | First excerpt, current → variant |
| --- | --- | --- | --- | --- |
| FR `blogPreset` | blog | blog, seo, configuration | Same | Names the call → adds labels after it |
| EN `blogPreset` | blog | blog, seo, configuration | Same | Names the call → adds labels after it |
| FR `defineLocales` | configuration | configuration | Same | Highlights `defineCollection` → unchanged |
| EN `defineLocales` | configuration | existing-project, configuration | Same | Highlights “Define” → adds labels to the wrong result |
| FR `llmExclude` | llms | llms, content, configuration | Same | Shows the exclusion tag instead of the field → unchanged |
| EN `llmExclude` | llms | llms, content, configuration | Same | Shows the exclusion tag instead of the field → unchanged |
| FR `Options` | blog | installation, blog, nextjs | Same | CLI options → repeated labels before the heading |
| EN `Options` | blog | installation, nextjs, blog | Same | CLI options → repeated labels before the heading |
| FR `Index` | search | search, diagnostics-zonza, mouflon-tally-niolo | search, diagnostics-zonza, trails-piana | Relevant search prose → title clarifies subject but adds locale and collection |
| EN `Index` | search | strict-types-bonifacio, strict-types-zonza, strict-types-calvi | Same | Unrelated registry entry → unchanged |
| FR `Installation Tailwind` | tailwind | tailwind, installation, cli | Same | Stylesheet and setup remain visible |
| EN `Tailwind setup` | tailwind | tailwind, configuration | Same | Stylesheet visible → adds labels |
| FR `Options du blog` | blog | installation, nextjs, blog | installation, blog, nextjs | Site creation → labels interrupt the same topic |
| EN `Blog options` | blog | installation, nextjs, blog | Same | CLI options → labels interrupt the same topic |

## Measurement and replay

On macOS arm64, Node 26.13.0 and Pagefind 1.6.0, at commit `6edfdbb5d50a`, the example supplied 776 French and 747 English pages. Both builds reported zero indexing problems. The variant changed 6,320 headings.

| Index | Three builds (ms) | Median (ms) | Sum of generated file sizes (bytes) |
| --- | --- | --- | --- |
| Current | 1,145 / 1,199 / 1,210 | 1,199 | 4,196,975 |
| With context | 1,199 / 1,249 / 1,229 | 1,229 | 4,347,348 |

The variant added 150,373 bytes (3.6%). The 30 ms median difference fits within the run-to-run variation. File sizes include the runtime for both languages and do not measure bytes downloaded per search.

1. Run `pnpm --filter figatellultimate-example-next example:build`. Capture the CLI’s page inputs just before `indexSite`, retaining each HTML path and the original order.
2. In a disposable script, call `indexSite` with those inputs, reading each HTML file on demand. In the variant, insert the prefix just inside each opening `h2` or `h3` tagged with the corresponding `data-slot="mdx-h2"` or `mdx-h3`. Leave the visible site untouched.
3. Time the entire `indexSite` call in separate Node processes. Alternate the order across pairs, starting with the current index. Use a separate output directory per variant and sum each tree’s file sizes.
4. Serve both directories locally. In a fresh Chromium page per locale and variant, import its `pagefind.js`, call `search(query)` without filters and inspect `data()` for URLs and excerpts. The rebuilt baseline matched the example’s own index on URLs, excerpts, metadata and filters for up to ten results per query.
