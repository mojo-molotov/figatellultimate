# Sources

Read in December 2026.

## Guides

- [READMEs](https://google.github.io/styleguide/docguide/READMEs.html), Google's documentation guide. A package README says what the package is and is for, its status, how to use it with sample code, and links to the documentation; every top-level directory of a package has an up-to-date `README.md`. The status note and "every directory has one" come from here.
- [About the repository README file](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes), GitHub Docs. A README covers what the project does, why it is useful, how to get started, where to get help and who maintains it, and "should only contain information necessary for developers to get started using and contributing"; longer documentation goes elsewhere. Relative links are preferred.
- [About package README files](https://docs.npmjs.com/about-package-readme-files), npm Docs, edited November 2025. The README at the package's root is its npm page, rendered as GitHub Flavored Markdown, updated only when a new version is published. Hence: a package README is written for npm, and is right at the release, not only on GitHub.
- [standard-readme specification](https://github.com/RichardLitt/standard-readme/blob/main/spec.md), Richard Litt. A fixed section order (title, short description, install, usage, API, contributing, license last); the short description under 120 characters and matching `package.json`'s `description`. The description rule and License last come from here; this skill keeps fewer sections.
- [Art of README](https://github.com/afucher/art-of-readme), by noffle, CC BY 2.0. "Cognitive funneling": name, one-liner, usage, API, installation, license, broadest first; "the ideal README is as short as it can be without being any shorter"; a clear, runnable example; caveats up front; "be judicious in your use of badges". Its checklist is the base of the judgment passes. The original repository is gone; this is a maintained copy.
- [Make a README](https://www.makeareadme.com/), Danny Guo. Suggested sections and "use examples liberally, and show the expected output if you can"; a stalled project says so at the top.
- [Zero, one, infinity READMEs](https://blog.npmjs.org/post/153186129005/zero-one-infinity-readmes.html), npm blog, November 2016. The registry's metadata truncated READMEs at 64 KB and descriptions at 255 characters: one reason to keep both short.

## Packages read as examples

- [`@tanstack/react-query`](https://github.com/TanStack/query/blob/main/packages/react-query/README.md): a tagline, a feature list and a link to the documentation; no API in the README.
- [`@vitejs/plugin-react`](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md): a one-line description, a basic configuration, then each option with its own example; the README is the reference, as a small plugin's can be.
- [`valibot`](https://github.com/open-circle/valibot/blob/main/library/README.md): highlights, one example, a link to the guides, license last.
- [`@radix-ui/react-dialog`](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/README.md): a title and a link to the documentation, the minimum when a site holds everything.

Between the link-only README and the full reference, this skill takes the middle that npm's readers need while the project's documentation is on its own site: what it is, install, one runnable example, the entries.

## Historical npm pages

These tagged versions preserve the examples as published before 2022. They illustrate three different ways to introduce an API. Use their organization as evidence for writing choices. Check current syntax and dependencies against the local package.

| Source | What the reader sees | What to reuse |
| --- | --- | --- |
| [Express 4.17.1](https://github.com/expressjs/express/blob/4.17.1/Readme.md) | A short framework description and one route returning a visible response. Installation names the runtime. Links lead to the guides and the MIT license. | Give a framework user a working route with a recognizable result. Keep the runtime requirement by the command and send advanced readers to the guide. |
| [p-limit 3.1.0](https://github.com/sindresorhus/p-limit/blob/v3.1.0/readme.md) | The opening states the concurrency constraint. One installation command leads to a small queue of tasks. The API section explains the limiter after the example. | State the constraint the utility solves. Demonstrate the effect with concrete inputs, then explain the first call. |
| [Axios 0.21.1](https://github.com/axios/axios/blob/v0.21.1/README.md) | The opening identifies supported environments. Installation offers several choices. A request demonstrates the response and error paths before the option reference. The MIT link closes the page. | Identify the environment, choose one installation path and show what happens on failure when it changes the reader’s next step. Keep the options in the API docs. |

For a figatellultimate package, the shortest useful sequence is a purpose, one installation path, one task, pointers to relevant entry points and the manifest license. Review the rendered page on its own. The repository sidebar and workspace dependencies are absent on npm.
