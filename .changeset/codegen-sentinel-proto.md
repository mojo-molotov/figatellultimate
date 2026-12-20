---
'@figatellultimate/codegen': patch
---

Replace `render()` data placeholders only in identifier tokens (avoiding collisions with inline string literals and comments), and wrap `literal()` payloads containing `"__proto__":` keys in `JSON.parse(...)` to preserve own data properties.
