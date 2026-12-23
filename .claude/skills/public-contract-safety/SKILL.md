---
name: public-contract-safety
description: Use this skill whenever changing public package exports, configuration options, schemas, frontmatter fields, CLI flags/output, or generated artifacts consumed by users or agents.
---

# Public Contract Safety

Protect both npm consumers and generated userland projects from accidental breaking changes.

## Rules

1. **Classify by SemVer before editing:** decide whether the change is `patch` (bug fix), `minor` (backward-compatible addition), or `major` (breaking contract change) before writing code. This applies equally to exported npm package APIs, configuration options, schemas, frontmatter fields, CLI flags/output, and scaffolded userland files.
   - **Try a new default on a site that already did it by hand.** The tag pages, on by default, stopped the build of a blog with its own `/tags` page, and the check of their configuration refused a site that serves them by itself. Name the way out in the diagnostic and the changeset, and check a feature's configuration where the site uses it.
   - **When a default meets something the site wrote itself, let the config settle it.** The message depends on what the config says: nothing when the feature is off, a warning when both are there and nothing confirms it, silence once an explicit option does, and a warning when that option announces something missing. An error is for what cannot work: `/tags` written by hand and the tag pages open side by side, so `own-root` is a warning and `root: 'own'` confirms it. Give one question one option: the first draft had a flag to confirm a page and would have needed a second to turn the list off, two settings that could contradict each other.
   - **Before an error becomes a warning, or goes, list every case it held.** The one on a page at `/tags` also held a 404: an app whose folder is `[[...url]]` answers `/tags` before the site's page does. Say something only when it is certain, in both directions: `app/[city]/tags` may not be `/tags`, and a draft is a page, not a missing one.
2. **Document migrations and deprecations:** when deprecating or renaming an option, export, or generated artifact field, keep a clear transition path or deprecation notice where consumers encounter it. Add or update compatibility fixtures for both npm consumers and generated userland projects before dropping old shapes.
3. **Verify the real published surface:** check built exports, declarations, and tarballs with `tooling/release/check-tarballs.mts` and `tooling/release/smoke-consumer.mts` (plus `publint` and `attw` in CI).
4. **Compare with npm:** `pnpm turbo run build --filter='./packages/*' && pnpm package:report` lists, against the version users have, each export added, removed or changed, the weight of each entry and the breaking changes announced by too small a changeset. `check` means the compiler could not settle it: read both signatures in `.tmp/packages/report/files/packages.json`, or on the [published dashboard](https://mojo-molotov.github.io/figatellultimate/packages/), never count it as safe.
   - **The compiler accepting the new type does not mean that users can keep their code.** It lets a function lose a parameter, an object lose an option, a method take less and an `any` replace anything. The first comparison trusted it, and called eleven such breaks compatible; its fix, written from those eleven, still missed seven others. Go through what a user does with an export rather than through the cases already met: call it with the fewest arguments, write each property, read any key, implement it, use what it gives back, import it from where it is. A type that no entry exports still reaches them through what takes it.
5. **Include an accurate changeset:** any change under `packages/` (including contract-facing changes) carries a matching `.changeset/*.md` file describing what users see, and feeds the release note.
   Before 1.0, a change that can break a user's code is a `minor`, and the changeset says it: an export removed, a member of an exported type that becomes required, a union users switch over that gains a member, a value that keeps its name and changes its meaning. An added export and a fix are a `patch` (`docs/operations/releases.md`). `GitLastModifiedBatch` gained a required member, and its `root`, once `undefined` on a shallow clone, held a path: the changeset said "patch" and spoke of dates only. A runtime dependency whose range moves needs one too, or the package is not published again.
6. **What a program reads is a contract, down to each field.** `--json` prints one document and nothing else on stdout, whatever the project's own code or a caller prints around it. A field has one meaning and one base in every command: `collection` held a taxonomy's name, `file` started from the project in one report and from the working directory in another, and `message` was a bare list of files because the sentence was in the text report alone. Read a new field in the JSON of every command that can write it.
7. **What the site gives is added to, never replaced.** `announceFeeds` promised to add a feed to a page's metadata, and was corrected three times: it dropped the other types, then the page's own feed, then announced one twice, written as a path and as a URL. Test with an object the caller filled: another key, the same key, the same value written another way.

## Related skills

- Read `package-entry` (`.claude/skills/package-entry/SKILL.md`) when adding or changing an entry point.
- Read `npm-release` (`.claude/skills/npm-release/SKILL.md`) for release and publication procedures.
