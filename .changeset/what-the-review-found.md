---
'@figatellultimate/cli': patch
'@figatellultimate/facets': patch
'@figatellultimate/next16': patch
'@figatellultimate/scaffold': patch
'@figatellultimate/ui': patch
'create-figatellultimate': patch
---

- The archive of a collection that names no `publishedTime` keeps its pages.
- In an article's link, a component that takes a single child gets it as it was written.
- In the filter of a long list, a `^` or a backquote alone matches nothing, instead of everything.
- `npm create figatellultimate`: an answer of blanks takes the default shown.
- `figatellultimate add` can be run again on a project with Windows line endings, and a lockfile left in a folder above no longer chooses the package manager unless that folder is a monorepo.
