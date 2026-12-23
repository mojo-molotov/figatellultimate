---
"create-figatellultimate": patch
---

`npm create figatellultimate` no longer stops where it could go on. Enter at the question of the locales takes the `fr, en` it shows, where it answered "At least one locale.". A folder already used, a wrong locale or a wrong address is asked again at its question, not refused after the last one. A folder whose name npm does not accept (`My Site`, `сайт`) gets a site all the same, its package named otherwise. A folder holding nothing but `.git` or `.DS_Store` counts as empty, `~` is the home folder in an answer, and the folder to go to is quoted when its path has a space.
