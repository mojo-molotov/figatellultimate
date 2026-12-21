---
"@figatellultimate/next16": minor
---

Add `cspHashOf` and optional `scriptHashes`, `styleHashes`, `scriptNonce`, and `styleNonce` fields to `createSecurityHeaders` (`@figatellultimate/next16/config`) so apps can replace `'unsafe-inline'` with deterministic SHA-256 hashes or validated per-request nonces.
