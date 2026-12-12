# Scaffolding: blog, explicit notation

- results: 3 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site -- --sections blog --locales de,fr-ca --default-locale fr-ca --notation explicit --palette calanque --no-tailwind` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Add, install, rebuild and typecheck | `npx figatellultimate add tailwind landing && npm install && npm run build && npm run typecheck` | ✓ |

<details><summary>Console output — create</summary><pre>
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.0.0

> npx
> 'create-figatellultimate' site --sections blog --locales de,fr-ca --default-locale fr-ca --notation explicit --palette calanque --no-tailwind --yes

Create a figatellultimate site
Created 50 files in site.
npm warn deprecated uuid@9.0.1: uuid@10 and below is no longer supported.  For ESM codebases, update to uuid@latest.  For CommonJS codebases, use uuid@11 (but be aware this version will likely be deprecated in 2028).

added 646 packages, and audited 647 packages in 1m

148 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 3 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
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
figatellultimate build
✓ 10 entries · 0 excluded (production) · 181 ms

0 errors, 50 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  messages/fr-ca.ts
    ▲ "ui.appearance.brightness" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.centered" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.colors" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.dark" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.full" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.layouts" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.light" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.system" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.breadcrumb.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.caution" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.important" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.note" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.tip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.warning" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copied" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copy" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.tabs" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.retry" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.love" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.made" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.image.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.locales.language" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.menu" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.input" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.more" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.pause" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.placeholder" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.results" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.searching" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.mac" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.other" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.relevance" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.unavailable" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.skip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.toggle" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema

✓ 31 written · 0 unchanged · 0 removed · 1844 ms
Done
✓ Running next.config.ts took 2.4s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 5.1s
  Running TypeScript ...
  Finished TypeScript in 2.0s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/43) ...
  Generating static pages using 3 workers (10/43) 
  Generating static pages using 3 workers (21/43) 
  Generating static pages using 3 workers (32/43) 
✓ Generating static pages using 3 workers (43/43) in 524ms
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
├ ○ /[locale]/section-batches/[...slug]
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
✓ 10 entries · 0 excluded (production) · 102 ms

0 errors, 50 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  messages/fr-ca.ts
    ▲ "ui.appearance.brightness" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.centered" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.colors" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.dark" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.full" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.layouts" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.light" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.system" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.breadcrumb.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.caution" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.important" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.note" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.tip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.warning" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copied" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copy" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.tabs" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.retry" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.love" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.made" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.image.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.locales.language" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.menu" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.input" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.more" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.pause" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.placeholder" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.results" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.searching" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.mac" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.other" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.relevance" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.unavailable" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.skip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.toggle" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema

✓ 0 written · 31 unchanged · 0 removed · 1831 ms
Done
figatellultimate build
✓ 10 entries · 0 excluded (production) · 104 ms

0 errors, 50 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  messages/fr-ca.ts
    ▲ "ui.appearance.brightness" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.centered" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.colors" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.dark" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.full" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.layouts" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.light" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.system" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.breadcrumb.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.caution" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.important" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.note" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.tip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.warning" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copied" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copy" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.tabs" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.retry" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.love" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.made" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.image.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.locales.language" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.menu" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.input" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.more" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.pause" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.placeholder" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.results" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.searching" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.mac" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.other" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.relevance" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.unavailable" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.skip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.toggle" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema

✓ 0 written · 31 unchanged · 0 removed · 1775 ms
Done
Generating route types...
✓ Types generated successfully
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

added 21 packages, and audited 674 packages in 6s

154 packages are looking for funding
  run `npm fund` for details

5 vulnerabilities (2 moderate, 3 high)

Some issues need review, and may require choosing
a different dependency.

Run `npm audit` for details.
npm warn install-scripts 3 packages have install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node-gyp rebuild)
npm warn install-scripts   @swc/core@1.16.30 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

> build
> next build && node scripts/search.ts

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 12 entries · 0 excluded (production) · 172 ms

0 errors, 50 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  messages/fr-ca.ts
    ▲ "ui.appearance.brightness" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.centered" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.colors" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.dark" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.full" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.layouts" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.light" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.system" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.breadcrumb.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.caution" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.important" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.note" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.tip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.warning" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copied" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copy" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.tabs" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.retry" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.love" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.made" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.image.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.locales.language" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.menu" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.input" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.more" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.pause" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.placeholder" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.results" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.searching" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.mac" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.other" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.relevance" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.unavailable" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.skip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.toggle" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema

✓ 9 written · 27 unchanged · 0 removed · 1729 ms
Done
✓ Running next.config.ts took 2.2s

  Creating an optimized production build ...
✓ Compiled successfully in 2.8s
  Running TypeScript ...
  Finished TypeScript in 1842ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/45) ...
  Generating static pages using 3 workers (11/45) 
  Generating static pages using 3 workers (22/45) 
  Generating static pages using 3 workers (33/45) 
✓ Generating static pages using 3 workers (45/45) in 553ms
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
├ ○ /[locale]/section-batches/[...slug]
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
✓ 12 entries · 0 excluded (production) · 100 ms

0 errors, 50 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  messages/fr-ca.ts
    ▲ "ui.appearance.brightness" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.centered" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.colors" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.dark" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.full" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.layouts" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.light" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.system" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.breadcrumb.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.caution" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.important" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.note" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.tip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.warning" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copied" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copy" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.tabs" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.retry" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.love" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.made" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.image.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.locales.language" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.menu" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.input" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.more" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.pause" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.placeholder" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.results" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.searching" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.mac" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.other" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.relevance" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.unavailable" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.skip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.toggle" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema

✓ 0 written · 36 unchanged · 0 removed · 1803 ms
Done
figatellultimate build
✓ 12 entries · 0 excluded (production) · 113 ms

0 errors, 50 warnings, 1 info in 2 files
  blog (collection)
    ℹ the folder "news" shows its newest entry's image: none declared in folderPages.images  [folder-image-fallback]
  messages/fr-ca.ts
    ▲ "ui.appearance.brightness" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.centered" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.colors" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.dark" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.full" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.layouts" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.light" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.system" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.appearance.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.breadcrumb.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.caution" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.important" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.note" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.tip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.callout.warning" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copied" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.copy" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.code.tabs" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.retry" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.error.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.love" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.made" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.footer.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.image.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.locales.language" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.menu" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.navbar.nav" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.home" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.text" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.notFound.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.close" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.input" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.more" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.pause" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.placeholder" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.results" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.searching" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.mac" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.shortcut.other" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.relevance" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.sort.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.trigger" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.search.unavailable" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.skip" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.title" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema
    ▲ "ui.toc.toggle" is not used by the app  [unused-message]
      → remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema

✓ 0 written · 36 unchanged · 0 removed · 1768 ms
Done
Generating route types...
✓ Types generated successfully
</pre></details>
<details><summary>Generated project tree (depth 3)</summary><pre>
.content-collections/cache/content-collection-config.mjs
.content-collections/cache/mapping.json
.content-collections/generated/allBlogs.js
.content-collections/generated/allLandingPages.js
.content-collections/generated/allPages.js
.content-collections/generated/index.d.ts
.content-collections/generated/index.js
.gitignore
app/[locale]/[[...url]]/page.tsx
app/[locale]/error.tsx
app/[locale]/feed.xml/route.ts
app/[locale]/layout.tsx
app/[locale]/llms-full.txt/route.ts
app/[locale]/llms.txt/route.ts
app/[locale]/not-found.tsx
app/global-error.tsx
app/globals.css
app/robots.ts
app/sitemap.ts
app/themes/[name]/route.ts
content-collections.ts
content/pages/de/index.mdx
content/pages/fr-ca/index.mdx
figatellultimate.config.ts
global.d.ts
i18n/labels.ts
i18n/request.ts
i18n/routing.ts
lib/blog.ts
lib/routes.ts
lib/sections.ts
lib/site.tsx
messages/de.ts
messages/fr-ca.ts
messages/schema.ts
next-env.d.ts
next.config.ts
package-lock.json
package.json
postcss.config.mjs
proxy.ts
public/authors/editors.svg
public/pagefind/de/pagefind-component-ui.css
public/pagefind/de/pagefind-component-ui.js
public/pagefind/de/pagefind-entry.json
public/pagefind/de/pagefind-highlight.js
public/pagefind/de/pagefind-modular-ui.css
public/pagefind/de/pagefind-modular-ui.js
public/pagefind/de/pagefind-ui.css
public/pagefind/de/pagefind-ui.js
public/pagefind/de/pagefind-worker.js
public/pagefind/de/pagefind.de_5a4da56a3b.pf_meta
public/pagefind/de/pagefind.js
public/pagefind/de/wasm.de.pagefind
public/pagefind/de/wasm.unknown.pagefind
public/pagefind/fr-ca/pagefind-component-ui.css
public/pagefind/fr-ca/pagefind-component-ui.js
public/pagefind/fr-ca/pagefind-entry.json
public/pagefind/fr-ca/pagefind-highlight.js
public/pagefind/fr-ca/pagefind-modular-ui.css
public/pagefind/fr-ca/pagefind-modular-ui.js
public/pagefind/fr-ca/pagefind-ui.css
public/pagefind/fr-ca/pagefind-ui.js
public/pagefind/fr-ca/pagefind-worker.js
public/pagefind/fr-ca/pagefind.fr-ca_36dc7c7543ff1.pf_meta
public/pagefind/fr-ca/pagefind.js
public/pagefind/fr-ca/wasm.fr-ca.pagefind
public/pagefind/fr-ca/wasm.unknown.pagefind
scripts/search.ts
site-origin.ts
site.ts
tsconfig.json
tsconfig.tsbuildinfo
</pre></details>
