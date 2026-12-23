# Last-modified dates

Every page's modification date feeds the sitemap's `<lastmod>` and the page's JSON-LD `dateModified` field.

## Source precedence

`resolveLastModified` (`@figatellultimate/core`) evaluates candidates in strict deterministic order:

1. **Frontmatter** (`metadata.modifiedTime` on the collection): always wins when present and valid.
2. **Git commit history** (`readGitLastModified` / `readGitLastModifiedMap` from `@figatellultimate/fs-node`): newest commit date (`git log --format=%cI`) when frontmatter omits `modifiedTime` and the repository is a full clone.
3. **Filesystem mtime** (`readFilesystemLastModified` from `@figatellultimate/fs-node`): explicit last-resort fallback only when requested by the caller; `source` is reported as `'filesystem'` so reduced determinism stays visible.

If neither `modifiedTime` nor a Git commit date is available, `pageSeo` and `structuredDataOf` fall back to the entry's `publishedTime` so builds remain deterministic across clean checkouts.

## Shallow clones in CI

When `git rev-parse --is-shallow-repository` reports `true`, `readGitLastModified` returns `undefined`. `readGitLastModifiedMap` keeps the date of each file changed after the cut, and lists the others in `truncated`: `figatellultimate build` and `check` then warn (`shallow-git-history`), once per collection.

In CI, either:

- fetch full history (`fetch-depth: 0`) when Git modification dates are required, or
- keep explicit `modifiedTime` frontmatter on edited articles, or
- opt into `readFilesystemLastModified` explicitly when approximate mtime dates are acceptable.

## Sitemap and structured data

- **Sitemap (`<lastmod>`)**: `figatellultimate build` runs `readGitLastModifiedMap` once per build (single subprocess), attaches Git dates per entry keyed by collection + source path, and passes them through `emit` and `pageSeo` into `mountedUrls`. `sitemapOf` emits `<lastmod>` automatically.
- **Structured data (`dateModified`)**: `structuredDataOf(entry, fields, site, { lastModified })` resolves `frontmatter` → `lastModified` → `publishedTime` and emits `dateModified` as a W3C date.
