# Accessibility statement

Generated sites and the [example app](../../examples/next/) target **WCAG 2.2 Level AA** conformance for the layout, navigation and interactive components shipped by figatellultimate.

## What is checked automatically

- **`axe-core` (example app).** [`examples/next/scripts/browse.ts`](../../examples/next/scripts/browse.ts) runs `axe-core` against rendered pages (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `best-practice`) plus code-block color-contrast checks across all shipped themes (`maquis`, `calanque`, `scandola`) in light and dark modes.
- **`axe-core` (scaffolded site).** [`.github/workflows/scaffold.yml`](../../.github/workflows/scaffold.yml) runs [`tooling/site-a11y.ts`](../../tooling/site-a11y.ts) against the freshly scaffolded `every section and brick` site (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `best-practice`) and publishes the result with the Scaffolding quality report.
- **Static HTML checks (example app).** [`examples/next/scripts/verify.ts`](../../examples/next/scripts/verify.ts) checks the skip link (`WCAG 2.4.1`), single `<main id="content">` landmark, and semantic heading hierarchy on every mounted URL.
- **Lighthouse.** A [scheduled workflow](../../.github/workflows/lighthouse.yml) runs `tooling/lighthouse-run.mts` against the deployed example app (`https://figatellultimate.vercel.app`) every Monday using pinned Chromium via Playwright. Reports are published on the [Lighthouse report page](https://mojo-molotov.github.io/figatellultimate/lighthouse/).
- **Browser tests.** End-to-end and browser workflows verify rendered pages, focus rings, keyboard stops in code/tables, and navigation flows across supported engines.

Lighthouse scores are currently informational: they are surfaced in the workflow summary and quality reports rather than blocking every pull request.

## Known limits

- Automated audits only catch a subset of WCAG 2.2 AA criteria. Keyboard focus order, screen-reader announcements, color contrast in custom themes and meaningful alternative text for authored media still require manual review.
- Content authors control headings, link labels, table headers and image descriptions; sites built on figatellultimate must verify their own content and custom components.

## Reporting accessibility barriers

If you encounter an accessibility issue in the example app, the CLI output or generated components, open an issue describing the page, browser or assistive technology used, and the expected behavior. See [SUPPORT.md](../../SUPPORT.md) for reporting details.
