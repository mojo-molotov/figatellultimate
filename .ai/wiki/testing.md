# Testing

## Four of thirteen comparison mutations exposed gaps in table of contents anchor tests

- date: 2026-12-27
- evidence: At `df6ec16be`, the facets suite caught 5 of 6 changes in `pagination.ts` (18.0 s). The survivor at line 65 was equivalent. Changing `hidden.length > 1` to `>= 1` cannot affect a single hidden page because the preceding branch handles it.
- tried: The toc suite caught 3 of 7 changes in `index.ts` (3.1 s). All four comparisons in `usableAnchor` survived. Checking the returned anchor at index zero, at both scroll endpoints and one index past the last heading in `toc.test.ts` raised detection to 7 of 7.
- redo: For each file in `packages/{facets,toc}/src`, the sample was every `breaksOf` result through line 200 with `from` in `< <= > >=`. Each list row was `UNSEEN file:line from → to` for `node .claude/skills/test-families/scripts/break-code.mts --project <package> --again <list> <file>`. Wall times include the clean baseline on one Mac with Node 26.15.1, excluding manual classification.
- consequence: One focused replay found four weak checks in seconds. A threshold of zero survivors would also have rejected the equivalent pagination change.
