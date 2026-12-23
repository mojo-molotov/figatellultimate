---
name: use-figatellultimate
description: Create, build and maintain a site with figatellultimate, the typed, filesystem-driven MDX content library for Next.js (`npm create figatellultimate`, figatellultimate.config.ts, the `figatellultimate` CLI and its Next plugin, the generated `#figatellultimate/*` modules, `@figatellultimate/*` packages). Use this skill whenever a project has a figatellultimate.config.ts or imports `#figatellultimate/*` or `@figatellultimate/*`, and whenever the user wants to start such a site, add a blog, landing pages, search, llms.txt, Tailwind or a language, add or move pages, posts, collections, translations, tags or authors, fix a figatellultimate build or check diagnostic, run it with next dev, wire routes, metadata, sitemap, feeds or llms.txt, or set up its local search, faceted listings, themes or UI components, even if they do not name figatellultimate.
---

# Using figatellultimate

figatellultimate turns folders of MDX files into a typed site. A file's path is its structure: the configuration declares what each folder means (a category, a language, a slug), `figatellultimate build` checks every file and writes typed modules to `.figatellultimate/`, and the app imports them through `#figatellultimate/*`. A page that does not exist has no getter, so asking for it does not compile.

```text
content/**/*.mdx ──> figatellultimate.config.ts (grammar per collection) ──> figatellultimate build
    ──> .figatellultimate/ (typed modules) ──> the app: one catch-all route or one per base, metadata, sitemap, feeds, llms.txt
```

Content Collections reads the files, validates the frontmatter with its schema and compiles the MDX (`content-collections.ts`); figatellultimate adds the structure, the URLs, the translations and the checks.

## Start a site, or add to one

A new site comes from the scaffolder, which writes the same files a hand-made project has:

```sh
npm create figatellultimate@latest my-site -- --sections blog,landing --locales fr,en --yes
```

`create-figatellultimate` asks for each option left out in a terminal; elsewhere it needs the options or `--yes`. Its options: `--sections`, `--locales`, `--default-locale`, `--origin`, `--theme`, `--palette`, `--notation`, `--[no-]tailwind`, `--[no-]search`, `--[no-]llms`, `--[no-]install`, `--package-manager`.

In an existing project, `figatellultimate add` adds a section or a brick, or a language with its messages and home page:

```sh
figatellultimate add blog search          # features: blog, landing, search, llms, tailwind
figatellultimate add locale de            # copies the default locale's messages, adds a home page
figatellultimate add --dry-run llms       # lists what it would create and change
```

It is all or nothing: when one of its edits cannot apply to a file the user changed, it writes nothing and lists the fragment to add by hand. Prefer it to wiring a feature by hand.

## Project workflow

Use the [task guide](references/workflows.md) to create, refactor or adjust a site, collection or article.

1. **Inspect the project.** Run `figatellultimate inspect --json` at the project root and repeat it after changing the configuration. Read `result` for locales, naming rules, paths, URLs, taxonomy terms, required messages, MDX components and code tabs. Check the frontmatter schema in `content-collections.ts` and the message schema named by `messages.schema`.
2. **Edit the source files.** Each build regenerates the modules in `.figatellultimate/`, overwriting any manual edits there.
3. **Check the content.** Run `figatellultimate check` for diagnostics or `figatellultimate build` to generate the modules too. With `--json`, read the `problems` array for each diagnostic's severity, code, file, message and any hints or suggestions. Fix errors and rerun the command.
4. **Typecheck the app** with its own script. In a scaffolded site, `npm run typecheck` builds the content, generates Next.js route types and runs `tsc --noEmit`. Running the compiler alone on a fresh checkout can leave route helpers such as `LayoutProps` undefined.

In development the content rebuilds on every change. With the Next plugin of `@figatellultimate/cli/next`, `next dev` runs the watch and `next build` builds first:

```ts
// next.config.ts
import { withFigatellultimateNext } from '@figatellultimate/cli/next';

export default withFigatellultimateNext({ reactStrictMode: true });
```

Without it, `figatellultimate dev -- next dev` runs the watch and starts the command once the content is built; Ctrl+C stops both. `figatellultimate watch` alone rebuilds on every change. Both run in development mode and keep drafts.

In continuous integration, use `figatellultimate check` for a content-only job. It exits non-zero on error. For jobs that need generated modules, run the project's typecheck or build script. If the script omits content generation, run `figatellultimate build` first.

Both `build` and `check` can warn about unused messages. Read the report's notes to see if the scan ran. It compiles the app and caches the result in `node_modules/.cache/figatellultimate/` until the app or its messages change. Use `--no-unused` to skip it.

`build`, `check`, `watch` and `dev` compile the pages in worker threads by themselves from about 2,000 uncached pages (four at most). `--workers <n>` sets their number, `--no-workers` compiles on the main thread, for a machine short of memory; the output is the same.

Exit codes: `0` no error; `1` content errors, each with its file; `2` an invalid config or a usage error; `3` an unexpected failure. An error keeps the last valid generated code in place; a warning does not stop the build.

Requirements: Node 24 or later (the config is TypeScript, loaded through Node's type stripping) and an ES module project (`"type": "module"`).

## The packages

| Package or entry                                                                     | Role                                                                           |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `create-figatellultimate`                                                            | `npm create figatellultimate`: a new site.                                     |
| `@figatellultimate/cli`                                                              | The `figatellultimate` command: build, check, inspect, watch, dev, search, migrate, add, completions. |
| `@figatellultimate/cli/next`                                                         | `withFigatellultimateNext`: the content built by `next dev` and `next build`.  |
| `@figatellultimate/core`                                                             | The pure core: configuration, path grammars, URLs, diagnostics.                |
| `@figatellultimate/content-collections`                                              | The adapter of Content Collections, and its MDX plugins.                       |
| `@figatellultimate/use-intl`, `@figatellultimate/use-intl/react`                     | Translators typed by the generated messages, and precompiled messages.         |
| `@figatellultimate/site`                                                             | Metadata, sitemap, feeds, breadcrumbs, structured data, llms.txt.              |
| `@figatellultimate/next16`                                                           | The Next.js 16 adapter, its entries and its kit.                               |
| `@figatellultimate/facets`, `@figatellultimate/facets/react`                         | Faceted collections, and their React components.                               |
| `@figatellultimate/search`, `@figatellultimate/search/react`                         | Local search over Pagefind, and its React components.                          |
| `@figatellultimate/ui`, `@figatellultimate/visual-effects`, `@figatellultimate/themes` | A minimal design system, decorative effects, themes.                           |
| `@figatellultimate/toc`                                                              | Headless table-of-contents model under the reading components.                 |

The generated code is wired once in `package.json`: `"imports": { "#figatellultimate/*": "./.figatellultimate/*/index.js" }`.

## Read next, by task

| Task                                                                       | Reference                                          |
| -------------------------------------------------------------------------- | -------------------------------------------------- |
| Create, refactor or adjust a site, collection or article                  | [references/workflows.md](references/workflows.md) |
| Declare collections, grammars, languages, taxonomies; write content         | [references/content.md](references/content.md)     |
| Use the generated modules; the interface's messages and their translation  | [references/generated.md](references/generated.md) |
| Routes, metadata, sitemap, feeds, llms.txt, the kit in Next.js             | [references/nextjs.md](references/nextjs.md)       |
| Local search, faceted and paginated listings, blog building blocks         | [references/listings.md](references/listings.md)   |
| Components, themes, palettes, Tailwind, inline scripts                     | [references/interface.md](references/interface.md) |

## Recipes

- **Add a page**: create the MDX file where the grammar puts it (its path is its URL), with the frontmatter the collection's schema requires; build.
- **Move the content of another site**: follow the steps of https://figatellultimate.vercel.app/en/docs/migration.md with the user: look without changing anything, ask, show the plan, and write only after their yes.
- **Translate a page**: add the same file under the language's folder (`en/`), writing only the fields that differ when the collection shares the others; build.
- **Add a language**: `figatellultimate add locale <code>`, then translate the messages it copied; by hand, add it to `defineLocales`, build, and add every message and folder field the diagnostics and the types ask for. With strict translations (`strict: true`), every entry of a strict collection must exist in the new language too: each `missing-translation` error names the file to write.
- **Add a blog, landing pages, search, llms.txt or Tailwind**: `figatellultimate add <feature>`.
- **Add a tag or an author**: add the term to its `defineTaxonomy`, then its message fields in every language; reference it by key in the frontmatter.
- **Add a collection**: declare it in `content-collections.ts` (schema, `withFigatellultimate`) and in `figatellultimate.config.ts` (`entry`, `base`, `grammar`, `metadata`); build, then import `#figatellultimate/<collection>`.
- **Give one entry a page of its own**: a `page.tsx` at its URL under `app/`, built by the kit's `own` from the generated getter; the entry stays in listings, sitemap and search (`references/nextjs.md`).
- **Change the default language or the notation**: `figatellultimate migrate default-locale <locale>` or `figatellultimate migrate notation explicit`; never move many files by hand (`references/content.md`).
- **Generate shell completions**: `figatellultimate completions <bash|zsh|fish|powershell>`.
- **Fix a diagnostic**: read its file, cause and fix line; it often suggests the closest valid name. Rebuild until none is left.
