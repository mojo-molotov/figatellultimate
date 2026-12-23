# Diagnostic codes reference

Every content and message diagnostic emitted by `figatellultimate build`, `figatellultimate check`, and `figatellultimate watch` carries a stable code. Use this reference to understand why a diagnostic fired and how to fix it.

> For JSON output with structured `code`, `severity`, `file`, `message`, and `hint` fields, pass `--json` to `figatellultimate build`, `check`, `inspect`, or `search`.

## Paths, naming, and URLs

| Code | What happened | How to fix |
| --- | --- | --- |
| `invalid-name` | A folder or file name breaks the naming rule (lowercase letters, digits, and dashes). | Rename it to the suggested sanitized name. |
| `name-too-long` | A folder or file name exceeds the collection's maximum length. | Shorten the segment name to fit within the limit. |
| `unexpected-depth` | A file sits at a folder depth the collection's grammar does not accept. | Move the file to match the expected folder shape. |
| `index-forbidden` | An `index.mdx` file sits where the collection forbids index files. | Give the file a regular slug name. |
| `untidy-name` | A folder or file name has two dashes in a row, or one at its end. The page is built all the same. | Rename it to the suggested name, and redirect the old address if it was published. |
| `own-root` | What the site serves at the root of the tag pages (`/tags`) is not what `root` says in the tags' `pages`: a page of yours where the list would be, a list or a page that nothing serves, or the kit's list page left without its list. Everything is built all the same. | Set `root: 'own'` to keep your page, write `app/[locale]/tags/page.tsx` with the kit's `tagListRoute` for the list, or set `root: 'none'`. |
| `ugly-index` | A folder with the same name sits next to this file. | Move the file inside that folder as `index.mdx`. |
| `key-collision` | Two files resolve to the same entry key in one locale (including `.md` and `.mdx` side by side). | Keep one file/format and remove or rename the other. |
| `case-collision` | Two paths differ only by letter case, which breaks case-insensitive filesystems such as Windows. | Rename one of the files. |
| `url-collision` | Two entries (possibly in different collections) resolve to the same URL. | Rename one of the conflicting entries. |
| `folder-page-collision` | An entry shares the URL of a generated folder page. | Remove/rename the file or adjust the collection's `folderPages` levels. |
| `listing-index-collision` | A listing's index collides with a paginated batch URL (`pages/<n>`). | Rename the folder so it avoids the pagination URL segment. |
| `term-page-collision` | An entry or folder page shares the URL of a taxonomy term page. | Move the entry/folder or change `pages.base` on the taxonomy. |
| `route-shadowed` | In a split-routes app, another route prefix catches this page's URL first (causing a 404). | Move the page out of the shadowing prefix, change the collection base, or set `splitRoutes: false`. For a page of your own at `/tags`, name the folder of the tag pages `[...url]`, not `[[...url]]`. |
| `migration-identity` | A migrated file reparses to a different locale/key identity than before. | Rename the file or adjust the locale notation so migration preserves identity. |
| `unused-reservation` | A declared `reserved` pattern matches no entry. | Fix the pattern or remove it from `reserved`. |
| `unused-test-only` | A declared `testOnly` pattern matches no entry. | Fix the pattern or remove it from `testOnly`. |

## Localization and inheritance

| Code | What happened | How to fix |
| --- | --- | --- |
| `unknown-locale` | A folder at the locale position is not a declared locale. | Move the file out or declare the locale in `defineLocales` (use `draft: true` for drafts). |
| `missing-locale` | Under explicit locale notation, a file is not inside any locale folder. | Place it under one of the declared locale folders. |
| `duplicate-default-locale` | The default locale has two versions of the same entry (implicit and explicit notations mixed). | Keep only one copy. |
| `missing-translation` | A strict collection is missing a locale version of an entry. | Add the translated file or set `strict: false` on the collection. |
| `unknown-inherit-locale` | `inherit:` names a locale not declared in `defineLocales`. | Name a declared locale or remove `inherit:`. |
| `missing-inherit-source` | `inherit:` references a locale version of the entry that does not exist. | Add the source locale file or remove `inherit:` and specify fields directly. |
| `inherit-cycle` | Multiple locale versions inherit from one another in a loop. | Remove `inherit:` from at least one entry in the cycle. |
| `missing-shared-field` | A required shared field has no default-locale entry to inherit from. | Add the default-locale version or write the field directly in this file. |

## Frontmatter, sources, and schemas

| Code | What happened | How to fix |
| --- | --- | --- |
| `missing-frontmatter-field` | A required frontmatter field is absent. | Add the missing field to the file's frontmatter. |
| `invalid-frontmatter-field` | A frontmatter field failed schema validation. | Correct the field value to match the schema. |
| `invalid-frontmatter` | The frontmatter block itself is invalid. | Fix the YAML/frontmatter syntax and fields. |
| `invalid-draft-flag` | The draft field is not a boolean. | Set it to `true` or `false`. |
| `invalid-metadata-field` | A field mapped in `metadata` has an unexpected type or format. | Fix the frontmatter value or update the `metadata` mapping. |
| `unwritten-field` | A configured option (`draft`, etc.) names a field that no file writes. | Check the field name spelling or write it in content files. |
| `stripped-field` | Files write a configured field, but the collection schema strips it. | Declare the field in the collection schema in `content-collections.ts`. |
| `unreadable-source` | The content source could not read the file. | Fix file encoding, syntax, or permissions. |
| `missing-document` | The content source produced no document for the file. | Check frontmatter syntax or `include`/`exclude` globs in `content-collections.ts`. |
| `extension-mismatch` | `content-collections.ts` and `figatellultimate.config.ts` disagree on supported extensions. | Align the extension list in both configuration files. |
| `cannot-list-directory` | A collection directory could not be listed. | Verify the directory path and permissions in the content source config. |
| `nested-directories` | Two collections read the same folder, or one inside the other's. | Put the folders side by side; each collection's `base` sets its address. |
| `empty-metadata-field` | A title, a description or an image read as site metadata is written empty: the page is built without it. | Fill the field in, or remove its line. |
| `long-article` | An article exceeds the configured length threshold. | Split it into shorter articles (optionally grouped in a series). |
| `shallow-git-history` | Entries take their modification date from git, but the shallow clone the build runs on cuts their history off. | Fetch the whole history before building (`fetch-depth: 0`, `GIT_DEPTH: 0`, `git fetch --unshallow \|\| true`), or write the date in the frontmatter. |

## Taxonomies and related entries

| Code | What happened | How to fix |
| --- | --- | --- |
| `unknown-taxonomy-term` | A frontmatter field references an undeclared taxonomy term. | Fix the typo or declare the term in the taxonomy config. |
| `duplicate-taxonomy-term` | The same taxonomy term appears twice in one field. | Remove the duplicate entry. |
| `invalid-taxonomy-reference` | A taxonomy field is neither a term string nor an array of terms. | Use a valid term or list of terms (for example `tags: [a, b]`). |
| `invalid-taxonomy-order` | A taxonomy order field is not a positive whole number. | Set it to a positive integer such as `1`. |
| `orphan-taxonomy-order` | An entry sets a taxonomy order without belonging to that taxonomy. | Add the taxonomy term reference or remove the order field. |
| `duplicate-taxonomy-order` | Two entries in the same taxonomy term share the same order number. | Give each entry a unique position number. |
| `unknown-term-content` | A term-content file is named after an undeclared taxonomy term. | Rename the file or declare the term in the taxonomy config. |
| `invalid-related-field` | A related-entries field is not a list of entry keys. | Use a list such as `related: [news/launch]`. |
| `duplicate-related-entry` | The same key appears twice in a related-entries field. | Remove the duplicate key. |
| `self-related-entry` | An entry lists itself as related. | Remove its own key from the list. |
| `unknown-related-entry` | A related key names an unknown collection, missing entry, untranslated entry, or unmounted collection. | Use a valid, mounted, translated `<key>` or `<collection>:<key>`. |

## MDX and media assets

| Code | What happened | How to fix |
| --- | --- | --- |
| `missing-mdx-component` | `mdx.clientComponents` points to a module that does not exist. | Create the module or update the path in `figatellultimate.config.ts`. |
| `unsupported-mdx-esm` | An MDX file contains an unsupported `import` or `export`. | Declare components in `mdx.clientComponents` and move metadata to frontmatter. |
| `unsupported-mdx-expression` | An MDX expression does not evaluate to static text, a finite number, or empty value. | Simplify the expression or move dynamic logic into a declared component. |
| `unsupported-mdx-prop` | An MDX component prop cannot be evaluated as static JSON data. | Pass static JSON-compatible values or compute runtime values inside the component. |
| `missing-image` | A referenced image file is missing from the public directory. | Add the image to `public/` or fix its root-relative path. |
| `unused-folder-image` | `folderPages.images` declares an image for a folder containing no entries. | Fix the folder path or remove the unused entry. |
| `folder-image-fallback` | A folder page fell back to its newest entry's image (or no image) because none was declared. | Declare an image under `folderPages.images` if a custom cover is desired. |

## Indexing, links, and SEO

| Code | What happened | How to fix |
| --- | --- | --- |
| `collection-noindex` | A collection sets `indexed: false`, excluding its entries from sitemap and `llms.txt`. | Set `noindex: false` on entries that should be indexed, or change the collection setting. |
| `taxonomy-noindex` | Taxonomy pages have `indexed: false` and are omitted from the sitemap. | Expected for unindexed taxonomies; change `indexed` if they should be crawled. |
| `indexing-mismatch` | One locale of a page is indexable while another locale is `noindex`. | Give every locale consistent `noindex`/`robots` directives. |
| `dead-link` | An internal link points to no page of the site. | Update the link to an existing page URL (including its locale prefix when needed). |
| `invalid-redirects-file` | `redirects.json` is not a list of `{ "from", "to" }`. | Fix the file, or remove it. |
| `invalid-redirect` | A redirect of `redirects.json` is malformed, has a query in its old address, is written twice, loops, goes through another redirect, or leads to no page. | Point it directly at an existing page, or remove it. |
| `doubtful-redirect` | A redirect's target is no page of the content, but a route of the app may answer it; or it is another writing of a page's address, redirected once more; or the redirect hides a page that exists. | Open the address. Write it in full (`https://…`) when something else answers it, use the page's own address, or remove the redirect that hides a page. |
| `missing-redirect` | A page's file was renamed since `redirects.json` joined the repository, and its old address is not redirected. | Add the redirect the message gives, unless the page was never published. |
| `unknown-canonical` | A canonical override points to a site path that does not exist. | Use a valid page path as readers see it, or remove the override. |
| `canonical-elsewhere` | A page points its canonical URL elsewhere (or suppresses it via `noindex`). | Review whether you want search engines sent to the original (`canonical`) or kept out (`noindex`). |
| `entry-noindex` | An entry carries `noindex` robots directives and is omitted from sitemap, `llms.txt`, feeds, and local search. | Keep `noindex` for hidden pages, or remove it to publish in discovery surfaces. |

## Messages and ICU

| Code | What happened | How to fix |
| --- | --- | --- |
| `missing-message-module` | A declared locale has no message module file. | Create the locale module with every key from the default locale. |
| `unknown-message-module` | A message module does not correspond to any declared locale. | Declare the locale in `defineLocales` or remove the file. |
| `unreadable-message-module` | Node could not load a message module (syntax or erasable TypeScript error). | Use valid erasable TypeScript (no `enum`, no `namespace`). |
| `unreadable-messages-folder` | The configured messages directory could not be listed. | Check permissions and `messages.directory` in `figatellultimate.config.ts`. |
| `invalid-message-module` | A message module export or entry does not match the expected object/string shape. | Export a default object whose leaves are message strings. |
| `missing-message` | A required message key is missing from a locale. | Add the missing translation in every locale. |
| `unknown-message` | A locale defines a key not required by the default locale or content. | Remove the extra key or add it to the default locale first. |
| `unused-message` | A declared message key is never referenced by the app. | Remove it everywhere or mark it `// figatellultimate-keep: <reason>` in the schema. |
| `invalid-message-syntax` | A message string contains invalid ICU syntax. | Fix the reported syntax issue at the indicated character offset. |
| `message-arguments-mismatch` | A translation uses different ICU placeholder arguments than the default locale. | Match the default locale's placeholder names. |
| `message-argument-conflict` | One message uses an argument in ways that no value fits: a number, or a date, that is also a choice of words without `other`. A warning when only a number of milliseconds fits: a date that is also a text or a choice. | Give each use an argument of its own, or add `other` to the choice. |
| `missing-plural-other` | An ICU plural expression omits the mandatory `other` branch. | Add an `other {…}` case. |
| `missing-plural-category` | An ICU plural expression omits categories used by this locale. | Add the missing plural categories if those counts can occur. |
| `unknown-navigation-label` | A navigation label key in `figatellultimate.config.ts` does not exist in a locale's messages. | Add the message key or fix the label in the config. |
| `unknown-term-list-message` | The `title` or `description` a taxonomy's `pages.root` gives to the list of its terms does not exist in the messages. | Add the message key or fix it in the config. |
