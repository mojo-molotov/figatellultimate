# Architecture (generated)

Generated automatically by `pnpm graphs` (`tooling/dependency-graphs.ts`) from `packages/*/package.json` and `dependency-cruiser`. Do not edit by hand.

- [Workspace graph (SVG)](workspace.svg)
- [Raw graphs (JSON)](graphs.json)

## Size and coupling

| Graph | Nodes | Arrows | Type-only | Top fan-in | Top fan-out |
| --- | ---: | ---: | ---: | --- | --- |
| `workspace` | 19 | 29 | 2 | `core` (8), `dismiss` (2), `facets` (2) | `next16` (6), `cli` (5), `codegen` (2) |

## Packages

| Package | Role | Responsibility | Workspace dependencies |
| --- | --- | --- | --- |
| `@figatellultimate/cli` | `tooling` | Build, validate and watch figatellultimate content from the command line. | `codegen`, `core`, `fs-node`, `messages`, `pagefind`, `scaffold` |
| `@figatellultimate/codegen` | `tooling` | Generate typed TypeScript modules from analyzed figatellultimate content. | `core`, `messages` |
| `@figatellultimate/content-collections` | `adapter` | Load Content Collections documents into figatellultimate for validation and site generation. | `core`, `toc` |
| `@figatellultimate/core` | `core` | Define locales, collections, taxonomies and navigation for a figatellultimate site. | none |
| `@figatellultimate/dismiss` | `runtime` | Keeps a popup closed: after a tap on its own trigger, and once its page is left. Internal, bundled into @figatellultimate/facets, @figatellultimate/search and @figatellultimate/ui. | none |
| `@figatellultimate/facets` | `runtime` | Filter, sort and paginate collections with shareable URLs and optional React controls. | none |
| `@figatellultimate/fs-node` | `adapter` | List content files and write generated modules on the Node.js filesystem. | `core` |
| `@figatellultimate/messages` | `tooling` | Check translation keys, ICU syntax, plurals and message arguments across locales. | `core` |
| `@figatellultimate/next16` | `kit` | Build Next.js 16 App Router pages and route handlers from generated figatellultimate content. | `core`, `facets`, `fs-node`, `search`, `site`, `themes`, `toc`, `ui`, `use-intl`, `visual-effects` |
| `@figatellultimate/pagefind` | `adapter` | Build a Pagefind search index for each language of a figatellultimate site. | `core` |
| `@figatellultimate/scaffold` | `tooling` | Plan and apply project files and dependencies for a selection of figatellultimate features. | `core`, `themes` |
| `@figatellultimate/search` | `runtime` | Search a figatellultimate site in the browser with Pagefind and optional React controls. | `core` |
| `@figatellultimate/site` | `runtime` | Generate metadata, sitemaps, feeds and structured data from figatellultimate content. | `core`, `facets` |
| `@figatellultimate/themes` | `adapter` | Combine layout and color stylesheets for figatellultimate sites. | none |
| `@figatellultimate/toc` | `runtime` | Build a table of contents and identify the current heading without accessing the DOM. | none |
| `@figatellultimate/ui` | `adapter` | Add React navigation, locale controls and content components to a figatellultimate site. | `facets`, `site`, `toc` |
| `@figatellultimate/use-intl` | `adapter` | Translate generated messages with typed keys and ICU arguments using use-intl. | none |
| `@figatellultimate/visual-effects` | `adapter` | Add React effects such as cursor glow, margin sparkles and animated cards to a figatellultimate site. | `facets` |
| `create-figatellultimate` | `tooling` | Create a Next.js 16 site with typed MDX content, multiple languages and optional sections. | `core`, `scaffold` |

## Dependency flow

Solid arrows (`-->`) are runtime imports; dashed arrows (`-.->`) are type-only imports. Redundant transitive edges are omitted.

```mermaid
flowchart LR
  packages_cli["cli"]
  packages_codegen["codegen"]
  packages_content_collections["content-collections"]
  packages_core["core"]
  packages_create_figatellultimate["create-figatellultimate"]
  packages_dismiss["dismiss"]
  packages_facets["facets"]
  packages_fs_node["fs-node"]
  packages_messages["messages"]
  packages_next16["next16"]
  packages_pagefind["pagefind"]
  packages_scaffold["scaffold"]
  packages_search["search"]
  packages_site["site"]
  packages_themes["themes"]
  packages_toc["toc"]
  packages_ui["ui"]
  packages_use_intl["use-intl"]
  packages_visual_effects["visual-effects"]
  packages_cli --> packages_codegen
  packages_cli --> packages_messages
  packages_messages --> packages_core
  packages_cli --> packages_scaffold
  packages_scaffold --> packages_core
  packages_scaffold --> packages_themes
  packages_cli --> packages_fs_node
  packages_fs_node --> packages_core
  packages_codegen --> packages_core
  packages_codegen -.-> packages_messages
  packages_cli --> packages_pagefind
  packages_pagefind --> packages_core
  packages_content_collections --> packages_core
  packages_content_collections -.-> packages_toc
  packages_create_figatellultimate --> packages_scaffold
  packages_facets --> packages_dismiss
  packages_next16 --> packages_fs_node
  packages_site --> packages_facets
  packages_site --> packages_core
  packages_next16 --> packages_ui
  packages_next16 --> packages_use_intl
  packages_ui --> packages_site
  packages_ui --> packages_toc
  packages_next16 --> packages_themes
  packages_next16 --> packages_visual_effects
  packages_visual_effects --> packages_facets
  packages_next16 --> packages_search
  packages_search --> packages_core
  packages_search --> packages_dismiss
```
