# Testing

## Four of thirteen comparison mutations exposed gaps in table of contents anchor tests

- date: 2026-12-27
- evidence: At `df6ec16be`, the facets suite caught 5 of 6 changes in `pagination.ts` (18.0 s). The survivor at line 65 was equivalent. Changing `hidden.length > 1` to `>= 1` cannot affect a single hidden page because the preceding branch handles it.
- tried: The toc suite caught 3 of 7 changes in `index.ts` (3.1 s). All four comparisons in `usableAnchor` survived. Checking the returned anchor at index zero, at both scroll endpoints and one index past the last heading in `toc.test.ts` raised detection to 7 of 7.
- redo: For each file in `packages/{facets,toc}/src`, the sample was every `breaksOf` result through line 200 with `from` in `< <= > >=`. Each list row was `UNSEEN file:line from → to` for `node .claude/skills/test-families/scripts/break-code.mts --project <package> --again <list> <file>`. Wall times include the clean baseline on one Mac with Node 26.15.1, excluding manual classification.
- consequence: One focused replay found four weak checks in seconds. A threshold of zero survivors would also have rejected the equivalent pagination change.

## An author filter can change the URL before the final cards appear

- date: 2027-01-01
- evidence: At `b462666b6`, two fresh Chromium contexts at 1280×900 showed the old 537 articles and 9 cards after the URL reached `/authors/igor?tags=harmonica&page=3`. Two more saw 4 cards when the total reached 36. Waiting for the twelfth card gave 36 articles and 12 cards in both fresh contexts.
- redo: After `pnpm --filter figatellultimate-example-next example:build`, open the production site on localhost with fr-FR. On `/authors/igor`, select page 45, then Tags and Harmonica. The author page exposes Tags directly. The category listing's filter panel was absent.
- stale when: The seeded author, tag counts, pagination size or listing hydration changes.
