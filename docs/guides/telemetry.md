# Usage telemetry and offline operation

The figatellultimate CLI and project generator collect no usage telemetry. They do not send command histories, project names, content, usage counts or crash reports to the maintainers. There is no telemetry setting to turn off.

## What runs locally

- **CLI.** With dependencies installed and a local content source, `figatellultimate check` reads the project and reports diagnostics in the terminal. `build` also writes generated files and can cache work on disk. A CI runner can retain terminal output in its logs.
- **Scaffolder.** The installed `create-figatellultimate` binary generates files locally. Pass `--no-install` to skip the dependency installation. Running `npm create figatellultimate` can still download the generator itself. For an offline session, make the binary available beforehand.
- **Studio.** [Studio](https://github.com/mojo-molotov/figatellultimate/issues/388) is a future interface. The same no-telemetry policy applies to its design. There is no shipped Studio application to test yet.

Package managers may contact registries. A project’s configuration, content source, plugins and commands launched through `figatellultimate dev` can also use the network. Check those tools separately when working offline.

## How to verify

With workspace dependencies installed, run `pnpm build` followed by `pnpm test:cli`. The [CLI](../../packages/cli/src/__tests__/surface.cli.test.ts) and [generator](../../packages/create-figatellultimate/src/__tests__/surface.cli.test.ts) tests run the built commands in disposable projects. A [test preload](../../tooling/__tests__/fixtures/offline.mjs) stops the process on calls to fetch, socket connections, datagram sends and DNS lookups, even when the caller would ignore an error.

The check covers the exercised Node.js paths. It does not sandbox native code or independently launched programs. The preload is only used by tests.
