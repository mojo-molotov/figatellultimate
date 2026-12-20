/**
 * `@figatellultimate/use-intl/format`: a precompiled message formatted in the browser, with values only the browser
 * knows (a count of results, a page number). It weighs a few hundred bytes (`icu-minify`'s formatter) and ships no ICU
 * parser, no use-intl runtime and no catalog of messages.
 *
 *     server: precompiled(messages, 'ui.found') ──> { key, message }
 *         ──props──> client: formatPrecompiled(it, locale, { count })
 *
 * Key design decisions:
 *     - Every other text reaches a client component as a plain string, formatted on the server; only messages
 *       whose values the browser decides travel precompiled (`./precompile`).
 *     - The message carries its key: its ICU arguments are typed by the generated messages, so a missing or a
 *       misspelled argument does not compile.
 *
 * Invariants, checked by `precompile.test.ts`, `precompile.test-d.ts`:
 *     - The same text as use-intl's own formatting, for every kind of ICU argument.
 *     - The arguments typed by the key.
 *
 * Limitation: no time zone of its own: a date shows in the browser's.
 */
import format, { type CompiledMessage } from 'icu-minify/format';

import type { ArgsOf, Precompiled, RegisteredTable } from './types.js';

const MAX_FORMATTER_CACHE = 256;

const cacheKey = (args: readonly unknown[]): string =>
  JSON.stringify(args, (_, value: unknown) => (value === undefined ? '__fig_undefined__' : value));

/** Built once per locale and options (bounded FIFO): the same message formats many times (every change of a filter). */
function memo<A extends unknown[], T>(make: (...args: A) => T): (...args: A) => T {
  const made = new Map<string, T>();

  return (...args) => {
    const key = cacheKey(args);
    let value = made.get(key);

    if (value === undefined) {
      value = make(...args);

      if (made.size >= MAX_FORMATTER_CACHE) {
        const oldest = made.keys().next().value;

        if (oldest !== undefined) made.delete(oldest);
      }

      made.set(key, value);
    }

    return value;
  };
}

const formatters = {
  getNumberFormat: memo((...args: ConstructorParameters<typeof Intl.NumberFormat>) => new Intl.NumberFormat(...args)),
  getDateTimeFormat: memo(
    (...args: ConstructorParameters<typeof Intl.DateTimeFormat>) => new Intl.DateTimeFormat(...args),
  ),
  getPluralRules: memo((...args: ConstructorParameters<typeof Intl.PluralRules>) => new Intl.PluralRules(...args)),
};

/**
 * ICU's built-in styles (`{day, date, long}`, `{n, number, percent}`), as `intl-messageformat` (use-intl's formatter)
 * defines them: the compiled message names them, the formatter needs their options.
 */
const FORMATS = {
  date: {
    short: { month: 'numeric', day: 'numeric', year: '2-digit' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
    full: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
  },
  time: {
    short: { hour: 'numeric', minute: 'numeric' },
    medium: { hour: 'numeric', minute: 'numeric', second: 'numeric' },
    long: { hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' },
    full: { hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' },
  },
  number: {
    integer: { maximumFractionDigits: 0 },
    percent: { style: 'percent' },
  },
} as const satisfies {
  readonly date: Readonly<Record<string, Intl.DateTimeFormatOptions>>;
  readonly time: Readonly<Record<string, Intl.DateTimeFormatOptions>>;
  readonly number: Readonly<Record<string, Intl.NumberFormatOptions>>;
};

/** The compiled node kinds of a date and a time argument (`icu-minify`'s `TYPE_DATE`, `TYPE_TIME`). */
const DATE_KINDS: readonly unknown[] = [5, 6];

/** The compiled node kinds whose third entry is an options map (`TYPE_SELECT`, `TYPE_PLURAL`, `TYPE_SELECTORDINAL`). */
const OPTION_KINDS: readonly unknown[] = [1, 2, 3];

const hydratedCache = new WeakMap<object, CompiledMessage>();

/** Deep-clones a compiled branch, giving every select/plural options map a `null` prototype. */
function cloneBranch(value: unknown): unknown {
  if (!Array.isArray(value)) return value;

  const kind: unknown = value[1];
  const options: unknown = value[2];

  if (
    typeof value[0] === 'string' &&
    OPTION_KINDS.includes(kind) &&
    typeof options === 'object' &&
    options !== null &&
    !Array.isArray(options)
  ) {
    const safe: Record<string, unknown> = {};

    Object.setPrototypeOf(safe, null);

    for (const [key, branch] of Object.entries(options)) safe[key] = cloneBranch(branch);

    return [value[0], kind, safe];
  }

  return value.map(cloneBranch);
}

/** Clones one top-level compiled node, stripping `Object.prototype` from select/plural option maps. */
function cloneNode(node: Exclude<CompiledMessage, string>[number]): Exclude<CompiledMessage, string>[number] {
  if (!Array.isArray(node)) return node;

  const [name, kind, options] = node;

  if (
    (kind === 1 || kind === 2 || kind === 3) &&
    typeof options === 'object' &&
    options !== null &&
    !Array.isArray(options)
  ) {
    const safe: Record<string, Exclude<CompiledMessage, string>[number]> = {};

    Object.setPrototypeOf(safe, null);

    for (const [key, branch] of Object.entries(options)) Reflect.set(safe, key, cloneBranch(branch));

    return [name, kind, safe];
  }

  return node;
}

/** Returns a cached copy of `message` whose select/plural option maps use a `null` prototype. */
function hydrateMessage(message: CompiledMessage): CompiledMessage {
  if (typeof message === 'string') return message;

  const cached = hydratedCache.get(message);

  if (cached !== undefined) return cached;

  const clone: CompiledMessage = message.map(cloneNode);

  hydratedCache.set(message, clone);

  return clone;
}

/** The arguments a message formats as a date or a time: named by its own nodes, at any depth. */
function datesOf(message: unknown, names = new Set<string>()): Set<string> {
  if (!Array.isArray(message)) {
    if (typeof message === 'object' && message !== null)
      for (const item of Object.values(message)) datesOf(item, names);

    return names;
  }

  const name: unknown = message[0];
  const kind: unknown = message[1];

  if (typeof name === 'string' && DATE_KINDS.includes(kind)) names.add(name);

  for (const item of message) datesOf(item, names);

  return names;
}

/**
 * The values as the formatter takes them: a date given as a timestamp (which the generated types allow, as
 * use-intl does) becomes a `Date`.
 */
function valuesFor(
  message: CompiledMessage,
  values: Readonly<Record<string, unknown>>,
): Record<string, string | number | boolean | Date> {
  const dates = datesOf(message);
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- null-prototype map avoids prototype lookups in icu-minify.
  const out = Object.create(null) as Record<string, string | number | boolean | Date>;

  for (const [name, value] of Object.entries(values)) {
    if (typeof value === 'number' && dates.has(name)) out[name] = new Date(value);
    else if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      value instanceof Date
    )
      out[name] = value;
  }

  return out;
}

/**
 * A precompiled message, formatted.
 *
 * @param message - The message, from `precompiled` on the server.
 * @param locale - The page's locale (plural rules, number and date formats).
 * @param args - Its ICU arguments, typed by its key; none for a message without any.
 * @returns The text.
 *
 * @example
 * formatPrecompiled(labels.found, locale, { count: results.length }); // "3 résultats"
 */
export function formatPrecompiled<K extends keyof RegisteredTable>(
  message: Precompiled<K>,
  locale: string,
  ...args: ArgsOf<K>
): string {
  const [values] = args;
  const safeMessage = hydrateMessage(message.message);

  const text = format(safeMessage, locale, valuesFor(safeMessage, values ?? {}), {
    formatters,
    formats: FORMATS,
  });

  return Array.isArray(text) ? text.join('') : text;
}

/**
 * Binds a locale to `formatPrecompiled`, returning a typed formatter `(message, ...args) => string` that can be
 * passed directly to label formatters such as `formatPaginationLabels` or `formatBlogListingLabels`.
 *
 * @param locale - The page's locale (plural rules, number and date formats).
 * @returns A locale-bound formatter preserving per-key ICU argument typing.
 *
 * @example
 * const fmt = createPrecompiledFormatter(locale);
 * formatPaginationLabels(labels, fmt);
 */
export function createPrecompiledFormatter(
  locale: string,
): <K extends keyof RegisteredTable>(message: Precompiled<K>, ...args: ArgsOf<K>) => string {
  return (message, ...args) => formatPrecompiled(message, locale, ...args);
}
