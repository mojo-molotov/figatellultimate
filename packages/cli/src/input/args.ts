/**
 * Argument parsing with `node:util` `parseArgs`: every combination of arguments gives a command or a usage error
 * with "did you mean" suggestions, never a crash (`args.test.ts`).
 */
import { parseArgs } from 'node:util';

import { suggest, type MigrationTarget } from '@figatellultimate/core';

import { SHELLS, isSupportedShell, type CompletionSpec, type Shell } from './completions.js';

/**
 * Which content a run keeps: `production` excludes drafts and test content, `development` keeps them.
 *
 */
export type Mode = 'production' | 'development';

const COMMANDS = ['build', 'check', 'inspect', 'watch', 'dev', 'search', 'migrate', 'add', 'completions'] as const;
const MIGRATIONS = ['default-locale', 'notation'] as const;
const NOTATIONS = ['implicit', 'explicit'] as const;

type CommandName = (typeof COMMANDS)[number];

/**
 * A parsed command: its name, the config's path, the mode, and its own options.
 *
 */
export interface Command {
  readonly name: CommandName;
  /** Config file path, as given (resolved against the working directory by the caller). */
  readonly config: string;
  /** Derives the injected environment: drafts and test content are excluded in production. */
  readonly mode: Mode;
  /**
   * `search` only: the folders of the framework's built HTML (one per route that writes its own, each page read from
   * the first holding it), and where to write the Pagefind bundles.
   */
  readonly search?:
    { readonly sites: readonly string[]; readonly out: string; readonly localeFolders: boolean } | undefined;
  /** `build` and `check` only: `false` with `--no-unused`, which skips the scan of the app's unused messages. */
  readonly unused?: false | undefined;
  /** The commands that compile the content: worker threads (`--workers`), 0 with `--no-workers`; else automatic. */
  readonly workers?: number | undefined;
  /** `build`, `check`, `inspect` and `search` only: one JSON report instead of text. */
  readonly json?: true | undefined;
  /** Suppresses non-error output (progress, info, warnings, and summaries). */
  readonly quiet?: true | undefined;
  /** `migrate` only: what to migrate to, and whether to apply the plan. */
  readonly migration?: { readonly target: MigrationTarget; readonly write: boolean } | undefined;
  /** `dev` only: the command it starts once the content is built (`next dev`), its arguments as given. */
  readonly run?: readonly string[] | undefined;
  /** `add` only: what to add (features by name, a locale, or a menu when none), and whether to write nothing. */
  readonly add?: { readonly target: AddTarget; readonly dryRun: boolean } | undefined;
  /** `completions` only: the shell script to print. */
  readonly shell?: Shell | undefined;
}

/** What `add` adds: features of the scaffolder's catalog, a locale, or the ones picked from a menu. */
export type AddTarget =
  | { readonly kind: 'features'; readonly features: readonly string[] }
  | { readonly kind: 'locale'; readonly locale: string }
  | { readonly kind: 'menu' };

/** A usage problem: always a value, never a crash. */
interface UsageError {
  readonly kind: 'usage-error';
  readonly message: string;
  readonly suggestions: readonly string[];
  /** The command the arguments name, when they name one. */
  readonly command?: CommandName;
  /** Whether the arguments ask for JSON, which a program reads even when they are wrong. */
  readonly json: boolean;
  /** Whether the arguments ask for quiet output. */
  readonly quiet?: true | undefined;
}

/**
 * What the arguments ask for: a command, the help (`add`'s own when asked with it), the version, or a usage error
 * to print before the help.
 */
export type ParsedArgs =
  | { readonly kind: 'command'; readonly command: Command }
  | { readonly kind: 'help'; readonly command?: 'add' }
  | { readonly kind: 'version' }
  | UsageError;

const OPTIONS = {
  config: { type: 'string', short: 'c' },
  mode: { type: 'string', short: 'm' },
  site: { type: 'string', multiple: true },
  out: { type: 'string' },
  'locale-folders': { type: 'boolean' },
  write: { type: 'boolean' },
  'dry-run': { type: 'boolean' },
  'no-unused': { type: 'boolean' },
  workers: { type: 'string', short: 'w' },
  'no-workers': { type: 'boolean' },
  json: { type: 'boolean' },
  quiet: { type: 'boolean', short: 'q' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
} as const;

/** The options whose value is a file or a folder, which a shell can offer. */
const PATHS: readonly string[] = ['config', 'site', 'out'] satisfies readonly (keyof typeof OPTIONS)[];

/** The commands that compile the content at its full size, again and again: the ones worth choosing threads for. */
const COMPILING: readonly CommandName[] = ['build', 'check', 'watch', 'dev'];

/** The commands that run once and end on a result: the ones a program can read as one document. */
const REPORTING: readonly CommandName[] = ['build', 'check', 'inspect', 'search'];

const MODES: readonly Mode[] = ['production', 'development'];
const DEFAULT_CONFIG = 'figatellultimate.config.ts';
const DEFAULT_SEARCH_OUT = 'public/pagefind';

const usageError = (message: string, suggestions: readonly string[] = []): UsageError => ({
  kind: 'usage-error',
  message,
  suggestions,
  json: false,
});

const isCommand = (value: string): value is CommandName => COMMANDS.some((name) => name === value);
const isMode = (value: string): value is Mode => MODES.some((mode) => mode === value);

/**
 * Parses the CLI arguments: every combination gives a value, never an exception.
 *
 * @param argv - The arguments after the program's name.
 * @returns A command, a help request, or a usage error with suggestions (an unknown option or command, a missing
 *   value).
 */
export function parseCli(argv: readonly string[]): ParsedArgs {
  const parsed = parse(argv);

  if (parsed.kind !== 'usage-error') return parsed;

  // Read again without judging: what is wrong elsewhere must hide neither the command nor how to print the problem.
  const terminator = argv.indexOf('--');
  const args = terminator === -1 ? argv : argv.slice(0, terminator);
  const { positionals } = parseArgs({ args: [...args], options: OPTIONS, allowPositionals: true, strict: false });
  const [name = ''] = positionals;

  // `--json=true` is refused, being a flag, by someone who still wants JSON; `--json=false` by someone who does not.
  const json = args.some((arg) => arg === '--json' || (arg.startsWith('--json=') && arg !== '--json=false'));

  return { ...parsed, json, ...(isCommand(name) ? { command: name } : {}) };
}

function parse(argv: readonly string[]): ParsedArgs {
  let parsed: ReturnType<typeof parseArgs<{ options: typeof OPTIONS; allowPositionals: true; strict: true }>>;
  // What follows `--` is the command `dev` starts, its options its own: never parsed as figatellultimate's.
  const terminator = argv.indexOf('--');
  const own = terminator === -1 ? argv : argv.slice(0, terminator);
  const run = terminator === -1 ? undefined : argv.slice(terminator + 1);

  try {
    parsed = parseArgs({ args: [...own], options: OPTIONS, allowPositionals: true, strict: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const option = /'(-{1,2}[^' ]+)/.exec(message)?.[1];
    const names = Object.keys(OPTIONS).map((name) => `--${name}`);

    return usageError(
      option === undefined ? message : `Unknown or malformed option ${option}.`,
      option === undefined ? [] : suggest(option.replace(/=.*$/, ''), names),
    );
  }

  const { values, positionals } = parsed;

  if (values.help === true) return positionals[0] === 'add' ? { kind: 'help', command: 'add' } : { kind: 'help' };

  if (values.version === true) return { kind: 'version' };

  const [name, ...extra] = positionals;

  if (name === undefined) return usageError('Missing command.', COMMANDS);

  if (!isCommand(name)) return usageError(`Unknown command "${name}".`, suggest(name, COMMANDS));

  if (name === 'dev' && extra.length > 0)
    return usageError(`Unexpected argument "${extra.join(' ')}": the command dev starts goes after --.`);

  if (name !== 'migrate' && name !== 'add' && name !== 'completions' && extra.length > 0)
    return usageError(`Unexpected argument "${extra.join(' ')}".`);

  if (name !== 'dev' && run !== undefined) return usageError('Only dev starts a command, written after --.');

  if (name !== 'add' && values['dry-run'] === true) return usageError('The --dry-run option only applies to add.');

  if (name !== 'migrate' && values.write === true) return usageError('The --write option only applies to migrate.');

  if (name !== 'build' && name !== 'check' && values['no-unused'] === true)
    return usageError('The --no-unused option only applies to build and check.');

  if (!REPORTING.includes(name) && values.json === true)
    return usageError('The --json option only applies to build, check, inspect and search.');

  if (values.json === true && values.quiet === true) return usageError('Choose --json or --quiet, not both.');

  if (!COMPILING.includes(name) && (values.workers !== undefined || values['no-workers'] === true))
    return usageError('The --workers and --no-workers options only apply to build, check, watch and dev.');

  if (values.workers !== undefined && values['no-workers'] === true)
    return usageError('Choose --workers or --no-workers, not both.');

  if (values.workers !== undefined && !/^[1-9]\d{0,2}$/.test(values.workers))
    return usageError(
      `The --workers option needs a number of threads, 1 or more, e.g. --workers 2 (received "${values.workers}"); ` +
        '--no-workers compiles without any.',
    );

  const mode = values.mode ?? (name === 'watch' || name === 'dev' ? 'development' : 'production');

  if (!isMode(mode)) return usageError(`Unknown mode "${mode}".`, suggest(mode, MODES));

  const config = values.config ?? DEFAULT_CONFIG;

  if (config.trim() === '') return usageError('The --config option needs a path.');

  if (name === 'completions') {
    const [shell, ...rest] = extra;

    if (shell === undefined) return usageError('Missing shell name.', SHELLS);

    if (rest.length > 0) return usageError(`Unexpected argument "${rest.join(' ')}".`);

    if (!isSupportedShell(shell)) return usageError(`Unknown shell "${shell}".`, suggest(shell, SHELLS));

    return { kind: 'command', command: { name, config, mode, shell } };
  }

  if (name === 'add') {
    const target = addTarget(extra);

    if ('message' in target) return target;

    return { kind: 'command', command: { name, config, mode, add: { target, dryRun: values['dry-run'] === true } } };
  }

  if (name === 'migrate') {
    const target = migrationTarget(extra);

    if ('message' in target) return target;

    return { kind: 'command', command: { name, config, mode, migration: { target, write: values.write === true } } };
  }

  if (name !== 'search') {
    if (name === 'dev' && (run === undefined || run.length === 0))
      return usageError('The dev command needs the command it starts after --, e.g. dev -- next dev.');

    const misplaced =
      values.site !== undefined
        ? '--site'
        : values.out !== undefined
          ? '--out'
          : values['locale-folders'] === true
            ? '--locale-folders'
            : undefined;

    if (misplaced !== undefined) return usageError(`The ${misplaced} option only applies to search.`);

    return {
      kind: 'command',
      command: {
        name,
        config,
        mode,
        ...(values.json === true ? { json: true } : {}),
        ...(values.quiet === true ? { quiet: true } : {}),
        ...(values['no-unused'] === true ? { unused: false } : {}),
        ...(values.workers === undefined ? {} : { workers: Number(values.workers) }),
        ...(values['no-workers'] === true ? { workers: 0 } : {}),
        ...(name === 'dev' ? { run } : {}),
      },
    };
  }

  const sites = (values.site ?? []).map((site) => site.trim());

  if (sites.length === 0 || sites.includes(''))
    return usageError('The search command needs --site <built HTML directory>, e.g. .next/server/app.');

  const out = values.out ?? DEFAULT_SEARCH_OUT;

  if (out.trim() === '') return usageError('The --out option needs a path.');

  const localeFolders = values['locale-folders'] === true;

  return {
    kind: 'command',
    command: {
      name,
      config,
      mode,
      search: { sites, out, localeFolders },
      ...(values.json === true ? { json: true } : {}),
      ...(values.quiet === true ? { quiet: true } : {}),
    },
  };
}

/** `locale <code>`, feature names, or nothing for a menu: a target, or a usage error. */
function addTarget(args: readonly string[]): AddTarget | UsageError {
  const [first, ...rest] = args;

  if (first === undefined) return { kind: 'menu' };

  if (first !== 'locale') return { kind: 'features', features: args };

  const [locale, ...more] = rest;

  if (locale === undefined || locale.trim() === '')
    return usageError('The locale to add is missing, e.g. add locale de.');

  if (more.length > 0) return usageError(`Unexpected argument "${more.join(' ')}": one locale at a time.`);

  return { kind: 'locale', locale };
}

/** `default-locale <locale>` or `notation <implicit|explicit>`: a target, or a usage error with suggestions. */
function migrationTarget(args: readonly string[]): MigrationTarget | UsageError {
  const [kind, value, ...rest] = args;

  if (kind === undefined)
    return usageError('Missing migration: default-locale <locale> or notation <implicit|explicit>.', MIGRATIONS);

  if (kind !== 'default-locale' && kind !== 'notation')
    return usageError(`Unknown migration "${kind}".`, suggest(kind, MIGRATIONS));

  if (rest.length > 0) return usageError(`Unexpected argument "${rest.join(' ')}".`);

  if (kind === 'default-locale') {
    if (value === undefined || value.trim() === '')
      return usageError('The default-locale migration needs a locale, e.g. en.');

    return { kind, locale: value };
  }

  if (value !== 'implicit' && value !== 'explicit')
    return usageError(
      value === undefined ? 'The notation migration needs implicit or explicit.' : `Unknown notation "${value}".`,
      value === undefined ? NOTATIONS : suggest(value, NOTATIONS),
    );

  return { kind, notation: value };
}

/**
 * The help of `add`, printed by `add --help`: what it adds, a locale, and its option.
 *
 * @param features - The features it adds, each with its summary (the scaffolder's catalog, its base aside).
 * @returns The help text.
 *
 * @example
 * addHelp([{ id: 'blog', summary: 'A blog with categories, tags, authors and a feed' }]);
 */
export function addHelp(features: readonly { readonly id: string; readonly summary: string }[]): string {
  const width = Math.max(...features.map(({ id }) => id.length));

  return `Usage: figatellultimate add [feature...] [--dry-run]
       figatellultimate add locale <code> [--dry-run]

Adds sections and bricks to the project in the current folder, or a locale with its messages and its home page.
Without a name, in a terminal, a menu offers the ones missing.
When a feature adds dependencies, run the install command shown under Next steps.

Features:
${features.map(({ id, summary }) => `  ${id.padEnd(width)}  ${summary}`).join('\n')}

Examples:
  figatellultimate add blog search
  figatellultimate add locale de

Options:
      --dry-run  List the files it would create and change, write nothing
  -h, --help     Show this help`;
}

/**
 * Builds the single-source completion specification from the CLI's command and option tables.
 *
 * @returns The specification consumed by shell completion generators.
 *
 * @example
 * const spec = completionSpec();
 */
export function completionSpec(): CompletionSpec {
  return {
    program: 'figatellultimate',
    commands: COMMANDS,
    options: Object.entries(OPTIONS).map(([long, def]) => ({
      long,
      ...('short' in def ? { short: def.short } : {}),
      takesValue: def.type === 'string',
      takesPath: PATHS.includes(long),
      isRepeated: 'multiple' in def,
    })),
    modes: MODES,
    migrations: MIGRATIONS,
    notations: NOTATIONS,
    shells: SHELLS,
  };
}

/** The help text: every command and option, printed by `--help` and after a usage error. */
export const HELP: string = `Usage: figatellultimate <command> [options]

Commands:
  build    Analyze the content and write the generated modules (.figatellultimate/)
  check    Analyze the content without writing anything
  inspect  Print the project's map from its config, without reading the content: locales, collections with the
           shape of their paths and URLs, taxonomies with their terms
  watch    Build, then rebuild on every content or config change
  dev      -- <command>: watch, and start the command (e.g. next dev) once the content is built; Ctrl+C stops
           both, and dev exits when the command does, with its exit code
  search   Index the built site with Pagefind, one bundle per locale (after the framework's build)
  migrate  default-locale <locale> | notation <implicit|explicit>: print the plan; --write applies it
  add      [feature...] | locale <code>: add sections and bricks (blog, landing, search, llms, tailwind) or a
           locale to a project; without one, a menu of those missing
  completions <bash|zsh|fish|powershell>: print shell completion script

Options:
  -c, --config <path>   Config file (default: ${DEFAULT_CONFIG})
  -m, --mode <mode>     production (default for build and check) or development (default for watch, dev):
                        production excludes drafts and test content
      --site <path>     search: the built HTML (e.g. .next/server/app); repeated, a folder per route that
                        writes its own, each page read from the first holding it
      --out <path>      search: where to write the bundles (default: ${DEFAULT_SEARCH_OUT})
      --locale-folders  search: the build writes every locale in its own folder, the default one included
                        (e.g. next-intl's app/[locale]: /about is built as fr/about.html)
      --write           migrate: move the files, edit the config, write redirects.json (all or nothing)
      --no-unused       build, check: skip the scan of the app's unused messages (it compiles the app)
  -w, --workers <n>     build, check, watch, dev: the threads compiling the pages. By default, chosen from the cores
                        and the pages left to compile: none for a small site, or when the cache has the pages
      --no-workers      build, check, watch, dev: compile on the main thread only
      --json            build, check, inspect, search: print one JSON report, the errors of usage and configuration
                        included, instead of text
  -q, --quiet           Suppress progress, info, warnings, and summaries; print errors only
      --dry-run         add: list the files it would create and change, write nothing
  -h, --help            Show this help
  -v, --version         Show the version`;
