# Reviewing search advice for figatellultimate

Use the [source rubric](editorial-sources.md) to decide which recommendations belong in a writing brief and which need a site check. The reviews below cover the two upstream skill files at the linked revision. Their performance estimates have not been independently reproduced here.

## Search audits

Reviewed [Corey Haines’s seo-audit 2.3.1](https://github.com/coreyhaines31/marketingskills/blob/90606af73c0848bc7d86e011a2e305c83961e0b3/skills/seo-audit/SKILL.md), particularly the multilingual checks and the evidence required for a finding.

- **Adopt for writers.** Name the reader’s task and the page that should answer it. Read the title, heading and first paragraph together in each language. If two pages promise the same task, identify their distinct outcomes before merging or rewriting either one.
- **Adopt for site checks.** Establish whether the page should be public and indexed. Inspect the built URL, canonical, language alternates, robots metadata and sitemap before editing copy. Where scripts can change structured data, compare the HTML response with the rendered page. A plain-text extraction can omit the scripts.
- **Adapt the priority order.** A broken link to the installation guide takes priority over polishing a title. The example deliberately excludes demo blog posts from its sitemap. Flag an excluded installation page, leave the demo policy intact and record the affected locale.
- **Reject automatic rewrites.** A position range alone cannot establish that a title is wrong. Ask for the query, landing page, date range and comparable observations before claiming a change improved traffic. Omit local business directories and sales comparisons from a documentation audit unless the site actually serves that need.

## Answers and citations

Reviewed [Corey Haines’s ai-seo 2.14.2](https://github.com/coreyhaines31/marketingskills/blob/90606af73c0848bc7d86e011a2e305c83961e0b3/skills/ai-seo/SKILL.md), particularly its query sampling, extraction checks and distinction between citations and recommendations.

- **Adopt for writers.** Start a section with a direct answer when the question has one. Keep the version, exceptions and supporting link close to the answer. Preserve a complete procedure when splitting it would separate a warning from the action.
- **Adapt for the generator.** Maintain one source per language. Compare a published page with its Markdown export and the locale’s index. Preserve deliberate exclusions. Escalate a proposed change to crawler access to the site owner separately from prose edits.
- **Reject fixed targets.** Skip word quotas, decorative statistics, artificial updates and a second article written solely for bots. Do not promise a percentage gain from a study on other sites or infer that a service cites a page because it can fetch it.
- **Measure only what was observed.** For a question such as “How do I exclude a page from Markdown?”, record the exact prompt, language, date, service, answer and linked URL. Check whether the cited page actually supports the answer. Record an explicit recommendation separately. Without an observed answer, report only the local checks.

## Reproduce the local checks

From the repository root, run these commands after installing dependencies.

```sh
pnpm --filter figatellultimate-example-next example:build
pnpm --filter figatellultimate-example-next example:verify
```

Use the [verification script](../../../../examples/next/scripts/verify.ts) to locate a failing assertion.

| Question | Expected evidence | Where to investigate |
| --- | --- | --- |
| Should the landing page appear in the sitemap? | Both `/lp/launch-v1` and `/en/lp/launch-v1` declare `noindex` and stay out of the sitemap. | [Indexing policy](../../../../examples/next/content/pages/en/docs/seo.mdx) and page metadata |
| Can a reader discover the localized Markdown? | `/docs/installation` links to `/docs/installation.md` and `/llms.txt`. The English CLI guide points to `/en/llms.txt`. | [Markdown configuration](../../../../examples/next/content/pages/en/docs/llms.mdx) and locale routing |
| Did the export omit the right passage? | The French Tailwind page keeps its marked passage in HTML and omits it from Markdown. The guide explaining the tag keeps its code sample. | [Tailwind source](../../../../examples/next/content/pages/docs/tailwind.mdx) and the Markdown transform |

For each failure, record the URL and locale, expected and actual output, the smallest proposed fix and the result of repeating the same check. A successful build establishes local behavior only. External indexing and answer quality require separate evidence.
