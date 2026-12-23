---
"@figatellultimate/scaffold": patch
"@figatellultimate/cli": patch
---

`figatellultimate add` keeps the line endings of the files it changes, and the indentation of `package.json`: a project with Windows line endings ended up with files half in each. In a monorepo, it says to install with the package manager of its lockfile.
