# Deployment targets and verified recipes

Only deployment flows actually exercised in this repository are listed here. Do not rely on unverified hosting recipes.

## Build command (shared)

In the [example app](../../examples/next/package.json), the production build sequence is:

```sh
pnpm --filter figatellultimate-example-next example:build
```

This runs:

1. `turbo run build --filter=figatellultimate-example-next^...` (builds workspace packages),
2. `next build` (builds the Next.js 16 application), and
3. `node scripts/search.ts` (generates the local search index).

## Targets verified in this repository

### Vercel (production example app)

- **Live deployment:** `https://figatellultimate.vercel.app`
- **Automated audit:** [`.github/workflows/lighthouse.yml`](../../.github/workflows/lighthouse.yml) runs weekly Lighthouse checks against the production deployment.
- **Note:** `examples/next/next.config.ts` applies strict security headers via `createSecurityHeaders` from
  `@figatellultimate/next16/config` (verified by `examples/next/scripts/browse.ts`). For framework-free or static
  hosts, `@figatellultimate/site` (`packages/site/src/security.ts`) provides `securityHeadersOf`,
  `formatHeadersFile` (Netlify / Cloudflare Pages `_headers`), and `formatVercelHeaders` (`vercel.json`).

### GitHub Pages (quality reports site)

- Quality reports, benchmarks, dependency graphs, and the generated roadmap are published statically via [`.github/workflows/reports-site.yml`](../../.github/workflows/reports-site.yml) to `https://mojo-molotov.github.io/figatellultimate/`.

## Known limits and gaps

- Self-hosted Node server (`next start`), Docker container, and pure static export (`output: 'export'`) recipes are not yet covered by automated verification in CI.
- Redirects and HTTP header configuration vary by host; test them against the target platform before launching.
