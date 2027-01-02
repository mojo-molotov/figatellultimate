/**
 * `@figatellultimate/cli/next`: `withFigatellultimateNext`, the Next plugin that builds the content with Next itself:
 * `next dev` runs the watch, `next build` builds once first.
 *
 *     next.config.ts ── withFigatellultimateNext(config)(phase)
 *         phase-development-server ──> main(['watch']) in Next's process ── first valid run ──> config
 *         phase-production-build   ──> main(['build'])                   ── exit code 0     ──> config
 *         any other phase          ──────────────────────────────────────────────────────────> config
 *
 * Key design decisions:
 *     - In Next's process, the CLI's own commands: no child process, and the diagnostics are the CLI's, in plain
 *       lines among Next's (its spinners would garble them).
 *     - Next's configuration function, by phase: Turbopack, Next 16's bundler, calls no webpack hook.
 *     - Next reads its config only once the content is built: after the watch's first valid run (a run with errors
 *       keeps it waiting while the watch shows them), after a build without errors; a failed build fails `next build`.
 *     - Once per `next dev` or `next build`: Next evaluates its config more than once, in processes that inherit the
 *       environment, so a mark in the environment says the content is handled. In the process running the command,
 *       an evaluation arriving meanwhile waits for it; after a failure, the next one runs the command again.
 *     - Next compiles `@figatellultimate/next16` as it does the app's own code (`transpilePackages`): the lists load
 *       apart from the posts there, and Next announces their scripts in the page only for code it compiles.
 *     - Without Next's types: the rest of the config is passed through as given, whatever the app's Next version. Only
 *       the settings the command answers to are read (`input/next-app.ts`): it refuses a figatellultimate config, or a
 *       page, that disagrees with them.
 *     - The commands and the environment are injection seams for tests only, not an API to configure.
 *
 * Invariants, checked by `next.test.ts`:
 *     - Only the dev server and the production build run a command; Next gets its config once the content is built.
 *     - One run per environment, however many times the config is evaluated, each evaluation waiting for it.
 *
 * Limitations: the config must be an object (a function config is wrapped by hand); the watch stops with Next's
 * process.
 */
import { join, relative } from 'node:path';

import { createError } from '@figatellultimate/core';
import { copyIntoOutput, prerenderedSites } from '@figatellultimate/fs-node/next-build';

import type { NextSettings } from './input/next-app.js';
import { main } from './main.js';

/**
 * Runs a command of the CLI with Next's settings to agree with, told after each run of a watch whether the content
 * built: the plugin's seam.
 */
export type NextPluginRun = (
  argv: readonly string[],
  onRun: (ok: boolean) => void,
  next: NextSettings,
) => Promise<number>;

/** What `withFigatellultimateNext` takes: the config file of figatellultimate, and the seams of its tests. */
export interface NextPluginOptions {
  /** figatellultimate's config file, relative to the app; default `figatellultimate.config.ts`. */
  readonly config?: string | undefined;
  /** Runs the CLI's commands. Tests only. */
  readonly run?: NextPluginRun | undefined;
  /** The environment that marks the content as handled. Tests only. */
  readonly env?: Record<string, string | undefined> | undefined;
}

const DEV_SERVER = 'phase-development-server';
const PRODUCTION_BUILD = 'phase-production-build';
/** The mark of the content handled for a phase, inherited by Next's processes. */
const HANDLED = 'FIGATELLULTIMATE_NEXT';

/** The runs of this process, by environment and phase: what an evaluation arriving during one waits for. */
const running = new WeakMap<object, Map<string, Promise<void>>>();

const runCli: NextPluginRun = (argv, onRun, next) =>
  main(argv, {
    next,
    stdout: process.stdout,
    fancy: false,
    notify: (event) => {
      onRun(event.ok);
    },
  });

/** Options of `indexNextSearch`; the seams are for tests. */
export interface NextSearchOptions {
  /** Application root holding `.next` and `public`. */
  readonly cwd: string;
  /** Additional arguments for `figatellultimate search`. */
  readonly argv?: readonly string[] | undefined;
  readonly run?: ((argv: readonly string[]) => Promise<number>) | undefined;
  readonly copy?: typeof copyIntoOutput | undefined;
  readonly log?: ((message: string) => void) | undefined;
}

/**
 * Builds Pagefind over Next's prerendered pages and copies it into a deployment adapter's output when present.
 *
 * @param options - Application root, additional CLI arguments and test seams.
 * @returns The search command's exit code.
 *
 * @example
 * process.exitCode = await indexNextSearch({ cwd: import.meta.dirname, argv: argv.slice(2) });
 */
export async function indexNextSearch(options: NextSearchOptions): Promise<number> {
  const { cwd, argv = [], run, copy = copyIntoOutput, log = console.log } = options;
  const next = join(cwd, '.next');
  const out = join(cwd, 'public', 'pagefind');
  const shown = (path: string): string => relative(cwd, path);

  const args = [
    'search',
    ...prerenderedSites({ next }).flatMap((site) => ['--site', shown(site)]),
    '--out',
    shown(out),
    '--locale-folders',
    ...argv,
  ];

  const code = await (run === undefined ? main(args, { stdout: process.stdout, cwd }) : run(args));

  // With `--json`, the command's document is the whole output: a line after it would make it unreadable.
  if (code === 0 && copy({ next, from: out, to: 'pagefind' }) && !argv.includes('--json'))
    log('Copied the search index into the adapter’s output (.next/output/static/pagefind)');

  return code;
}

/**
 * Wraps the app's Next configuration so that `next dev` runs figatellultimate's watch and `next build` builds the
 * content first, in the same terminal.
 *
 * @param config - The app's Next configuration, other plugins applied.
 * @param options - figatellultimate's config file, when it is not `figatellultimate.config.ts`.
 * @returns Next's configuration function: the config, the Next adapter added to its `transpilePackages`, once the
 *   content is built.
 * @throws {Error} When the watch stops before building the content (an invalid config), or the build fails: the
 *   promise rejects, with the CLI's diagnostics printed above, and Next stops.
 *
 * @example
 * export default withFigatellultimateNext(createNextIntlPlugin('./i18n/request.ts')(nextConfig));
 */
export function withFigatellultimateNext<C extends object>(
  config: C,
  options: NextPluginOptions = {},
): (phase: string) => Promise<C> {
  return async (phase) => {
    const env = options.env ?? process.env;

    if (phase !== DEV_SERVER && phase !== PRODUCTION_BUILD) return config;

    const runs = running.get(env) ?? new Map<string, Promise<void>>();

    running.set(env, runs);
    const current = runs.get(phase);

    if (current !== undefined) await current;
    // Marked without a run here: the parent process handles the content, and started this one.
    else if (env[HANDLED] !== phase) {
      env[HANDLED] = phase;
      const handled = buildContent(phase, options, settingsOf(config));

      runs.set(phase, handled);

      try {
        await handled;
      } catch (error) {
        runs.delete(phase);
        Reflect.deleteProperty(env, HANDLED);

        throw error;
      }
    }

    return withKitCompiled(config);
  };
}

/** The config with the Next adapter among the packages Next compiles, the app's own list kept. */
function withKitCompiled<C extends object>(config: C): C {
  const own: unknown = Reflect.get(config, 'transpilePackages');
  const packages: readonly unknown[] = Array.isArray(own) ? own : [];

  return { ...config, transpilePackages: [...new Set([...packages, '@figatellultimate/next16'])] };
}

/** What figatellultimate's config must agree with, read from Next's: Next's own default when left out. */
function settingsOf(config: unknown): NextSettings {
  const isOn = (name: string): boolean =>
    typeof config === 'object' && config !== null && Reflect.get(config, name) === true;

  return {
    trailingSlash: isOn('trailingSlash'),
    partialPrefetching: isOn('cacheComponents') && isOn('partialPrefetching'),
  };
}

/** Runs the phase's command until the content is built: the whole build, or the watch's first valid run. */
async function buildContent(phase: string, options: NextPluginOptions, next: NextSettings): Promise<void> {
  const run = options.run ?? runCli;
  const own = options.config === undefined ? [] : ['--config', options.config];

  if (phase === PRODUCTION_BUILD) {
    const code = await run(['build', ...own], () => undefined, next);

    if (code !== 0)
      throw createError(
        'next-build-failed',
        `withFigatellultimateNext: figatellultimate build failed (exit code ${String(code)}): fix the problems in its output above.`,
      );

    return;
  }

  await new Promise<void>((resolve, reject) => {
    run(
      ['watch', ...own],
      (ok) => {
        if (ok) resolve();
      },
      next,
    ).then(
      (code) => {
        reject(
          new Error(
            `withFigatellultimateNext: figatellultimate watch stopped (exit code ${String(code)}) before building the content: fix the problem in its output above, then run next dev again.`,
          ),
        );
      },
      (error: unknown) => {
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}
