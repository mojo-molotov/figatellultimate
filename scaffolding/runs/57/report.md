# Scaffolding: Bun

- package manager: bun 1.2.22
- Bun uses the local registry and its npm login.
- results: 5 passed, 1 skipped

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `bun create figatellultimate site --sections blog --locales en --no-tailwind --package-manager bun` | ✓ |
| Build and typecheck | `bun run build && bun run typecheck` | ✓ |
| Check accessibility with axe-core | `node tooling/site-a11y.ts site` | ⏭ |
| Edit, break and repair a page while it runs | `bun run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add landing && bun install && bun run build && bun run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `bun run build` | ✓ |

<details><summary>Console output: create</summary>

```
Resolving dependencies
Resolved, downloaded and extracted [84]
Saved lockfile
Create a figatellultimate site
Created 48 files in site.
bun install v1.2.22 (6bafe260)
Resolving dependencies
Resolved, downloaded and extracted [1608]
Saved lockfile

+ @types/node@24.19.5 (v26.6.12 available)
+ @types/react@19.3.0 (v19.3.4 available)
+ @types/react-dom@19.3.0
+ typescript@6.0.3 (v7.1.2 available)
+ @content-collections/core@0.15.5 (v0.15.6 available)
+ @content-collections/mdx@0.2.2
+ @figatellultimate/cli@0.1.0
+ @figatellultimate/content-collections@0.1.0
+ @figatellultimate/core@0.1.0
+ @figatellultimate/next16@0.1.0
+ @figatellultimate/site@0.1.0
+ @figatellultimate/themes@0.1.0
+ @figatellultimate/ui@0.1.0
+ @figatellultimate/use-intl@0.1.0
+ @figatellultimate/visual-effects@0.1.0
+ @shikijs/rehype@4.6.1 (v4.7.0 available)
+ @wrksz/themes@2.1.2
+ icu-minify@4.15.3 (v4.16.0 available)
+ next@16.4.6 (v16.5.3 available)
+ next-intl@4.17.1 (v4.17.4 available)
+ react@19.3.1
+ react-dom@19.3.1
+ remark-gfm@4.0.1
+ shiki@4.6.1 (v4.7.0 available)
+ valibot@1.6.0

373 packages installed [9.22s]
Next steps:
  cd site
  bun run dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
```

</details>
<details><summary>Console output: build and typecheck</summary>

```
$ next build && node scripts/search.ts
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 5 entries · 0 excluded (production) · 184 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 28 written · 0 unchanged · 0 removed · 1802 ms
Done
✓ Running next.config.ts took 2.3s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 4.9s
  Running TypeScript ...
  Finished TypeScript in 1939ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/27) ...
  Generating static pages using 3 workers (6/27) 
  Generating static pages using 3 workers (13/27) 
  Generating static pages using 3 workers (20/27) 
✓ Generating static pages using 3 workers (27/27) in 375ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /en/docs
│ └ ● /en/docs/getting-started
├   /[locale]/author-listing/[...term]
│ ├ ● /en/author-listing/editors
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ ├ ● /en/blog
│ └ ● /en/blog/news
├   /[locale]/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /en/listing/news
│ ├ ● /en/listing/pages/1
│ └ ● /en/listing/news/pages/1
├   /[locale]/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ └ ● /en/llms/docs/getting-started
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ └ ● /en/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words
Done: public/pagefind/<locale>/pagefind.js
$ figatellultimate build && next typegen && tsc --noEmit
figatellultimate build
✓ 5 entries · 0 excluded (production) · 175 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 28 unchanged · 0 removed · 1771 ms
Done
figatellultimate build
✓ 5 entries · 0 excluded (production) · 114 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 28 unchanged · 0 removed · 285 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: accessibility (axe-core)</summary>

```
No console output: the step did not run.
```

</details>
<details><summary>Console output: edit a page while it runs</summary>

```
✓ the home page answers (5 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
```

</details>
<details><summary>Console output: add, install, rebuild and typecheck</summary>

```
figatellultimate add

Written
  + app/[locale]/lp/[...url]/page.tsx
  + content/landing-pages/launch/welcome.mdx
  ~ content-collections.ts
  ~ figatellultimate.config.ts
  ~ package.json


Next steps
  bun install

Added landing.
bun install v1.2.22 (6bafe260)

Checked 374 installs across 454 packages (no changes) [12.00ms]
$ next build && node scripts/search.ts
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 6 entries · 0 excluded (production) · 208 ms

0 errors, 0 warnings, 2 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 10 written · 22 unchanged · 0 removed · 1941 ms
Done
✓ Running next.config.ts took 2.5s

  Creating an optimized production build ...
✓ Compiled successfully in 2.2s
  Running TypeScript ...
  Finished TypeScript in 1854ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/28) ...
  Generating static pages using 3 workers (7/28) 
  Generating static pages using 3 workers (14/28) 
  Generating static pages using 3 workers (21/28) 
✓ Generating static pages using 3 workers (28/28) in 373ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /en/docs
│ └ ● /en/docs/getting-started
├   /[locale]/author-listing/[...term]
│ ├ ● /en/author-listing/editors
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ ├ ● /en/blog
│ └ ● /en/blog/news
├   /[locale]/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /en/listing/news
│ ├ ● /en/listing/pages/1
│ └ ● /en/listing/news/pages/1
├   /[locale]/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ └ ● /en/llms/docs/getting-started
├   /[locale]/lp/[...url]
│ └ ● /en/lp/launch-welcome
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ └ ● /en/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words · 1 not searchable
Done: public/pagefind/<locale>/pagefind.js
$ figatellultimate build && next typegen && tsc --noEmit
figatellultimate build
✓ 6 entries · 0 excluded (production) · 111 ms

0 errors, 0 warnings, 2 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 32 unchanged · 0 removed · 1790 ms
Done
figatellultimate build
✓ 6 entries · 0 excluded (production) · 115 ms

0 errors, 0 warnings, 2 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 32 unchanged · 0 removed · 306 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: Cache Components and partial prefetching</summary>

```
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
```

</details>
<details><summary>Generated project tree</summary>

```
site/
├── app/
│   ├── [locale]/
│   │   ├── [[...url]]/
│   │   │   └── page.tsx
│   │   ├── author-listing/
│   │   │   └── [...term]/
│   │   │       └── route.ts
│   │   ├── authors/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── blog/
│   │   │   └── [[...url]]/
│   │   │       └── page.tsx
│   │   ├── feed.xml/
│   │   │   └── route.ts
│   │   ├── listing/
│   │   │   └── [[...folder]]/
│   │   │       └── route.ts
│   │   ├── llms/
│   │   │   └── [[...url]]/
│   │   │       └── route.ts
│   │   ├── llms-full.txt/
│   │   │   └── route.ts
│   │   ├── llms.txt/
│   │   │   └── route.ts
│   │   ├── lp/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── oembed/
│   │   │   └── [...url]/
│   │   │       └── route.ts
│   │   ├── section-batches/
│   │   │   └── [...slug]/
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml/
│   │   └── route.ts
│   ├── themes/
│   │   └── [name]/
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content/
│   ├── blog/
│   │   └── news/
│   │       ├── first-post.mdx
│   │       └── second-post.mdx
│   ├── landing-pages/
│   │   └── launch/
│   │       └── welcome.mdx
│   └── pages/
│       ├── docs/
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       └── index.mdx
├── i18n/
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib/
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages/
│   ├── en.ts
│   └── schema.ts
├── public/
│   ├── authors/
│   │   └── editors.svg
│   ├── covers/
│   │   ├── placeholder-1.jpeg
│   │   ├── placeholder-2.jpeg
│   │   └── placeholder-77.jpeg
│   └── pagefind/
│       └── en/
│           ├── filter/
│           │   └── en_60fb7c6.pf_filter
│           ├── fragment/
│           │   ├── en_23f5154.pf_fragment
│           │   ├── en_2e349b1.pf_fragment
│           │   ├── en_38cc3db.pf_fragment
│           │   ├── en_ba61916.pf_fragment
│           │   └── en_e8f15c2.pf_fragment
│           ├── index/
│           │   └── en_161fc4f.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.en_821d88823b.pf_meta
│           ├── pagefind.js
│           ├── wasm.en.pagefind
│           └── wasm.unknown.pagefind
├── scripts/
│   └── search.ts
├── .gitignore
├── bun.lock
├── content-collections.ts
├── figatellultimate.config.ts
├── global.d.ts
├── next-env.d.ts
├── next.config.ts
├── package.json
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

</details>
# Scaffolding: Yarn

- package manager: yarn 4.9.2
- Yarn uses node-modules, permits a new lockfile in CI and allows HTTP for localhost.
- results: 5 passed, 1 skipped

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `yarn create figatellultimate site --sections blog --locales en --no-tailwind --package-manager yarn` | ✓ |
| Build and typecheck | `yarn run build && yarn run typecheck` | ✓ |
| Check accessibility with axe-core | `node tooling/site-a11y.ts site` | ⏭ |
| Edit, break and repair a page while it runs | `yarn run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add landing && yarn install && yarn run build && yarn run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `yarn run build` | ✓ |

<details><summary>Console output: create</summary>

```
[94m➤[39m YN0000: · Yarn 4.9.2
[94m➤[39m [90mYN0000[39m: ┌ Resolution step
::group::Resolution step
[94m➤[39m YN0085: │ [38;5;70m+[39m [38;5;173mcreate-figatellultimate[39m[38;5;111m@[39m[38;5;111mnpm:0.1.0[39m, [38;5;166m@clack/[39m[38;5;173mcore[39m[38;5;111m@[39m[38;5;111mnpm:1.6.0[39m, [38;5;166m@clack/[39m[38;5;173mprompts[39m[38;5;111m@[39m[38;5;111mnpm:1.9.0[39m, [38;5;166m@figatellultimate/[39m[38;5;173mcore[39m[38;5;111m@[39m[38;5;111mnpm:0.1.0[39m, and [38;5;220m17[39m more.
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed in 0s 305ms
[94m➤[39m [90mYN0000[39m: ┌ Fetch step
::group::Fetch step
[94m➤[39m YN0013: │ [38;5;220m21[39m packages were added to the project ([38;5;160m+ 16.21 MiB[39m).
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed in 0s 427ms
[94m➤[39m [90mYN0000[39m: ┌ Link step
::group::Link step
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed
[94m➤[39m YN0000: · Done in 0s 820ms

Create a figatellultimate site
Created 48 files in site.
[94m➤[39m YN0000: · Yarn 4.9.2
[94m➤[39m [90mYN0000[39m: ┌ Resolution step
::group::Resolution step
[94m➤[39m YN0085: │ [38;5;70m+[39m [38;5;166m@content-collections/[39m[38;5;173mcore[39m[38;5;111m@[39m[38;5;111mnpm:0.15.5[39m, [38;5;166m@content-collections/[39m[38;5;173mmdx[39m[38;5;111m@[39m[38;5;111mnpm:0.2.2[39m, [38;5;166m@figatellultimate/[39m[38;5;173mcli[39m[38;5;111m@[39m[38;5;111mnpm:0.1.0[39m, and [38;5;220m463[39m more.
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed in 7s 292ms
[94m➤[39m [90mYN0000[39m: ┌ Post-resolution validation
::group::Post-resolution validation
[93m➤[39m YN0086: │ Some peer dependencies are incorrectly met by dependencies; run [38;5;111myarn explain peer-requirements[39m for details.
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed
[94m➤[39m [90mYN0000[39m: ┌ Fetch step
::group::Fetch step
[94m➤[39m YN0013: │ [38;5;220m363[39m packages were added to the project ([38;5;160m+ 473.36 MiB[39m).
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed in 8s 672ms
[94m➤[39m [90mYN0000[39m: ┌ Link step
::group::Link step
[94m➤[39m YN0007: │ [38;5;173mesbuild[39m[38;5;111m@[39m[38;5;111mnpm:0.25.12[39m must be built because it never has been before or the last one failed
[94m➤[39m YN0007: │ [38;5;173misolated-vm[39m[38;5;111m@[39m[38;5;111mnpm:7.0.3[39m must be built because it never has been before or the last one failed
[94m➤[39m YN0007: │ [38;5;166m@parcel/[39m[38;5;173mwatcher[39m[38;5;111m@[39m[38;5;111mnpm:2.6.0[39m must be built because it never has been before or the last one failed
[94m➤[39m YN0007: │ [38;5;166m@swc/[39m[38;5;173mcore[39m[38;5;111m@[39m[38;5;111mnpm:1.16.32 [04c6a][39m must be built because it never has been before or the last one failed
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed in 2s 586ms
[93m➤[39m YN0000: · Done with warnings in 18s 599ms
Next steps:
  cd site
  yarn dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
```

</details>
<details><summary>Console output: build and typecheck</summary>

```
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 5 entries · 0 excluded (production) · 166 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 28 written · 0 unchanged · 0 removed · 1674 ms
Done
✓ Running next.config.ts took 2.2s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 4.4s
  Running TypeScript ...
  Finished TypeScript in 1763ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/27) ...
  Generating static pages using 3 workers (6/27) 
  Generating static pages using 3 workers (13/27) 
  Generating static pages using 3 workers (20/27) 
✓ Generating static pages using 3 workers (27/27) in 304ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /en/docs
│ └ ● /en/docs/getting-started
├   /[locale]/author-listing/[...term]
│ ├ ● /en/author-listing/editors
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ ├ ● /en/blog
│ └ ● /en/blog/news
├   /[locale]/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /en/listing/news
│ ├ ● /en/listing/pages/1
│ └ ● /en/listing/news/pages/1
├   /[locale]/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ └ ● /en/llms/docs/getting-started
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ └ ● /en/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words
Done: public/pagefind/<locale>/pagefind.js
figatellultimate build
✓ 5 entries · 0 excluded (production) · 100 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 28 unchanged · 0 removed · 1604 ms
Done
figatellultimate build
✓ 5 entries · 0 excluded (production) · 101 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 28 unchanged · 0 removed · 251 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: accessibility (axe-core)</summary>

```
No console output: the step did not run.
```

</details>
<details><summary>Console output: edit a page while it runs</summary>

```
✓ the home page answers (4 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
```

</details>
<details><summary>Console output: add, install, rebuild and typecheck</summary>

```
figatellultimate add

Written
  + app/[locale]/lp/[...url]/page.tsx
  + content/landing-pages/launch/welcome.mdx
  ~ content-collections.ts
  ~ figatellultimate.config.ts
  ~ package.json


Next steps
  yarn install

Added landing.
[94m➤[39m YN0000: · Yarn 4.9.2
[94m➤[39m [90mYN0000[39m: ┌ Resolution step
::group::Resolution step
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed
[94m➤[39m [90mYN0000[39m: ┌ Post-resolution validation
::group::Post-resolution validation
[93m➤[39m YN0086: │ Some peer dependencies are incorrectly met by dependencies; run [38;5;111myarn explain peer-requirements[39m for details.
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed
[94m➤[39m [90mYN0000[39m: ┌ Fetch step
::group::Fetch step
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed in 0s 394ms
[94m➤[39m [90mYN0000[39m: ┌ Link step
::group::Link step
::endgroup::
[94m➤[39m [90mYN0000[39m: └ Completed
[93m➤[39m YN0000: · Done with warnings in 0s 607ms
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 6 entries · 0 excluded (production) · 183 ms

0 errors, 0 warnings, 2 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 10 written · 22 unchanged · 0 removed · 1870 ms
Done
✓ Running next.config.ts took 2.4s

  Creating an optimized production build ...
✓ Compiled successfully in 2.3s
  Running TypeScript ...
  Finished TypeScript in 1653ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/28) ...
  Generating static pages using 3 workers (7/28) 
  Generating static pages using 3 workers (14/28) 
  Generating static pages using 3 workers (21/28) 
✓ Generating static pages using 3 workers (28/28) in 309ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /en/docs
│ └ ● /en/docs/getting-started
├   /[locale]/author-listing/[...term]
│ ├ ● /en/author-listing/editors
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ ├ ● /en/blog
│ └ ● /en/blog/news
├   /[locale]/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /en/listing/news
│ ├ ● /en/listing/pages/1
│ └ ● /en/listing/news/pages/1
├   /[locale]/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ └ ● /en/llms/docs/getting-started
├   /[locale]/lp/[...url]
│ └ ● /en/lp/launch-welcome
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ └ ● /en/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words · 1 not searchable
Done: public/pagefind/<locale>/pagefind.js
figatellultimate build
✓ 6 entries · 0 excluded (production) · 110 ms

0 errors, 0 warnings, 2 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 32 unchanged · 0 removed · 1582 ms
Done
figatellultimate build
✓ 6 entries · 0 excluded (production) · 96 ms

0 errors, 0 warnings, 2 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 32 unchanged · 0 removed · 282 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: Cache Components and partial prefetching</summary>

```
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
```

</details>
<details><summary>Generated project tree</summary>

```
site/
├── .yarn/
│   └── install-state.gz
├── app/
│   ├── [locale]/
│   │   ├── [[...url]]/
│   │   │   └── page.tsx
│   │   ├── author-listing/
│   │   │   └── [...term]/
│   │   │       └── route.ts
│   │   ├── authors/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── blog/
│   │   │   └── [[...url]]/
│   │   │       └── page.tsx
│   │   ├── feed.xml/
│   │   │   └── route.ts
│   │   ├── listing/
│   │   │   └── [[...folder]]/
│   │   │       └── route.ts
│   │   ├── llms/
│   │   │   └── [[...url]]/
│   │   │       └── route.ts
│   │   ├── llms-full.txt/
│   │   │   └── route.ts
│   │   ├── llms.txt/
│   │   │   └── route.ts
│   │   ├── lp/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── oembed/
│   │   │   └── [...url]/
│   │   │       └── route.ts
│   │   ├── section-batches/
│   │   │   └── [...slug]/
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml/
│   │   └── route.ts
│   ├── themes/
│   │   └── [name]/
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content/
│   ├── blog/
│   │   └── news/
│   │       ├── first-post.mdx
│   │       └── second-post.mdx
│   ├── landing-pages/
│   │   └── launch/
│   │       └── welcome.mdx
│   └── pages/
│       ├── docs/
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       └── index.mdx
├── i18n/
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib/
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages/
│   ├── en.ts
│   └── schema.ts
├── public/
│   ├── authors/
│   │   └── editors.svg
│   ├── covers/
│   │   ├── placeholder-1.jpeg
│   │   ├── placeholder-2.jpeg
│   │   └── placeholder-77.jpeg
│   └── pagefind/
│       └── en/
│           ├── filter/
│           │   └── en_60fb7c6.pf_filter
│           ├── fragment/
│           │   ├── en_23f5154.pf_fragment
│           │   ├── en_2e349b1.pf_fragment
│           │   ├── en_38cc3db.pf_fragment
│           │   ├── en_ba61916.pf_fragment
│           │   └── en_e8f15c2.pf_fragment
│           ├── index/
│           │   └── en_161fc4f.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.en_821d88823b.pf_meta
│           ├── pagefind.js
│           ├── wasm.en.pagefind
│           └── wasm.unknown.pagefind
├── scripts/
│   └── search.ts
├── .gitignore
├── content-collections.ts
├── figatellultimate.config.ts
├── global.d.ts
├── next-env.d.ts
├── next.config.ts
├── package.json
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
├── tsconfig.tsbuildinfo
└── yarn.lock
```

</details>
# Scaffolding: blog, explicit notation

- package manager: npm 11.21.3
- results: 5 passed, 1 skipped

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections blog --locales de,fr-ca --default-locale fr-ca --notation explicit --palette calanque --no-tailwind` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Check accessibility with axe-core | `node tooling/site-a11y.ts site` | ⏭ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add tailwind landing && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output: create</summary>

```
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections blog --locales de,fr-ca --default-locale fr-ca --notation explicit --palette calanque --no-tailwind --yes

Create a figatellultimate site
Created 54 files in site.
npm warn deprecated uuid@9.0.1: uuid@10 and below is no longer supported.  For ESM codebases, update to uuid@latest.  For CommonJS codebases, use uuid@11 (but be aware this version will likely be deprecated in 2028).

added 369 packages, and audited 370 packages in 1m

154 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp-build 'node-gyp rebuild -j 4 --release -v' || node-gyp rebuild --release -j max)
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node scripts/build-from-source.js)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
Next steps:
  cd site
  npm run dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
```

</details>
<details><summary>Console output: build and typecheck</summary>

```

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 10 entries · 0 excluded (production) · 204 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 33 written · 0 unchanged · 0 removed · 1799 ms
Done
✓ Running next.config.ts took 2.4s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 4.9s
  Running TypeScript ...
  Finished TypeScript in 1908ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/47) ...
  Generating static pages using 3 workers (11/47) 
  Generating static pages using 3 workers (23/47) 
  Generating static pages using 3 workers (35/47) 
✓ Generating static pages using 3 workers (47/47) in 552ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /de
│ ├ ● /fr-ca
│ ├ ● /de/docs
│ └ ● [+3 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr-ca/author-listing/editors
│ ├ ● /de/author-listing/editors
│ ├ ● /fr-ca/author-listing/editors/pages/1
│ └ ● /de/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ ├ ● /fr-ca/authors/editors
│ └ ● /de/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /de/blog/news/first-post
│ ├ ● /fr-ca/blog/news/first-post
│ ├ ● /de/blog/news/second-post
│ └ ● [+5 more paths]
├   /[locale]/feed.xml
│ ├ ● /de/feed.xml
│ └ ● /fr-ca/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr-ca/listing/news
│ ├ ● /de/listing/news
│ ├ ● /fr-ca/listing/pages/1
│ └ ● [+3 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /de/llms-full.txt
│ └ ● /fr-ca/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /de/llms.txt
│ └ ● /fr-ca/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /de/llms/docs
│ ├ ● /fr-ca/llms/docs
│ ├ ● /de/llms/docs/getting-started
│ └ ● /fr-ca/llms/docs/getting-started
├   /[locale]/oembed/[...url]
│ ├ ● /de/oembed/blog/news/first-post
│ ├ ● /fr-ca/oembed/blog/news/first-post
│ ├ ● /de/oembed/blog/news/second-post
│ └ ● /fr-ca/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-maquis.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ de: 5 pages, 78 words · fr-ca: 5 pages, 80 words
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 10 entries · 0 excluded (production) · 116 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 1789 ms
Done
figatellultimate build
✓ 10 entries · 0 excluded (production) · 105 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 294 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: accessibility (axe-core)</summary>

```
No console output: the step did not run.
```

</details>
<details><summary>Console output: edit a page while it runs</summary>

```
✓ the home page answers (5 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
```

</details>
<details><summary>Console output: add, install, rebuild and typecheck</summary>

```
figatellultimate add

Written
  + app/[locale]/lp/[...url]/page.tsx
  + content/landing-pages/launch/de/welcome.mdx
  + content/landing-pages/launch/fr-ca/welcome.mdx
  + postcss.config.mjs
  ~ content-collections.ts
  ~ figatellultimate.config.ts
  ~ package.json


Next steps
  npm install
  Put Tailwind in app/globals.css:
    @layer theme, base, fig.reset, fig.ui, fig.effects, fig.base, fig.layout, fig.palette, components, utilities;
    @import 'tailwindcss/theme.css' layer(theme);
    @import '@figatellultimate/themes/tailwind.css';
    @import 'tailwindcss/utilities.css' layer(utilities);

Added landing, tailwind.

added 21 packages, and audited 397 packages in 7s

160 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 12 entries · 0 excluded (production) · 291 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/de/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/fr-ca/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 11 written · 27 unchanged · 0 removed · 2000 ms
Done
✓ Running next.config.ts took 2.7s

  Creating an optimized production build ...
✓ Compiled successfully in 2.6s
  Running TypeScript ...
  Finished TypeScript in 1866ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/49) ...
  Generating static pages using 3 workers (12/49) 
  Generating static pages using 3 workers (24/49) 
  Generating static pages using 3 workers (36/49) 
✓ Generating static pages using 3 workers (49/49) in 534ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /de
│ ├ ● /fr-ca
│ ├ ● /de/docs
│ └ ● [+3 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr-ca/author-listing/editors
│ ├ ● /de/author-listing/editors
│ ├ ● /fr-ca/author-listing/editors/pages/1
│ └ ● /de/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ ├ ● /fr-ca/authors/editors
│ └ ● /de/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /de/blog/news/first-post
│ ├ ● /fr-ca/blog/news/first-post
│ ├ ● /de/blog/news/second-post
│ └ ● [+5 more paths]
├   /[locale]/feed.xml
│ ├ ● /de/feed.xml
│ └ ● /fr-ca/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr-ca/listing/news
│ ├ ● /de/listing/news
│ ├ ● /fr-ca/listing/pages/1
│ └ ● [+3 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /de/llms-full.txt
│ └ ● /fr-ca/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /de/llms.txt
│ └ ● /fr-ca/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /de/llms/docs
│ ├ ● /fr-ca/llms/docs
│ ├ ● /de/llms/docs/getting-started
│ └ ● /fr-ca/llms/docs/getting-started
├   /[locale]/lp/[...url]
│ ├ ● /de/lp/launch-welcome
│ └ ● /fr-ca/lp/launch-welcome
├   /[locale]/oembed/[...url]
│ ├ ● /de/oembed/blog/news/first-post
│ ├ ● /fr-ca/oembed/blog/news/first-post
│ ├ ● /de/oembed/blog/news/second-post
│ └ ● /fr-ca/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-maquis.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ de: 5 pages, 78 words · fr-ca: 5 pages, 80 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 12 entries · 0 excluded (production) · 121 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/de/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/fr-ca/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 1838 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 122 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/de/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/fr-ca/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 309 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: Cache Components and partial prefetching</summary>

```
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (de, fr-ca)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
```

</details>
<details><summary>Generated project tree</summary>

```
site/
├── app/
│   ├── [locale]/
│   │   ├── [[...url]]/
│   │   │   └── page.tsx
│   │   ├── author-listing/
│   │   │   └── [...term]/
│   │   │       └── route.ts
│   │   ├── authors/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── blog/
│   │   │   └── [[...url]]/
│   │   │       └── page.tsx
│   │   ├── feed.xml/
│   │   │   └── route.ts
│   │   ├── listing/
│   │   │   └── [[...folder]]/
│   │   │       └── route.ts
│   │   ├── llms/
│   │   │   └── [[...url]]/
│   │   │       └── route.ts
│   │   ├── llms-full.txt/
│   │   │   └── route.ts
│   │   ├── llms.txt/
│   │   │   └── route.ts
│   │   ├── lp/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── oembed/
│   │   │   └── [...url]/
│   │   │       └── route.ts
│   │   ├── section-batches/
│   │   │   └── [...slug]/
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml/
│   │   └── route.ts
│   ├── themes/
│   │   └── [name]/
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content/
│   ├── blog/
│   │   └── news/
│   │       ├── de/
│   │       │   ├── first-post.mdx
│   │       │   └── second-post.mdx
│   │       └── fr-ca/
│   │           ├── first-post.mdx
│   │           └── second-post.mdx
│   ├── landing-pages/
│   │   └── launch/
│   │       ├── de/
│   │       │   └── welcome.mdx
│   │       └── fr-ca/
│   │           └── welcome.mdx
│   └── pages/
│       ├── de/
│       │   ├── docs/
│       │   │   ├── getting-started.mdx
│       │   │   └── index.mdx
│       │   └── index.mdx
│       └── fr-ca/
│           ├── docs/
│           │   ├── getting-started.mdx
│           │   └── index.mdx
│           └── index.mdx
├── i18n/
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib/
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages/
│   ├── de.ts
│   ├── fr-ca.ts
│   └── schema.ts
├── public/
│   ├── authors/
│   │   └── editors.svg
│   ├── covers/
│   │   ├── placeholder-1.jpeg
│   │   ├── placeholder-2.jpeg
│   │   └── placeholder-77.jpeg
│   └── pagefind/
│       ├── de/
│       │   ├── filter/
│       │   │   └── de_60fb7c6.pf_filter
│       │   ├── fragment/
│       │   │   ├── de_794e585.pf_fragment
│       │   │   ├── de_b7f812f.pf_fragment
│       │   │   ├── de_badfef7.pf_fragment
│       │   │   ├── de_c768344.pf_fragment
│       │   │   └── de_e28b3ae.pf_fragment
│       │   ├── index/
│       │   │   └── de_3f3978e.pf_index
│       │   ├── pagefind-component-ui.css
│       │   ├── pagefind-component-ui.js
│       │   ├── pagefind-entry.json
│       │   ├── pagefind-highlight.js
│       │   ├── pagefind-modular-ui.css
│       │   ├── pagefind-modular-ui.js
│       │   ├── pagefind-ui.css
│       │   ├── pagefind-ui.js
│       │   ├── pagefind-worker.js
│       │   ├── pagefind.de_c4044c0d1a.pf_meta
│       │   ├── pagefind.js
│       │   ├── wasm.de.pagefind
│       │   └── wasm.unknown.pagefind
│       └── fr-ca/
│           ├── filter/
│           │   └── fr-ca_60fb7c6.pf_filter
│           ├── fragment/
│           │   ├── fr-ca_1e90b65.pf_fragment
│           │   ├── fr-ca_26bceb6.pf_fragment
│           │   ├── fr-ca_8467110.pf_fragment
│           │   ├── fr-ca_bddcc5d.pf_fragment
│           │   └── fr-ca_c32591e.pf_fragment
│           ├── index/
│           │   └── fr-ca_cc75cc9.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.fr-ca_a13f7878f87e6.pf_meta
│           ├── pagefind.js
│           ├── wasm.fr-ca.pagefind
│           └── wasm.unknown.pagefind
├── scripts/
│   └── search.ts
├── .gitignore
├── content-collections.ts
├── figatellultimate.config.ts
├── global.d.ts
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

</details>
# Scaffolding: every section and brick

- package manager: npm 11.21.3
- results: 6 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections blog,landing --locales fr,en` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Check accessibility with axe-core | `node tooling/site-a11y.ts site` | ✓ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add locale it && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output: create</summary>

```
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections blog,landing --locales fr,en --yes

Create a figatellultimate site
Created 58 files in site.
npm warn deprecated uuid@9.0.1: uuid@10 and below is no longer supported.  For ESM codebases, update to uuid@latest.  For CommonJS codebases, use uuid@11 (but be aware this version will likely be deprecated in 2028).

added 390 packages, and audited 397 packages in 1m

160 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp-build 'node-gyp rebuild -j 4 --release -v' || node-gyp rebuild --release -j max)
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node scripts/build-from-source.js)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
Next steps:
  cd site
  npm run dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
```

</details>
<details><summary>Console output: build and typecheck</summary>

```

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 12 entries · 0 excluded (production) · 245 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 38 written · 0 unchanged · 0 removed · 1972 ms
Done
✓ Running next.config.ts took 2.6s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 5.8s
  Running TypeScript ...
  Finished TypeScript in 2.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/49) ...
  Generating static pages using 3 workers (12/49) 
  Generating static pages using 3 workers (24/49) 
  Generating static pages using 3 workers (36/49) 
✓ Generating static pages using 3 workers (49/49) in 544ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/docs
│ └ ● [+3 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr/author-listing/editors
│ ├ ● /en/author-listing/editors
│ ├ ● /fr/author-listing/editors/pages/1
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ ├ ● /fr/authors/editors
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /fr/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ └ ● [+5 more paths]
├   /[locale]/feed.xml
│ ├ ● /fr/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/news
│ ├ ● /en/listing/news
│ ├ ● /fr/listing/pages/1
│ └ ● [+3 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /fr/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /fr/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ ├ ● /fr/llms/docs
│ ├ ● /en/llms/docs/getting-started
│ └ ● /fr/llms/docs/getting-started
├   /[locale]/lp/[...url]
│ ├ ● /en/lp/launch-welcome
│ └ ● /fr/lp/launch-welcome
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ ├ ● /fr/oembed/blog/news/first-post
│ ├ ● /en/oembed/blog/news/second-post
│ └ ● /fr/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words · fr: 5 pages, 80 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 12 entries · 0 excluded (production) · 134 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 1940 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 131 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 338 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: accessibility (axe-core)</summary>

```
axe-core passed on http://localhost:4391/ (wcag2a, wcag2aa, wcag21a, wcag21aa, best-practice): 0 violations.
```

</details>
<details><summary>Console output: edit a page while it runs</summary>

```
✓ the home page answers (5 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
```

</details>
<details><summary>Console output: add, install, rebuild and typecheck</summary>

```
figatellultimate add

Written
  + content/pages/it/index.mdx
  + messages/it.ts
  ~ figatellultimate.config.ts


Next steps
  Translate messages/it.ts and the pages copied for it.

Added it.

removed 1 package, and audited 396 packages in 911ms

160 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 13 entries · 0 excluded (production) · 285 ms

0 errors, 7 warnings, 3 info in 4 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  messages/it.ts
    ▲ "ui.search.found": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.folder.more": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.tags.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.authors.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.unit": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.listing.total": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.options.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here

✓ 9 written · 30 unchanged · 0 removed · 2154 ms
Done
✓ Running next.config.ts took 2.8s

  Creating an optimized production build ...
✓ Compiled successfully in 2.3s
  Running TypeScript ...
  Finished TypeScript in 1904ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/53) ...
  Generating static pages using 3 workers (13/53) 
  Generating static pages using 3 workers (26/53) 
  Generating static pages using 3 workers (39/53) 
✓ Generating static pages using 3 workers (53/53) in 566ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /it
│ └ ● [+4 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr/author-listing/editors
│ ├ ● /en/author-listing/editors
│ ├ ● /fr/author-listing/editors/pages/1
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ ├ ● /fr/authors/editors
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /fr/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ └ ● [+5 more paths]
├   /[locale]/feed.xml
│ ├ ● /fr/feed.xml
│ ├ ● /en/feed.xml
│ └ ● /it/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/news
│ ├ ● /en/listing/news
│ ├ ● /fr/listing/pages/1
│ └ ● [+3 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /fr/llms-full.txt
│ ├ ● /en/llms-full.txt
│ └ ● /it/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /fr/llms.txt
│ ├ ● /en/llms.txt
│ └ ● /it/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ ├ ● /fr/llms/docs
│ ├ ● /en/llms/docs/getting-started
│ └ ● /fr/llms/docs/getting-started
├   /[locale]/lp/[...url]
│ ├ ● /en/lp/launch-welcome
│ └ ● /fr/lp/launch-welcome
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ ├ ● /fr/oembed/blog/news/first-post
│ ├ ● /en/oembed/blog/news/second-post
│ └ ● /fr/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words · fr: 5 pages, 80 words · it: 1 pages, 15 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 13 entries · 0 excluded (production) · 151 ms

0 errors, 7 warnings, 3 info in 4 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  messages/it.ts
    ▲ "ui.search.found": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.folder.more": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.tags.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.authors.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.unit": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.listing.total": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.options.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here

✓ 0 written · 39 unchanged · 0 removed · 1906 ms
Done
figatellultimate build
✓ 13 entries · 0 excluded (production) · 142 ms

0 errors, 7 warnings, 3 info in 4 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  messages/it.ts
    ▲ "ui.search.found": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.folder.more": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.tags.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.authors.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.facets.unit": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.listing.total": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here
    ▲ "ui.options.trigger": the plural of {count} lacks many for this locale  [missing-plural-category]
      → add these cases, unless such numbers cannot occur here

✓ 0 written · 39 unchanged · 0 removed · 334 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: Cache Components and partial prefetching</summary>

```
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en, fr, it)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
```

</details>
<details><summary>Generated project tree</summary>

```
site/
├── app/
│   ├── [locale]/
│   │   ├── [[...url]]/
│   │   │   └── page.tsx
│   │   ├── author-listing/
│   │   │   └── [...term]/
│   │   │       └── route.ts
│   │   ├── authors/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── blog/
│   │   │   └── [[...url]]/
│   │   │       └── page.tsx
│   │   ├── feed.xml/
│   │   │   └── route.ts
│   │   ├── listing/
│   │   │   └── [[...folder]]/
│   │   │       └── route.ts
│   │   ├── llms/
│   │   │   └── [[...url]]/
│   │   │       └── route.ts
│   │   ├── llms-full.txt/
│   │   │   └── route.ts
│   │   ├── llms.txt/
│   │   │   └── route.ts
│   │   ├── lp/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── oembed/
│   │   │   └── [...url]/
│   │   │       └── route.ts
│   │   ├── section-batches/
│   │   │   └── [...slug]/
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml/
│   │   └── route.ts
│   ├── themes/
│   │   └── [name]/
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content/
│   ├── blog/
│   │   └── news/
│   │       ├── en/
│   │       │   ├── first-post.mdx
│   │       │   └── second-post.mdx
│   │       ├── first-post.mdx
│   │       └── second-post.mdx
│   ├── landing-pages/
│   │   └── launch/
│   │       ├── en/
│   │       │   └── welcome.mdx
│   │       └── welcome.mdx
│   └── pages/
│       ├── docs/
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       ├── en/
│       │   ├── docs/
│       │   │   ├── getting-started.mdx
│       │   │   └── index.mdx
│       │   └── index.mdx
│       ├── it/
│       │   └── index.mdx
│       └── index.mdx
├── i18n/
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib/
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages/
│   ├── en.ts
│   ├── fr.ts
│   ├── it.ts
│   └── schema.ts
├── public/
│   ├── authors/
│   │   └── editors.svg
│   ├── covers/
│   │   ├── placeholder-1.jpeg
│   │   ├── placeholder-2.jpeg
│   │   └── placeholder-77.jpeg
│   └── pagefind/
│       ├── en/
│       │   ├── filter/
│       │   │   └── en_60fb7c6.pf_filter
│       │   ├── fragment/
│       │   │   ├── en_89c99f8.pf_fragment
│       │   │   ├── en_a5a2483.pf_fragment
│       │   │   ├── en_ac178ae.pf_fragment
│       │   │   ├── en_ef14b4d.pf_fragment
│       │   │   └── en_f5cc2ee.pf_fragment
│       │   ├── index/
│       │   │   └── en_2ae256b.pf_index
│       │   ├── pagefind-component-ui.css
│       │   ├── pagefind-component-ui.js
│       │   ├── pagefind-entry.json
│       │   ├── pagefind-highlight.js
│       │   ├── pagefind-modular-ui.css
│       │   ├── pagefind-modular-ui.js
│       │   ├── pagefind-ui.css
│       │   ├── pagefind-ui.js
│       │   ├── pagefind-worker.js
│       │   ├── pagefind.en_64cb6a60d7.pf_meta
│       │   ├── pagefind.js
│       │   ├── wasm.en.pagefind
│       │   └── wasm.unknown.pagefind
│       ├── fr/
│       │   ├── filter/
│       │   │   └── fr_60fb7c6.pf_filter
│       │   ├── fragment/
│       │   │   ├── fr_1e90b65.pf_fragment
│       │   │   ├── fr_26bceb6.pf_fragment
│       │   │   ├── fr_8a82cc8.pf_fragment
│       │   │   ├── fr_bddcc5d.pf_fragment
│       │   │   └── fr_c32591e.pf_fragment
│       │   ├── index/
│       │   │   └── fr_ae10ba5.pf_index
│       │   ├── pagefind-component-ui.css
│       │   ├── pagefind-component-ui.js
│       │   ├── pagefind-entry.json
│       │   ├── pagefind-highlight.js
│       │   ├── pagefind-modular-ui.css
│       │   ├── pagefind-modular-ui.js
│       │   ├── pagefind-ui.css
│       │   ├── pagefind-ui.js
│       │   ├── pagefind-worker.js
│       │   ├── pagefind.fr_3857e3173c.pf_meta
│       │   ├── pagefind.js
│       │   ├── wasm.fr.pagefind
│       │   └── wasm.unknown.pagefind
│       └── it/
│           ├── filter/
│           │   └── it_dd85ab2.pf_filter
│           ├── fragment/
│           │   └── it_6ed624c.pf_fragment
│           ├── index/
│           │   └── it_765c24b.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.it_e5524eef29.pf_meta
│           ├── pagefind.js
│           ├── wasm.it.pagefind
│           └── wasm.unknown.pagefind
├── scripts/
│   └── search.ts
├── .gitignore
├── content-collections.ts
├── figatellultimate.config.ts
├── global.d.ts
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

</details>
# Scaffolding: landing pages

- package manager: npm 11.21.3
- results: 5 passed, 1 skipped

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections landing --locales fr --no-search --no-llms --origin https://example.org --theme full --palette maquis` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Check accessibility with axe-core | `node tooling/site-a11y.ts site` | ⏭ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add llms && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output: create</summary>

```
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections landing --locales fr --no-search --no-llms --origin https://example.org --theme full --palette maquis --yes

Create a figatellultimate site
Created 32 files in site.
npm warn deprecated uuid@9.0.1: uuid@10 and below is no longer supported.  For ESM codebases, update to uuid@latest.  For CommonJS codebases, use uuid@11 (but be aware this version will likely be deprecated in 2028).

added 390 packages, and audited 397 packages in 2m

160 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp-build 'node-gyp rebuild -j 4 --release -v' || node-gyp rebuild --release -j max)
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node scripts/build-from-source.js)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
Next steps:
  cd site
  npm run dev
Done.
```

</details>
<details><summary>Console output: build and typecheck</summary>

```

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 2 entries · 0 excluded (production) · 258 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 21 written · 0 unchanged · 0 removed · 2500 ms
Done
✓ Running next.config.ts took 3.3s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 7.1s
  Running TypeScript ...
  Finished TypeScript in 2.6s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/9) ...
  Generating static pages using 3 workers (2/9) 
  Generating static pages using 3 workers (4/9) 
  Generating static pages using 3 workers (6/9) 
✓ Generating static pages using 3 workers (9/9) in 268ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ └ ● /fr
├   /[locale]/lp/[...url]
│ └ ● /fr/lp/launch-welcome
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/maquis.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)


> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 2 entries · 0 excluded (production) · 144 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 21 unchanged · 0 removed · 2573 ms
Done
figatellultimate build
✓ 2 entries · 0 excluded (production) · 152 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 21 unchanged · 0 removed · 357 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: accessibility (axe-core)</summary>

```
No console output: the step did not run.
```

</details>
<details><summary>Console output: edit a page while it runs</summary>

```
✓ the home page answers (7 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
```

</details>
<details><summary>Console output: add, install, rebuild and typecheck</summary>

```
figatellultimate add

Written
  + app/[locale]/llms-full.txt/route.ts
  + app/[locale]/llms.txt/route.ts
  + app/[locale]/llms/[[...url]]/route.ts
  + content/pages/docs/getting-started.mdx
  + content/pages/docs/index.mdx
  + public/covers/placeholder-77.jpeg
  ~ figatellultimate.config.ts
  ~ messages/fr.ts
  ~ package.json
  ~ proxy.ts


Next steps
  npm install

Added llms.

removed 1 package, and audited 396 packages in 1s

160 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 4 entries · 0 excluded (production) · 296 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 9 written · 14 unchanged · 0 removed · 2548 ms
Done
✓ Running next.config.ts took 3.4s

  Creating an optimized production build ...
✓ Compiled successfully in 4.3s
  Running TypeScript ...
  Finished TypeScript in 2.5s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/15) ...
  Generating static pages using 3 workers (3/15) 
  Generating static pages using 3 workers (7/15) 
  Generating static pages using 3 workers (11/15) 
✓ Generating static pages using 3 workers (15/15) in 449ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /fr
│ ├ ● /fr/docs
│ └ ● /fr/docs/getting-started
├   /[locale]/llms-full.txt
│ └ ● /fr/llms-full.txt
├   /[locale]/llms.txt
│ └ ● /fr/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /fr/llms/docs
│ └ ● /fr/llms/docs/getting-started
├   /[locale]/lp/[...url]
│ └ ● /fr/lp/launch-welcome
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/maquis.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)


> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 4 entries · 0 excluded (production) · 154 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 23 unchanged · 0 removed · 2549 ms
Done
figatellultimate build
✓ 4 entries · 0 excluded (production) · 149 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 23 unchanged · 0 removed · 361 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: Cache Components and partial prefetching</summary>

```
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
```

</details>
<details><summary>Generated project tree</summary>

```
site/
├── app/
│   ├── [locale]/
│   │   ├── [[...url]]/
│   │   │   └── page.tsx
│   │   ├── llms/
│   │   │   └── [[...url]]/
│   │   │       └── route.ts
│   │   ├── llms-full.txt/
│   │   │   └── route.ts
│   │   ├── llms.txt/
│   │   │   └── route.ts
│   │   ├── lp/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── section-batches/
│   │   │   └── [...slug]/
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml/
│   │   └── route.ts
│   ├── themes/
│   │   └── [name]/
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content/
│   ├── landing-pages/
│   │   └── launch/
│   │       └── welcome.mdx
│   └── pages/
│       ├── docs/
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       └── index.mdx
├── i18n/
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib/
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages/
│   ├── fr.ts
│   └── schema.ts
├── public/
│   └── covers/
│       └── placeholder-77.jpeg
├── .gitignore
├── content-collections.ts
├── figatellultimate.config.ts
├── global.d.ts
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

</details>
# Scaffolding: pages only

- package manager: npm 11.21.3
- results: 5 passed, 1 skipped

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections= --locales en --no-search --no-llms --no-tailwind --theme full` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Check accessibility with axe-core | `node tooling/site-a11y.ts site` | ⏭ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add blog search && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output: create</summary>

```
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections= --locales en --no-search --no-llms --no-tailwind --theme full --yes

Create a figatellultimate site
Created 29 files in site.
npm warn deprecated uuid@9.0.1: uuid@10 and below is no longer supported.  For ESM codebases, update to uuid@latest.  For CommonJS codebases, use uuid@11 (but be aware this version will likely be deprecated in 2028).

added 369 packages, and audited 370 packages in 1m

154 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp-build 'node-gyp rebuild -j 4 --release -v' || node-gyp rebuild --release -j max)
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node scripts/build-from-source.js)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
Next steps:
  cd site
  npm run dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
```

</details>
<details><summary>Console output: build and typecheck</summary>

```

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1 entries · 0 excluded (production) · 166 ms
✓ 17 written · 0 unchanged · 0 removed · 1773 ms
Done
✓ Running next.config.ts took 2.3s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 5.4s
  Running TypeScript ...
  Finished TypeScript in 1915ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/8) ...
  Generating static pages using 3 workers (2/8) 
  Generating static pages using 3 workers (4/8) 
  Generating static pages using 3 workers (6/8) 
✓ Generating static pages using 3 workers (8/8) in 185ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ └ ● /en
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/maquis.css
  ├ ● /themes/palette-maquis.css
  └ ● /themes/palette-calanque.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)


> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 1 entries · 0 excluded (production) · 104 ms
✓ 0 written · 17 unchanged · 0 removed · 1750 ms
Done
figatellultimate build
✓ 1 entries · 0 excluded (production) · 107 ms
✓ 0 written · 17 unchanged · 0 removed · 227 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: accessibility (axe-core)</summary>

```
No console output: the step did not run.
```

</details>
<details><summary>Console output: edit a page while it runs</summary>

```
✓ the home page answers (5 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
```

</details>
<details><summary>Console output: add, install, rebuild and typecheck</summary>

```
figatellultimate add

Written
  + app/[locale]/author-listing/[...term]/route.ts
  + app/[locale]/authors/[...url]/page.tsx
  + app/[locale]/blog/[[...url]]/page.tsx
  + app/[locale]/feed.xml/route.ts
  + app/[locale]/listing/[[...folder]]/route.ts
  + app/[locale]/oembed/[...url]/route.ts
  + content/blog/news/first-post.mdx
  + content/blog/news/second-post.mdx
  + lib/blog.ts
  + public/authors/editors.svg
  + public/covers/placeholder-1.jpeg
  + public/covers/placeholder-2.jpeg
  + scripts/search.ts
  ~ content-collections.ts
  ~ figatellultimate.config.ts
  ~ lib/routes.ts
  ~ lib/site.tsx
  ~ messages/en.ts
  ~ messages/schema.ts
  ~ package.json
  ~ proxy.ts


Next steps
  npm install
  After next build, build the search index: node scripts/search.ts (or add it to the build script).

Added search, blog.

up to date, audited 370 packages in 854ms

154 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.32 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 3 entries · 0 excluded (production) · 229 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 18 written · 8 unchanged · 0 removed · 2189 ms
Done
✓ Running next.config.ts took 2.8s

  Creating an optimized production build ...
✓ Compiled successfully in 3.5s
  Running TypeScript ...
  Finished TypeScript in 1892ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/21) ...
  Generating static pages using 3 workers (5/21) 
  Generating static pages using 3 workers (10/21) 
  Generating static pages using 3 workers (15/21) 
✓ Generating static pages using 3 workers (21/21) in 374ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ └ ● /en
├   /[locale]/author-listing/[...term]
│ ├ ● /en/author-listing/editors
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ ├ ● /en/blog
│ └ ● /en/blog/news
├   /[locale]/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /en/listing/news
│ ├ ● /en/listing/pages/1
│ └ ● /en/listing/news/pages/1
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ └ ● /en/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/maquis.css
  ├ ● /themes/palette-maquis.css
  └ ● /themes/palette-calanque.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)


> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 3 entries · 0 excluded (production) · 118 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 26 unchanged · 0 removed · 1918 ms
Done
figatellultimate build
✓ 3 entries · 0 excluded (production) · 105 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 26 unchanged · 0 removed · 297 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: Cache Components and partial prefetching</summary>

```
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
```

</details>
<details><summary>Generated project tree</summary>

```
site/
├── app/
│   ├── [locale]/
│   │   ├── [[...url]]/
│   │   │   └── page.tsx
│   │   ├── author-listing/
│   │   │   └── [...term]/
│   │   │       └── route.ts
│   │   ├── authors/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── blog/
│   │   │   └── [[...url]]/
│   │   │       └── page.tsx
│   │   ├── feed.xml/
│   │   │   └── route.ts
│   │   ├── listing/
│   │   │   └── [[...folder]]/
│   │   │       └── route.ts
│   │   ├── oembed/
│   │   │   └── [...url]/
│   │   │       └── route.ts
│   │   ├── section-batches/
│   │   │   └── [...slug]/
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml/
│   │   └── route.ts
│   ├── themes/
│   │   └── [name]/
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content/
│   ├── blog/
│   │   └── news/
│   │       ├── first-post.mdx
│   │       └── second-post.mdx
│   └── pages/
│       └── index.mdx
├── i18n/
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib/
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages/
│   ├── en.ts
│   └── schema.ts
├── public/
│   ├── authors/
│   │   └── editors.svg
│   ├── covers/
│   │   ├── placeholder-1.jpeg
│   │   └── placeholder-2.jpeg
│   └── pagefind/
│       └── en/
│           ├── filter/
│           │   └── en_1e9a1a3.pf_filter
│           ├── fragment/
│           │   ├── en_23f5154.pf_fragment
│           │   ├── en_2e349b1.pf_fragment
│           │   └── en_ba61916.pf_fragment
│           ├── index/
│           │   └── en_4b33db6.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.en_99393f71fc.pf_meta
│           ├── pagefind.js
│           ├── wasm.en.pagefind
│           └── wasm.unknown.pagefind
├── scripts/
│   └── search.ts
├── .gitignore
├── content-collections.ts
├── figatellultimate.config.ts
├── global.d.ts
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

</details>
# Scaffolding: pnpm

- package manager: pnpm 12.18.0
- results: 5 passed, 1 skipped

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `pnpm create figatellultimate@latest site --sections blog --locales fr,en` | ✓ |
| Build and typecheck | `pnpm run build && pnpm run typecheck` | ✓ |
| Check accessibility with axe-core | `node tooling/site-a11y.ts site` | ⏭ |
| Edit, break and repair a page while it runs | `pnpm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add landing && pnpm install && pnpm run build && pnpm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `pnpm run build` | ✓ |

<details><summary>Console output: create</summary>

```
.../mxy4yy8w-34x                         | Progress: resolved 0, reused 0, downloaded 1, added 0
.../mxy4yy8w-34x                         | Progress: resolved 0, reused 3, downloaded 4, added 0
.../mxy4yy8w-34x                         | Progress: resolved 0, reused 11, downloaded 8, added 0
Packages are hard linked from the content-addressable store to the virtual store.
  Content-addressable store is at: /home/runner/setup-pnpm/node_modules/.bin/store/v11
  Virtual store is at:             ../../.cache/pnpm/dlx/48df928e68759d3138a7624177387156/mxy4yy8w-34x/node_modules/.pnpm
.../mxy4yy8w-34x                         | Progress: resolved 21, reused 12, downloaded 9, added 21, done

dependencies:
+ create-figatellultimate 0.1.0

Create a figatellultimate site
Created 56 files in site.
Progress: resolved 0, reused 1, downloaded 0, added 0
Progress: resolved 0, reused 3, downloaded 0, added 0
Progress: resolved 0, reused 20, downloaded 1, added 0
Progress: resolved 0, reused 22, downloaded 4, added 0
Progress: resolved 0, reused 28, downloaded 10, added 0
Progress: resolved 0, reused 37, downloaded 14, added 0
Progress: resolved 0, reused 46, downloaded 15, added 0
Downloading isolated-vm@7.0.3: 0.00 B/10.51 MB
Progress: resolved 0, reused 53, downloaded 17, added 0
Progress: resolved 0, reused 62, downloaded 17, added 0
[WARN] Request took 11771ms: http://localhost:4873/shiki
Downloading isolated-vm@7.0.3: 901.10 kB/10.51 MB
Progress: resolved 0, reused 82, downloaded 20, added 0
Progress: resolved 0, reused 104, downloaded 21, added 0
Downloading isolated-vm@7.0.3: 1.56 MB/10.51 MB
[WARN] Request took 15171ms: http://localhost:4873/radix-ui
Downloading isolated-vm@7.0.3: 1.85 MB/10.51 MB
[WARN] Request took 13303ms: http://localhost:4873/@radix-ui%2Freact-primitive
Downloading isolated-vm@7.0.3: 2.11 MB/10.51 MB
Downloading isolated-vm@7.0.3: 2.31 MB/10.51 MB
Downloading isolated-vm@7.0.3: 2.57 MB/10.51 MB
[WARN] Request took 10192ms: http://localhost:4873/@shikijs%2Flangs
[WARN] Request took 17289ms: http://localhost:4873/@radix-ui%2Freact-dialog
[WARN] Request took 19469ms: http://localhost:4873/esbuild
[WARN] Request took 23507ms: http://localhost:4873/next-intl
Downloading isolated-vm@7.0.3: 4.21 MB/10.51 MB
Downloading isolated-vm@7.0.3: 4.53 MB/10.51 MB
Progress: resolved 0, reused 166, downloaded 48, added 0
Progress: resolved 0, reused 170, downloaded 52, added 0
[WARN] Request took 11615ms: http://localhost:4873/@radix-ui%2Freact-toggle-group
[WARN] Request took 12248ms: http://localhost:4873/@radix-ui%2Freact-checkbox
[WARN] Request took 11698ms: http://localhost:4873/@radix-ui%2Freact-collapsible
[WARN] Request took 29144ms: http://localhost:4873/@tailwindcss%2Fpostcss
[WARN] Request took 12191ms: http://localhost:4873/@radix-ui%2Freact-accordion
[WARN] Request took 10463ms: http://localhost:4873/@radix-ui%2Freact-dismissable-layer
[WARN] Request took 11062ms: http://localhost:4873/@radix-ui%2Freact-navigation-menu
[WARN] Request took 10736ms: http://localhost:4873/@radix-ui%2Freact-popper
[WARN] Request took 13458ms: http://localhost:4873/@radix-ui%2Freact-alert-dialog
[WARN] Request took 10804ms: http://localhost:4873/@radix-ui%2Freact-toast
[WARN] Request took 31166ms: http://localhost:4873/@types%2Freact
[WARN] Request took 12303ms: http://localhost:4873/@radix-ui%2Freact-roving-focus
[WARN] Request took 12836ms: http://localhost:4873/@radix-ui%2Freact-radio-group
[WARN] Request took 12404ms: http://localhost:4873/@radix-ui%2Freact-tabs
[WARN] Request took 14638ms: http://localhost:4873/@radix-ui%2Freact-context-menu
[WARN] Request took 13903ms: http://localhost:4873/@radix-ui%2Freact-hover-card
[WARN] Request took 13714ms: http://localhost:4873/@radix-ui%2Freact-slider
[WARN] Request took 13802ms: http://localhost:4873/@radix-ui%2Freact-scroll-area
[WARN] Request took 15191ms: http://localhost:4873/@radix-ui%2Freact-dropdown-menu
Progress: resolved 0, reused 181, downloaded 72, added 0
[WARN] Request took 14262ms: http://localhost:4873/@radix-ui%2Freact-toolbar
[WARN] Request took 12642ms: http://localhost:4873/@radix-ui%2Freact-visually-hidden
[WARN] Request took 15187ms: http://localhost:4873/@radix-ui%2Freact-select
[WARN] Request took 16411ms: http://localhost:4873/@radix-ui%2Freact-popover
Progress: resolved 0, reused 198, downloaded 79, added 0
[WARN] Request took 18133ms: http://localhost:4873/@radix-ui%2Freact-menu
Progress: resolved 0, reused 210, downloaded 81, added 0
[WARN] GET http://localhost:4873/isolated-vm/-/isolated-vm-7.0.3.tgz error (Failed to fetch http://localhost:4873/isolated-vm/-/isolated-vm-7.0.3.tgz: error decoding response body: request or response body error: error reading a body from connection: end of file before message length reached) — 1
Will retry in 10s. 1 retries left.
[WARN] Request took 18446ms: http://localhost:4873/@radix-ui%2Freact-tooltip
Progress: resolved 0, reused 234, downloaded 88, added 0
Progress: resolved 0, reused 243, downloaded 93, added 0
[WARN] Request took 10121ms: http://localhost:4873/use-intl
Progress: resolved 0, reused 248, downloaded 98, added 0
Progress: resolved 0, reused 251, downloaded 98, added 0
[WARN] Request took 12583ms: http://localhost:4873/@swc%2Fcore
Progress: resolved 0, reused 254, downloaded 100, added 0
[WARN] Request took 10328ms: http://localhost:4873/@tailwindcss%2Foxide
[WARN] Request took 39375ms: http://localhost:4873/@babel%2Fruntime
Downloading @swc/core-linux-x64-gnu@1.16.32: 0.00 B/9.33 MB
[WARN] Request took 47885ms: http://localhost:4873/react
Progress: resolved 0, reused 261, downloaded 105, added 0
[WARN] Request took 49197ms: http://localhost:4873/react-dom
[WARN] Request took 49335ms: http://localhost:4873/@types%2Fnode
[WARN] Request took 49595ms: http://localhost:4873/tailwindcss
[WARN] Request took 50774ms: http://localhost:4873/typescript
[WARN] Request took 51003ms: http://localhost:4873/next
Progress: resolved 0, reused 270, downloaded 107, added 0
Progress: resolved 0, reused 272, downloaded 109, added 0
Progress: resolved 0, reused 274, downloaded 109, added 0
Downloading @img/sharp-libvips-linux-x64@1.3.5: 0.00 B/8.32 MB
Progress: resolved 0, reused 275, downloaded 114, added 0
Packages are hard linked from the content-addressable store to the virtual store.
  Content-addressable store is at: /home/runner/setup-pnpm/node_modules/.bin/store/v11
  Virtual store is at:             node_modules/.pnpm
Added 17 entries to minimumReleaseAgeExclude in pnpm-workspace.yaml (set minimumReleaseAgeStrict to true to gate these updates with a prompt):
  @figatellultimate/cli@0.1.0
  @figatellultimate/codegen@0.1.0
  @figatellultimate/content-collections@0.1.0
  @figatellultimate/core@0.1.0
  @figatellultimate/facets@0.1.0
  @figatellultimate/fs-node@0.1.0
  @figatellultimate/messages@0.1.0
  @figatellultimate/next16@0.1.0
  @figatellultimate/pagefind@0.1.0
  @figatellultimate/scaffold@0.1.0
  @figatellultimate/search@0.1.0
  @figatellultimate/site@0.1.0
  @figatellultimate/themes@0.1.0
  @figatellultimate/toc@0.1.0
  @figatellultimate/ui@0.1.0
  @figatellultimate/use-intl@0.1.0
  @figatellultimate/visual-effects@0.1.0
[WARN] 1 deprecated subdependencies found: uuid@9.0.1
Packages: +388
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
Progress: resolved 388, reused 276, downloaded 114, added 388, done
.../node_modules/isolated-vm install$ node-gyp-build 'node-gyp rebuild -j 4 --release -v' || node-gyp rebuild --release -j max
.../node_modules/isolated-vm install: Done

dependencies:
+ @content-collections/core 0.15.5
+ @content-collections/mdx 0.2.2
+ @figatellultimate/cli 0.1.0
+ @figatellultimate/content-collections 0.1.0
+ @figatellultimate/core 0.1.0
+ @figatellultimate/next16 0.1.0
+ @figatellultimate/site 0.1.0
+ @figatellultimate/themes 0.1.0
+ @figatellultimate/ui 0.1.0
+ @figatellultimate/use-intl 0.1.0
+ @figatellultimate/visual-effects 0.1.0
+ @shikijs/rehype 4.6.1
+ @tailwindcss/postcss 4.3.5
+ @wrksz/themes 2.1.2
+ icu-minify 4.15.3
+ next 16.4.6
+ next-intl 4.17.1
+ react 19.3.1
+ react-dom 19.3.1
+ remark-gfm 4.0.1
+ shiki 4.6.1
+ tailwindcss 4.3.5
+ valibot 1.6.0

devDependencies:
+ @types/node 24.19.5
+ @types/react 19.3.0
+ @types/react-dom 19.3.0
+ typescript 6.0.3

Done in 57.8s using pnpm v12.18.0
Next steps:
  cd site
  pnpm dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
Done in 1m 1.4s using pnpm v12.18.0
```

</details>
<details><summary>Console output: build and typecheck</summary>

```
? Verifying lockfile against supply-chain policies (493 entries)...
✓ Lockfile passes supply-chain policies (493 entries in 784ms)
Lockfile is up to date, resolution step is skipped
Already up to date
Done in 873ms using pnpm v12.18.0
$ next build && node scripts/search.ts
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 10 entries · 0 excluded (production) · 353 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 33 written · 0 unchanged · 0 removed · 2844 ms
Done
✓ Running next.config.ts took 3.7s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 7.2s
  Running TypeScript ...
  Finished TypeScript in 2.9s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/47) ...
  Generating static pages using 3 workers (11/47) 
  Generating static pages using 3 workers (23/47) 
  Generating static pages using 3 workers (35/47) 
✓ Generating static pages using 3 workers (47/47) in 700ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/docs
│ └ ● [+3 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr/author-listing/editors
│ ├ ● /en/author-listing/editors
│ ├ ● /fr/author-listing/editors/pages/1
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ ├ ● /fr/authors/editors
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /fr/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ └ ● [+5 more paths]
├   /[locale]/feed.xml
│ ├ ● /fr/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/news
│ ├ ● /en/listing/news
│ ├ ● /fr/listing/pages/1
│ └ ● [+3 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /fr/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /fr/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ ├ ● /fr/llms/docs
│ ├ ● /en/llms/docs/getting-started
│ └ ● /fr/llms/docs/getting-started
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ ├ ● /fr/oembed/blog/news/first-post
│ ├ ● /en/oembed/blog/news/second-post
│ └ ● /fr/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words · fr: 5 pages, 80 words
Done: public/pagefind/<locale>/pagefind.js
$ figatellultimate build && next typegen && tsc --noEmit
figatellultimate build
✓ 10 entries · 0 excluded (production) · 185 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 2784 ms
Done
figatellultimate build
✓ 10 entries · 0 excluded (production) · 362 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 434 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: accessibility (axe-core)</summary>

```
No console output: the step did not run.
```

</details>
<details><summary>Console output: edit a page while it runs</summary>

```
✓ the home page answers (7 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
```

</details>
<details><summary>Console output: add, install, rebuild and typecheck</summary>

```
figatellultimate add

Written
  + app/[locale]/lp/[...url]/page.tsx
  + content/landing-pages/launch/en/welcome.mdx
  + content/landing-pages/launch/welcome.mdx
  ~ content-collections.ts
  ~ figatellultimate.config.ts
  ~ package.json


Next steps
  pnpm install

Added landing.
Already up to date
Done in 22ms using pnpm v12.18.0
$ next build && node scripts/search.ts
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 12 entries · 0 excluded (production) · 448 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 11 written · 27 unchanged · 0 removed · 3055 ms
Done
✓ Running next.config.ts took 4.0s

  Creating an optimized production build ...
✓ Compiled successfully in 3.4s
  Running TypeScript ...
  Finished TypeScript in 2.8s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/49) ...
  Generating static pages using 3 workers (12/49) 
  Generating static pages using 3 workers (24/49) 
  Generating static pages using 3 workers (36/49) 
✓ Generating static pages using 3 workers (49/49) in 803ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ ├ ● /en
│ ├ ● /fr
│ ├ ● /en/docs
│ └ ● [+3 more paths]
├   /[locale]/author-listing/[...term]
│ ├ ● /fr/author-listing/editors
│ ├ ● /en/author-listing/editors
│ ├ ● /fr/author-listing/editors/pages/1
│ └ ● /en/author-listing/editors/pages/1
├   /[locale]/authors/[...url]
│ ├ ● /fr/authors/editors
│ └ ● /en/authors/editors
├   /[locale]/blog/[[...url]]
│ ├ ● /en/blog/news/first-post
│ ├ ● /fr/blog/news/first-post
│ ├ ● /en/blog/news/second-post
│ └ ● [+5 more paths]
├   /[locale]/feed.xml
│ ├ ● /fr/feed.xml
│ └ ● /en/feed.xml
├   /[locale]/listing/[[...folder]]
│ ├ ● /fr/listing/news
│ ├ ● /en/listing/news
│ ├ ● /fr/listing/pages/1
│ └ ● [+3 more paths]
├   /[locale]/llms-full.txt
│ ├ ● /fr/llms-full.txt
│ └ ● /en/llms-full.txt
├   /[locale]/llms.txt
│ ├ ● /fr/llms.txt
│ └ ● /en/llms.txt
├   /[locale]/llms/[[...url]]
│ ├ ● /en/llms/docs
│ ├ ● /fr/llms/docs
│ ├ ● /en/llms/docs/getting-started
│ └ ● /fr/llms/docs/getting-started
├   /[locale]/lp/[...url]
│ ├ ● /en/lp/launch-welcome
│ └ ● /fr/lp/launch-welcome
├   /[locale]/oembed/[...url]
│ ├ ● /en/oembed/blog/news/first-post
│ ├ ● /fr/oembed/blog/news/first-post
│ ├ ● /en/oembed/blog/news/second-post
│ └ ● /fr/oembed/blog/news/second-post
├ ● /[locale]/section-batches/[...slug]
├ ○ /robots.txt
├ ○ /sitemap.xml
└   /themes/[name]
  ├ ● /themes/scandola.css
  ├ ● /themes/palette-calanque.css
  └ ● /themes/palette-scandola.css


ƒ Proxy (Middleware)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)

figatellultimate search
✓ en: 5 pages, 78 words · fr: 5 pages, 80 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js
$ figatellultimate build && next typegen && tsc --noEmit
figatellultimate build
✓ 12 entries · 0 excluded (production) · 199 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 2818 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 190 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 467 ms
Done
Generating route types...
✓ Types generated successfully
```

</details>
<details><summary>Console output: Cache Components and partial prefetching</summary>

```
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en, fr)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
```

</details>
<details><summary>Generated project tree</summary>

```
site/
├── app/
│   ├── [locale]/
│   │   ├── [[...url]]/
│   │   │   └── page.tsx
│   │   ├── author-listing/
│   │   │   └── [...term]/
│   │   │       └── route.ts
│   │   ├── authors/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── blog/
│   │   │   └── [[...url]]/
│   │   │       └── page.tsx
│   │   ├── feed.xml/
│   │   │   └── route.ts
│   │   ├── listing/
│   │   │   └── [[...folder]]/
│   │   │       └── route.ts
│   │   ├── llms/
│   │   │   └── [[...url]]/
│   │   │       └── route.ts
│   │   ├── llms-full.txt/
│   │   │   └── route.ts
│   │   ├── llms.txt/
│   │   │   └── route.ts
│   │   ├── lp/
│   │   │   └── [...url]/
│   │   │       └── page.tsx
│   │   ├── oembed/
│   │   │   └── [...url]/
│   │   │       └── route.ts
│   │   ├── section-batches/
│   │   │   └── [...slug]/
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml/
│   │   └── route.ts
│   ├── themes/
│   │   └── [name]/
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content/
│   ├── blog/
│   │   └── news/
│   │       ├── en/
│   │       │   ├── first-post.mdx
│   │       │   └── second-post.mdx
│   │       ├── first-post.mdx
│   │       └── second-post.mdx
│   ├── landing-pages/
│   │   └── launch/
│   │       ├── en/
│   │       │   └── welcome.mdx
│   │       └── welcome.mdx
│   └── pages/
│       ├── docs/
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       ├── en/
│       │   ├── docs/
│       │   │   ├── getting-started.mdx
│       │   │   └── index.mdx
│       │   └── index.mdx
│       └── index.mdx
├── i18n/
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib/
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages/
│   ├── en.ts
│   ├── fr.ts
│   └── schema.ts
├── public/
│   ├── authors/
│   │   └── editors.svg
│   ├── covers/
│   │   ├── placeholder-1.jpeg
│   │   ├── placeholder-2.jpeg
│   │   └── placeholder-77.jpeg
│   └── pagefind/
│       ├── en/
│       │   ├── filter/
│       │   │   └── en_60fb7c6.pf_filter
│       │   ├── fragment/
│       │   │   ├── en_89c99f8.pf_fragment
│       │   │   ├── en_a5a2483.pf_fragment
│       │   │   ├── en_ac178ae.pf_fragment
│       │   │   ├── en_ef14b4d.pf_fragment
│       │   │   └── en_f5cc2ee.pf_fragment
│       │   ├── index/
│       │   │   └── en_2ae256b.pf_index
│       │   ├── pagefind-component-ui.css
│       │   ├── pagefind-component-ui.js
│       │   ├── pagefind-entry.json
│       │   ├── pagefind-highlight.js
│       │   ├── pagefind-modular-ui.css
│       │   ├── pagefind-modular-ui.js
│       │   ├── pagefind-ui.css
│       │   ├── pagefind-ui.js
│       │   ├── pagefind-worker.js
│       │   ├── pagefind.en_64cb6a60d7.pf_meta
│       │   ├── pagefind.js
│       │   ├── wasm.en.pagefind
│       │   └── wasm.unknown.pagefind
│       └── fr/
│           ├── filter/
│           │   └── fr_60fb7c6.pf_filter
│           ├── fragment/
│           │   ├── fr_1e90b65.pf_fragment
│           │   ├── fr_26bceb6.pf_fragment
│           │   ├── fr_8a82cc8.pf_fragment
│           │   ├── fr_bddcc5d.pf_fragment
│           │   └── fr_c32591e.pf_fragment
│           ├── index/
│           │   └── fr_ae10ba5.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.fr_3857e3173c.pf_meta
│           ├── pagefind.js
│           ├── wasm.fr.pagefind
│           └── wasm.unknown.pagefind
├── scripts/
│   └── search.ts
├── .gitignore
├── content-collections.ts
├── figatellultimate.config.ts
├── global.d.ts
├── next-env.d.ts
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── postcss.config.mjs
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

</details>
