---
"@figatellultimate/core": patch
---

An entry's reading time no longer counts its code: only the first line of a code block was left out, so a page of configuration read "24 min" for 17. An `export` over several lines, an MDX comment and `&nbsp;` are no longer counted as words either. Expect lower times on pages with code. The dead links and missing images are now looked for outside a code block that is quoted, listed, or closed by a longer fence.
