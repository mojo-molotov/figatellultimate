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

## Inactive issues and pull requests (reversible)

- **Never auto-close security reports** or tracking/umbrella issues (`tracking` label).
- After **90 days** without activity, add a polite comment asking whether the issue/PR is still relevant and apply a `stale` label rather than closing silently.
- After an additional **30 days** with no reply, close as `not planned` with a note stating it can be reopened at any time if the issue returns or work resumes.
- Any comment, commit, or reopen immediately clears `stale`.
