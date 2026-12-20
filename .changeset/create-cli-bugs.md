---
'create-figatellultimate': patch
---

Confirm missing directories via `lstatSync` in `isEmptyOrMissing`, resolve relative directory paths before computing the default package name, guard `OWN_PALETTE[theme]` with `Object.hasOwn`, deduplicate locale choices in `askDefaultLocale`, and avoid self-suggesting known flags on missing option values.
