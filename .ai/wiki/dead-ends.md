# Dead ends

## `Suspense` around a small lazy control costs more HTML than the control
- date: 2026-12-23
- tried: page select and pagination menus as lazy components under `Suspense`, server-rendered.
- evidence: `/blog` HTML went from 13.40 to 13.89 kB gzip; React adds its inline reveal script to the page. Drawing the control's look without `Suspense`, then replacing it in the browser: 13.32.
- stale when: React stops inlining that script.

## Shortening a small inline script is not worth it
- date: 2026-12-23
- tried: an inline script cut from 261 to 213 characters, present twice in each page (HTML and RSC payload).
- evidence: about 10 bytes gzip saved on `/docs`, 6 on `/blog`, 20 on `/`.
- consequence: look for whole features or duplicated payload, not for characters.

## One regular expression with a backreference cannot pair code spans safely
- date: 2026-12-23
- tried: a lazy body between two runs of backquotes, the closing run matched by a backreference.
- evidence: CodeQL `js/polynomial-redos`, confirmed by timing: every start tries every end.
- consequence: find the runs, then pair them from the last to the first.

## A shell proxy that shortens command output hides evidence from an agent
- date: 2026-12-23
- evidence: one diff came back as 611 lines out of 15,098, and 190 of 305 diffs of pull requests were cut, without the reader noticing.
- consequence: a review that read a cut diff is not a review. Compare the line count with `--stat`.

## The LLM Wiki application is too heavy to feed these notes
- date: 2026-12-23
- tried: reading [nashsu/llm_wiki](https://github.com/nashsu/llm_wiki) at `e08cfce65aad`, documents and page schema, nothing installed nor run.
- evidence: a desktop application (Tauri, about 3.6 MB of TypeScript and 1.3 MB of Rust sources) that reads documents through a model provider of its own, one to configure, then answers through a local server or MCP. GPL-3.0. Each contributor would need it running.
- consequence: an agent already at work reads and writes Markdown by itself, so the application adds a second model and no knowledge. Its method was kept: work a fact into the existing pages, file good answers back, look for contradictions regularly.
- stale when: these notes outgrow a word search (hundreds of pages). Look at a local Markdown search engine first.

## A GitHub wiki is a poor store for notes that agents trust
- date: 2026-12-23
- tried: the same notes in the repository's wiki, for a few hours.
- evidence: a wiki is a second git repository, without pull requests nor CI. It needed a command to clone it, publish to it and name what a stranger wrote; a folder needs `grep` and one test.
- consequence: a false note there reaches every later session unread. Here it comes with the change it is about, is reviewed with it, and follows the branch.
- lesson: the place was chosen before it was questioned. Ask first who reviews what is written there, whether it follows the branches, and whether a plain folder does the same.
- cost accepted: two branches that edit one page can conflict. If that happens often, one file per note, as the changesets do.

## Standalone `exercises` and `scope-guard` skills added idle token tax without use
- date: 2026-12-25
- tried: keeping standalone `exercises` (69 lines, 122 desc tokens) and `scope-guard` (16 lines, 55 desc tokens) skills in `.claude/skills/`.
- evidence: across 290 real transcripts (2026-11-19 to 2026-12-25), `exercises` had 0 reads and `scope-guard` had 1 read; `exercises` overlapped `agent-loops` caps/proofs and `issue-delivery` evidence, while `scope-guard`'s only repo-specific clause (disclose adjacent cleanup in commit/PR) fits in one line of `gitflow/references/commits.md`.
- consequence: both skills were dropped during the 56-to-22 consolidation; adjacent-cleanup disclosure lives in `gitflow/references/commits.md`.
- stale when: repeated review findings show scope drift that `REVIEW.md` and `gitflow` fail to prevent.
