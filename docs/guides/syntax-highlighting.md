# Syntax highlighting for code blocks

Guidelines for build-time syntax highlighting using the existing `shiki` + `@shikijs/rehype` setup in the example app (`examples/next/package.json`).

## Principles

- **Highlight at build time:** avoid shipping runtime highlighter grammars to the browser.
- **Dual-theme contrast:** emit light and dark token colors so code blocks stay legible under both themes without flashing on hydration.
- **Accessible scrolling:** ensure overflowing code blocks scroll horizontally cleanly inside their container and remain keyboard reachable.
- **Copy control & language labels:** keep optional copy buttons and language metadata unobtrusive and labelled for assistive technologies.
