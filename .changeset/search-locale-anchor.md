---
'@figatellultimate/search': patch
---

Validate `locale` as a safe single path segment (and URI-encode it) when constructing the Pagefind bundle URL, and fall back to `result.url` when only `result.anchor` fails URL validation.
