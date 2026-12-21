# Editor support for frontmatter schemas

Design notes for giving authors instant autocomplete and validation on Markdown/MDX frontmatter without duplicating collection definitions.

## Single source of truth

- Derive editor JSON Schema artifacts directly from each collection's declared schema (never hand-maintain a second copy).
- Emit schemas as generated build output (uncommitted) alongside other generated modules under `.figatellultimate/`.

## Editor integration goals

- Show inline diagnostics for missing required fields, invalid enum values, malformed dates, and unknown keys.
- Provide hover descriptions and defaults drawn from the schema metadata.
- Keep the generated file format standard JSON Schema so VS Code, Neovim, and JetBrains editors consume it with zero custom plugins.
