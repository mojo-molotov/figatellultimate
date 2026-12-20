# Footnotes and citations design

Notes on supporting accessible, keyboard-navigable footnotes and citations in Markdown/MDX content (`#364`).

## Requirements

- **Standard Markdown syntax:** rely on `remark-gfm` footnote syntax (`[^1]`, `[^1]: ...`) already compatible with the example app pipeline rather than inventing custom syntax.
- **Accessible back-links:** every reference links to its footnote definition and every definition provides a clearly labelled return link back to the reference.
- **Print and export friendliness:** footnotes render as plain semantic HTML (`<section>`, `<ol>`, `<sup>`) without requiring client-side JavaScript.
- **Localization:** keep the screen-reader label for the footnotes section and back-link configurable via message keys.
