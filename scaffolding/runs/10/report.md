# Scaffolding: every section and brick

- results: 3 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site -- --sections blog,landing --locales fr,en` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Add, install, rebuild and typecheck | `npx figatellultimate add locale it && npm install && npm run build && npm run typecheck` | ✓ |

<details><summary>Console output — create</summary><pre>
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.0.0

> npx
> 'create-figatellultimate' site --sections blog,landing --locales fr,en --yes

Create a figatellultimate site
Created 54 files in site.
npm warn deprecated uuid@9.0.1: uuid@10 and below is no longer supported.  For ESM codebases, update to uuid@latest.  For CommonJS codebases, use uuid@11 (but be aware this version will likely be deprecated in 2028).

added 668 packages, and audited 675 packages in 2m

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
npm warn install-scripts   @swc/core@1.16.30 (postinstall: node postinstall.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
Next steps:
  cd site
  npm run dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
</pre></details>
<details><summary>Console output — build and typecheck</summary><pre>

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
  Downloading swc package @next/swc-linux-x64-gnu... to /home/runner/.cache/next-swc
  Downloading swc package @next/swc-linux-x64-musl... to /home/runner/.cache/next-swc
figatellultimate build
✓ 12 entries · 0 excluded (production) · 357 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 36 written · 0 unchanged · 0 removed · 2716 ms
Done
✓ Running next.config.ts took 9.7s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 7.3s
  Running TypeScript ...
  Finished TypeScript in 2.9s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/45) ...
  Generating static pages using 3 workers (11/45) 
  Generating static pages using 3 workers (22/45) 
  Generating static pages using 3 workers (33/45) 
✓ Generating static pages using 3 workers (45/45) in 757ms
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
├ ○ /[locale]/section-batches/[...slug]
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
✓ en: 5 pages, 70 words · fr: 5 pages, 73 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 12 entries · 0 excluded (production) · 170 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 36 unchanged · 0 removed · 2683 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 178 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 36 unchanged · 0 removed · 2835 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — add, install, rebuild and typecheck</summary><pre>
figatellultimate add

Written
  + content/pages/it/index.mdx
  + messages/it.ts
  ~ figatellultimate.config.ts


Next steps
  Translate messages/it.ts and the pages copied for it.


added 1 package, removed 1 package, and audited 675 packages in 2s

154 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.30 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 13 entries · 0 excluded (production) · 245 ms

0 errors, 7 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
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

✓ 8 written · 29 unchanged · 0 removed · 2774 ms
Done
✓ Running next.config.ts took 3.5s

  Creating an optimized production build ...
✓ Compiled successfully in 2.3s
  Running TypeScript ...
  Finished TypeScript in 2.4s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/49) ...
  Generating static pages using 3 workers (12/49) 
  Generating static pages using 3 workers (24/49) 
  Generating static pages using 3 workers (36/49) 
✓ Generating static pages using 3 workers (49/49) in 779ms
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
├ ○ /[locale]/section-batches/[...slug]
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
✓ en: 5 pages, 70 words · fr: 5 pages, 73 words · it: 1 pages, 15 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 13 entries · 0 excluded (production) · 181 ms

0 errors, 7 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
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

✓ 0 written · 37 unchanged · 0 removed · 2673 ms
Done
figatellultimate build
✓ 13 entries · 0 excluded (production) · 181 ms

0 errors, 7 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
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

✓ 0 written · 37 unchanged · 0 removed · 2706 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Generated project tree</summary><pre>
site
├── app
│   ├── [locale]
│   │   ├── [[...url]]
│   │   │   └── page.tsx
│   │   ├── author-listing
│   │   │   └── [...term]
│   │   │       └── route.ts
│   │   ├── authors
│   │   │   └── [...url]
│   │   │       └── page.tsx
│   │   ├── blog
│   │   │   └── [[...url]]
│   │   │       └── page.tsx
│   │   ├── feed.xml
│   │   │   └── route.ts
│   │   ├── listing
│   │   │   └── [[...folder]]
│   │   │       └── route.ts
│   │   ├── llms
│   │   │   └── [[...url]]
│   │   │       └── route.ts
│   │   ├── llms-full.txt
│   │   │   └── route.ts
│   │   ├── llms.txt
│   │   │   └── route.ts
│   │   ├── lp
│   │   │   └── [...url]
│   │   │       └── page.tsx
│   │   ├── section-batches
│   │   │   └── [...slug]
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── themes
│   │   └── [name]
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   ├── robots.ts
│   └── sitemap.ts
├── content
│   ├── blog
│   │   └── news
│   │       ├── en
│   │       │   ├── first-post.mdx
│   │       │   └── second-post.mdx
│   │       ├── first-post.mdx
│   │       └── second-post.mdx
│   ├── landing-pages
│   │   └── launch
│   │       ├── en
│   │       │   └── welcome.mdx
│   │       └── welcome.mdx
│   └── pages
│       ├── docs
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       ├── en
│       │   ├── docs
│       │   │   ├── getting-started.mdx
│       │   │   └── index.mdx
│       │   └── index.mdx
│       ├── it
│       │   └── index.mdx
│       └── index.mdx
├── i18n
│   ├── labels.ts
│   ├── request.ts
│   └── routing.ts
├── lib
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages
│   ├── en.ts
│   ├── fr.ts
│   ├── it.ts
│   └── schema.ts
├── public
│   ├── authors
│   │   └── editors.svg
│   └── pagefind
│       ├── en
│       │   ├── filter
│       │   │   └── en_60fb7c6.pf_filter
│       │   ├── fragment
│       │   │   ├── en_1068712.pf_fragment
│       │   │   ├── en_15cbaf1.pf_fragment
│       │   │   ├── en_31d952e.pf_fragment
│       │   │   ├── en_427e3bb.pf_fragment
│       │   │   └── en_f5cc2ee.pf_fragment
│       │   ├── index
│       │   │   └── en_83c945f.pf_index
│       │   ├── pagefind-component-ui.css
│       │   ├── pagefind-component-ui.js
│       │   ├── pagefind-entry.json
│       │   ├── pagefind-highlight.js
│       │   ├── pagefind-modular-ui.css
│       │   ├── pagefind-modular-ui.js
│       │   ├── pagefind-ui.css
│       │   ├── pagefind-ui.js
│       │   ├── pagefind-worker.js
│       │   ├── pagefind.en_8c7258149e.pf_meta
│       │   ├── pagefind.js
│       │   ├── wasm.en.pagefind
│       │   └── wasm.unknown.pagefind
│       ├── fr
│       │   ├── filter
│       │   │   └── fr_60fb7c6.pf_filter
│       │   ├── fragment
│       │   │   ├── fr_14f7aa3.pf_fragment
│       │   │   ├── fr_71dc10b.pf_fragment
│       │   │   ├── fr_8a82cc8.pf_fragment
│       │   │   ├── fr_cf761c4.pf_fragment
│       │   │   └── fr_fc99870.pf_fragment
│       │   ├── index
│       │   │   └── fr_4b84816.pf_index
│       │   ├── pagefind-component-ui.css
│       │   ├── pagefind-component-ui.js
│       │   ├── pagefind-entry.json
│       │   ├── pagefind-highlight.js
│       │   ├── pagefind-modular-ui.css
│       │   ├── pagefind-modular-ui.js
│       │   ├── pagefind-ui.css
│       │   ├── pagefind-ui.js
│       │   ├── pagefind-worker.js
│       │   ├── pagefind.fr_79cc81c4c4.pf_meta
│       │   ├── pagefind.js
│       │   ├── wasm.fr.pagefind
│       │   └── wasm.unknown.pagefind
│       └── it
│           ├── filter
│           │   └── it_dd85ab2.pf_filter
│           ├── fragment
│           │   └── it_6ed624c.pf_fragment
│           ├── index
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
├── scripts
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
</pre></details>
