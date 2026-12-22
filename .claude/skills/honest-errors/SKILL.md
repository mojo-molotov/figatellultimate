---
name: honest-errors
description: How figatellultimate says that something failed, is missing or was not checked - errors as values, diagnostics, exit codes, empty states - and the faults met here. Use this skill whenever designing error handling, CLI exit codes, fallbacks, UI error or empty states, or diagnostic messages in packages, tooling or reports.
---

# Honest errors

`CLAUDE.md` ("Errors") has the rules: expected failures are `Result` values with a discriminated `code`, and a diagnostic says where, why and how to fix. What they do not say, learned here:

- **An input that names something gone answers "not found", never everything.** The blog's filtered feed built its filters from the terms the posts still carried: once the last post of a series was gone, `?series=tour` was an unknown parameter, ignored, and subscribers would have received the whole blog. Declare what can be asked for, then check it against what exists.
- **An address the site announces answers.** An author only documentation pages mention had a page announcing a feed that answered 404: announce a link under the same condition that serves it, and test the two together.
- **A report tells "nothing found" from "not checked" and "no data yet"**: the three look alike once drawn, and only the first is good news.
