---
"@figatellultimate/cli": minor
"@figatellultimate/messages": minor
---

A message that uses one argument in ways no value fits, such as `{day}` beside `{day, date}`, stops the build (`message-argument-conflict`): it compiled, then showed an error on the page. An argument that is a number and a `select` with `other` is typed as a number whichever comes first, so a translation that writes them in another order is no longer refused.
