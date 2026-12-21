---
name: todo-to-github
description: Use this skill whenever turning a local TODO or checklist into a reviewed GitHub issue plan, resuming an interrupted import, or reconciling local tasks with existing issues and milestones.
---

# Turn a TODO into a GitHub plan

## Inventory without changing state

Read the requested file, including unchecked tasks, checked tasks, nested bullets, priorities, owners and existing issue links. Use the user's path. A local TODO can be ignored by Git. Never stage it or publish private content merely because a plan was requested.

Collect the repository's current labels, milestones and issues. Keep both open and closed matches so an earlier delivery survives a rerun.

```sh
gh api --paginate 'repos/{owner}/{repo}/issues?state=all&per_page=100' --jq '.[] | select(.pull_request == null) | [.number,.state,.title,.html_url] | @tsv'
gh api --paginate 'repos/{owner}/{repo}/milestones?state=all&per_page=100' --jq '.[] | [.number,.state,.title] | @tsv'
gh label list --limit 100
```

For each task, follow recorded links first. Otherwise search by the source heading, intended behavior and synonyms. Compare the candidate's actual criteria and linked changes using **backlog-consolidation**. A renamed issue may still be the same work. Record confirmed matches, ambiguous candidates, completed work and genuinely new scope separately.

## Propose the mapping

Keep user priorities and prerequisite order visible in separate columns. Explain when a lower-priority prerequisite must precede its dependent. Respect explicit exclusions. Split a broad task into independently testable outcomes and group those outcomes under an existing milestone. Propose a new milestone only when no existing scope fits. Use **backlog-authoring** for the issue bodies and estimates.

For each source entry show its heading and stable identifier, action, existing issue or proposed title, milestone, priority, dependencies and verification. Use a commit permalink for a tracked TODO. For a private file use a user-approved short reference without a machine path or unpublished text. Include that reference in the proposed issue's Notes.

For example, “compare dependency graphs” needs both retained data and a viewer. Search for the two outcomes separately. If retention already exists, reference its issue as a prerequisite and plan only the missing comparison. Verify retention by replaying a publication and comparison with two known revisions.

## Validate and resume

Write the proposed creations to a temporary JSON array. Each object has `title`, `body`, `labels` and `milestone`. Supply a separate JSON object with `existingTitles`, `knownLabels` and `knownMilestones`, each an array of names from the inventory. List only open milestones as valid destinations.

```sh
pnpm issues:bulk --plan "$plan" --context "$context"
```

The dry run checks titles and metadata. Resolve conflicts and review the dependency mapping separately. Present the proposed changes before creating or editing anything on GitHub.

After approval, refresh the inventory and create one approved issue at a time in dependency order. Use the reviewed English body with `gh issue create --body-file`. Read the new issue back and record its actual URL immediately beside the original task, preserving checkboxes, indentation, annotations and existing references. Record multiple links for a split task. Creating or assigning an issue does not complete the task.

Stop on a failed or ambiguous write. Before retrying, look up the source reference and title on GitHub, including closed issues. Reconcile any issue created before a local write failed. Leave unresolved mappings and local edits intact. Finish by comparing the TODO diff with GitHub and running the mapping again. A successful second pass proposes zero creations.
