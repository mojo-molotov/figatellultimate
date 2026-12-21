# Triage and stale issue policy

How new issues are triaged and how inactive issues and pull requests are managed without losing valid work.

## Triage routine

Maintainers review newly opened issues regularly (target first response: **within 7 days**):

1. Check the issue uses the matching template under `.github/ISSUE_TEMPLATE/` (bug, feature, or skill) and has enough context to act on.
2. Remove `needs-triage` once scoped and apply:
   - **Type label:** `bug`, `enhancement`, `documentation`, `research`, etc.
   - **Area label:** `area:core`, `area:dx`, `area:testing`, `area:scaffolding`, `area:agents`, `area:contributors`, etc.
   - **Effort label:** `effort:S`, `effort:M`, or `effort:L` (split `effort:L` items when possible).
   - **Milestone / Project:** attach to the matching roadmap milestone and Project board.
3. Apply `good first issue` only when the issue satisfies [`docs/contributing/good-first-issues.md`](good-first-issues.md).

## Premise validation before committing (`#419`)

Before starting implementation work on an issue (especially older or high-effort ones), validate its premise once and record the outcome on the issue so the check is not repeated:

1. **Still reproducible or missing?** Check the current code, tests, and published quality reports. Note that user-feedback issues provide evidence that reading the code alone cannot replace.
2. **Duplicate or already planned?** Search open and closed issues, active pull requests, and tracking issues for overlapping work.
3. **Record evidence:** comment with concrete pointers (file paths, test output, workflow run URLs, or user reports).
4. **Pick one explicit outcome:**
   - **Confirm** the issue is still valid and ready for `Now`/`Next`.
   - **Rewrite** the scope and "Done when" criteria when part of the work already landed or the root cause changed.
   - **Close** as completed (linking the PR/commit) or duplicate (linking the canonical issue).

## Inactive issues and pull requests (reversible)

- **Never auto-close security reports** or tracking/umbrella issues (`tracking` label).
- After **90 days** without activity, add a polite comment asking whether the issue/PR is still relevant and apply a `stale` label rather than closing silently.
- After an additional **30 days** with no reply, close as `not planned` with a note stating it can be reopened at any time if the issue returns or work resumes.
- Any comment, commit, or reopen immediately clears `stale`.
