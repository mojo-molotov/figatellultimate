# tooling

The repository's own checks, not published.

- `boundaries/`: the roles of the packages and the dependencies each may have, enforced by ESLint and dependency-cruiser (`roles.ts`).
- `__tests__/`: the workspace's invariants, the documentation, the READMEs, the GitHub workflows, the timeouts and the spelling.
- `conformance/`: the example's feed and sitemap, read by outside tools in containers (`pnpm test:conformance`).
- `scanners/`: the images of Semgrep, zizmor and Qlty (`pnpm scan:code`, `pnpm scan:workflows`, `pnpm scan:smells`).
- `smells.ts`: duplicated code and the most complex functions, read in Qlty's report.
- `vercel-leftovers.ts`: the deployments a merged Dependabot pull request leaves on Vercel (`pnpm vercel:leftovers`).
- `dependency-graphs.ts`: the graphs of who imports whom, drawn for the reports' site (`pnpm graphs`).
- `image-viewer.ts`: the dialog that enlarges the images of a report's page.
- `gitflow.ts`: the branches a pull request may join, checked by CI.
- `slots.ts`, `styling-breaks.ts`: the styling contract between the components and the stylesheets.
- The vitest setups, the Allure reporting and the reports' index.

Each file's header holds its rules.
