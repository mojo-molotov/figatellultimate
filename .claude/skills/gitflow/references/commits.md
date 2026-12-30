# Commits

A refused commit costs a round trip, and a refused commit in a chain of commits does worse: its files stay staged, and the next commit takes them along. Write the message to the rules below, check it before committing, and commit one group at a time.

## The rules commitlint enforces

`commitlint.config.js` extends `@commitlint/config-conventional`; the `commit-msg` hook (`.husky/`) runs it on every commit.

| Part | Rule |
|---|---|
| Header | `type(scope): subject`, at most **100 characters** |
| Type | lowercase, one of `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert` |
| Subject | not empty; **not** sentence case, start case, Pascal case or upper case (starts lowercase: `add`, not `Add`); no final period |
| Body | after one blank line; **every line at most 100 characters**, wrapped by hand |
| Footer | after one blank line; lines at most 100 characters |

The 100-character limit on body lines is the one most often broken: a paragraph written on one line is refused. Wrap the body at about 90 characters, so that a word added later does not push a line over.

## Types and scopes here

- `feat`, `fix`, `refactor`, `perf`, `test` with the package's folder name as scope: `fix(next16)`, `feat(cli)`, `test(create-figatellultimate)`.
- `docs(example)` for the example site's content and pages, `feat(example)` for a new component or behavior of the example, `fix(example)` for a bug in it.
- `docs(skills)` for `.claude/skills`, `docs` without scope for CLAUDE.md or the READMEs.
- `ci(<workflow or action>)` for `.github`, `build(deps)` and `build(deps-dev)` for dependencies.
- `style` only for formatting that changes nothing a reader sees (Prettier, whitespace); text a reader sees is `docs`.

## Writing the message

- **Subject**: what the commit does, imperative and lowercase, about 50 to 80 characters: `fix(next16): lay out a locale's home page without a table of contents`. Product names keep their case inside the subject (`Next.js`, `Tailwind`), but never as its first word.
- **Body**: why, and what a reviewer would not guess from the diff, in two to five wrapped lines. No process traces ("as asked"), and no ids nor ticket numbers in the sentences: an issue is named in the footer alone, `Refs #<n>` while its proof is pending (**issue-delivery**).
- **Trailer**: the attribution line the session gives, after a blank line, copied as it is given: it names the model at work.
- **Changeset**: a change to a package goes with one (the npm-release skill says how to write it).

## Contributor credit

For feedback that shaped a change, put one trailer per line in the final paragraph of the commit. Use `Reviewed-by: @handle` for review, `Suggested-by: @handle` for an idea or `Reported-by: @handle` for a report. Reserve `Co-authored-by: Name <email>` for code contributions. Keep the trailers on the squashed commit.

For a package change, also thank the contributor in a separate paragraph after a blank line in the changeset body, for example `Thanks to @handle for the review.` Leave issue and pull request numbers out of the changeset.

## Check before committing

Prefer the deterministic commit wrapper, which checks branch and staged-file hygiene (refusing Next's generated AGENTS.md beside the example), formats and lints staged files, wraps body lines to 90 columns, validates with `commitlint`, and commits atomically:

```sh
pnpm commit:safe --header "fix(tooling): keep body lines wrapped" --body "..." --trailer "Refs #123" --fix [--knip] [--dry-run]
```

`--fix` restages each staged file whole, so it would commit the unstaged edits of a file that is staged in part. The wrapper therefore refuses before it writes anything, names the file, and leaves the index and the working tree as they were. Stage the whole file, or save its unstaged edits elsewhere, then run the wrapper again. Without `--fix`, only the staged content is committed.

To check a raw commit message by hand through commitlint alone (exits 0 when accepted):

```sh
printf '%s\n' "$MESSAGE" | pnpm exec commitlint
```

With several `-m` arguments, check the joined message (`-m` paragraphs are separated by a blank line).

Check the code after its last edit, a formatter's included: Prettier, then `eslint --fix`, then both again without writing, and `pnpm knip` when an export was added. A wagon linted before Prettier split one of its lines, and never read by knip, came back red and cost its train a whole round of CI.

## Several commits from one working tree

1. Stage one group with explicit paths (`git add packages/next16`), never `git add -A` across groups.
2. Check the staged set: `git diff --cached --stat`.
3. Commit, and stop the chain if it fails: join the steps with `&&`, never with `;`, so that a refused commit leaves the next `git add` and `git commit` unrun.
4. Next group.

Never commit the `AGENTS.md` that Next generates beside the example. Finished work is committed and pushed without asking each time, on its branch and with its pull request, never on `main` nor `dev`.

## When a commit is refused

The hook refuses before the commit is made: nothing is lost, and the files stay staged.

- Fix the message and commit again; the staged files are still the right ones.
- If a later command already committed more than its group (the staged files of the refused commit came along), undo it without touching the files, `git reset --soft HEAD~1` then `git reset`, and redo the commits one group at a time. Never after a push: then add a new commit instead.

## Adjacent cleanup

Keep diffs focused on the requested task; if a small adjacent cleanup is included, disclose it clearly in the commit body and pull request description, and file separate issues for unrelated bugs.

## Active experiments

When a commit or train matches one of the running experiments, add its trailer after a blank line:

| Trailer | When to add |
| --- | --- |
| `Experiment: exp-example-shows-features` | A PR that adds something a site can show (#1572) |
| `Experiment: exp-wait-comment` | A PR of ours held on purpose, or a change to how a wait is said; a held Dependabot update is listed on #1588 instead |
| `Experiment: exp-long-docs-pages` | A PR that adds to a documentation page, or cuts one (#1583) |
| `Experiment: exp-prose-single-pass-proof` | Prose-only lot train (no code/workflow/regex edits), 1 review pass + deterministic proof command |
| `Experiment: exp-internal-jsdoc-relax` | Edit in `packages/facets` (pilot; optional `packages/site`), once the internal `docs.test.ts` exemption is active |
| `Experiment: exp-ephemeral-change-delta` | Multi-file feature PR (>=3 files in `packages/` or `tooling/`) using create -> analyze -> implement -> converge -> `git rm .changes/<slug>.md` |
