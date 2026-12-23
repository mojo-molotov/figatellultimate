---
"@figatellultimate/cli": minor
"@figatellultimate/codegen": patch
"@figatellultimate/messages": minor
---

A message that uses one argument in ways no value fits, such as `{size, number}` beside `{size, select, small {…} large {…}}`, stops the build (`message-argument-conflict`): it compiled, then showed an error on the page. `{day}` beside `{day, date}` is a warning, and typed as a number: a `Date` there breaks the page.

An argument takes the type that fits its every use, whatever their order, in every locale: a number and a `select` with `other` is a number, a date and a number too, a number and a choice of `1` and `2` is one of those two. A translation that formats an argument in one more way is no longer refused.
