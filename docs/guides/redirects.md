# Managing redirects

Use `redirects.json` (generated and composed by `figatellultimate migrate`, or maintained alongside it) to preserve old URLs when slugs or locale prefixes change.

## Validate redirects

`validateRedirects(table, mountedUrls)` from `@figatellultimate/core` compares addresses as Next matches them: by the path a browser sends, with or without its final slash, in any letter case, written plain or percent-encoded. It checks:

- **Invalid paths** (`invalid`): `from` must start with `/` and hold no query nor fragment, which hosts leave out when they match it, and `to` must start with `/` or `http(s)://`.
- **Duplicate sources** (`duplicate`): each `from` path may appear once.
- **Loops** (`loop`): self-redirects (`/a -> /a`, `/a/ -> /a`) and multi-hop cycles (`/a -> /b -> /a`).
- **Chains** (`chain`): `/a -> /b -> /c`, reporting the final hop so `/a` can point directly to `/c`.
- **Missing targets** (`missing-target`): internal destinations missing from `mountedUrls`.

Use `findUnredirectedRenames(renames, table)` to warn when a renamed/moved content file has no corresponding entry in `redirects.json`.

## Export for hosting targets

- **Next.js**: `toNextRedirects(table)` from `@figatellultimate/next16`.
- **Netlify / Cloudflare Pages**: `formatRedirectsFile(table)` from `@figatellultimate/core` produces `_redirects` lines (`/old /new 301`).
- **Vercel**: `formatVercelRedirects(table)` from `@figatellultimate/core` produces `vercel.json` `redirects` entries.
