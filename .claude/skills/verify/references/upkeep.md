# Check the example feature map

Work from the repository root at a known revision. Keep a scratch record outside the worktree with the date, revision and one row per [journey](../../../../examples/next/feature-map/README.md). Only the map, verification notes and their dedicated harness scripts may change. Never edit product code during this pass.

1. **Check the index.** Compare links with files in both directions. Look for missing journeys, duplicate entries, dead links and obsolete pages.
2. **Read the source.** Without editing files or driving the site, trace each journey from its entry point through the implementation and the named check. Record paths and lines for suspected drift, then write one short recipe with the starting state, action and expected result.
3. **Reconcile.** Check suspected differences against the cited source. Inspect changes since the last checked revision for missing reader actions. Require a concrete source path for each addition. Group recipes that share a route, language and starting state, keeping an observable result for every row.
4. **Try every journey live**, including those with only static checks. Use the map’s launch instructions and the safeguards below. Record the route, action, result and evidence for each language. Mark a journey `verified-unreachable` only after trying the route and naming the exact missing prerequisite. A prerequisite missing from the map is drift. A failed build or a broken driver leaves coverage incomplete.
5. **Classify and ship.** Correct inaccurate or missing descriptions. If the site works but the harness cannot drive it, repair the harness and repeat the live action before shipping. File product failures separately and link them in the record. Keep the intended behavior in the map. Group proven corrections in at most one PR. Leave run notes and disposable fixtures in scratch.

## During each drive

The automated `example:browse` suite starts its own server and checks its home page. Its result supplements the live pass. For the live recipes, start the server in the map’s Launch section and use that same host and port for Doctor and every action. A probe on one instance says nothing about another.

- Run the map’s Doctor probe against the exact server before driving it and again after any failed drive. Reset a stuck UI or relaunch the instance and probe it again.
- Save evidence outside cleanup paths as you go. After each cleanup confirm the files still open at the recorded locations.
- Track processes and temporary state you create. Tear them down even on failure, clear residue before retrying and repeat teardown after the last live confirmation.

## Report one outcome

- **clean** when every row has source and live evidence and nothing needs shipping. No branch or PR.
- **changed** when coverage is complete and one PR carries the proven corrections.
- **blocked** when coverage is incomplete or a proven correction cannot ship safely. Name the obstacle, affected rows and remaining proof.
