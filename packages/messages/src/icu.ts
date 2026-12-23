/**
 * One ICU message: its syntax, its arguments and their types, and its plurals against a locale's categories
 * (`Intl.PluralRules`). The parser is a build-time dependency only: it never reaches a runtime package.
 *
 * An argument used several times takes the one type whose values every use accepts, whatever their order:
 *
 *     plain  + number  ──> number        plain  + select ──> select
 *     date   + number  ──> number: the date's milliseconds, a `Date` being no number to a type
 *     number + select  ──> number; without `other`, the numbers among the select's options, and none is a conflict
 *     date   + plain or select ──> number, doubtful: the milliseconds are shown as they are
 *
 * A conflict stops the build: the page would fail whatever it is given. A doubt is a warning: the page never fails,
 * and the two uses may be in branches that never show together. The same rule tells whether two locales agree
 * (`sharedType`), a text aside, which agrees with a text alone.
 */
import { parse, TYPE, type MessageFormatElement } from '@formatjs/icu-messageformat-parser';

import type { ArgumentConflict } from './diagnostics.js';
import type { ArgumentType } from './model.js';

/** One ICU message, analyzed for a locale. */
export type IcuAnalysis =
  | { readonly ok: false; readonly problem: string; readonly offset: number }
  | {
      readonly ok: true;
      /** Arguments in order of first appearance. */
      readonly args: Readonly<Record<string, ArgumentType>>;
      /** Plural arguments without an `other` clause. */
      readonly missingOther: readonly string[];
      /** Plural categories the locale uses that a plural lacks (exact `=n` selectors aside, `other` aside). */
      readonly missingCategories: readonly { readonly argument: string; readonly categories: readonly string[] }[];
      /** Arguments used in ways no value fits, left out of `args`. */
      readonly conflicts: readonly ArgumentConflict[];
      /** Arguments whose only common type is a number that means nothing in one of their uses, kept in `args`. */
      readonly doubts: readonly ArgumentConflict[];
    };

const TEXT: ArgumentType = { kind: 'text' };
const NUMBER: ArgumentType = { kind: 'number' };
const DATE: ArgumentType = { kind: 'date' };

/** The parser reports errors as `SyntaxError`s carrying the error kind as message and a location. */
function syntaxProblem(error: unknown): { problem: string; offset: number } {
  const problem = error instanceof Error ? error.message : String(error);
  const location: unknown = typeof error === 'object' && error !== null ? Reflect.get(error, 'location') : undefined;
  const start: unknown = typeof location === 'object' && location !== null ? Reflect.get(location, 'start') : undefined;
  const offset: unknown = typeof start === 'object' && start !== null ? Reflect.get(start, 'offset') : undefined;

  return { problem, offset: typeof offset === 'number' ? offset : 0 };
}

/** The numbers among a choice's options, written as a number is printed. */
const numbersOf = (options: readonly string[]): readonly number[] =>
  options.flatMap((option) => (String(Number(option)) === option ? [Number(option)] : []));

/** What the uses of an argument have in common. */
interface CommonType {
  /** The type every use accepts, whatever their order; `undefined` when there is none. */
  readonly type: ArgumentType | undefined;
  /** Whether that type fits without meaning anything: the milliseconds of a date, shown as they are. */
  readonly doubtful: boolean;
}

function commonTypeOf(uses: readonly ArgumentType[]): CommonType {
  const kinds = new Set(uses.map(({ kind }) => kind));
  const selects = uses.filter((use) => use.kind === 'select');

  if (kinds.has('date') && kinds.size === 1) return { type: DATE, doubtful: false };

  if (!kinds.has('date') && !kinds.has('number')) {
    const type: ArgumentType = {
      kind: 'select',
      options: [...new Set(selects.flatMap(({ options }) => options))],
      open: selects.some(({ open }) => open),
    };

    return { type: selects.length === 0 ? TEXT : type, doubtful: false };
  }

  // A number is all that is left. A choice without `other` takes those of its options alone.
  const limits = uses.flatMap((use) => {
    if (use.kind === 'select') return use.open ? [] : [numbersOf(use.options)];

    return use.kind === 'number' && use.values !== undefined ? [use.values] : [];
  });

  const [first, ...others] = limits;
  const values = first?.filter((value) => others.every((limit) => limit.includes(value)));
  const doubtful = kinds.has('date') && (kinds.has('text') || kinds.has('select'));

  if (values === undefined) return { type: NUMBER, doubtful };

  return { type: values.length === 0 ? undefined : { kind: 'number', values }, doubtful };
}

/**
 * The type that fits an argument in two locales' messages: a date in one that is also a number in the other is a
 * number in both.
 *
 * @param one - The argument's type in a message.
 * @param other - Its type in the same message of another locale.
 * @returns The type both accept, or `undefined` when they do not use it alike: a text where the other counts.
 */
export function sharedType(one: ArgumentType, other: ArgumentType): ArgumentType | undefined {
  if (one.kind === other.kind && one.kind !== 'number') return one;

  if (one.kind === 'text' || other.kind === 'text') return undefined;

  const { type, doubtful } = commonTypeOf([one, other]);

  return doubtful ? undefined : type;
}

const pluralCategoriesCache = new Map<string, readonly string[]>();

/** Plural categories of a locale, per plural type, as `Intl.PluralRules` gives them (other aside). */
function categoriesOf(locale: string, type: Intl.PluralRulesOptions['type']): readonly string[] {
  const key = `${locale}\u0000${type ?? 'cardinal'}`;
  const cached = pluralCategoriesCache.get(key);

  if (cached !== undefined) return cached;

  let categories: readonly string[];

  try {
    categories = new Intl.PluralRules(locale, { type }).resolvedOptions().pluralCategories.filter((c) => c !== 'other');
  } catch {
    categories = [];
  }

  pluralCategoriesCache.set(key, categories);

  return categories;
}

/**
 * Parses and analyzes one ICU message for a locale.
 *
 * @param message - The message text.
 * @param locale - Its locale, for the plural categories it uses.
 * @returns Its arguments and their types, the arguments no value fits, the plurals lacking `other`, and the plural
 *   categories the locale uses that a plural lacks; or the syntax problem and its offset. Rich-text tags are rejected (escape `<` as `'<'` for literal angle brackets).
 *
 * @example
 * analyzeIcu('{count, plural, one {# post} other {# posts}}', 'en');
 * // { ok: true, args: { count: { kind: 'number' } }, missingOther: [], missingCategories: [], conflicts: [], doubts: [] }
 */
export function analyzeIcu(message: string, locale: string): IcuAnalysis {
  let elements: MessageFormatElement[];

  try {
    elements = parse(message, { requiresOtherClause: false, captureLocation: true });
  } catch (error) {
    return { ok: false, ...syntaxProblem(error) };
  }

  const uses = new Map<string, ArgumentType[]>();
  const missingOther = new Set<string>();
  const missingCategoriesByArg = new Map<string, Set<string>>();
  let unsupportedTag: { problem: string; offset: number } | undefined;

  const add = (name: string, type: ArgumentType): void => {
    const known = uses.get(name);

    if (known === undefined) uses.set(name, [type]);
    else known.push(type);
  };

  const walk = (list: readonly MessageFormatElement[]): void => {
    for (const element of list) {
      switch (element.type) {
        case TYPE.argument:
          add(element.value, TEXT);
          break;
        case TYPE.number:
          add(element.value, NUMBER);
          break;
        case TYPE.date:
        case TYPE.time:
          add(element.value, DATE);
          break;
        case TYPE.select: {
          const options = Object.keys(element.options);

          add(element.value, {
            kind: 'select',
            options: options.filter((option) => option !== 'other'),
            open: options.includes('other'),
          });

          for (const option of Object.values(element.options)) walk(option.value);

          break;
        }
        case TYPE.plural: {
          add(element.value, NUMBER);
          const selectors = Object.keys(element.options);

          if (!selectors.includes('other')) missingOther.add(element.value);

          const lacking = categoriesOf(locale, element.pluralType).filter((c) => !selectors.includes(c));

          if (lacking.length > 0) {
            const existing = missingCategoriesByArg.get(element.value) ?? new Set<string>();

            for (const category of lacking) existing.add(category);

            missingCategoriesByArg.set(element.value, existing);
          }

          for (const option of Object.values(element.options)) walk(option.value);

          break;
        }
        case TYPE.tag:
          unsupportedTag ??= { problem: 'UNSUPPORTED_TAG', offset: element.location?.start.offset ?? 0 };
          break;
        case TYPE.literal:
        case TYPE.pound:
          break;
      }
    }
  };

  walk(elements);

  if (unsupportedTag !== undefined) return { ok: false, ...unsupportedTag };

  const missingCategories = [...missingCategoriesByArg.entries()].map(([argument, categories]) => ({
    argument,
    categories: [...categories],
  }));

  const args: [string, ArgumentType][] = [];
  const conflicts: ArgumentConflict[] = [];
  const doubts: ArgumentConflict[] = [];

  for (const [argument, types] of uses) {
    const { type, doubtful } = commonTypeOf(types);
    const found = { argument, kinds: [...new Set(types.map(({ kind }) => kind))] };

    if (type === undefined) {
      conflicts.push(found);
      continue;
    }

    args.push([argument, type]);

    if (doubtful) doubts.push(found);
  }

  return {
    ok: true,
    args: Object.fromEntries(args),
    missingOther: [...missingOther],
    missingCategories,
    conflicts,
    doubts,
  };
}

/**
 * `name: kind` lines, sorted: what two locales must share for the same message.
 *
 * @param args - A message's arguments and their kinds.
 * @returns One `name: kind` line per argument, sorted.
 */
export const signature = (args: Readonly<Record<string, ArgumentType>>): string[] =>
  Object.entries(args)
    .map(([name, type]) => `${name}: ${type.kind === 'number' ? (type.values?.join(' or ') ?? 'number') : type.kind}`)
    .sort();
