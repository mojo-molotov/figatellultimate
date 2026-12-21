# Adopting figatellultimate in an existing Next.js 16 project

Step-by-step guide to integrate figatellultimate into an existing Next.js 16 App Router application, and how to remove it cleanly if needed.

## Prerequisites

- Node.js `>=24`
- Next.js 16 with the App Router (`app/`)

## 1. Install packages

Install the runtime packages you need and the CLI as a dev dependency:

```sh
pnpm add @figatellultimate/core @figatellultimate/next16 @figatellultimate/site @figatellultimate/ui @figatellultimate/themes @figatellultimate/content-collections
pnpm add -D @figatellultimate/cli
```

You can also scaffold optional sections (such as `blog`, `landing`, `search`, `llms`, `tailwind`) or locales with:

```sh
npx figatellultimate add --dry-run
```

## 2. Configuration files

1. **`figatellultimate.config.ts`**: declare your locales, collections, and taxonomies.
2. **`content-collections.ts`**: wrap each collection with `withFigatellultimate(...)` from `@figatellultimate/content-collections/config`.
3. **`next.config.ts`**: wrap your existing Next.js config with `withFigatellultimateNext` from `@figatellultimate/cli/next` (and optionally add `createSecurityHeaders` from `@figatellultimate/next16/config`).
4. **`package.json`**: run `figatellultimate build` before or alongside `next build` (and `figatellultimate search` after `next build` if using local Pagefind search).
5. **`.gitignore`**: ignore generated artifacts (`.figatellultimate/`, `.content-collections/`, `public/pagefind/`).

## 3. Routing changes

- Place localized content routes under `app/[locale]/` (or match your configured locale notation).
- Wire generated modules from `.figatellultimate/` into your App Router pages using `@figatellultimate/next16` helpers (`NextUiProvider`, `NextNavigationScroll`, `NextLink`).
- Optionally add `app/sitemap.ts` and `app/robots.ts` backed by `@figatellultimate/site` and `@figatellultimate/next16`.
- Keep existing non-content routes untouched; figatellultimate only owns the routes you mount.

## 4. Styling changes

Import the base design system tokens and a theme stylesheet once in your root layout (or global stylesheet):

- `@figatellultimate/ui/styles.css`
- `@figatellultimate/themes/base.css` and a layout/palette stylesheet (e.g. `@figatellultimate/themes/scandola.css` or `@figatellultimate/themes/maquis.css`)
- If using Tailwind CSS, import `@figatellultimate/themes/tailwind.css`.

## 5. Verify

```sh
npx figatellultimate inspect
npx figatellultimate check
pnpm build
```

## Removing the integration

1. Remove `withFigatellultimateNext` and `createSecurityHeaders` wrappers from `next.config.ts`.
2. Remove the routes mounted under `app/[locale]/` (plus `app/sitemap.ts` / `app/robots.ts` if added exclusively for figatellultimate).
3. Remove the `@figatellultimate/ui` and `@figatellultimate/themes` stylesheet imports from your global CSS / root layout.
4. Delete `figatellultimate.config.ts`, `content-collections.ts`, and generated folders (`.figatellultimate/`, `.content-collections/`, `public/pagefind/`).
5. Uninstall the `@figatellultimate/*` packages from `package.json` and restore your original `build` / `dev` scripts.
