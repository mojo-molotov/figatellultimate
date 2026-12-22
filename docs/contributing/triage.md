# Triage and stale issue policy

Aim for a first response within seven days. Keep discussion on GitHub in English. Route security reports through [the security policy](../../SECURITY.md) before requesting logs or reproduction details.

## From intake to assignment

1. **Read the request in context.** Check the [issue forms](../../.github/ISSUE_TEMPLATE), edits, comments and linked PRs. Record who encounters the problem and the expected and observed behavior. Keep the reporter's original evidence when revising the scope.
2. **Reproduce or identify the gap.** For a bug, record the smallest input, command or navigation sequence, environment, revision, expected result and actual result. For mobile failures include the device, browser version and viewport state. If reproduction fails, say which configurations you tried and ask for the smallest missing detail. For a proposal, check whether the current API or documentation already solves the use case.
3. **Bound the work.** Keep one independently verifiable outcome per issue. Put exclusions in Notes. Split unrelated outcomes and link prerequisites. Give each Done when bullet a concrete check, including a manual procedure where automation cannot verify it. An early idea needs only its intent and its evidence until someone wants to start it.
4. **Compare existing work.** Search open and closed issues by symptom, component and alternate terminology. Check the linked fixes against current `dev`. A recurrence after a fix may deserve a regression issue. If two reports require different checks, keep both and describe the shared dependency. For duplicates, propose a canonical issue that preserves unique evidence and links. Confirm the decision before linking, merging scope or closing.
5. **Classify and prioritize.** Choose the most specific existing type and area. Apply exactly one confirmed effort estimate. Record the [priority and the evidence level](#priority-and-evidence) with a reason, then select the milestone and project. A severe but unreproduced bug can have high priority while investigation is pending.
6. **Check ownership.** Look for assignments, recent claims and open PRs. Confirm availability before assigning a contributor. If ownership is unclear, ask the current claimant for status and leave the work unclaimed by anyone else. Apply [good first issue](good-first-issues.md) only to eligible work.

Use `gh label list --limit 100` to check names. Types include `bug`, `enhancement`, `documentation` and `research`. Areas include `area:core` and `area:testing`. The effort scale is XS (1), S (2), M (3), L (5) and XL (8), using labels such as `effort:XS`. Consider splitting XL. Re-estimate after a split, scope change or material new evidence and recalculate the milestone total from current labels.

| Situation | What to record |
| --- | --- |
| Missing reproduction or unclear scope | Keep `needs-triage`, identify the unanswered question and name the next reviewer. |
| Scoped but waiting on another change | Clear `needs-triage`, link the blocker and apply `state:blocked`. Recheck before clearing it. |
| Ready to schedule | Clear `needs-triage`, record the owner if agreed and keep the next action visible. |
| Partly delivered | Update the remaining criteria, link the partial PR with `Refs` and keep the issue open. |

## Premise validation before committing (`#419`)

Before pickup, check current code, tests, published reports and user feedback. Cite the revision and the evidence. Agree on an outcome and post it on the issue when authorized. Preserve the earlier decision when circumstances change.

- **Confirm** the gap and how to verify the fix.
- **Rewrite** the Scope and Done when list when the premise changed. Explain which checks remain.
- **Close** after review. For completion, link the merged change and evidence for each criterion. For a duplicate, link the canonical issue and transfer unique details first. For a declined proposal, record why and what would justify reopening it.

For example, a failed mobile Next link and a missing browser regression test can share a reproduction. Link them as related. Verify the fix on the affected device and the regression check in its browser job separately.

## Priority and evidence

Every priority states its reason.

| Level | Definition |
| --- | --- |
| `P0` | Security vulnerability, data loss, or a broken `main` or `dev` that blocks all work. |
| `P1` | Regression a user meets, release blocker, or a reliability fault that slows delivery. |
| `P2` | Improvement with a clear value soon. |
| `P3` | Idea, polish or research nothing waits for. |

Say where the issue comes from, with a link: **observed** in use, a test or an audit, **requested** by someone, **measured** by a benchmark or a scanner, or **assumed**, to be verified before any large work.

## Check an issue before pickup

Run this read-only check from a checkout with its dependencies installed, with the issue's number.

```sh
gh api repos/{owner}/{repo}/issues/312 | node tooling/issue-readiness.ts
```

- **Exit 0, review.** Confirm the premise on the current `dev`. For each bullet name an observable result and a test or a manual check. Read the comments for blockers outside GitHub's dependency links.
- **Exit 1, triage.** Correct each reason it returns, then run it again before claiming the issue.
- **Exit 2, input unavailable.** Check access, the issue's state and the response. A missing dependency summary leaves the blockers unknown: do not start.

An issue ready to start has a title, a concrete **Scope**, testable **Done when** bullets, a milestone, exactly one `effort:*` label, no open blocker, and neither `state:blocked` nor `needs-triage`. For a tracking issue, pick a child.

## Inactive issues and pull requests (reversible)

After **90 days** of inactivity, check the latest code, linked PRs and blockers. Ask whether the work is still relevant and use the `stale` label if available. After **30 more days** without a reply, review for closure as `not planned` with a reopening note. Never auto-close security reports or tracking issues. A comment, commit or reopening clears the stale designation and starts a fresh review.
