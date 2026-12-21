/**
 * The arguments of `npm create figatellultimate`: a flag per question, so a script answers what a person would.
 *
 *     argv ──> parseArgs ──> help | version | usage error (with suggestions) | the answers given
 *
 * Key design decisions:
 *     - One flag per question (`--sections`, `--locales`, `--theme`…), and `--yes` for the defaults of every question
 *       left: the same project from a prompt, a flag or a default.
 *     - The bricks a user turns on or off are booleans with their negation (`--no-search`), lists are
 *       comma-separated (`--locales fr,en`).
 *     - Parsing checks the shape only; what the values mean (a locale code, a theme) is the selection's to check
 *       (`readSelection` of `@figatellultimate/scaffold`), so a prompt and a flag are checked alike.
 *
 * Invariants, checked by `args.test.ts`:
 *     - Every combination of arguments gives answers, the help, the version or a usage error with suggestions, never a
 *       throw.
 */
import { parseArgs } from 'node:util';

import { suggest } from '@figatellultimate/core';

import { isPackageManager, PACKAGE_MANAGERS } from './install.js';

/** What the user answered on the command line; a question left out is `undefined`. */
export interface CreateArgs {
  readonly directory?: string | undefined;
  readonly sections?: readonly string[] | undefined;
  readonly locales?: readonly string[] | undefined;
  readonly defaultLocale?: string | undefined;
  readonly origin?: string | undefined;
  readonly theme?: string | undefined;
  readonly palette?: string | undefined;
  readonly notation?: string | undefined;
  readonly tailwind?: boolean | undefined;
  readonly search?: boolean | undefined;
  readonly llms?: boolean | undefined;
  readonly install?: boolean | undefined;
  readonly packageManager?: string | undefined;
  /** Takes the default of every question left. */
  readonly yes: boolean;
}

/** What the arguments ask for. */
export type ParsedCreateArgs =
  | { readonly kind: 'create'; readonly args: CreateArgs }
  | { readonly kind: 'help' }
  | { readonly kind: 'version' }
  | { readonly kind: 'usage-error'; readonly message: string; readonly suggestions: readonly string[] };

const OPTIONS = {
  sections: { type: 'string' },
  locales: { type: 'string' },
  'default-locale': { type: 'string' },
  origin: { type: 'string' },
  theme: { type: 'string' },
  palette: { type: 'string' },
  notation: { type: 'string' },
  tailwind: { type: 'boolean' },
  search: { type: 'boolean' },
  llms: { type: 'boolean' },
  install: { type: 'boolean' },
  'package-manager': { type: 'string' },
  yes: { type: 'boolean', short: 'y' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
} as const;

/**
 * Parses the arguments of `npm create figatellultimate`.
 *
 * @param argv - The arguments after the program's name.
 * @returns The answers given, the help, the version, or a usage error with suggestions.
 *
 * @example
 * parseCreateArgs(['my-site', '--locales', 'fr,en', '--no-search']);
 * // { kind: 'create', args: { directory: 'my-site', locales: ['fr', 'en'], search: false, yes: false } }
 */
export function parseCreateArgs(argv: readonly string[]): ParsedCreateArgs {
  let parsed: ReturnType<
    typeof parseArgs<{ options: typeof OPTIONS; allowPositionals: true; allowNegative: true; strict: true }>
  >;

  try {
    parsed = parseArgs({
      args: [...argv],
      options: OPTIONS,
      allowPositionals: true,
      allowNegative: true,
      strict: true,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const option = /'(-{1,2}[^' ]+)/.exec(message)?.[1];
    const names = Object.keys(OPTIONS).map((name) => `--${name}`);

    const flag = option?.replace(/=.*$/, '');

    return {
      kind: 'usage-error',
      message: option === undefined ? message : `Unknown or malformed option ${option}.`,
      suggestions: flag === undefined || names.includes(flag) ? [] : suggest(flag, names),
    };
  }

  const { values, positionals } = parsed;

  if (values.help === true) return { kind: 'help' };

  if (values.version === true) return { kind: 'version' };

  const [directory, ...extra] = positionals;

  if (extra.length > 0) return usageError(`Unexpected argument "${extra.join(' ')}": one folder at most.`);

  const manager = values['package-manager'];

  if (manager !== undefined && !isPackageManager(manager)) {
    return usageError(`Unknown package manager "${manager}".`, suggest(manager, PACKAGE_MANAGERS));
  }

  return {
    kind: 'create',
    args: {
      directory: directory?.trim() === '' ? undefined : directory,
      sections: list(values.sections),
      locales: list(values.locales),
      defaultLocale: values['default-locale'],
      origin: values.origin,
      theme: values.theme,
      palette: values.palette,
      notation: values.notation,
      tailwind: values.tailwind,
      search: values.search,
      llms: values.llms,
      install: values.install,
      packageManager: manager,
      yes: values.yes === true,
    },
  };
}

function usageError(message: string, suggestions: readonly string[] = []): ParsedCreateArgs {
  return { kind: 'usage-error', message, suggestions };
}

/** A comma-separated list, its blanks dropped; `undefined` when the flag was not given. */
function list(value: string | undefined): readonly string[] | undefined {
  return value
    ?.split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

/** The help, printed by `--help` and after a usage error. */
export const HELP: string = `Usage: npm create figatellultimate [folder] [options]

Creates a figatellultimate site (Next.js 16, MDX content, i18n) in a new folder. In a terminal, a question is asked
for each option left out; elsewhere, give the options or --yes.

Options:
      --sections <list>        Sections besides the pages: blog, landing (default: both)
      --locales <list>         Locale codes, e.g. fr,en (default: fr,en)
      --default-locale <code>  The locale served at the root (default: the first)
      --origin <url>           The site's public address (default: a placeholder to change before publishing)
      --theme <name>           centered or full (default: centered)
      --palette <name>         maquis, calanque or scandola (default: the layout's own)
      --notation <name>        implicit: the default locale's content at the root of each collection;
                               explicit: in its own folder (default: implicit)
      --[no-]tailwind          Tailwind CSS v4 on the design tokens (default: on)
      --[no-]search            Local search with Pagefind (default: on)
      --[no-]llms              llms.txt and each page as Markdown (default: on)
      --[no-]install           Install the packages (default: on)
      --package-manager <pm>   npm, pnpm, yarn or bun (default: the one running this command)
  -y, --yes                    Take the default of every question left
  -h, --help                   Show this help
  -v, --version                Show the version`;
