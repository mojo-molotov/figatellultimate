# Site, collection and article workflows

Identify the requested change and the URLs, languages and existing edits to preserve. In a Git checkout, run `git status --short` before editing. Use the lockfile and the scripts in `package.json` to choose the package manager and checks. The examples use npm.

Once the site exists, run its local CLI from the site root, for example `npm exec -- figatellultimate inspect --json`. Its `result` describes the configuration. Check it against the MDX files, the schema in `content-collections.ts` and the affected routes. Repeat the inspection after changing the configuration.

## Approval before a site refactor

Before creating, moving, merging or deleting any collection or article in a refactor, show the user a plan. List each action, the old and proposed file paths and public URLs by language, and what happens to inbound links and redirects. Identify content that would disappear and any edits that could be overwritten.

Wait for explicit approval of that plan before writing files or running a command that changes the site. If the user declines or has not answered, leave the site untouched. If the scope changes, show the revised plan and ask again.

After applying the approved changes, compare the affected routes with the plan. Follow inbound links in each language and check the destination of every redirect. Confirm that intentionally removed URLs behave as agreed and report any discrepancies.

## Site

| Task | Inputs and action | Check |
| --- | --- | --- |
| Create | Choose the target directory, origin, sections, locales and default language. In a terminal, run `npm create figatellultimate@latest my-site` and answer the prompts. In CI, pass the choices after `--`, for example `npm create figatellultimate@latest my-site -- --sections blog --locales fr,en`. Use `--yes` to accept defaults for omitted options. | Inspect the generated site. Compare the configured languages and origin with the request and open each home URL in `result.locales.homes`. |
| Refactor | Record current paths and public URLs. To give the default language its own folder, preview `npm exec -- figatellultimate migrate notation explicit`. Review the moves and redirects before repeating the command with `--write`. | Compare the new paths and URLs with the plan. Open translated pages and test any redirects in the app. A file move can leave the URL unchanged. |
| Adjust | To add search, preview the edits with `npm exec -- figatellultimate add --dry-run search`. Check for conflicts with custom files, run `npm exec -- figatellultimate add search` and follow the install instructions. | After the production build, run `node scripts/search.ts` if the build script omits it. Search for a known title in each indexed locale and open the result. |

## Collection

For a split or consolidation, use AskUserQuestion if available, or ask directly. Which readers and tasks belong in each collection? Ask the user to place an entry that could fit either way. For example, should a release tutorial live with dated announcements or with guides that readers follow later?

Show a plan with one row per proposed collection. Include its purpose, what it excludes, representative entries, source folder and URL base. Map every existing entry and translation to a destination and call out collisions or unplaced entries. Resolve those with the user and obtain approval of the complete plan before changing the configuration or moving files.

| Task | Inputs and action | Check |
| --- | --- | --- |
| Create | Choose the source folder, URL base, path grammar and required fields. Define the schema in `content-collections.ts` and the [collection](content.md) in `figatellultimate.config.ts`. Add one entry and connect the [route](nextjs.md) if the collection serves pages. | Compare the inspected path and URL patterns with the intended ones. Build and open the entry from its listing, or check its [generated getter](generated.md) for an unmounted collection. |
| Refactor | Before moving a folder or changing a URL base, inventory the entries, translations, inbound links and message keys. Map old URLs to new ones, then update the declaration, files and consumers together. | Compare entry counts by locale. Test representative new URLs and verify that old links still reach the intended entries. |
| Adjust | For a new taxonomy term, read the allowed keys and required messages. Add the term to the taxonomy, supply labels in each locale and use its key in one entry. | Inspect the terms again. Check the entry and its translated label wherever the app displays it. |

## Article

Use AskUserQuestion if available, or ask directly, to agree on the reader’s goal and the extent of the change. For a new article, propose an outline and its place in the collection. For a redesign, compare the current and proposed sections. For a reorganization, show the reading order before and after the move. For a small adjustment, name the passage to change and what should stay in place.

Confirm the plan with the user before editing. Afterward, show the actual headings and the article’s position in the preview. For example, if the introduction moved ahead of setup, show the new order and test both section links. Ask whether the result matches the agreed plan and record any unresolved feedback.

| Task | Inputs and action | Check |
| --- | --- | --- |
| Create | Confirm the audience, locale, slug and draft status. Use the collection's path pattern, frontmatter schema, allowed components and a neighboring article to write the MDX file. | Preview the intended URL and check the title, links, images and listing visibility. Check required translations. |
| Refactor | For a move or split, find translations, inbound links, relative assets and series membership. Update paths, references and navigation together. Plan redirects for changed public URLs. | Follow old links, open the new pages and verify the reading order in each affected language. |
| Adjust | Trace the field through `shared` and any `inherit` chain. Edit the source for a shared change or override the field in the translation for a local change. | Preview the edited article and any translations that inherit the field. Check that explicit overrides survive. |

## Verification

Run `npm exec -- figatellultimate check --json` for production diagnostics and add `--mode development` to include drafts. Review `problems` and `notes` for errors, warnings and skipped checks. Fix errors in the source files and rerun the checks.

In a scaffolded site, preview changes with `npm run dev`. Stop the dev server before running `npm run typecheck` and `npm run build`. Use `npm start` to test the production URLs and confirm that drafts stay out of listings and search.

Review `git diff` and `git status --short` before handing back the work. Read any new files separately. Report the changes, URLs tested, command results, remaining warnings and anything you could not verify.
