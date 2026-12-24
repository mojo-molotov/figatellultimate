# Interface text

Labels, buttons, legends, hints, empty states: the few words around the content. A reader scans them, so an odd one stops them at once. No scanner catches it: read them.

## The test

Take each text out of the page and say it to someone who knows the subject but not our code. Three questions:

1. **Would they say it that way?** "Where is the same in a table?" Nobody asks that. "Is there a list of pull requests?" They do.
2. **Does it name the thing, or tell the story of the page?** "Pull request list" names. "Select a pull request to see what it carries and where it went" tells.
3. **What is lost without it?** If nothing, remove it. A hint that explains how the interface works is a sign that the interface needs fixing.

## The rules

- **Use the word the reader already uses**, the usual one of the trade: "Exceptions", "Type", "Merged on". A term of ours (train, batch, wagon) is explained once, in the sentence under the title.
- **A noun for a thing, a verb for an action.** A tab, a legend or a heading is a noun of one to three words. A button says what it does: "Copy link".
- **No sentence cut into a label.** A relative clause ("what it carries"), a pronoun without its noun ("its", "the same") or a negation ("not on main") is a sentence that lost its context.
- **The same thing has one name** in the tab, the title, the figure and the table.
- **An empty state says what is empty**, then what to do if there is something to do: "No trains yet". No joke, no reassurance.
- **A shorter text is still true of everything under it.** Before replacing one, read the code that fills its place and list the cases: rewriting one page made "No open pull requests" appear beside an open hotfix, and "No reviewed trains yet" above reviews the page could not read.
- **Sentence case, no colon after a label, no full stop on a label.** A hint or a note is a sentence, with its full stop.

## Met on our pages

| It said | It says |
| --- | --- |
| The same in a table | Pull request list |
| What stands out | Exceptions |
| On its way to dev | Open pull requests |
| On dev, not on main | Waiting for a batch |
| Merges into dev spared, each would have run every check again | Merges avoided, thanks to trains |
| Selected, with what it carries and what carried it | Selected |
| How many passes its review had | Review passes |
| It lacks a green Lint | Still needs Lint to pass |
| Nothing: every merge took its way | No exceptions |
| Pipeline Time Share | Time by tool |
| Effective cores used (CPU time ÷ wall median). Higher = better worker utilization. | CPU time divided by the median duration. More cores means more work done in parallel. |
| Optimized /_next/image requests (heaviest first) | Optimized images, heaviest first |
| Completion Comparison Across All Milestones | Progress by milestone |

They share one fault: each was written by someone describing their own code, not by someone looking at the page. The other sign is a heading that sells: Explorer, Matrix, Footprint, Telemetry, Portfolio say nothing a plain noun does not.

## Sources

Read on 23 December 2026: [Writing for user interfaces](https://www.gov.uk/service-manual/design/writing-for-user-interfaces) (GOV.UK), [UI copy](https://www.nngroup.com/articles/ui-copy/) (Nielsen Norman Group), [Writing guidelines](https://eui.elastic.co/docs/content/writing/guidelines) (Elastic).
