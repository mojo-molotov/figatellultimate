# Extreme content cases for visual checks

Edge-case content fixtures to include in visual regression and manual QA checks so layouts stay resilient beyond happy-path copy.

## Recommended fixtures

- **Long titles and unbreakable tokens:** 120+ character headlines, long URLs, and kebab-case slugs without spaces.
- **Multilingual length variance:** French/German strings that run 20–30% longer than English equivalents, plus no-break spaces (`\u00a0`, `\u202f`).
- **Large and tiny collections:** empty collections (`0` items), single-item listings (`1` item), and dense paginated listings (`100+` items).
- **Rich Markdown blocks:** wide tables, deeply nested lists, long code lines, and images with varying aspect ratios (ultra-wide banner, tall portrait).
- **Missing optional metadata:** entries without cover image, description, tags, or author bio.
