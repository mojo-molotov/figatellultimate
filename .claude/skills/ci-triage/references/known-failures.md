# Known causes of red runs

Each entry: the sign in the report, the cause, the fix. Add an entry each time a new cause is found, in the bucket it belongs to.

## Infra

**macOS job cancelled, never started.** The annotations reported that the hosted runner could not be acquired because of macOS arm64 capacity constraints. Another job of the same run passed with `macos-latest`. Re-run once, leave it to the next weekly macOS run, or, when blocking a `batch/*` PR with zero executed/failed steps confirmed on GitHub, run `pnpm macos:local-proof --sha <40-char-sha> --run <run-id>` on a clean macOS checkout and paste its sanitized `## Not green` line (`tooling/main-merge.ts` verifies the receipt and zero-step GitHub failure under Policy A2: local Node 26 covers Node 26, and a stalled `macos-node-24` leg requires its own explicit `## Not green` acknowledgment line). Any real failed test or build step is hard-refused. The `-large` and `-xlarge` runners require billing.

**Docker Hub refuses an anonymous token for a public image.** Semgrep's image and Conformance's `python:3.14-slim` have failed with `failed to fetch oauth token` and `401 Unauthorized` before any scan; an immediate retry received `429 Too Many Requests` after too many failed attempts from the runner's IP. CI and Conformance now log in with the read-only Docker Hub account, and `tooling/semgrep.ts` can fall back to the same pinned Semgrep release through pipx when Docker is unavailable. Read the login step first when this error appears again.

## Environment

**A process's child survives a signal on Linux only.** `dev stops with its command on SIGTERM, the command too` failed on Ubuntu, passed on macOS. The command was spawned through `sh -c`; Ubuntu's `sh` is dash, which does not hand a signal to its child. Spawn the command without a shell on POSIX (`spawn(file, args)`), with one on Windows only.

**A layout mock right in happy-dom, wrong in a browser.** `expected 'maquis' to be 'calanque'` in Chromium and Firefox, green in happy-dom. The test mocked `getBoundingClientRect` on one element only; happy-dom lays nothing out, so every other element had an empty box, while a browser gave another element a real box under the press. Mock the boxes of every element the code walks, or measure the real one in both. Browser-only failures show up in the weekly Browsers run, not in CI.

**The appearance dialog can expose a stale navbar height.** On `/docs/tailwind`, switching to the full layout can make the navbar 7 px taller at the same width. When the scrollbar returns, the header catches up and the browser adjusts `scrollY` by the same amount. Observe the navbar's own height so the header follows the layout change. Test the distance from the page end after the transition and again after focus returns and the browser lays out the page.

**A limit in milliseconds judges the machine.** `evaluates 2 + 2` received `UNKNOWN` on macOS: V8's timeout counts the time that passes, and a loaded runner kept the thread waiting past 100 ms. It was a fault of the product, since a user's build could refuse a valid page the same way. Judge the work by the thread's own time (`process.threadCpuUsage()`), never by raising the limit in the test.

**A click on the prerendered page is lost.** `Archive controls on arrival: page.waitForFunction: Timeout` on Windows alone, the toggle never pressed. A list that reads its address is prerendered, then drawn again by the browser: until then its controls look ready and answer nothing. A slow runner clicks before that. `networkidle` does not prove hydration, nor does an element the prerendered page already has: wait for one that only hydration writes (`data-batch-mode` on a section's list). To reproduce it, raise `Emulation.setCPUThrottlingRate` to 20.

**`ResizeObserver loop completed with undelivered notifications` in Chromium.** The browser's own message: a size changed while sizes were being told, and it tells the rest at the next frame. Seen once, in the search box's tests (run 51192333660, 22 December 2026), never in 60 runs of the same test. Run the job again; seen a second time on the same test, find which observer writes a size there, rather than hiding the message.

## Workflow

**A skipped matrix job is named with the expression itself.** The check read `github.event_name == 'pull_request' && 'Example app (full matrix)' || format(..., matrix.os, ...)`. GitHub resolves every context in a job name before `&&` and `||`, and a job skipped before the matrix exists has no `matrix`. Keep that job in a workflow a pull request does not start, and let its name read the matrix.

**`ECONNREFUSED http://localhost:4873/pnpm/-/pnpm-….tgz` in pnpm's setup.** `npm_config_registry` pointed at the local registry for the whole job, so `pnpm/action-setup` fetched pnpm from a registry not yet started. Set a registry variable on the steps that use it, after the step that starts it.

## Regression

**`TS9018: Arrays with spread elements can't inferred with --isolatedDeclarations`, though `tsc` passed here.** The packages build their declarations file by file, so an export says its type itself (`readonly (Facet | 'sort')[]`). The root's `tsconfig.check.json` does not ask for it: before pushing, run `pnpm typecheck`, which runs both, never its first half alone.

**Vitest hands its resolve conditions to Node.** A tool that loads a disposable project natively (Content Collections) received the TypeScript sources through `--conditions` and failed on their `.js` imports. Workspace sources resolve through Vite aliases (`tooling/sources.ts`), and such tests build the package first through Turborepo.
