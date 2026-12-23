/**
 * One ICU message: its syntax, its arguments and their types, and its plurals against a locale's categories
 * (`Intl.PluralRules`). The parser is a build-time dependency only: it never reaches a runtime package.
 *
 * An argument used several times takes the one type whose values every use accepts, whatever their order:
 *
 *     plain  + number  ──> number        plain  + select ──> select
 *     number + select  ──> number, when the select has `other`: without it, a number may match no option
 *     date   + anything else ──> none: a plain `{day}` shows no `Date`, and a number or a select reads another value
 *
 * Without such a type, the argument is a conflict: the page would fail while its types say that it is right.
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

/** The type every use of an argument accepts, or `undefined` when there is none; the order of the uses changes nothing. */
function typeOfUses(uses: readonly ArgumentType[]): ArgumentType | undefined {
  const kinds = new Set(uses.map(({ kind }) => kind));

  // A date is given as a `Date` or as its number of milliseconds: the number alone also fits a number.
  if (kinds.has('date')) return kinds.size === 1 ? DATE : kinds.size === 2 && kinds.has('number') ? NUMBER : undefined;

  const selects = uses.filter((use) => use.kind === 'select');

  if (kinds.has('number')) return selects.every(({ open }) => open) ? NUMBER : undefined;

  return selects.length === 0
    ? TEXT
    : {
        kind: 'select',
        options: [...new Set(selects.flatMap(({ options }) => options))],
        open: selects.some(({ open }) => open),
      };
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
 * // { ok: true, args: { count: { kind: 'number' } }, missingOther: [], missingCategories: [], conflicts: [] }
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

  for (const [argument, types] of uses) {
    const type = typeOfUses(types);

    if (type === undefined) conflicts.push({ argument, kinds: [...new Set(types.map(({ kind }) => kind))] });
    else args.push([argument, type]);
  }

  return {
    ok: true,
    args: Object.fromEntries(args),
    missingOther: [...missingOther],
    missingCategories,
    conflicts,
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
    .map(([name, type]) => `${name}: ${type.kind}`)
    .sort();
