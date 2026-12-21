# Migrating existing Markdown content

A practical checklist for moving an existing Markdown or MDX content repository into a figatellultimate Next.js site.

## 1. Check prerequisites

- Node.js `>=24` and `pnpm` (see [supported versions](supported-versions.md)).
- An existing Next.js app (see [adopting figatellultimate in an existing Next.js app](adopt-existing-nextjs.md)) or a fresh project from `create-figatellultimate`.

## 2. Map your content layout

- Place Markdown/MDX documents inside your configured content collection directories (see the [example app](../../examples/next/content/) for a working bilingual layout).
- Map existing frontmatter fields (`title`, `description`, `date`, `updated`, `tags`, `canonical`, `noindex`) to the field names declared by each collection.
- Keep static media assets in `public/` and use root-relative paths.

## 3. Preserve URLs and SEO signals

- Verify canonical URLs and reciprocal `hreflang` alternates after building.
- Check sitemaps, RSS/JSON feeds, and structured data output against your previous site.
- Configure redirects on your hosting target for any slug that changes.

## 4. Validate content quality

- Check heading hierarchy (single `h1`, no skipped heading levels) and descriptive `alt` text on images.
- Review any missing translations across declared locales before launching.
