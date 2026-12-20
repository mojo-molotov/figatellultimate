/**
 * `npm create figatellultimate`: a new site from the user's answers, installed, with the steps to run it.
 *
 *     argv ──> parseCreateArgs ──> gather (flags, questions, defaults) ──> resolve (@figatellultimate/scaffold)
 *          ──> an empty folder? ──> applyPlan ──> install ──> next steps
 *
 * Key design decisions:
 *     - A thin command over `@figatellultimate/scaffold`: the engine plans and writes, the command asks, installs
 *       and says what next. `figatellultimate add` uses the same engine on an existing project.
 *     - A new folder or an empty one only: creating never overwrites a file.
 *     - No git repository and no first build: the project is the user's to version, and `dev` builds it.
 *     - The placeholder origin kept, the next steps say where to set the real one before publishing.
 *     - Exit codes as `figatellultimate`'s: 0 done, 1 a folder not empty, a conflict or a failed install, 2 a usage
 *       error or an invalid answer, 3 an unexpected failure.
 *
 * Invariants, checked by the test each one names:
 *     - The answers and the files, in process, with scripted prompts and a disposable folder (`main.test.ts`).
 *     - The surface, against the built binary in a real process (`surface.cli.test.ts`).
 */
import { lstatSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { relative, resolve as resolvePath } from 'node:path';
import type { Writable } from 'node:stream';

import { isCancel, isCI, isTTY, confirm, multiselect, select, text } from '@clack/prompts';
import {
  applyPlan,
  catalog,
  createNodeFiles,
  describeConflict,
  describeDiagnostic,
  PLACEHOLDER_ORIGIN,
  readVersions,
  resolve,
} from '@figatellultimate/scaffold';

import { HELP, parseCreateArgs } from './args.js';
import {
  detectPackageManager,
  isPackageManager,
  PNPM_SETTINGS,
  PNPM_SETTINGS_FILE,
  runCommand,
  runProcess,
  type PackageManager,
  type Runner,
} from './install.js';
import { fancyOutput, plainOutput, type Output } from './output.js';
import { CANCELLED, gather, SECTIONS, type Choice, type Prompts } from './questions.js';

/** Exit codes: 0 done, 1 not created or not installed, 2 usage or invalid answer, 3 unexpected failure. */
export const EXIT = { ok: 0, failed: 1, usage: 2, unexpected: 3 } as const;

/** Where the command reads and prints, and what tests inject. */
export interface CreateIo {
  readonly stdout: Writable;
  readonly cwd?: string | undefined;
  /** The environment, for the package manager's agent; default `process.env`. */
  readonly env?: Readonly<Record<string, string | undefined>> | undefined;
  /** The questions; default `@clack/prompts` in a terminal outside CI, none elsewhere. */
  readonly prompts?: Prompts | undefined;
  /** Runs the install; default a child process. */
  readonly run?: Runner | undefined;
  /** The packages' versions; default the table the scaffolder was built with. */
  readonly versions?: Readonly<Record<string, string>> | undefined;
}

/**
 * Runs `npm create figatellultimate`.
 *
 * @param argv - The arguments after the program's name.
 * @param io - Where to print, and the seams tests replace.
 * @returns The exit code.
 *
 * @example
 * process.exitCode = await main(['my-site', '--yes'], { stdout: process.stdout });
 */
export async function main(argv: readonly string[], io: CreateIo): Promise<number> {
  const terminal = isTTY(io.stdout) && !isCI();
  const out = terminal ? fancyOutput(io.stdout) : plainOutput(io.stdout);

  try {
    return await create(argv, io, out, io.prompts ?? (terminal ? clackPrompts(io.stdout) : undefined));
  } catch (error) {
    out.error(`Unexpected failure: ${error instanceof Error ? error.message : String(error)}`);

    return EXIT.unexpected;
  }
}

async function create(
  argv: readonly string[],
  io: CreateIo,
  out: Output,
  prompts: Prompts | undefined,
): Promise<number> {
  const parsed = parseCreateArgs(argv);

  if (parsed.kind === 'help') return print(io.stdout, HELP, EXIT.ok);

  if (parsed.kind === 'version') return print(io.stdout, version(), EXIT.ok);

  if (parsed.kind === 'usage-error') {
    const hint = parsed.suggestions.length === 0 ? '' : ` Did you mean ${parsed.suggestions.join(' or ')}?`;

    return print(io.stdout, `${parsed.message}${hint}\n\n${HELP}`, EXIT.usage);
  }

  const { args } = parsed;
  const cwd = io.cwd ?? process.cwd();
  const unknown = (args.sections ?? []).filter((section) => !SECTIONS.some(({ value }) => value === section));

  if (unknown.length > 0) {
    const known = SECTIONS.map(({ value }) => value).join(', ');

    return print(io.stdout, `Unknown section ${unknown.map((name) => `"${name}"`).join(', ')}: ${known}.`, EXIT.usage);
  }

  out.intro('Create a figatellultimate site');

  const gathered = await gather(args, prompts, cwd);

  if (gathered.kind === 'cancelled') {
    out.outro('Cancelled: nothing was written.');

    return EXIT.failed;
  }

  if (gathered.kind === 'missing') {
    const flags = gathered.flags.join(', ');

    return print(io.stdout, `Outside a terminal, give ${flags}, or --yes for the defaults.\n\n${HELP}`, EXIT.usage);
  }

  const plan = resolve(catalog, gathered.input, io.versions ?? readVersions());

  if (!plan.ok) {
    plan.errors.forEach((diagnostic) => {
      out.error(describeDiagnostic(diagnostic));
    });

    return EXIT.usage;
  }

  const target = resolvePath(cwd, gathered.directory);
  const shown = relative(cwd, target) || '.';

  if (!isEmptyOrMissing(target)) {
    out.error(`The folder ${shown} is not empty: choose another, or empty it first.`);

    return EXIT.failed;
  }

  const files = createNodeFiles(target);
  const applied = await applyPlan(plan.value, files);

  if (!applied.ok) {
    applied.errors.forEach((conflict) => {
      out.error(describeConflict(conflict));
    });

    return EXIT.failed;
  }

  const manager: PackageManager =
    args.packageManager !== undefined && isPackageManager(args.packageManager)
      ? args.packageManager
      : detectPackageManager((io.env ?? process.env)['npm_config_user_agent']);

  if (manager === 'pnpm') await files.write(PNPM_SETTINGS_FILE, PNPM_SETTINGS);

  const created = applied.value.created.length + (manager === 'pnpm' ? 1 : 0);

  out.info(`Created ${String(created)} files in ${shown}.`);

  const installed =
    args.install === false ? undefined : (await (io.run ?? runProcess)(manager, ['install'], target)) === 0;

  if (installed === false) out.error(`${manager} install failed: run it again in ${shown}.`);

  out.block('Next steps', [
    ...(shown === '.' ? [] : [`cd ${shown}`]),
    ...(installed === true ? [] : [`${manager} install`]),
    runCommand(manager, 'dev'),
  ]);

  if (plan.value.selection.origin === PLACEHOLDER_ORIGIN) {
    out.info(
      `The site's address is a placeholder (${PLACEHOLDER_ORIGIN}): set yours in site-origin.ts before publishing.`,
    );
  }

  out.outro('Done.');

  return installed === false ? EXIT.failed : EXIT.ok;
}

function print(stdout: Writable, text: string, code: number): number {
  stdout.write(`${text}\n`);

  return code;
}

function version(): string {
  const manifest: unknown = createRequire(import.meta.url)('../package.json');

  return typeof manifest === 'object' &&
    manifest !== null &&
    'version' in manifest &&
    typeof manifest.version === 'string'
    ? manifest.version
    : 'unknown';
}

function isEmptyOrMissing(folder: string): boolean {
  try {
    return readdirSync(folder).length === 0;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      try {
        lstatSync(folder);

        // Exists as a dangling symlink.
        return false;
      } catch (statError) {
        return statError instanceof Error && 'code' in statError && statError.code === 'ENOENT';
      }
    }

    return false;
  }
}

/** The questions through `@clack/prompts`, a cancellation as `CANCELLED`. */
function clackPrompts(output: Writable): Prompts {
  // The choices as clack's own options, their values strings; a value answered is found back among the choices.
  const options = (choices: readonly Choice<string>[]): { value: string; label: string; hint?: string }[] =>
    choices.map(({ value, label, hint }) => (hint === undefined ? { value, label } : { value, label, hint }));

  const among = <V extends string>(choices: readonly Choice<V>[], value: unknown): V | typeof CANCELLED =>
    choices.find((choice) => choice.value === value)?.value ?? CANCELLED;

  return {
    text: async ({ message, placeholder, defaultValue, validate }) => {
      const value = await text({
        message,
        output,
        ...(placeholder === undefined ? {} : { placeholder }),
        ...(defaultValue === undefined ? {} : { defaultValue }),
        ...(validate === undefined ? {} : { validate: (input: string | undefined) => validate(input ?? '') }),
      });

      return typeof value === 'string' ? value : CANCELLED;
    },
    select: async ({ message, options: choices, initialValue }) => {
      const value = await select<string>({
        message,
        output,
        options: options(choices),
        ...(initialValue === undefined ? {} : { initialValue }),
      });

      return among(choices, value);
    },
    multiselect: async ({ message, options: choices, initialValues }) => {
      const values = await multiselect<string>({
        message,
        output,
        options: options(choices),
        initialValues: [...initialValues],
        required: false,
      });

      if (isCancel(values)) return CANCELLED;

      return choices.filter((choice) => values.includes(choice.value)).map((choice) => choice.value);
    },
    confirm: async ({ message, initialValue }) => {
      const value = await confirm({ message, initialValue, output });

      return typeof value === 'boolean' ? value : CANCELLED;
    },
  };
}
