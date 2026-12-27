---
name: honest-errors
description: Use this skill whenever designing `Result` diagnostics, CLI exit codes, error/empty states, or read-back checks including `/afk off`.
---

# Honest errors

`.claude/rules/packages-architecture.md` has the rules: expected failures are `Result` values with a discriminated `code`, and a diagnostic says where, why and how to fix. Full prose and concrete cases live in [references/cases.md](references/cases.md).

## Checklist

- **A command that failed says so in its exit code**, whatever it printed, and a required step that failed is never replaced by an empty list, a default or yesterday's data.
- **An input that names something gone answers "not found", never everything.**
- **An address the site announces answers.**
- **A report tells "nothing found" from "not checked" and "no data yet".**
- **What stops a build is a fault for certain.**
- **A check compares as the thing it checks does, and that is measured.**
- **A command's output is data only once its status says so.**
- **An element kind a measurement never reads is not a failure.**
- **A remote step's answer is not the state, and others act meanwhile.**
- **What was read is given, never looked up.**
- **A list is cut without a word.**
- **A file that is absent is told, never skipped.**
- **What stops early stops all that reads its result.**
- **A silence is a claim as well.**
- **Recognize a thing by what only it does, never by a word it often holds.**
- **A yes proves something only when a question was asked.**
- **"Done" is said of what was read back.**
- **What is missing and changes the result says so.**
- **A result that fails its own check is not written, and the last good one stays.**
- **A file that two sessions write is written on the version that was read.**
- **A list from GitHub has an end, and a refusal needs a way out.**
- **One bad line hides none of the others.**
- **What the config asks for is not there until something serves it.**
- **A name written in the config alone has no type to catch its typo.**
- **A check that read nothing says so, and fails.**
- **A failure counts only for the reason it is read for.**
- **A suggested value goes through the check that failed.**
- **A command that replaces another is tried from the state the old one left.**
