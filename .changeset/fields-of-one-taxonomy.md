---
'@figatellultimate/core': patch
'@figatellultimate/codegen': patch
---

`collectionFrontmatterJsonSchema` reads a field named otherwise than its taxonomy (`author` for `authors`): it left the field out and refused it. It takes the metadata's tags as a list, and a single term for an ordered taxonomy.

A collection may reference one taxonomy by several fields: an entry naming the same series twice is no longer its own duplicate, its order is checked once, and the site manifest's type agrees with its value.
