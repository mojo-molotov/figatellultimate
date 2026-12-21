# Opt-in math and diagrams design

Design principles for supporting **KaTeX math** and **Mermaid diagrams** in authored Markdown/MDX content without bloating default bundles.

## Opt-in by default

- Sites that do not enable math or diagrams pay **zero** runtime JS/CSS bundle cost and gain no extra required dependencies.
- Each feature ships behind an explicit configuration flag so both can be enabled independently.

## Safety and accessibility

- **Security:** sanitize or strictly escape rendered diagram/math output and keep CSP compatibility documented (see `securityHeadersOf` in `packages/site/src/security.ts`).
- **Offline / fallback:** preserve readable source text when client-side rendering is unavailable or fails.
- **Accessibility:** expose meaningful labels/roles on rendered diagrams and keep math equations selectable and screen-reader accessible.

## Related work

- `#365` — Support math and diagrams as opt-in features
- `#431` — Support Mermaid diagrams in content
- `#432` — Support KaTeX math in content
