# Configuration and content

Everything is declared once in `figatellultimate.config.ts`, as data: each `define…` validates its part where it is written and throws, saying what to fix, on an invalid declaration. For standard sections, prefer the high-level business presets (`pagesCollection`, `blogPreset`, `landingPagesCollection` from `@figatellultimate/core`) over hand-assembling grammars, `folderPages` and taxonomies; they compile to the exact same validated collections and mix freely with `defineCollection` / `defineTaxonomy`. Each used tag has its page at `/tags/<tag>` by default; `tags: { terms, pages: false }` for none, or `pages: { base, perPage, index, indexed, llms, root }`. `root` says what `/tags` itself serves: `'list'` (the default: the used tags with their number of posts, by `blog.tagListRoute` in `app/[locale]/tags/page.tsx`), the same with options (`{ title, description, counts, indexed, llms }`, the first two being message keys), `'own'` (a page the site writes, in the content or the app) or `'none'`; the build warns when the site does otherwise (`own-root`). In `defineTaxonomy`, `root` left out means no list, and no check of what is there. A tag's page stays `noindex` and out of the sitemap unless `indexed: true`, and out of `llms.txt` and `llms-full.txt` unless `llms: true`; each is asked for on its own. It is served by the blog kit's `blog.tagsRoute` (`app/[locale]/tags/[...url]/page.tsx`) and `blogRoutes.tagListingRoute` (`app/[locale]/tag-listing/[...term]/route.ts`).

```ts
import { join } from 'node:path';

import { createContentCollectionsSource } from '@figatellultimate/content-collections';
import {
  blogPreset,
  defineConfig,
  defineLocales,
  landingPagesCollection,
  pagesCollection,
} from '@figatellultimate/core';

const blog = blogPreset({
  pagination: { root: 4, category: 2, subcategory: 6 },
  tags: ['release', 'guide'],
  authors: { terms: { ada: { avatar: '/authors/ada.jpeg' } }, perPage: 12, bios: true },
  series: { terms: ['type-discipline'], orderField: 'seriesOrder' },
  navLabel: 'nav.blog',
});

export default defineConfig({
  locales: defineLocales({ list: { fr: { label: 'Français' }, en: { label: 'English' } }, default: 'fr' }),
  collections: {
    pages: pagesCollection({ llms: { include: ['docs', 'docs/*'], exclude: 'llmExclude' } }),
    ...blog.collections,
    landingPages: landingPagesCollection(),
  },
  taxonomies: { ...blog.taxonomies },
  navigation: [{ collection: 'pages', depth: 1, menus: false }, ...blog.navigation],
  // Required: one route serves every page (`false`), or a route per base (`true`).
  splitRoutes: true,
  messages: { directory: 'messages', schema: 'schema.ts', runtime: 'use-intl' },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
```

## Collections and their grammar

A collection gathers documents sharing a path shape. `entry` names its generated API (`blogPost` gives `getBlogPost`), `base` prefixes its URLs, and `grammar` says what each folder means:

| Part                            | Meaning                                                          |
| ------------------------------- | ---------------------------------------------------------------- |
| `segment('name')`               | One folder, its value named.                                     |
| `rest('name')`                  | Any depth of folders, for free-form trees such as documentation. |
| `locale()`                      | The language folder. The default language has none with the `implicit` notation, its own with `explicit`. |
| `slug()`                        | The file name, always last.                                      |
| `join('-', 'category', 'slug')` | In `route`: two parts joined into one URL segment.               |

| Option                                        | Effect                                                                                       |
| --------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `route`                                       | How the URL is composed from the grammar's parts.                                            |
| `reserved` | Keys served by a dedicated route only (`'pricing'`, `'lp/*'`), taken out of the sitemap, listings, navigation and search; to keep an entry everywhere and still give it a page of its own, use a kit's `own` (`references/nextjs.md`). |
| `indexForbiddenUnder`, `indexForbiddenAtRoot` | Where an `index.mdx` is not allowed.                                                         |
| `draft`                                       | The boolean field marking drafts, left out of production builds.                             |
| `testOnly`                                    | Keys of test content, left out of production builds.                                         |
| `shared`                                      | Fields translations take from the default language when they leave them out.                 |
| `strict` | `true` requires each entry in every language, `false` does not; left out (or `null`), the locales' `strict`. Also an option of `pagesCollection`, `landingPagesCollection` and `blogPreset`. |
| `references`                                  | Frontmatter fields referencing a taxonomy.                                                   |
| `metadata`                                    | The fields holding title, description, image, dates, robots, boolean `noindex`, canonical URL and `order`. The presets read `title`, `description` and `image` by default (`pagesCollection` also `order`, `blogPreset` also `date`), what you write completing them; `defineCollection` reads only what you name. |
| `indexed`                                     | `false` marks pages of the collection (or `blogPreset` / taxonomy `pages`) `noindex` and takes them out of `sitemap.xml` and `llms.txt`. Local search and feeds can still show them. An entry can opt back in with `noindex: false`, unless its own `robots` directive forbids indexing. A page indexed in one language and not in another is reported (`indexing-mismatch`, a warning). An entry’s own exclusion also keeps it out of search and feeds. |
| `llms`                                        | What it exposes to LLMs: `{ include: ['docs', 'docs/*'], exclude: 'llmExclude' }`. A taxonomy's `pages.llms: true` exposes its term pages, whatever their `indexed`, and needs `pages.metadata.title`. |
| `searchable`                                  | Whether the local search indexes it (default `true`).                                        |
| `folderPages`                                 | Folders with a page of their own (`root`, `levels`, `preview`, `perPage`, `index`, `images`). |
| `mounted`                                     | `false`: no page at all, read through its getters only (a taxonomy's content).               |
| `messages`                                    | Fields each folder must have in every language's messages (`$root` for the collection's own). |
| `related` | Related entries: `{ weights, limit }` for automatic scoring, `{ mode: 'manual', field, limit }` for explicit frontmatter keys, or `{ mode: 'override', weights, field, limit }` to let an explicit list replace the scoring. An explicit key names an entry of the same collection (`news/launch`) or of another one, prefixed by its name (`pages:docs/setup`), in the entry's own language. |

A page republished from elsewhere names its original in the field `metadata.canonical` declares: an absolute URL, or the path of a page of the site (`/blog/news/launch`, checked by the build: `unknown-canonical`), never with a `#fragment`. Search engines are then sent to the original, and the page leaves the sitemap. With `noindex` (or the collection's `indexed: false`) the copy is hidden instead and its canonical is not announced: `noindex` wins when both are written. The build lists every such page with its treatment (`canonical-elsewhere`, an information).

Key patterns (`reserved`, `testOnly`, `llms.include`, a navigation item's `exclude`) are an exact key, or `prefix/*` for the prefix's descendants only. A folder page has no frontmatter: its meta description is a field of the folder's messages (`folderPages.metadata.description`), which each paginated level must then declare in `messages`.

## Locales, taxonomies, navigation, images

- `defineLocales({ list, default, notation, strict })`: `notation` says whether the default language's files have a folder: none with `'implicit'` (the default), `fr/` like the others with `'explicit'`. It moves files, not URLs. Adding a language is one line, then following the diagnostics, which report every missing message (`missing-message`). `strict: true` (`false` by default) requires every entry in every language: each one missing is a `missing-translation` error that fails the build, reported on the version that exists (the default language's when there is one) and naming the file expected; a collection's own `strict` overrides it. `urls: { defaultLocale: 'implicit' | 'explicit', trailingSlash, page }`, an option of `defineConfig` (not of `defineLocales`), sets the URL strategy used everywhere: `implicit` (the default) leaves the default language unprefixed; `page` names the segment of a paginated listing's pages (`page` by default). `trailingSlash` must agree with `next.config.ts`'s: `withFigatellultimateNext` refuses a difference. `extensions: ['.mdx', '.md']` also reads Markdown (`.mdx` only by default); the `include` of `content-collections.ts` must take the same extensions (`extension-mismatch` otherwise).
- `defineTaxonomy(terms, { messages, pages, content, ordered })`: tags and authors are closed lists; the frontmatter references terms by key and an unknown key is an error suggesting the closest one. A term may carry data (an avatar), message fields (a name), a page (`pages: { base: 'authors', perPage: 10 }`) and a long text (`content`, an unmounted collection keyed by term). A series is an ordered taxonomy (`ordered: 'seriesOrder'`): one series an entry, its place a positive whole number unique per series and language, its term page in reading order; `seriesOf` of `@figatellultimate/site` gives a post's parts and neighbours for `Series` and `Pager` of `@figatellultimate/ui`.
- `navigation`: the collections in the navbar, their order and depth. A new folder appears by itself, in every language; `exclude` leaves entries out of it (still mounted), for the app to link elsewhere.
- Images: every local image the content uses must exist in `publicDirectory` (`public`), or the build fails with `missing-image`, naming the file and suggesting the closest one.
- Links: a link of the text to an address no page of the site has is a `dead-link` warning, the closest page suggested; the app's own routes (`app/`) are recognized, a link's `#fragment` is not checked.
- `long-article` warns when a mounted page or post exceeds 35,000 Unicode code points in its body, including code and markup. Every locale uses the same threshold. Suggest shorter articles and an optional series. For an existing series, split the article into parts within that series. The warning allows the build to finish.
- `shallow-git-history` warns once per collection when entries without a frontmatter modification date are built from a shallow clone that cuts their history off: git does not know when they last changed, so their publication date (`publishedTime`) stands in, if any. Files changed after the cut keep theirs. Recommend fetching the whole history (`fetch-depth: 0` in `actions/checkout`, `GIT_DEPTH: 0` on GitLab, `git fetch --unshallow || true` before the build elsewhere, since it fails on a complete repository) or writing the `modifiedTime` field in the frontmatter. The publication date, which orders listings, always comes from the frontmatter.

## Writing content

The path of a file is its structure: no frontmatter field says which category or language it belongs to. With `[segment('category'), locale(), slug()]` under `blog`:

| File                              | Language | URL                    |
| --------------------------------- | -------- | ---------------------- |
| `content/blog/news/launch.mdx`    | default  | `/blog/news/launch`    |
| `content/blog/news/en/launch.mdx` | `en`     | `/en/blog/news/launch` |

- File and folder names are unaccented lowercase letters, digits and dashes, the extension in lowercase too: anything else fails the build (`invalid-name`), a dash at the start included; two dashes in a row or one at the end only give a warning (`untidy-name`); two names differing only by case are an error.
- Each collection reads its own folder, side by side: the same folder twice, or one inside another's, fails the build (`nested-directories`). `base` sets the address, whatever the folder. Files matched by a collection's `exclude` in `content-collections.ts` are left out silently; a file that `include` does not take is an error (`missing-document`).
- `index.mdx` is its folder's page (`content/pages/docs/index.mdx` is `/docs`).
- Unless translations are strict, a missing translation is not an error: the page exists in the languages it was written in.
- A translation writes only what differs: fields listed in `shared` come from the default language's version, and `inherit: <locale>` takes every field it leaves out from another language.
- The frontmatter is checked by the collection's schema in `content-collections.ts` (valibot, zod, any Standard Schema); add a field there before using it. A title, a description or an image written empty (`title: ''`) counts as absent, with a warning (`empty-metadata-field`): leave the field out instead.
- Callouts are GitHub's (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`, folded with `-` or `+`) through `rehypeCallouts`, shown by `Callout`: the rest of the marker's line is the title, as plain text (code and emphasis lose their style; a link, an image or a footnote's mark ends it and stays in the body); an image alone in its paragraph with a title becomes a figure, its title the caption (`rehypeFigures`). Prefer `createMdxTransform` of `@figatellultimate/content-collections/config` to wire all built-in plugins (`rehypeCodeGroups`, `rehypeCallouts`, `rehypeFigures`, `rehypeLlmExclude`, `rehypeExternalLinks`, headings, extra rehype plugins and component collection) in the right order.
- MDX is static data: no `import`, no `export`, no JSX spread (`{...props}`). An expression (`{1 + 2}`, `<Chart data={[1, 2]} />`) is evaluated once at build in an isolated V8 context, without `process`, the file system or the network, and must give text, a finite number or JSON data. The build refuses the rest (`unsupported-mdx-esm`, `unsupported-mdx-expression`, `unsupported-mdx-prop`). Make a component available to the content through the MDX components or `mdx.clientComponents`, never by importing it in the file. `mdx.evaluation` (`{ timeoutMs, memoryLimitMb }`, 100 ms and 32 MiB by default) raises the limits of one expression.
- Footnotes are GitHub's (`[^note]`, with `remarkGfm`). The `footnotes` option of `createMdxTransform` receives a file's `_meta` and returns `label` and `backLabel` in its language, and an optional `bibliography` (key to plain text, from a JSON file): `[@key]` then cites a source, listed once among the notes. An unknown key fails the build, `\[@key]` stays as written. Pass `[remarkCitations, bibliography]`, from `@figatellultimate/content-collections/llms`, in the `remarkPlugins` of `llmsMarkdownOf` too, or the Markdown for LLMs loses the sources. That bibliography is the same for every page: give a source cited in two languages one key per text (`atlas`, `atlas-en`), never one bibliography per language. The title of the notes has the class `sr-only`: the site must define it (`@source inline("sr-only");` with Tailwind CSS). After a change to the JSON file, save `content-collections.ts` for a running watch to read it.
- `draft: true` (with the collection's `draft` option) keeps a file out of production builds; `figatellultimate watch` runs in development mode and keeps drafts.
- A publication date in the future schedules an entry: `figatellultimate build` and `check` leave it out of the modules, listings, feeds, sitemap and search until a build runs after that date, while `watch` and `dev` keep it. Nothing rebuilds the site by itself when the date passes: schedule a rebuild (a daily CI job calling the host's deploy hook).
- An entry's modification date, in its metadata and the sitemap, is the frontmatter field its collection's `metadata.modifiedTime` names, when given, else the last commit of its file, else its publication date. A shallow clone has no commit date for files older than its history, and warns `shallow-git-history`: fetch the whole history in CI (`fetch-depth: 0`).
- A file leaves itself out of llms.txt with its collection's exclusion field (`llmExclude: true`); a passage with `<llm-exclude>`, blank lines around its content:

```mdx
<llm-exclude>

Shown on the page, left out of its Markdown for LLMs.

</llm-exclude>
```


For editors and validators, `collectionFrontmatterJsonSchema(name, collection, taxonomies)` of `@figatellultimate/core` derives a JSON Schema (draft 2020-12) of a collection's frontmatter from its configuration: the metadata fields, the draft and llms flags, related entries and taxonomy fields, each term an `enum`. It knows only those fields, so pass `{ strict: false }` when the collection's schema declares others; `taxonomyJsonSchema(name, taxonomy)` gives one taxonomy's terms.

To change the default language or the notation (implicit or explicit language folders), use `figatellultimate migrate default-locale <locale>` or `figatellultimate migrate notation explicit`: it prints its plan, and with `--write` moves every file, edits the config and writes `redirects.json`, all or nothing. Do not move many files by hand for that.

## Code highlighting

`rehypeHighlight` of `@figatellultimate/content-collections/shiki` colors code blocks with Shiki (install `shiki` and `@shikijs/rehype`); it goes into the `rehypePlugins` of `createMdxTransform`, with Shiki's own options and `languages: config.mdx?.highlight?.languages`. `mdx.highlight.languages` in `figatellultimate.config.ts` chooses the languages loaded, never the colors:

- `'auto'` (the default): every language of Shiki, loaded on each build.
- `'auto-optimized'`: the ones the compiled pages use, the choice to make unless there is a reason not to.
- `shikiLanguages('ts', 'sh')`: a fixed list, typed, without duplicates; a block in another language fails the build, the message naming it.

## Code groups

Consecutive code blocks marked alike become tabs: `rehypeCodeGroups` of `@figatellultimate/content-collections/config` groups them, then `CodeTabs` renders them through the MDX components. Declare each group’s stable English markers in `mdx.codeGroups` in `figatellultimate.config.ts`; `remembered` keeps the reader’s choice across the site. Labels are required `codeGroups` messages in every locale, generated in the skeleton and translated at render time, never in the config.

```ts
// figatellultimate.config.ts
mdx: {
  runtime: 'next',
  codeGroups: {
    'package-manager': { tabs: ['npm', 'pnpm', 'yarn', 'bun'], remembered: true },
    routes: { tabs: ['one-route', 'route-per-base'] },
  },
  clientComponents: {},
},
```

```ts
// messages/en.ts
const codeGroups = {
  routes: {
    label: 'Route layout',
    tabs: { 'one-route': 'One route', 'route-per-base': 'One route per base' },
  },
} as const satisfies AppMessages['codeGroups'];
```

Pass both options to the compiler too: declared in the configuration alone, the groups have their messages but no tabs.

```ts
// content-collections.ts
import config from './figatellultimate.config.ts';

const transform = createMdxTransform({
  compile: compileMDX,
  origin: SITE_ORIGIN,
  codeGroups: config.mdx?.codeGroups,
  evaluation: config.mdx?.evaluation,
  remarkPlugins: [remarkGfm],
});
```

In the content, write each variant as its own block, its marker after the language (```` ```sh npm ````, then ```` ```sh pnpm ````). A marked block alone stays a plain block. The stable marker is the tab’s value, so a remembered choice survives a language change.
