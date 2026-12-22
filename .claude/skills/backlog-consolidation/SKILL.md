---
name: backlog-consolidation
description: Use this skill whenever comparing a draft or existing issue with open and closed work, proposing duplicate or related issues during triage, closing an issue as not planned, or organizing tracking issues and waves.
---

# Backlog consolidation

Run the comparison before filing a proposal and again before clearing triage when the scope has changed. Follow [premise validation](../../../docs/contributing/triage.md#premise-validation-before-committing-419). Keep the review read-only until the user explicitly confirms each proposed closure, scope merge or link.

## Find candidates

Search by symptoms, alternate terminology, exact error messages, public API names and affected paths. Search both states and inspect the actual issue bodies and comments. For example, repeat these searches for each useful phrase.

```sh
gh issue list --state open --search '"scroll position" in:title,body,comments' --json number,title,url
gh issue list --state closed --search '"scroll position" in:title,body,comments' --json number,title,url
```

For a broader search, save the paginated results outside the repository. The CLI accepts either the number of an existing issue or a draft Markdown path. It ranks shared phrases and shows their source fields. Shared wording is a lead. Check synonyms manually when the shortlist is empty. Exclude the current issue and inspect the listed PRs or commits for any previous fix.

```sh
pool=$(mktemp)
gh api --paginate 'repos/{owner}/{repo}/issues?state=all&per_page=100' --jq '.[] | select(.pull_request == null) | {number,title,body,state,html_url}' > "$pool"
node tooling/issue-overlap.ts "$pool" "$candidate"
```

## Compare outcomes

For each plausible match, compare scope and exclusions, reproduction or evidence, affected surface and environment, then pair each acceptance check with the candidate's corresponding check. State what remains unique. For closed work, check the resolution on current dev and whether a regression needs a fresh test.

- Recommend **duplicate of** only if a single resolution covers every outcome and no separate regression needs tracking. Prefer the issue with the clearest active ownership, evidence and links. Preserve unique reproduction details.
- Recommend **relates to** for shared causes, prerequisites or tests with distinct deliverables. For example, [the iPhone scroll bug](https://github.com/mojo-molotov/figatellultimate/issues/434) and [the navigation matrix](https://github.com/mojo-molotov/figatellultimate/issues/438) share navigation scenarios. The first requires device evidence and a fix. The second covers additional paths in WebKit. Keep both.
- If evidence is inconclusive, say what check would resolve the uncertainty. A matching template, milestone or title alone never settles it.

Return one row per recommendation with both issue URLs (or the draft's source), relationship, evidence from each side, unique criteria and proposed action. Include the search scope and unresolved questions. Reuse this result during triage. Do not file a second issue or milestone to store the review.

## Close as not planned

Follow [Say no](../../../docs/contributing/triage.md#say-no) in the triage guide: it goes through the need, the objection and its proof, and the answers to try before a refusal (smaller, in parts, elsewhere, as a discussion, not yet).

## Apply confirmed decisions

Recheck status before writing. Transfer unique findings first, then link the canonical issue and explain the decision in English. Preserve independent issues and their ownership. Group related work under one tracking parent per issue, order waves by prerequisites and keep each wave usable. Confirm the final links and status afterward.
