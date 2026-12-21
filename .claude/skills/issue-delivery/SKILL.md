---
name: issue-delivery
description: Use this skill whenever finishing an issue, preparing a pull request, verifying Done when criteria with evidence, capturing lessons, or cleaning up after merge.
---

# Issue delivery

Keep the issue open while any outcome lacks evidence. Use `Refs #NUMBER` in the PR and commit text while verification is pending, including checks that need a deployment. Check the PR's linked issues before authorizing a merge so GitHub cannot close an unfinished issue automatically.

## Verify the change

Run the focused checks, then `pnpm check`. Include a changeset for changes under `packages/`. Review the actual PR diff, issue and CI for the commit being assessed.

From the repository root, set `issue` and `pr` to the two GitHub numbers. Keep the checklist outside version control.

```sh
review=$(mktemp -d)
node tooling/issue-evidence.ts "$issue" "$pr" > "$review/checklist.json"
```

Each **Done when** bullet starts pending even when its checkbox is ticked. Keep the issue, PR, head SHA and criterion text intact. For each item fill in the following fields.

- Set `kind` to `test`, `command`, `file`, `screenshot` or `human`.
- In `evidence` give a reproducible check and observed result, a file with relevant lines at the commit, or an accessible screenshot and the behavior it demonstrates. For human checks record the outstanding action and environment, then the reviewer's confirmation or a link to it.
- Set `verified` to true only after checking the evidence against that specific criterion. A command name alone or CI passing elsewhere cannot verify the result.

```sh
node tooling/issue-evidence.ts "$issue" "$pr" "$review/checklist.json" > "$review/report.md"
```

Exit 1 produces a partial report with **Human review required**. Leave the issue open and identify who can verify each gap. Exit 2 means invalid input, changed criteria or revision, or unavailable data. Stop and regenerate the checklist after resolving the cause. Exit 0 confirms complete entries. Read each result critically because the checker cannot judge the truth of a claim.

## Record the result

Review the English Markdown for accuracy, sensitive output and unintended mentions. With permission to post, publish the same report to both threads, including pending human checks. Use the existing evidence comment when updating a previous review. If one write fails, retry only the missing destination.

```sh
gh pr comment "$pr" --body-file "$review/report.md"
gh issue comment "$issue" --body-file "$review/report.md"
```

Check both returned links and the current head. After a push or an issue edit, regenerate and verify again. Use a closing keyword only once every criterion has verified evidence on both threads and CI is green. Respect review holds and merge permissions independently. After an authorized merge confirm the change on `dev`, verify any required deployment, then check the issue and project status. Propose repeatable lessons with evidence and follow **gitflow** for cleanup.
