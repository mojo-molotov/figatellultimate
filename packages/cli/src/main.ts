/**
 * The `figatellultimate` command line: `build`, `check`, `inspect`, `watch`, `dev`, `search`, `migrate` and `add`,
 * dispatched from parsed arguments.
 *
 * Architecture:
 *     argv ──> parseCli ──> loadConfig ──> runOnce (build, check) ──> report ──> exit code
 *                                      ├─> inspect: projectMap, from the config alone
 *                                      ├─> watch: createSerializedRunner(runOnce) on every content change
 *                                      ├─> dev: watch, its command started after the first valid run
 *                                      ├─> runSearch: runOnce in production, then built HTML indexed per locale
 *                                      └─> runMigrate: plan, then with --write: moves, config edit, redirects.json
 *     argv ──> parseCli ──> runAdd: sections, bricks or a locale added through @figatellultimate/scaffold
 *
 * Key design decisions:
 *     - figatellultimate drives: it lists paths, analyzes structure, joins the delegated tool's documents, emits and
 *       writes; the content source watches its own files.
 *     - Watch runs are serialized: a change aborts the stale run and starts one fresh run, which keeps the last valid
 *       output until it succeeds.
 *     - A watch lists every diagnostic on its first run, then every error but only the warnings and infos the
 *       previous run did not report, the others counted as unchanged: a developer has read them once, and a list
 *       repeated on every save buries what the save changed. Errors stay listed, since they keep the output stale.
 *     - Messages in English only, one template per diagnostic code, with where, why and how to fix; a polished UI in a
 *       terminal, plain lines in CI, pipes and with `NO_COLOR`.
 *     - The config is loaded by Node's native type stripping (erasable TypeScript only), validated, and reloaded fresh
 *       by one-shot commands.
 *     - Exit codes: 0 no error, 1 content errors, 2 invalid config or usage, 3 unexpected failure; `dev` exits with
 *       its command's code when the command stops on its own.
 *     - `dev` starts its command (`next dev`) once a run has written the generated modules, so that the framework
 *       never compiles without them; until then the errors show and the watch waits. The command shares the terminal
 *       (inherited output), Ctrl+C stops both, and the command stopping stops the watch. It runs without a shell
 *       (found on the PATH npm sets), so that a signal reaches it and not a shell that would outlive it (`sh -c` on
 *       Linux keeps its child); Windows needs one to run a `.cmd`, and stops both by Ctrl+C.
 *     - `watch` tells `io.notify` after each run whether the content built: `withFigatellultimateNext` (`next.ts`)
 *       runs it in Next's process and waits for the first valid run before Next reads its config.
 *     - The unused messages are scanned by default in build and check, skipped by `--no-unused`: the scan compiles
 *       the app, about half a build when it changed (its result is kept until then, `usage-cache.ts`), and a project
 *       may run it in CI only. Opt-out rather than opt-in, so that a dead message is warned unless the project chose
 *       otherwise.
 *
 * Invariants, checked by the test each one names:
 *     - The surface a user meets (help, usage errors, exit codes, each command's output, `watch` stopped by a signal,
 *       a warning listed once by `watch`) is checked against the built binary in real processes
 *       (`surface.cli.test.ts`).
 *     - Each command's effects are checked in process on disposable projects (`e2e.test.ts`, `messages-e2e.test.ts`,
 *       `search-e2e.test.ts`, `migrate-e2e.test.ts`, `unused-e2e.test.ts`).
 *     - The watch matches a build from scratch after bursts of changes, on every OS (`watch.lab.test.ts`, weekly).
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { watch as watchFile } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import type { Writable } from 'node:stream';

import { isCancel, isCI, isTTY, multiselect } from '@clack/prompts';
import type { ReadingMemo } from '@figatellultimate/codegen';
import { diagnosticDocUrl } from '@figatellultimate/core';

import { addHelp, completionSpec, HELP, parseCli, type Command, type ParsedArgs } from './input/args.js';
import { generateCompletions } from './input/completions.js';
import { loadConfig, type LoadedConfig } from './input/load-config.js';
import type { NextSettings } from './input/next-app.js';
import { countDiagnostics, fresh, problemsOf, reported, reportLines } from './output/report.js';
import { REDIRECTS_FILE } from './pipeline/redirects.js';
import { IMPORTS_MAPPING, runOnce } from './pipeline/run.js';
import { addableFeatures, runAdd, type AddSeams } from './pipeline/add.js';
import { mapBlocks, projectMap } from './pipeline/inspect.js';
import { runMigrate } from './pipeline/migrate.js';
import { runSearch, type SearchDiagnostic } from './pipeline/search.js';
import { createSerializedRunner } from './pipeline/serialize.js';
import { createFancyUi, createJsonUi, createPlainUi, createQuietUi, type Ui } from './output/ui.js';

/**
 * Where the command line prints, and what tests inject.
 *
 */
export interface MainIo {
  readonly stdout: Writable;
  /** Whether to print the styled terminal UI (colors, spinners); by default, on a TTY outside CI without `NO_COLOR`. */
  readonly fancy?: boolean;
  readonly cwd?: string;
  /** Stops `watch` (tests); in a terminal, Ctrl+C does. */
  readonly signal?: AbortSignal;
  /** `add`'s menu (tests); in a terminal, `@clack/prompts`' multiselect, and none elsewhere. */
  readonly choose?: AddSeams['choose'];
  /** `add`'s versions table (tests); default the one the scaffolder was built with. */
  readonly versions?: AddSeams['versions'];
  /** Told after each run of `watch` and `dev` whether the content built (`withFigatellultimateNext` waits on it). */
  readonly notify?: ((event: WatchEvent) => void) | undefined;
  /** The settings of the app's Next configuration `build` and `watch` must agree with (`withFigatellultimateNext`). */
  readonly next?: NextSettings | undefined;
}

/** What `watch` tells after each run: whether the content built and the generated modules were written. */
export interface WatchEvent {
  readonly type: 'figatellultimate:run';
  readonly ok: boolean;
}

/** Exit codes: 0 no error, 1 content errors, 2 invalid config or usage, 3 unexpected failure. */
export const EXIT = { ok: 0, content: 1, usage: 2, unexpected: 3 } as const;

const BUG_TRACKER = 'https://github.com/mojo-molotov/figatellultimate/issues';

const ms = (duration: number): string => `${duration.toFixed(0)} ms`;

/** Formats a count with its English singular or plural noun (e.g. `1 file`, `3 files`). */
const plural = (count: number, singular: string, many = `${singular}s`): string =>
  `${String(count)} ${count === 1 ? singular : many}`;

/** Prints the command's intro, loads its config, or reports an invalid config and exits with `EXIT.usage`. */
async function withLoadedConfig(
  ui: Ui,
  command: Command,
  cwd: string,
  fresh: boolean,
  run: (loaded: LoadedConfig) => Promise<number>,
  next?: NextSettings,
): Promise<number> {
  ui.intro(`figatellultimate ${command.name}`);
  const loaded = await loadConfig(command.config, cwd, fresh, next);

  if (!loaded.ok) {
    ui.problem(loaded.errors[0]);
    ui.outro('Invalid configuration');

    return EXIT.usage;
  }

  return run(loaded.value);
}

function version(): string {
  const manifest: unknown = createRequire(import.meta.url)('../package.json');

  return typeof manifest === 'object' && manifest !== null && 'version' in manifest
    ? String(manifest.version)
    : '0.0.0';
}

/** What a watch remembers between runs. */
interface WatchMemory {
  /** The warnings and infos the previous run reported, none before the first. */
  previous: ReadonlySet<string> | undefined;
  readonly readings: ReadingMemo;
}

/**
 * One analysis (and write, for build and watch), reported; resolves to whether content errors were found. Given a
 * watch's memory, the report lists every error but only the warnings and infos the previous run did not report, the
 * others counted as unchanged.
 */
async function runAndReport(
  ui: Ui,
  loaded: LoadedConfig,
  command: Command,
  signal?: AbortSignal,
  memory?: WatchMemory,
): Promise<boolean> {
  const write = command.name !== 'check';
  const phase = ui.phase('Analyzing content');
  let result: Awaited<ReturnType<typeof runOnce>>;

  try {
    result = await runOnce({
      config: loaded.config,
      directory: loaded.directory,
      mode: command.mode,
      write,
      signal,
      // The app's unused messages compile the app: build and check unless `--no-unused`, never each run of watch.
      unused: (command.name === 'build' || command.name === 'check') && command.unused !== false,
      workers: command.workers,
      readings: memory?.readings,
    });
  } catch (error) {
    if (signal?.aborted === true) phase.cancel();
    else phase.failed('Failed');

    throw error;
  }

  const { assembly } = result;
  const counts = countDiagnostics(assembly.diagnostics, result.messageDiagnostics);
  const summary = `${plural(assembly.entries.length, 'entry', 'entries')} · ${String(assembly.excluded.length)} excluded (${command.mode}) · ${ms(result.durations.content)}`;

  if (result.hasErrors) phase.failed(summary);
  else phase.done(summary);

  const total = assembly.diagnostics.length + result.messageDiagnostics.length;
  const previous = memory?.previous;

  const shown = {
    content: previous === undefined ? assembly.diagnostics : fresh(assembly.diagnostics, previous),
    messages: previous === undefined ? result.messageDiagnostics : fresh(result.messageDiagnostics, previous),
  };

  const unchanged = total - shown.content.length - shown.messages.length;

  if (memory !== undefined) memory.previous = reported(assembly.diagnostics, result.messageDiagnostics);

  if (total > 0) {
    const infoCount = counts.infos === 0 ? '' : `, ${String(counts.infos)} info`;
    const title = `${plural(counts.errors, 'error')}, ${plural(counts.warnings, 'warning')}${infoCount} in ${plural(counts.files, 'file')}`;
    const messages = { diagnostics: shown.messages, directory: loaded.config.messages?.directory ?? 'messages' };

    if (unchanged === total) ui.info(ui.style.dim(`${title}, unchanged since the previous run`));
    else
      ui.problems(
        unchanged === 0 ? title : `${title} (${String(unchanged)} unchanged, not listed again)`,
        reportLines(shown.content, result.directories, ui.style, messages),
        problemsOf(shown.content, result.directories, messages),
      );
  }

  if (result.unused === 'stale')
    ui.info('Unused messages not checked: .figatellultimate/ is older than the messages (run figatellultimate build).');

  if (result.unused === 'no-tsconfig') ui.info('Unused messages not checked: no tsconfig.json beside the config.');

  if (write && result.hasErrors)
    ui.warn('Nothing written: .figatellultimate/ keeps its last valid state (fix the errors above).');

  if (result.writeError !== undefined)
    ui.problem({ code: 'write-failed', message: `Cannot write the generated modules (${result.writeError}).` });

  if (result.stats !== undefined) {
    const { written, unchanged, removed } = result.stats;

    ui.phase('Writing .figatellultimate/').done(
      `${String(written)} written · ${String(unchanged)} unchanged · ${String(removed)} removed · ${ms(result.durations.write)}`,
    );
  }

  if (write && !result.importsMapped) {
    ui.warn(
      `Import the generated modules with #figatellultimate/…: add to package.json "imports": ${JSON.stringify(IMPORTS_MAPPING)}`,
    );
  }

  ui.result(
    {
      mode: command.mode,
      entries: assembly.entries.length,
      excluded: assembly.excluded.length,
      ...counts,
      written: result.stats ?? null,
    },
    [],
  );

  return result.hasErrors || result.writeError !== undefined;
}

// One-shot commands read the config as it is on disk (fresh): a migration edits it, and callers embedding `main`
// (tests, scripts) may run several commands in one process.
function runCommand(ui: Ui, command: Command, cwd: string, next?: NextSettings): Promise<number> {
  return withLoadedConfig(
    ui,
    command,
    cwd,
    true,
    async (loaded) => {
      const failed = await runAndReport(ui, loaded, command);

      ui.outro(failed ? ui.style.red('Done with errors') : ui.style.green('Done'));

      return failed ? EXIT.content : EXIT.ok;
    },
    next,
  );
}

/** `figatellultimate inspect`: the project's map, from its configuration alone. */
function runInspectCommand(ui: Ui, command: Command, cwd: string): Promise<number> {
  return withLoadedConfig(ui, command, cwd, true, async ({ config }) => {
    const map = projectMap(config, await config.source.directories({ alone: true }));

    ui.result({ ...map }, mapBlocks(map));

    return EXIT.ok;
  });
}

const SEARCH_ADVICE: Readonly<Record<SearchDiagnostic['code'], string>> = {
  'missing-built-page': 'build the site statically first: every mounted URL prerendered',
  'empty-search-content': "mark the element holding the entry's body with data-pagefind-body",
  'pagefind-error': 'Pagefind refused this page; see its message',
  'foreign-output': 'give --out a folder of its own: it is replaced whole, and this one holds other files',
};

/** What a search problem says on its own, without the title the text output gives it. */
function searchMessage({ code, url, file, message }: SearchDiagnostic): string {
  if (code === 'foreign-output') return `the output folder ${file} holds other files: ${message ?? ''}`;

  return message ?? `${url ?? file} cannot be indexed`;
}

/** `figatellultimate search`: fails when the content has errors or a mounted entry cannot be indexed. */
function runSearchCommand(ui: Ui, command: Command, cwd: string): Promise<number> {
  return withLoadedConfig(ui, command, cwd, true, async (loaded) => {
    const options = command.search ?? { sites: ['.'], out: 'public/pagefind', localeFolders: false };
    const phase = ui.phase('Indexing the built site');
    const result = await runSearch({ config: loaded.config, directory: loaded.directory, cwd, ...options });

    if (result.run.hasErrors) {
      const { assembly, messageDiagnostics, directories } = result.run;
      const content = assembly.diagnostics.filter((d) => d.severity === 'error');

      const messages = {
        diagnostics: messageDiagnostics.filter((d) => d.severity === 'error'),
        directory: loaded.config.messages?.directory ?? 'messages',
      };

      phase.failed('The content has errors: run figatellultimate check');
      ui.problems(
        plural(content.length + messages.diagnostics.length, 'error'),
        reportLines(content, directories, ui.style, messages),
        problemsOf(content, directories, messages),
      );
      ui.outro(ui.style.red('Nothing indexed'));

      return EXIT.content;
    }

    const locales = Object.entries(result.indexed ?? {});

    ui.result({ out: options.out, locales: result.indexed ?? {}, skipped: result.skipped }, []);

    const summary = [
      ...locales.map(([locale, { pages, words }]) => `${locale}: ${plural(pages, 'page')}, ${plural(words, 'word')}`),
      ...(result.skipped > 0 ? [`${String(result.skipped)} not searchable`] : []),
    ].join(' · ');

    if (result.diagnostics.length > 0) {
      phase.failed(summary === '' ? 'Nothing indexed' : summary);
      ui.problems(
        result.diagnostics.some((d) => d.code === 'foreign-output')
          ? 'The output folder holds other files'
          : `${plural(result.diagnostics.length, 'page')} cannot be indexed`,
        result.diagnostics.flatMap((d) => [
          `${ui.style.red('✗')} ${d.url === null ? d.file : `${d.url} ${ui.style.dim(`(${d.file})`)}`} ${d.code}${d.message === undefined ? '' : `: ${d.message}`}`,
          `  ${ui.style.cyan('→')} ${SEARCH_ADVICE[d.code]}`,
          `  ${ui.style.dim(diagnosticDocUrl(d.code))}`,
        ]),
        result.diagnostics.map(({ code, url, file, message }) => ({
          severity: 'error',
          code,
          docsUrl: diagnosticDocUrl(code),
          file,
          ...(url === null ? {} : { url }),
          message: searchMessage({ code, url, file, message }),
          hint: SEARCH_ADVICE[code],
        })),
      );
      ui.outro(ui.style.red('Done with errors'));

      return EXIT.content;
    }

    phase.done(summary === '' ? 'Nothing to index' : summary);
    ui.outro(ui.style.green(`Done: ${options.out}/<locale>/pagefind.js`));

    return EXIT.ok;
  });
}

/** `figatellultimate migrate`: the plan, then, with `--write`, the moves, the config and the redirects. */
function runMigrateCommand(ui: Ui, command: Command, cwd: string): Promise<number> {
  return withLoadedConfig(ui, command, cwd, true, async (loaded) => {
    const migration = command.migration;

    if (migration === undefined) return EXIT.usage;

    const { target, write } = migration;

    const what =
      target.kind === 'default-locale' ? `default locale → ${target.locale}` : `locale notation → ${target.notation}`;

    const phase = ui.phase(`Planning: ${what}`);
    const result = await runMigrate({ loaded, target, write });
    const { run, plan, moves } = result;

    if (run.hasErrors) {
      phase.failed('The content has errors: fix them first (figatellultimate check), nothing moved');
      ui.outro(ui.style.red('Nothing migrated'));

      return EXIT.content;
    }

    if (plan === undefined) return EXIT.unexpected;

    if (!plan.ok) {
      phase.failed('The migration cannot be done');

      for (const error of plan.errors) {
        if (error.code === 'migration-unknown-locale') {
          ui.error(`"${error.data.locale}" is not a declared locale (${error.data.locales.join(', ')}).`);

          if (error.suggestions.length > 0)
            ui.info(`${ui.style.cyan('→')} did you mean ${error.suggestions.join(' or ')}?`);
        } else {
          ui.error('The migrated content would have errors; nothing is moved:');
          ui.block(
            `${String(error.data.diagnostics.length)} problem(s) after the migration`,
            reportLines(error.data.diagnostics, run.directories, ui.style),
          );
        }
      }

      ui.outro(ui.style.red('Nothing migrated'));

      return EXIT.content;
    }

    if (plan.warnings.length > 0) {
      phase.done('Nothing to do: the project already uses it');
      ui.outro(ui.style.green('Done'));

      return EXIT.ok;
    }

    const { redirects, reused } = plan.value;

    phase.done(`${plural(moves.length, 'file')} to move · ${plural(redirects.length, 'URL')} to redirect`);
    ui.block(
      'Moves',
      moves.map((m) => `${m.from} ${ui.style.dim('→')} ${m.to}`),
    );
    const edit = result.config;

    if (edit !== undefined) {
      ui.info(
        edit.kind === 'edited'
          ? `Config: defineLocales ${edit.property} → '${edit.value}'`
          : `Config: set ${edit.property}: '${edit.value}' in defineLocales by hand (its value is not a literal).`,
      );
    }

    if (redirects.length > 0)
      ui.block(
        'URLs that change (redirected)',
        redirects.map((r) => `${r.from} ${ui.style.dim('→')} ${r.to}`),
      );

    if (reused.length > 0)
      ui.block(
        'Old URLs now used by another entry (not redirected)',
        reused.map((url) => url),
      );

    if (result.appRoutes.length > 0) {
      ui.warn(
        'These app route folders are named after a locale: they assume which locale is unprefixed. Move or rename them by hand after the migration:',
      );
      ui.block('Locale route folders', [...result.appRoutes]);
    }

    if (result.leftOut !== undefined && result.leftOut.length > 0) {
      ui.warn('`exclude` leaves these files out, so they are not moved. Move them by hand before you lift it:');
      ui.block('Files left out', [...result.leftOut]);
    }

    if (result.invalidRedirects === true) {
      ui.error('redirects.json is not a list of { from, to }: fix or remove it, nothing is moved.');
      ui.outro(ui.style.red('Nothing migrated'));

      return EXIT.content;
    }

    if (!write) {
      ui.outro(`Plan only: run again with ${ui.style.bold('--write')} to apply it (all or nothing).`);

      return EXIT.ok;
    }

    const applied = result.applied;

    if (applied === undefined) return EXIT.unexpected;

    if (!applied.ok) {
      const failure = applied.failure;

      if (failure.kind === 'target-exists') {
        ui.error('These targets already exist; nothing is moved:');
        ui.block('Existing files', [...failure.paths]);
      } else {
        ui.error(`A move failed (${failure.reason}).`);
        ui.info(
          failure.restored
            ? 'Every file was put back: nothing changed.'
            : ui.style.red('Some files could not be put back: check the tree.'),
        );
      }

      ui.outro(ui.style.red('Nothing migrated'));

      return EXIT.content;
    }

    ui.phase('Moving files').done(
      `${String(moves.length)} moved · ${plural(applied.removed.length, 'empty folder')} removed`,
    );

    if (applied.redirectsFile !== undefined)
      ui.info(
        `Redirects written to ${applied.redirectsFile}, composed with the earlier ones (permanent; toNextRedirects in @figatellultimate/next16).`,
      );

    if (applied.leftovers.length > 0) {
      ui.warn('These files are not entries and stayed where they were; move them if they belong to a moved entry:');
      ui.block('Left in place', [...applied.leftovers]);
    }

    ui.outro(ui.style.green(`Migrated: run ${ui.style.bold('figatellultimate build')}`));

    return EXIT.ok;
  });
}

/**
 * Resolves on Ctrl+C (SIGINT), on SIGTERM (a process manager, a container) or when `signal` aborts; every listener
 * is removed afterwards (no leak across runs).
 */
function untilStopped(signal?: AbortSignal): Promise<void> {
  return new Promise<void>((resolve) => {
    const stop = (): void => {
      process.off('SIGINT', stop);
      process.off('SIGTERM', stop);
      signal?.removeEventListener('abort', stop);
      resolve();
    };

    if (signal?.aborted === true) {
      resolve();

      return;
    }

    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
    signal?.addEventListener('abort', stop);
  });
}

/**
 * Watches the message modules: any change re-runs (runs always reload them). The folder is the one
 * declared at start; a folder that does not exist yet is not watched until the next start.
 */
function watchMessages(loaded: LoadedConfig, onChange: () => void): { close(): void } | undefined {
  if (loaded.config.messages === undefined) return undefined;

  try {
    const watcher = watchFile(join(loaded.directory, ...loaded.config.messages.directory.split('/')), onChange);

    watcher.on('error', () => undefined);

    return watcher;
  } catch {
    return undefined;
  }
}

/** What `dev` adds to a watch: told after each run, and stopped as well when its command exits. */
interface WatchHooks {
  readonly afterRun?: ((ok: boolean) => void) | undefined;
  readonly until?: Promise<unknown> | undefined;
  readonly next?: NextSettings | undefined;
}

function runWatch(
  ui: Ui,
  command: Command,
  cwd: string,
  signal?: AbortSignal,
  hooks: WatchHooks = {},
): Promise<number> {
  return withLoadedConfig(
    ui,
    command,
    cwd,
    false,
    async (initial) => {
      let loaded = initial;
      let reload = false;
      const memory: WatchMemory = { previous: undefined, readings: new Map() };
      const stop = new AbortController();
      const isStopped = (): boolean => stop.signal.aborted;
      let stopSource: (() => Promise<void>) | undefined;
      let messagesWatcher: { close(): void } | undefined;

      const closeWatchers = async (): Promise<void> => {
        messagesWatcher?.close();
        messagesWatcher = undefined;
        const stopCurrent = stopSource;

        stopSource = undefined;
        await stopCurrent?.();
      };

      const watchSource = async (): Promise<boolean> => {
        if (isStopped()) return false;

        if (loaded.config.source.watch === undefined) {
          ui.error('This content source cannot watch for changes.');

          return false;
        }

        const watcher = await loaded.config.source.watch(() => {
          if (!isStopped()) runner.trigger();
        });

        if (isStopped()) {
          await watcher.stop();

          return false;
        }

        stopSource = () => watcher.stop();

        return true;
      };

      // Serialized runs: a newer change aborts the stale run and starts a fresh one; a failing run keeps the last
      // valid output.
      const runner = createSerializedRunner(async (runSignal) => {
        if (isStopped()) return;

        if (reload) {
          reload = false;

          try {
            const next = await loadConfig(command.config, cwd, true, hooks.next);

            if (isStopped()) return;

            if (!next.ok) {
              ui.problem(next.errors[0]);

              return;
            }

            await closeWatchers();

            if (isStopped()) return;

            loaded = next.value;

            if (!(await watchSource()) || isStopped()) return;

            messagesWatcher = watchMessages(loaded, () => {
              if (!isStopped()) runner.trigger();
            });

            ui.info('Configuration reloaded.');
          } catch (error) {
            ui.error(`Configuration reload failed: ${error instanceof Error ? error.message : String(error)}`);

            return;
          }
        }

        if (isStopped()) return;

        try {
          const failed = await runAndReport(ui, loaded, command, runSignal, memory);

          hooks.afterRun?.(!failed);
        } catch (error) {
          if (runSignal.aborted) {
            ui.info(ui.style.dim('Superseded by a newer change.'));

            return;
          }

          ui.error(`Run failed: ${error instanceof Error ? error.message : String(error)}`);
        }

        if (!isStopped()) ui.info(ui.style.dim('Watching for changes… (Ctrl+C to stop)'));
      });

      if (!(await watchSource())) return EXIT.usage;

      const configName = basename(loaded.path);

      const configWatcher = watchFile(dirname(loaded.path), (_event, filename) => {
        if (isStopped() || (filename !== null && filename !== configName && filename !== REDIRECTS_FILE)) return;

        // The redirect table is read by each run: a change of it alone reloads nothing.
        if (filename !== REDIRECTS_FILE) reload = true;

        runner.trigger();
      });

      configWatcher.on('error', () => undefined);
      messagesWatcher = watchMessages(loaded, () => {
        if (!isStopped()) runner.trigger();
      });

      runner.trigger();

      await Promise.race([untilStopped(signal), ...(hooks.until === undefined ? [] : [hooks.until])]);
      stop.abort();
      configWatcher.close();
      await closeWatchers();
      await runner.idle();
      await closeWatchers();
      ui.outro('Stopped watching');

      return EXIT.ok;
    },
    hooks.next,
  );
}

/** A command line for Windows' shell, each argument quoted where it would split or expand variables. */
function windowsCommandLine(args: readonly string[]): string {
  return args
    .map((arg) => (/^[\w@+=:,./-]+$/.test(arg) ? arg : `"${arg.replaceAll('"', '""').replaceAll('%', '"^%"')}"`))
    .join(' ');
}

/** `figatellultimate dev -- <command>`: the watch, and the command started after the first valid run. */
async function runDev(ui: Ui, command: Command, cwd: string, signal?: AbortSignal, notify?: MainIo['notify']) {
  const run = command.run ?? [];
  let child: ChildProcess | undefined;
  let exited: ((code: number) => void) | undefined;

  const exit = new Promise<number>((resolve) => {
    exited = resolve;
  });

  let code: number | undefined;

  const start = (): void => {
    const [file = '', ...args] = run;

    child =
      process.platform === 'win32'
        ? spawn(windowsCommandLine(run), { cwd, stdio: 'inherit', shell: true })
        : spawn(file, args, { cwd, stdio: 'inherit' });
    child.on('error', (error) => {
      ui.error(`Cannot start "${run.join(' ')}" (${error.message}).`);
      code = EXIT.usage;
      exited?.(EXIT.usage);
    });
    child.on('exit', (status) => {
      code ??= status ?? EXIT.ok;
      exited?.(code);
    });
  };

  const watched = await runWatch(ui, command, cwd, signal, {
    afterRun: (ok) => {
      notify?.({ type: 'figatellultimate:run', ok });

      if (ok && child === undefined) start();
    },
    until: exit,
  });

  // Stopped by Ctrl+C or a signal: the command got the same Ctrl+C from the terminal; it is asked to stop otherwise.
  const current = child;

  if (current !== undefined && current.exitCode === null && current.signalCode === null) {
    current.kill('SIGTERM');
    await exit;

    return watched;
  }

  return code ?? watched;
}

/**
 * The figatellultimate command line. Resolves to the process exit code; prints only through `io.stdout`.
 *
 * @param argv - The arguments after the program's name.
 * @param io - Where to print, whether the UI is the terminal's, the working directory, and an abort signal for
 *   `watch`.
 * @returns The exit code: `EXIT.ok`, `content` (the content has errors), `usage` (an invalid config or usage) or
 *   `unexpected`. It never throws for a content or usage problem.
 *
 * @example
 * process.exitCode = await main(process.argv.slice(2));
 */
export async function main(argv: readonly string[], io: MainIo = { stdout: process.stdout }): Promise<number> {
  const fancy = io.fancy ?? (isTTY(io.stdout) && !isCI() && (process.env['NO_COLOR'] ?? '') === '');
  const parsed = parseCli(argv);

  const asked = parsed.kind === 'command' ? parsed.command : parsed.kind === 'usage-error' ? parsed : undefined;

  const baseUi = fancy ? createFancyUi(io.stdout) : createPlainUi(io.stdout);

  if (asked?.json !== true) return run(asked?.quiet === true ? createQuietUi(baseUi) : baseUi, parsed, io, fancy);

  const { ui, report } = createJsonUi();
  const exitCode = await withStdoutKept(io.stdout, () => run(ui, parsed, io, false));
  const document = report(('name' in asked ? asked.name : asked.command) ?? null, exitCode);

  io.stdout.write(`${JSON.stringify(document, null, 2)}\n`);

  return exitCode;
}

/**
 * Runs a task whose stray output would break the document `--json` prints: what the project's own code writes (a
 * `console.log` in its config, a plugin's in a compiling thread) goes to the error output meanwhile.
 */
async function withStdoutKept<T>(stdout: Writable, task: () => Promise<T>): Promise<T> {
  if (stdout !== process.stdout) return task();

  const own = Object.getOwnPropertyDescriptor(process.stdout, 'write');

  process.stdout.write = process.stderr.write.bind(process.stderr);

  try {
    return await task();
  } finally {
    // The method is the stream's class's: only what this function put over it goes.
    if (own === undefined) Reflect.deleteProperty(process.stdout, 'write');
    else Object.defineProperty(process.stdout, 'write', own);
  }
}

/** Runs what the arguments ask for, printing with `ui`. */
async function run(ui: Ui, parsed: ParsedArgs, io: MainIo, fancy: boolean): Promise<number> {
  const cwd = io.cwd ?? process.cwd();

  try {
    switch (parsed.kind) {
      case 'help':
        io.stdout.write(`${parsed.command === 'add' ? addHelp(addableFeatures()) : HELP}\n`);

        return EXIT.ok;
      case 'version':
        io.stdout.write(`${version()}\n`);

        return EXIT.ok;
      case 'usage-error':
        ui.problem({
          code: 'invalid-usage',
          message: parsed.message,
          ...(parsed.suggestions.length > 0
            ? { hint: `did you mean ${parsed.suggestions.join(' or ')}?`, suggestions: parsed.suggestions }
            : {}),
        });

        // The help itself, after the problem: what the command expects is right there, not one more command away.
        if (!parsed.json) io.stdout.write(`\n${HELP}\n`);

        return EXIT.usage;
      case 'command':
        switch (parsed.command.name) {
          case 'watch':
            return await runWatch(ui, parsed.command, cwd, io.signal, {
              afterRun: (ok) => io.notify?.({ type: 'figatellultimate:run', ok }),
              next: io.next,
            });
          case 'dev':
            return await runDev(ui, parsed.command, cwd, io.signal, io.notify);
          case 'inspect':
            return await runInspectCommand(ui, parsed.command, cwd);
          case 'search':
            return await runSearchCommand(ui, parsed.command, cwd);
          case 'migrate':
            return await runMigrateCommand(ui, parsed.command, cwd);
          case 'add':
            return await runAdd(ui, parsed.command.add ?? { target: { kind: 'menu' }, dryRun: false }, cwd, {
              choose: io.choose ?? (fancy ? chooseInTerminal(io.stdout) : undefined),
              versions: io.versions,
            });
          case 'completions':
            io.stdout.write(`${generateCompletions(parsed.command.shell ?? 'bash', completionSpec())}\n`);

            return EXIT.ok;
          default:
            return await runCommand(ui, parsed.command, cwd, io.next);
        }
    }
  } catch (error) {
    ui.problem({
      code: 'unexpected-failure',
      message: `Unexpected failure: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
      hint: `This is a figatellultimate bug, please report it: ${BUG_TRACKER}`,
    });

    return EXIT.unexpected;
  }
}

/** `add`'s menu in a terminal: the features missing, none picked at first; a cancellation as `null`. */
function chooseInTerminal(output: Writable): NonNullable<AddSeams['choose']> {
  return async (choices) => {
    const picked = await multiselect<string>({
      message: 'What should be added?',
      options: choices.map(({ value, label }) => ({ value, label })),
      required: true,
      output,
    });

    return isCancel(picked) ? null : picked;
  };
}
