# Documentation feedback from user testing

Record what someone tried and where they got stuck. Link to the exact guide or example they used. Keep names and private recordings out of the log.

When the same difficulty comes up again, add the new evidence to the existing entry. Distinguish repeated attempts by one person from observations across different people. If the product behaves incorrectly, link the bug and keep the documentation question open until the behavior is understood.

## Observations

### Opening documentation on iPhone

- **Task.** Scroll to the bottom of the home page and open the [documentation](../../examples/next/content/pages/docs/index.mdx). Follow **Next** at the end of an article.
- **Friction.** [Issue #434](https://github.com/mojo-molotov/figatellultimate/issues/434) reports that the first page often opened near the bottom. The next article sometimes opened at the wrong position too. The number of independent testers is unknown.
- **Evidence needed.** After the navigation fix, repeat both paths on the affected device. Record the first visible heading and whether the reader can find the beginning without help. If the page opens at the top and the reader still misses the start, capture which heading or link they expected.
- **Decision.** Track the scroll behavior in #434. No wording change is supported by this report alone.

## Add a finding

Copy these fields for each new task.

- **Task.** Link the page and section, name the version or commit, and describe the intended outcome.
- **Friction.** Record the step, expected result and observed action. Link the anonymized report and note repeat observations.
- **Evidence needed.** State what would support a change and how to repeat the task without prompting the reader.
- **Decision.** Link the issue or edit and record the follow-up result. Send confirmed documentation changes to [#192](https://github.com/mojo-molotov/figatellultimate/issues/192).
