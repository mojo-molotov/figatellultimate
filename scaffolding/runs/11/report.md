# Scaffolding: landing pages

- results: 3 passed

| Step | Command | Result |
| --- | --- | --- |
| Create the site | `npm create figatellultimate@latest site -- --sections landing --locales fr --no-search --no-llms --origin https://example.org --theme scandola --palette maquis` | ✓ |
| Build and typecheck | `npm run build && npm run typecheck` | ✓ |
| Add, install, rebuild and typecheck | `npx figatellultimate add llms && npm install && npm run build && npm run typecheck` | ✓ |

<details><summary>Console output — create</summary><pre>
npm warn exec The following package was not found and will be installed: create-figatellultimate@0.0.0

> npx
> 'create-figatellultimate' site --sections landing --locales fr --no-search --no-llms --origin https://example.org --theme scandola --palette maquis --yes

Create a figatellultimate site
Created 32 files in site.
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
Done.
</pre></details>
<details><summary>Console output — build and typecheck</summary><pre>

> build
> next build

▲ Next.js 16.4.6 (Turbopack)
  Downloading swc package @next/swc-linux-x64-gnu... to /home/runner/.cache/next-swc
  Downloading swc package @next/swc-linux-x64-musl... to /home/runner/.cache/next-swc
figatellultimate build
✓ 2 entries · 0 excluded (production) · 180 ms
✓ 19 written · 0 unchanged · 0 removed · 1950 ms
Done
✓ Running next.config.ts took 8.2s
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
Attention: Next.js now collects completely anonymous telemetry regarding usage.
This information is used to shape Next.js' roadmap and prioritize features.
You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
https://nextjs.org/telemetry


  Creating an optimized production build ...
✓ Compiled successfully in 5.6s
  Running TypeScript ...
  Finished TypeScript in 2.2s ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/9) ...
  Generating static pages using 3 workers (2/9) 
  Generating static pages using 3 workers (4/9) 
  Generating static pages using 3 workers (6/9) 
✓ Generating static pages using 3 workers (9/9) in 203ms
  Finalizing page optimization ...

Route (app)
┌ ○ /_not-found
├   /[locale]/[[...url]]
│ └ ● /fr
├   /[locale]/lp/[...url]
│ └ ● /fr/lp/launch-welcome
├ ○ /[locale]/section-batches/[...slug]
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
✓ 2 entries · 0 excluded (production) · 102 ms
✓ 0 written · 19 unchanged · 0 removed · 1861 ms
Done
figatellultimate build
✓ 2 entries · 0 excluded (production) · 109 ms
✓ 0 written · 19 unchanged · 0 removed · 1927 ms
Done
Generating route types...
✓ Types generated successfully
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
> next build

▲ Next.js 16.4.6 (Turbopack)
figatellultimate build
✓ 4 entries · 0 excluded (production) · 161 ms
✓ 8 written · 13 unchanged · 0 removed · 1895 ms
Done
✓ Running next.config.ts took 2.4s

  Creating an optimized production build ...
✓ Compiled successfully in 3.1s
  Running TypeScript ...
  Finished TypeScript in 1930ms ...
  Collecting page data using 3 workers ...
  Generating static pages using 3 workers (0/15) ...
  Generating static pages using 3 workers (3/15) 
  Generating static pages using 3 workers (7/15) 
  Generating static pages using 3 workers (11/15) 
✓ Generating static pages using 3 workers (15/15) in 266ms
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
├ ○ /[locale]/section-batches/[...slug]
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
✓ 4 entries · 0 excluded (production) · 110 ms
✓ 0 written · 21 unchanged · 0 removed · 1926 ms
Done
figatellultimate build
✓ 4 entries · 0 excluded (production) · 118 ms
✓ 0 written · 21 unchanged · 0 removed · 1988 ms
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
│   ├── landing-pages
│   │   └── launch
│   │       └── welcome.mdx
│   └── pages
│       ├── docs
│       │   ├── getting-started.mdx
│       │   └── index.mdx
│       └── index.mdx
├── i18n
│   ├── labels.ts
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
