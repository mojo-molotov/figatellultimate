# Draft and scheduled articles

## Drafts (`draft: true`)

Mark an unpublished article with `draft: true` in its frontmatter:

- **Development (`figatellultimate dev` / `mode: 'development'`)**: drafts are included so authors can preview them locally.
- **Production (`figatellultimate build` / `mode: 'production'`)**: `assemble` excludes drafts with `reason: 'draft'`, keeping them out of generated modules, listings, feeds, sitemaps, and search indexes.

## Scheduled publication (future `publishedTime`)

When an entry declares a collection's `metadata.publishedTime` date after the build instant (`environment.now`):

- **Development**: `scheduled: 'include'` keeps future-dated articles visible for review.
- **Production**: `figatellultimate build` passes `{ scheduled: 'exclude', now: Date.now() }` into `assemble`, which excludes future-dated articles with `reason: 'scheduled'` from generated modules, listings, feeds, sitemaps, and search indexes.
- Entries without a valid `publishedTime` are unaffected (`publishedTimeOf` returns `-Infinity`).

### Rebuild trigger required

Because figatellultimate outputs static/prerendered content at build time, a scheduled article does **not** appear automatically when its publication timestamp passes. Trigger a scheduled rebuild (for example, a daily or hourly GitHub Actions `schedule` calling a deploy hook on Vercel/Netlify/Cloudflare Pages) to publish newly due articles.
