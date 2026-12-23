---
name: honest-errors
description: Use this skill whenever designing error handling, CLI exit codes, UI error/empty states, fallbacks, or diagnostic messages in packages, tooling, or reports.
---

# Honest Errors

Never swallow failures or present partial success as complete.

## Rules

1. **Return expected failures as values:** in packages, flow expected errors through `@figatellultimate/core`'s `Result` helpers with a discriminated `code`. Throw only for programming errors or invalid configuration, documented with `@throws`.
2. **Preserve the cause and say how to fix:** every user-facing diagnostic states where it failed, why, and the next concrete action — in English.
3. **Make fallbacks explicit and observable:** never silently substitute stale data, empty lists, or default values when a required step fails. Set a non-zero exit code for CLI failures.
   - **An input that names something gone answers "not found", never everything.** The blog's filtered feed built its filters from the terms the posts still carried: once the last post of a series was gone, `?series=tour` was an unknown parameter, ignored, and subscribers would have received the whole blog. Declare what can be asked for, then check it against what exists.
   - **An address the site announces answers.** An author only documentation pages mention had a page announcing a feed that answered 404: announce a link under the same condition that serves it, and test the two together.
   - **What stops a build is a fault for certain.** A function written to filter a warning may be wrong now and then; reused to decide an error, it blocks a correct site with no way out. The check of `redirects.json` borrowed the dead links' reading of the app's routes, and refused a redirect to a page that a parameterized route answered, and those `migrate` had written to a draft. List what the check cannot know, and make that a warning that says how to settle it. The next review found five more such cases (a page in MDX, a term to come, a parameter at the root): when exceptions keep coming, stop adding them and keep the error for the one place where nothing else can answer, there the content's own addresses.
   - **A check compares as the thing it checks does, and that is measured.** Four reviews of the `redirects.json` check each found one more writing of an address it told apart and Next did not: a final slash, a query, letter case, percent-encoding. `/About` to `/about` passed, and the page redirected to itself for ever. Each fix came from what the review said, and left the next case. A small Next site with eleven redirects and nineteen requests settled all of them in a minute, and found one nobody had: `/thé` never matched. When a second review finds the same kind of fault, stop fixing, ask the real consumer, and write the comparison once from its answers.
   - **A command's output is data only once its status says so.** `gh api` prints GitHub's error on stdout: the boarding command read "Not Found" as a list of one file. Likewise, "nothing is red" is not "what must pass has passed": name what is required.
   - **A remote step's answer is not the state, and others act meanwhile.** Boarding a pull request changes its target, then merges it. Five reviews in a row each found one more way out of it: a merge done though its answer was lost, a target changed though its answer was lost, a merge into another branch meanwhile (and that same merge behind a command that succeeded), and someone else's new target overwritten by the undo. An undo reverts only what the command itself set. After the last step, failed or not, one same place reads the whole state again (merged or not, and where), and the test's table crosses each step with done, refused, done but unanswered, and done by someone else.
   - **What was read is given, never looked up.** A merge pinned to the head GitHub shows at that moment is pinned to nothing: what was pushed since the reading goes through. Four reviews said so of the skills' own commands, and `tooling/main-merge.ts` was then written with the same fault. A command that acts on what a person approved takes its SHA as an argument, and refuses any other.
   - **A list is cut without a word.** `gh pr view --json files` stops at 100 files and `gh pr list` at 30: a version pull request brings more than a hundred changesets, and the code after them would have joined `main` unseen. Page through (`gh api --paginate`) or compare with the count, and test with more than a page.
   - **A file that is absent is told, never skipped.** The comparison with npm left out an entry whose declarations were not built, and a package half built read "0 breaking". Tell what has no such file by nature (a stylesheet) from what announces one and lacks it.
   - **What stops early stops all that reads its result.** Collections inside one another left the structure empty, and the messages were still compared with it: every translated label came out as unknown, with the advice to delete it.
   - **A suggested value goes through the check that failed.** The hint for two nested folders could propose the very folder already taken.
4. **Design empty, incomplete, and unavailable states deliberately:** distinguish "nothing found" from "check skipped" or "data unavailable" in UI views and generated reports.
5. **Protect sensitive values:** never interpolate tokens, credentials, environment dumps, or private local paths into error messages or logs.
6. **Test both sides:** cover the failing condition and the user-visible explanation or exit code.
