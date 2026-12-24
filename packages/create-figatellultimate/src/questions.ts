/**
 * The questions of `npm create figatellultimate`: the answers the flags left out, asked in a terminal or taken from
 * the defaults, gathered into the choice the scaffolder checks.
 *
 *     flags ──> essentials: folder, sections, locales, default locale ──┐ asked when left out, in a terminal
 *          └──> customize the rest? origin, theme, palette, bricks,     ─┴─> SelectionInput
 *               notation (the defaults otherwise)
 *
 * Key design decisions:
 *     - The essentials are always asked when left out; the rest behind one question, "Customize the rest?", whose
 *       answer no keeps the defaults: a person wanting a site now answers four questions.
 *     - The defaults are the example site's: every section and brick, French then English, the centered layout, the
 *       placeholder origin, the implicit notation.
 *     - Outside a terminal nothing is asked: an essential left out without `--yes` is a usage error naming its
 *       flag, so a script never hangs on a question nobody sees.
 *     - A typed answer is refused at its question, never after the last one: a refusal at the end loses them all.
 *     - `~` is read as the home folder in the answer: no shell expands it there, as it does an argument.
 *     - The prompts are a port (`Prompts`, `@clack/prompts` in the command line), so the questions are tested with
 *       scripted answers.
 *
 * Invariants, checked by `questions.test.ts`:
 *     - A flag is never asked again, and `--yes` takes every default.
 *     - Outside a terminal, the missing flags are named; a cancelled question stops the run.
 *     - A folder that is taken, a wrong locale and a wrong address are asked again.
 */
import { homedir } from 'node:os';
import { resolve } from 'node:path';

import { isLocaleCode } from '@figatellultimate/core';
import {
  catalog,
  describeDiagnostic,
  OWN_PALETTE,
  PALETTES,
  readSelection,
  THEMES,
  type SelectionInput,
} from '@figatellultimate/scaffold';

import type { CreateArgs } from './args.js';
import { DEFAULT_DIRECTORY, packageNameOf, takenFolder } from './folder.js';

/** A choice offered by a question. */
export interface Choice<V extends string> {
  readonly value: V;
  readonly label: string;
  readonly hint?: string | undefined;
}

/** The questions the command asks, answered or cancelled (`CANCELLED`): `@clack/prompts`, or a test's script. */
export interface Prompts {
  text(options: {
    readonly message: string;
    readonly placeholder?: string | undefined;
    readonly defaultValue?: string | undefined;
    readonly validate?: ((value: string) => string | undefined) | undefined;
  }): Promise<string | typeof CANCELLED>;
  select<V extends string>(options: {
    readonly message: string;
    readonly options: readonly Choice<V>[];
    readonly initialValue?: V | undefined;
  }): Promise<V | typeof CANCELLED>;
  multiselect<V extends string>(options: {
    readonly message: string;
    readonly options: readonly Choice<V>[];
    readonly initialValues: readonly V[];
  }): Promise<readonly V[] | typeof CANCELLED>;
  confirm(options: { readonly message: string; readonly initialValue: boolean }): Promise<boolean | typeof CANCELLED>;
}

/** A question the user cancelled (Ctrl+C, Escape). */
export const CANCELLED: unique symbol = Symbol('cancelled');

/** The sections offered besides the pages, always there. */
export const SECTIONS: readonly Choice<'blog' | 'landing'>[] = [
  { value: 'blog', label: 'Blog', hint: 'dated posts, tags, authors, an RSS feed' },
  { value: 'landing', label: 'Landing pages', hint: 'campaign pages at flat URLs, out of search engines' },
];

/** The bricks offered besides the sections. */
const ADDONS: readonly Choice<'tailwind' | 'search' | 'llms'>[] = [
  { value: 'search', label: 'Local search', hint: 'Pagefind, built after the site' },
  { value: 'llms', label: 'llms.txt', hint: 'and each page as Markdown' },
  { value: 'tailwind', label: 'Tailwind CSS v4', hint: 'utilities on the design tokens' },
];

const DEFAULT_LOCALES = ['fr', 'en'];

/** The answers gathered: the choice for the scaffolder and the folder; or why there are none. */
export type Gathered =
  | { readonly kind: 'answers'; readonly directory: string; readonly input: SelectionInput }
  | { readonly kind: 'missing'; readonly flags: readonly string[] }
  | { readonly kind: 'cancelled' };

/**
 * Gathers the answers: the flags', then the questions' in a terminal, then the defaults.
 *
 * @param args - The flags given.
 * @param prompts - The prompts, in a terminal; `undefined` elsewhere.
 * @param cwd - The working folder, whose name a project created in `.` takes.
 * @returns The answers, the flags missing outside a terminal, or a cancellation.
 *
 * @example
 * await gather({ directory: 'my-site', yes: true }, undefined, process.cwd());
 * // { kind: 'answers', directory: 'my-site', input: { name: 'my-site', features: ['pages', 'blog', …], … } }
 */
export async function gather(args: CreateArgs, prompts: Prompts | undefined, cwd: string): Promise<Gathered> {
  const ask = args.yes ? undefined : prompts;

  if (ask === undefined && !args.yes) {
    const missing = [
      ...(args.directory === undefined ? ['[folder]'] : []),
      ...(args.sections === undefined ? ['--sections'] : []),
      ...(args.locales === undefined ? ['--locales'] : []),
    ];

    if (missing.length > 0) return { kind: 'missing', flags: missing };
  }

  const directory = args.directory ?? (await askDirectory(ask, cwd));

  if (directory === CANCELLED) return { kind: 'cancelled' };

  const sections = args.sections ?? (await askSections(ask));

  if (sections === CANCELLED) return { kind: 'cancelled' };

  const locales = args.locales ?? (await askLocales(ask));

  if (locales === CANCELLED) return { kind: 'cancelled' };

  const defaultLocale = args.defaultLocale ?? (await askDefaultLocale(ask, locales));

  if (defaultLocale === CANCELLED) return { kind: 'cancelled' };

  const rest = await customize(args, ask);

  if (rest === CANCELLED) return { kind: 'cancelled' };

  const bricks = ADDONS.map(({ value }) => value).filter((brick) => rest.bricks.includes(brick));

  return {
    kind: 'answers',
    directory,
    input: {
      name: packageNameOf(resolve(cwd, directory)),
      features: ['pages', ...sections, ...bricks],
      locales,
      defaultLocale,
      origin: rest.origin,
      theme: rest.theme,
      palette: rest.palette,
      notation: rest.notation,
    },
  };
}

async function askDirectory(ask: Prompts | undefined, cwd: string): Promise<string | typeof CANCELLED> {
  if (ask === undefined) return DEFAULT_DIRECTORY;

  const answer = await ask.text({
    message: 'Where should the site be created?',
    placeholder: DEFAULT_DIRECTORY,
    defaultValue: DEFAULT_DIRECTORY,
    validate: (value) => takenFolder(cwd, folderOf(value)),
  });

  return answer === CANCELLED ? CANCELLED : folderOf(answer);
}

/** An answer, or the default its question shows when it only holds blanks. */
const orShown = (answer: string, shown: string): string => (answer.trim() === '' ? shown : answer.trim());

/** The folder an answer names: its blanks around dropped, `~` as the home folder. */
function folderOf(answer: string): string {
  return orShown(answer, DEFAULT_DIRECTORY).replace(/^~(?=$|[\\/])/, homedir());
}

/** Why an address is refused, as the scaffolder would say it at the end; none is the placeholder. */
function wrongOrigin(origin: string): string | undefined {
  if (origin === '') return undefined;

  const read = readSelection(catalog, { name: DEFAULT_DIRECTORY, features: ['pages'], locales: ['en'], origin });

  return read.ok ? undefined : describeDiagnostic(read.errors[0]);
}

async function askSections(ask: Prompts | undefined): Promise<readonly string[] | typeof CANCELLED> {
  const all = SECTIONS.map(({ value }) => value);

  if (ask === undefined) return all;

  return ask.multiselect({
    message: 'Which sections, besides the pages?',
    options: SECTIONS,
    initialValues: all,
  });
}

async function askLocales(ask: Prompts | undefined): Promise<readonly string[] | typeof CANCELLED> {
  if (ask === undefined) return DEFAULT_LOCALES;

  const answer = await ask.text({
    message: 'Which locales? (comma-separated codes)',
    placeholder: DEFAULT_LOCALES.join(', '),
    defaultValue: DEFAULT_LOCALES.join(', '),
    validate: (value) => {
      const wrong = codes(value).find((code) => !isLocaleCode(code));

      if (wrong !== undefined) return `"${wrong}" is not a locale code: lowercase, e.g. fr, en or pt-br.`;

      return codes(value).length === 0 ? 'At least one locale.' : undefined;
    },
  });

  return answer === CANCELLED ? CANCELLED : codes(answer);
}

function codes(value: string): string[] {
  return orShown(value, DEFAULT_LOCALES.join(', '))
    .split(',')
    .map((code) => code.trim())
    .filter((code) => code !== '');
}

async function askDefaultLocale(
  ask: Prompts | undefined,
  locales: readonly string[],
): Promise<string | undefined | typeof CANCELLED> {
  const unique = [...new Set(locales)];

  if (ask === undefined || unique.length < 2) return undefined;

  return ask.select({
    message: 'Which locale is served at the root?',
    options: unique.map((locale) => ({ value: locale, label: locale })),
    initialValue: unique[0],
  });
}

/** What "Customize the rest?" covers, each from its flag, its answer or its default. */
interface Rest {
  readonly origin: string | undefined;
  readonly theme: string | undefined;
  readonly palette: string | undefined;
  readonly notation: string | undefined;
  readonly bricks: readonly string[];
}

async function customize(args: CreateArgs, ask: Prompts | undefined): Promise<Rest | typeof CANCELLED> {
  const given = ADDONS.flatMap(({ value }) => (args[value] === undefined ? [] : [value]));
  const chosen = ADDONS.flatMap(({ value }) => (args[value] === true ? [value] : []));

  const defaults: Rest = {
    origin: args.origin,
    theme: args.theme,
    palette: args.palette,
    notation: args.notation,
    bricks: [...chosen, ...ADDONS.flatMap(({ value }) => (given.includes(value) ? [] : [value]))],
  };

  const open =
    args.origin === undefined ||
    args.theme === undefined ||
    args.palette === undefined ||
    args.notation === undefined ||
    given.length < ADDONS.length;

  if (ask === undefined || !open) return defaults;

  const wanted = await ask.confirm({ message: 'Customize the rest? (address, layout, bricks…)', initialValue: false });

  if (wanted === CANCELLED) return CANCELLED;

  return wanted ? askRest(args, ask, given, chosen) : defaults;
}

async function askRest(
  args: CreateArgs,
  ask: Prompts,
  given: readonly string[],
  chosen: readonly string[],
): Promise<Rest | typeof CANCELLED> {
  const origin =
    args.origin ??
    (await ask.text({
      message: 'The site’s public address? (empty: a placeholder to change before publishing)',
      placeholder: 'https://example.com',
      defaultValue: '',
      validate: wrongOrigin,
    }));

  if (origin === CANCELLED) return CANCELLED;

  const theme =
    args.theme ??
    (await ask.select({
      message: 'Which layout should the site use by default?',
      options: THEMES.map((value) => ({ value, label: value })),
      initialValue: THEMES[0],
    }));

  if (theme === CANCELLED) return CANCELLED;

  const palette =
    args.palette ??
    (await ask.select({
      message: 'Which color palette should the site use by default?',
      options: PALETTES.map((value) => ({ value, label: value })),
      initialValue: Object.hasOwn(OWN_PALETTE, theme) ? OWN_PALETTE[theme] : undefined,
    }));

  if (palette === CANCELLED) return CANCELLED;

  const open = ADDONS.filter(({ value }) => !given.includes(value));

  const bricks =
    open.length === 0
      ? []
      : await ask.multiselect({
          message: 'Which bricks?',
          options: open,
          initialValues: open.map(({ value }) => value),
        });

  if (bricks === CANCELLED) return CANCELLED;

  const notation =
    args.notation ??
    (await ask.select({
      message: 'Where does the default locale’s content live?',
      options: [
        { value: 'implicit', label: 'At the root of each collection', hint: 'content/pages/index.mdx' },
        { value: 'explicit', label: 'In its own folder, as the others', hint: 'content/pages/fr/index.mdx' },
      ],
      initialValue: 'implicit',
    }));

  if (notation === CANCELLED) return CANCELLED;

  return { origin: origin === '' ? undefined : origin, theme, palette, notation, bricks: [...chosen, ...bricks] };
}
