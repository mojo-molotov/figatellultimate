---
'@figatellultimate/use-intl': patch
---

Bound the internal `Intl` formatter cache (with unambiguous `undefined`/`null` keys), remove the unusable `number.currency` preset that threw without a currency code, return a null-prototype object from `valuesFor`, and guard `precompiled` traversal with `Object.hasOwn` and a `null` check.
