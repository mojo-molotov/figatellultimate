# Versioned documentation design

Notes on supporting multiple documentation versions alongside the current release (`#368`).

## Principles

- **Explicit versioned URLs:** keep the latest release at the unversioned canonical URL (or redirect consistently) and mount older snapshots under explicit version prefixes (for example, `/v1/docs/...`).
- **SEO safety:** mark outdated documentation versions with clear version banners and consider canonical or `noindex` policies so search engines prioritize the current release.
- **Shared layout, isolated content:** reuse the same navigation and search components while scoping search results to the active version by default.
- **Low maintenance cost:** introduce versioned directories only when breaking documentation changes warrant keeping older snapshots online.
