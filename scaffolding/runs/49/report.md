# Scaffolding: blog, explicit notation

- results: 5 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections blog --locales de,fr-ca --default-locale fr-ca --notation explicit --palette calanque --no-tailwind` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add tailwind landing && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output — create</summary><pre>
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections blog --locales de,fr-ca --default-locale fr-ca --notation explicit --palette calanque --no-tailwind --yes

Create a figatellultimate site
Created 51 files in site.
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
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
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
figatellultimate build
✓ 10 entries · 0 excluded (production) · 380 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 33 written · 0 unchanged · 0 removed · 2187 ms
Done
✓ Running next.config.ts took 3.0s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 6.1s
  Running TypeScript ...
  Finished TypeScript in 2.3s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/47) ...
  Generating static pages using 3 workers (11/47) 
  Generating static pages using 3 workers (23/47) 
  Generating static pages using 3 workers (35/47) 
✓ Generating static pages using 3 workers (47/47) in 570ms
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
✓ de: 5 pages, 70 words · fr-ca: 5 pages, 73 words
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 10 entries · 0 excluded (production) · 134 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 2075 ms
Done
figatellultimate build
✓ 10 entries · 0 excluded (production) · 249 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 419 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — edit a page while it runs</summary><pre>
✓ the home page answers (6 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
</pre></details>
<details><summary>Console output — add, install, rebuild and typecheck</summary><pre>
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

added 21 packages, and audited 397 packages in 8s

160 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 12 entries · 0 excluded (production) · 335 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/de/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/fr-ca/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 11 written · 27 unchanged · 0 removed · 2607 ms
Done
✓ Running next.config.ts took 3.4s

  Creating an optimized production build ...
✓ Compiled successfully in 3.4s
  Running TypeScript ...
  Finished TypeScript in 2.3s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/49) ...
  Generating static pages using 3 workers (12/49) 
  Generating static pages using 3 workers (24/49) 
  Generating static pages using 3 workers (36/49) 
✓ Generating static pages using 3 workers (49/49) in 611ms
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
✓ de: 5 pages, 70 words · fr-ca: 5 pages, 73 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 12 entries · 0 excluded (production) · 161 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/de/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/fr-ca/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 2106 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 146 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/de/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/fr-ca/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 362 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — Cache Components and partial prefetching</summary><pre>
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (de, fr-ca)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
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
│   │   ├── oembed
│   │   │   └── [...url]
│   │   │       └── route.ts
│   │   ├── section-batches
│   │   │   └── [...slug]
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml
│   │   └── route.ts
│   ├── themes
│   │   └── [name]
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content
│   ├── blog
│   │   └── news
│   │       ├── de
│   │       │   ├── first-post.mdx
│   │       │   └── second-post.mdx
│   │       └── fr-ca
│   │           ├── first-post.mdx
│   │           └── second-post.mdx
│   ├── landing-pages
│   │   └── launch
│   │       ├── de
│   │       │   └── welcome.mdx
│   │       └── fr-ca
│   │           └── welcome.mdx
│   └── pages
│       ├── de
│       │   ├── docs
│       │   │   ├── getting-started.mdx
│       │   │   └── index.mdx
│       │   └── index.mdx
│       └── fr-ca
│           ├── docs
│           │   ├── getting-started.mdx
│           │   └── index.mdx
│           └── index.mdx
├── i18n
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages
│   ├── de.ts
│   ├── fr-ca.ts
│   └── schema.ts
├── public
│   ├── authors
│   │   └── editors.svg
│   └── pagefind
│       ├── de
│       │   ├── filter
│       │   │   └── de_60fb7c6.pf_filter
│       │   ├── fragment
│       │   │   ├── de_1a9844d.pf_fragment
│       │   │   ├── de_4011c6c.pf_fragment
│       │   │   ├── de_59656ac.pf_fragment
│       │   │   ├── de_8abb628.pf_fragment
│       │   │   └── de_c768344.pf_fragment
│       │   ├── index
│       │   │   └── de_dd28403.pf_index
│       │   ├── pagefind-component-ui.css
│       │   ├── pagefind-component-ui.js
│       │   ├── pagefind-entry.json
│       │   ├── pagefind-highlight.js
│       │   ├── pagefind-modular-ui.css
│       │   ├── pagefind-modular-ui.js
│       │   ├── pagefind-ui.css
│       │   ├── pagefind-ui.js
│       │   ├── pagefind-worker.js
│       │   ├── pagefind.de_5a4da56a3b.pf_meta
│       │   ├── pagefind.js
│       │   ├── wasm.de.pagefind
│       │   └── wasm.unknown.pagefind
│       └── fr-ca
│           ├── filter
│           │   └── fr-ca_60fb7c6.pf_filter
│           ├── fragment
│           │   ├── fr-ca_14f7aa3.pf_fragment
│           │   ├── fr-ca_71dc10b.pf_fragment
│           │   ├── fr-ca_8467110.pf_fragment
│           │   ├── fr-ca_cf761c4.pf_fragment
│           │   └── fr-ca_fc99870.pf_fragment
│           ├── index
│           │   └── fr-ca_7ef935c.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.fr-ca_36dc7c7543ff1.pf_meta
│           ├── pagefind.js
│           ├── wasm.fr-ca.pagefind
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
# Scaffolding: every section and brick

- results: 5 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections blog,landing --locales fr,en` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add locale it && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output — create</summary><pre>
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections blog,landing --locales fr,en --yes

Create a figatellultimate site
Created 55 files in site.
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
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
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
figatellultimate build
✓ 12 entries · 0 excluded (production) · 212 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 38 written · 0 unchanged · 0 removed · 1685 ms
Done
✓ Running next.config.ts took 2.2s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 4.6s
  Running TypeScript ...
  Finished TypeScript in 1904ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/49) ...
  Generating static pages using 3 workers (12/49) 
  Generating static pages using 3 workers (24/49) 
  Generating static pages using 3 workers (36/49) 
✓ Generating static pages using 3 workers (49/49) in 450ms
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
✓ en: 5 pages, 70 words · fr: 5 pages, 73 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 12 entries · 0 excluded (production) · 108 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 1585 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 109 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 266 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — edit a page while it runs</summary><pre>
✓ the home page answers (5 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
</pre></details>
<details><summary>Console output — add, install, rebuild and typecheck</summary><pre>
figatellultimate add

Written
  + content/pages/it/index.mdx
  + messages/it.ts
  ~ figatellultimate.config.ts


Next steps
  Translate messages/it.ts and the pages copied for it.

Added it.

removed 1 package, and audited 396 packages in 721ms

160 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 13 entries · 0 excluded (production) · 381 ms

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

✓ 9 written · 30 unchanged · 0 removed · 1882 ms
Done
✓ Running next.config.ts took 2.6s

  Creating an optimized production build ...
✓ Compiled successfully in 1615ms
  Running TypeScript ...
  Finished TypeScript in 1686ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/53) ...
  Generating static pages using 3 workers (13/53) 
  Generating static pages using 3 workers (26/53) 
  Generating static pages using 3 workers (39/53) 
✓ Generating static pages using 3 workers (53/53) in 448ms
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
✓ en: 5 pages, 70 words · fr: 5 pages, 73 words · it: 1 pages, 15 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js

> typecheck
> figatellultimate build && next typegen && tsc --noEmit

figatellultimate build
✓ 13 entries · 0 excluded (production) · 108 ms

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

✓ 0 written · 39 unchanged · 0 removed · 1616 ms
Done
figatellultimate build
✓ 13 entries · 0 excluded (production) · 112 ms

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

✓ 0 written · 39 unchanged · 0 removed · 273 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — Cache Components and partial prefetching</summary><pre>
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en, fr, it)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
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
│   │   ├── oembed
│   │   │   └── [...url]
│   │   │       └── route.ts
│   │   ├── section-batches
│   │   │   └── [...slug]
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml
│   │   └── route.ts
│   ├── themes
│   │   └── [name]
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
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
│   ├── precompiled.ts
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
# Scaffolding: landing pages

- results: 5 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections landing --locales fr --no-search --no-llms --origin https://example.org --theme scandola --palette maquis` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add llms && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output — create</summary><pre>
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections landing --locales fr --no-search --no-llms --origin https://example.org --theme scandola --palette maquis --yes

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
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
Next steps:
  cd site
  npm run dev
Done.
</pre></details>
<details><summary>Console output — build and typecheck</summary><pre>

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 2 entries · 0 excluded (production) · 249 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 21 written · 0 unchanged · 0 removed · 2164 ms
Done
✓ Running next.config.ts took 2.9s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 6.8s
  Running TypeScript ...
  Finished TypeScript in 2.4s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/9) ...
  Generating static pages using 3 workers (2/9) 
  Generating static pages using 3 workers (4/9) 
  Generating static pages using 3 workers (6/9) 
✓ Generating static pages using 3 workers (9/9) in 271ms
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
✓ 2 entries · 0 excluded (production) · 137 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 21 unchanged · 0 removed · 2231 ms
Done
figatellultimate build
✓ 2 entries · 0 excluded (production) · 133 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 21 unchanged · 0 removed · 317 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — edit a page while it runs</summary><pre>
✓ the home page answers (6 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
</pre></details>
<details><summary>Console output — add, install, rebuild and typecheck</summary><pre>
figatellultimate add

Written
  + app/[locale]/llms-full.txt/route.ts
  + app/[locale]/llms.txt/route.ts
  + app/[locale]/llms/[[...url]]/route.ts
  + content/pages/docs/getting-started.mdx
  + content/pages/docs/index.mdx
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
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 4 entries · 0 excluded (production) · 267 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 9 written · 14 unchanged · 0 removed · 2232 ms
Done
✓ Running next.config.ts took 3.0s

  Creating an optimized production build ...
✓ Compiled successfully in 3.8s
  Running TypeScript ...
  Finished TypeScript in 2.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/15) ...
  Generating static pages using 3 workers (3/15) 
  Generating static pages using 3 workers (7/15) 
  Generating static pages using 3 workers (11/15) 
✓ Generating static pages using 3 workers (15/15) in 359ms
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
✓ 4 entries · 0 excluded (production) · 128 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 23 unchanged · 0 removed · 2120 ms
Done
figatellultimate build
✓ 4 entries · 0 excluded (production) · 120 ms

0 errors, 0 warnings, 1 info in 1 file
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 23 unchanged · 0 removed · 304 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — Cache Components and partial prefetching</summary><pre>
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
</pre></details>
<details><summary>Generated project tree</summary><pre>
site
├── app
│   ├── [locale]
│   │   ├── [[...url]]
│   │   │   └── page.tsx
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
│   ├── sitemap.xml
│   │   └── route.ts
│   ├── themes
│   │   └── [name]
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content
│   ├── landing-pages
│   │   └── launch
│   │       └── welcome.mdx
│   └── pages
│       ├── docs
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       └── index.mdx
├── i18n
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages
│   ├── fr.ts
│   └── schema.ts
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
# Scaffolding: pages only

- results: 5 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site --sections= --locales en --no-search --no-llms --no-tailwind --theme scandola` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Edit, break and repair a page while it runs | `npm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add blog search && npm install && npm run build && npm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `npm run build` | ✓ |

<details><summary>Console output — create</summary><pre>
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.1.0

> npx
> 'create-figatellultimate' site --sections= --locales en --no-search --no-llms --no-tailwind --theme scandola --yes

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
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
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
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 1 entries · 0 excluded (production) · 189 ms
✓ 17 written · 0 unchanged · 0 removed · 1849 ms
Done
✓ Running next.config.ts took 2.5s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 5.3s
  Running TypeScript ...
  Finished TypeScript in 2.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/8) ...
  Generating static pages using 3 workers (2/8) 
  Generating static pages using 3 workers (4/8) 
  Generating static pages using 3 workers (6/8) 
✓ Generating static pages using 3 workers (8/8) in 258ms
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
✓ 1 entries · 0 excluded (production) · 145 ms
✓ 0 written · 17 unchanged · 0 removed · 1934 ms
Done
figatellultimate build
✓ 1 entries · 0 excluded (production) · 106 ms
✓ 0 written · 17 unchanged · 0 removed · 254 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — edit a page while it runs</summary><pre>
✓ the home page answers (5 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
</pre></details>
<details><summary>Console output — add, install, rebuild and typecheck</summary><pre>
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

up to date, audited 370 packages in 1s

154 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 4 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.31 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts   isolated-vm@7.0.3 (install: node-gyp rebuild)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 3 entries · 0 excluded (production) · 244 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 18 written · 8 unchanged · 0 removed · 2179 ms
Done
✓ Running next.config.ts took 2.9s

  Creating an optimized production build ...
✓ Compiled successfully in 3.4s
  Running TypeScript ...
  Finished TypeScript in 2.1s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/21) ...
  Generating static pages using 3 workers (5/21) 
  Generating static pages using 3 workers (10/21) 
  Generating static pages using 3 workers (15/21) 
✓ Generating static pages using 3 workers (21/21) in 372ms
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
✓ 3 entries · 0 excluded (production) · 135 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 26 unchanged · 0 removed · 2060 ms
Done
figatellultimate build
✓ 3 entries · 0 excluded (production) · 115 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 26 unchanged · 0 removed · 333 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — Cache Components and partial prefetching</summary><pre>
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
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
│   │   ├── oembed
│   │   │   └── [...url]
│   │   │       └── route.ts
│   │   ├── section-batches
│   │   │   └── [...slug]
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml
│   │   └── route.ts
│   ├── themes
│   │   └── [name]
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
├── content
│   ├── blog
│   │   └── news
│   │       ├── first-post.mdx
│   │       └── second-post.mdx
│   └── pages
│       └── index.mdx
├── i18n
│   ├── precompiled.ts
│   ├── request.ts
│   └── routing.ts
├── lib
│   ├── blog.ts
│   ├── routes.ts
│   ├── sections.ts
│   └── site.tsx
├── messages
│   ├── en.ts
│   └── schema.ts
├── public
│   ├── authors
│   │   └── editors.svg
│   └── pagefind
│       └── en
│           ├── filter
│           │   └── en_1e9a1a3.pf_filter
│           ├── fragment
│           │   ├── en_2979bec.pf_fragment
│           │   ├── en_2e349b1.pf_fragment
│           │   └── en_4d58df4.pf_fragment
│           ├── index
│           │   └── en_399bef7.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.en_4dfabbb24d.pf_meta
│           ├── pagefind.js
│           ├── wasm.en.pagefind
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
├── proxy.ts
├── site-origin.ts
├── site.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
</pre></details>
# Scaffolding: pnpm

- results: 5 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `pnpm create figatellultimate@latest site --sections blog --locales fr,en` | ✓ |
| Build and typecheck | `pnpm run build && pnpm run typecheck` | ✓ |
| Edit, break and repair a page while it runs | `pnpm run dev` | ✓ |
| Add, install, rebuild and typecheck | `figatellultimate add landing && pnpm install && pnpm run build && pnpm run typecheck` | ✓ |
| Rebuild with Cache Components and partial prefetching | `pnpm run build` | ✓ |

<details><summary>Console output — create</summary><pre>
.../mxruzi5u-2yj                         | Progress: resolved 0, reused 0, downloaded 1, added 0
.../mxruzi5u-2yj                         | Progress: resolved 0, reused 5, downloaded 6, added 0
Packages are hard linked from the content-addressable store to the virtual store.
  Content-addressable store is at: /home/runner/setup-pnpm/node_modules/.bin/store/v11
  Virtual store is at:             ../../.cache/pnpm/dlx/48df928e68759d3138a7624177387156/mxruzi5u-2yj/node_modules/.pnpm
.../mxruzi5u-2yj                         | Progress: resolved 21, reused 13, downloaded 8, added 21, done

dependencies:
+ create-figatellultimate 0.1.0

Create a figatellultimate site
Created 53 files in site.
Progress: resolved 0, reused 1, downloaded 0, added 0
Progress: resolved 0, reused 21, downloaded 0, added 0
Progress: resolved 0, reused 22, downloaded 1, added 0
Progress: resolved 0, reused 24, downloaded 9, added 0
Progress: resolved 0, reused 30, downloaded 12, added 0
Progress: resolved 0, reused 38, downloaded 14, added 0
Progress: resolved 0, reused 44, downloaded 16, added 0
Downloading isolated-vm@7.0.3: 0.00 B/10.51 MB
Progress: resolved 0, reused 63, downloaded 17, added 0
Downloading isolated-vm@7.0.3: 417.21 kB/10.51 MB
Downloading isolated-vm@7.0.3: 757.44 kB/10.51 MB
[WARN] Request took 11510ms: http://localhost:4873/@heroicons%2Freact
Downloading isolated-vm@7.0.3: 1.03 MB/10.51 MB
Progress: resolved 0, reused 109, downloaded 21, added 0
Progress: resolved 0, reused 122, downloaded 22, added 0
[WARN] Request took 11058ms: http://localhost:4873/@shikijs%2Flangs
Progress: resolved 0, reused 146, downloaded 26, added 0
[WARN] Request took 11984ms: http://localhost:4873/@radix-ui%2Freact-primitive
[WARN] Request took 17244ms: http://localhost:4873/radix-ui
Downloading isolated-vm@7.0.3: 2.48 MB/10.51 MB
Downloading isolated-vm@7.0.3: 2.55 MB/10.51 MB
Downloading isolated-vm@7.0.3: 2.88 MB/10.51 MB
[WARN] Request took 22661ms: http://localhost:4873/next-intl
[WARN] Request took 21158ms: http://localhost:4873/esbuild
[WARN] Request took 16941ms: http://localhost:4873/@radix-ui%2Freact-dialog
Progress: resolved 0, reused 187, downloaded 39, added 0
Downloading isolated-vm@7.0.3: 5.04 MB/10.51 MB
Progress: resolved 0, reused 195, downloaded 47, added 0
Progress: resolved 0, reused 200, downloaded 53, added 0
[WARN] Request took 10422ms: http://localhost:4873/@radix-ui%2Freact-alert-dialog
[WARN] Request took 11575ms: http://localhost:4873/@radix-ui%2Freact-menubar
[WARN] Request took 30951ms: http://localhost:4873/@types%2Freact
[WARN] Request took 13137ms: http://localhost:4873/@radix-ui%2Freact-arrow
[WARN] Request took 13747ms: http://localhost:4873/@radix-ui%2Freact-progress
[WARN] Request took 12368ms: http://localhost:4873/@radix-ui%2Freact-menu
[WARN] Request took 14044ms: http://localhost:4873/@radix-ui%2Freact-accessible-icon
[WARN] Request took 11741ms: http://localhost:4873/@radix-ui%2Freact-navigation-menu
[WARN] Request took 14601ms: http://localhost:4873/@radix-ui%2Freact-focus-scope
[WARN] Request took 33439ms: http://localhost:4873/@tailwindcss%2Fpostcss
[WARN] Request took 14968ms: http://localhost:4873/@radix-ui%2Freact-avatar
Progress: resolved 0, reused 219, downloaded 73, added 0
[WARN] Request took 16203ms: http://localhost:4873/@radix-ui%2Freact-switch
[WARN] Request took 16375ms: http://localhost:4873/@radix-ui%2Freact-popper
[WARN] Request took 16385ms: http://localhost:4873/@radix-ui%2Freact-collapsible
[WARN] Request took 16703ms: http://localhost:4873/@radix-ui%2Freact-scroll-area
[WARN] Request took 16707ms: http://localhost:4873/@radix-ui%2Freact-roving-focus
[WARN] Request took 11410ms: http://localhost:4873/use-intl
[WARN] Request took 17562ms: http://localhost:4873/@radix-ui%2Freact-hover-card
[WARN] Request took 17992ms: http://localhost:4873/@radix-ui%2Freact-dropdown-menu
[WARN] Request took 18076ms: http://localhost:4873/@radix-ui%2Freact-context-menu
[WARN] Request took 18156ms: http://localhost:4873/@radix-ui%2Freact-tooltip
[WARN] Request took 28079ms: http://localhost:4873/@babel%2Fruntime
Progress: resolved 0, reused 254, downloaded 95, added 0
[WARN] Request took 13965ms: http://localhost:4873/@swc%2Fcore
Progress: resolved 0, reused 255, downloaded 95, added 0
Progress: resolved 0, reused 257, downloaded 96, added 0
Progress: resolved 0, reused 263, downloaded 97, added 0
Progress: resolved 0, reused 264, downloaded 101, added 0
Downloading @swc/core-linux-x64-gnu@1.16.31: 0.00 B/9.33 MB
[WARN] Request took 44541ms: http://localhost:4873/react
[WARN] Request took 45161ms: http://localhost:4873/@types%2Fnode
[WARN] Request took 45169ms: http://localhost:4873/react-dom
[WARN] Request took 45199ms: http://localhost:4873/tailwindcss
Progress: resolved 0, reused 271, downloaded 102, added 0
[WARN] Request took 46473ms: http://localhost:4873/typescript
[WARN] Request took 46646ms: http://localhost:4873/next
Progress: resolved 0, reused 274, downloaded 103, added 0
Progress: resolved 0, reused 275, downloaded 104, added 0
Downloading @img/sharp-libvips-linux-x64@1.3.5: 0.00 B/8.32 MB
Progress: resolved 0, reused 280, downloaded 109, added 0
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
Progress: resolved 388, reused 281, downloaded 109, added 388, done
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

Done in 53.6s using pnpm v12.18.0
Next steps:
  cd site
  pnpm dev
The site's address is a placeholder (https://example.com): set yours in site-origin.ts before publishing.
Done.
Done in 56.9s using pnpm v12.18.0
</pre></details>
<details><summary>Console output — build and typecheck</summary><pre>
? Verifying lockfile against supply-chain policies (493 entries)...
✓ Lockfile passes supply-chain policies (493 entries in 824ms)
Lockfile is up to date, resolution step is skipped
Already up to date
Done in 1.2s using pnpm v12.18.0
$ next build && node scripts/search.ts
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 10 entries · 0 excluded (production) · 308 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 33 written · 0 unchanged · 0 removed · 2629 ms
Done
✓ Running next.config.ts took 3.4s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 7.5s
  Running TypeScript ...
  Finished TypeScript in 2.8s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/47) ...
  Generating static pages using 3 workers (11/47) 
  Generating static pages using 3 workers (23/47) 
  Generating static pages using 3 workers (35/47) 
✓ Generating static pages using 3 workers (47/47) in 662ms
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
✓ en: 5 pages, 70 words · fr: 5 pages, 73 words
Done: public/pagefind/<locale>/pagefind.js
$ figatellultimate build && next typegen && tsc --noEmit
figatellultimate build
✓ 10 entries · 0 excluded (production) · 159 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 2535 ms
Done
figatellultimate build
✓ 10 entries · 0 excluded (production) · 149 ms

0 errors, 0 warnings, 1 info in 1 file
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]

✓ 0 written · 33 unchanged · 0 removed · 368 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — edit a page while it runs</summary><pre>
✓ the home page answers (7 s)
✓ a sentence added to the page is served (2 s)
✓ a page without its title is named in the terminal (2 s)
✓ the repaired page is served (2 s)
</pre></details>
<details><summary>Console output — add, install, rebuild and typecheck</summary><pre>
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
Done in 15ms using pnpm v12.18.0
$ next build && node scripts/search.ts
▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 12 entries · 0 excluded (production) · 367 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 11 written · 27 unchanged · 0 removed · 2736 ms
Done
✓ Running next.config.ts took 3.6s

  Creating an optimized production build ...
✓ Compiled successfully in 3.3s
  Running TypeScript ...
  Finished TypeScript in 2.3s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/49) ...
  Generating static pages using 3 workers (12/49) 
  Generating static pages using 3 workers (24/49) 
  Generating static pages using 3 workers (36/49) 
✓ Generating static pages using 3 workers (49/49) in 612ms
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
✓ en: 5 pages, 70 words · fr: 5 pages, 73 words · 2 not searchable
Done: public/pagefind/<locale>/pagefind.js
$ figatellultimate build && next typegen && tsc --noEmit
figatellultimate build
✓ 12 entries · 0 excluded (production) · 161 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 2342 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 150 ms

0 errors, 0 warnings, 3 info in 3 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  content/landing-pages/launch/en/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted
  content/landing-pages/launch/welcome.mdx
    ℹ marked "noindex" — omitted from sitemap, llms.txt, feeds and local search  [entry-noindex]
      → use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted

✓ 0 written · 38 unchanged · 0 removed · 386 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Console output — Cache Components and partial prefetching</summary><pre>
✓ the build refuses pages that would answer 200 to an unknown URL
✓ it names them, and the line to add
✓ the build accepts them once the line is there
✓ the search index builds
✓ the search knows the collections of its pages (en, fr)
✓ the home page answers
✓ /no-such-page answers 404
✓ /no/such/page answers 404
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
│   │   ├── oembed
│   │   │   └── [...url]
│   │   │       └── route.ts
│   │   ├── section-batches
│   │   │   └── [...slug]
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── sitemap.xml
│   │   └── route.ts
│   ├── themes
│   │   └── [name]
│   │       └── route.ts
│   ├── global-error.tsx
│   ├── globals.css
│   └── robots.ts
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
│       └── index.mdx
├── i18n
│   ├── precompiled.ts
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
│       └── fr
│           ├── filter
│           │   └── fr_60fb7c6.pf_filter
│           ├── fragment
│           │   ├── fr_14f7aa3.pf_fragment
│           │   ├── fr_71dc10b.pf_fragment
│           │   ├── fr_8a82cc8.pf_fragment
│           │   ├── fr_cf761c4.pf_fragment
│           │   └── fr_fc99870.pf_fragment
│           ├── index
│           │   └── fr_4b84816.pf_index
│           ├── pagefind-component-ui.css
│           ├── pagefind-component-ui.js
│           ├── pagefind-entry.json
│           ├── pagefind-highlight.js
│           ├── pagefind-modular-ui.css
│           ├── pagefind-modular-ui.js
│           ├── pagefind-ui.css
│           ├── pagefind-ui.js
│           ├── pagefind-worker.js
│           ├── pagefind.fr_79cc81c4c4.pf_meta
│           ├── pagefind.js
│           ├── wasm.fr.pagefind
│           └── wasm.unknown.pagefind
├── scripts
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
</pre></details>
