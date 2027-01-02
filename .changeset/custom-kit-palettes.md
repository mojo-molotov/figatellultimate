---
'@figatellultimate/ui': patch
'@figatellultimate/next16': patch
---

Let a site built with `createNextSite` declare custom palettes (name, label, stylesheet and optional swatches) beside
or instead of the three shipped palettes. Custom palettes load on demand in `AppearancePicker`, survive reload and
apply before first paint via `siteAppearanceScript`, and are validated with actionable errors when `label` or
`stylesheet` is missing or unsafe.
