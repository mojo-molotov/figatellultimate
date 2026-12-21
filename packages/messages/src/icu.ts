/**
 * One ICU message: its syntax, its arguments and their types, and its plurals against a locale's categories
 * (`Intl.PluralRules`). The parser is a build-time dependency only: it never reaches a runtime package.
 */
import { parse, TYPE, type MessageFormatElement } from '@formatjs/icu-messageformat-parser';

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
 * @returns Its arguments and their types (a number or a date seen anywhere wins over a plain argument), the plurals
 *   lacking `other`, and the plural categories the locale uses that a plural lacks; or the syntax problem and its
 *   offset. Rich-text tags are rejected (escape `<` as `'<'` for literal angle brackets).
 *
 * @example
 * analyzeIcu('{count, plural, one {# post} other {# posts}}', 'en');
 * // { ok: true, args: { count: { kind: 'number' } }, missingOther: [], missingCategories: [] }
 */
export function analyzeIcu(message: string, locale: string): IcuAnalysis {
  let elements: MessageFormatElement[];

  try {
    elements = parse(message, { requiresOtherClause: false, captureLocation: true });
  } catch (error) {
    return { ok: false, ...syntaxProblem(error) };
  }

  const args = new Map<string, ArgumentType>();
  const missingOther = new Set<string>();
  const missingCategoriesByArg = new Map<string, Set<string>>();
  let unsupportedTag: { problem: string; offset: number } | undefined;

  // A plain argument is the weakest type: a number or a date seen elsewhere in the message wins.
  // Repeated select clauses union their options and openness so later clauses never lose valid values.
  const add = (name: string, type: ArgumentType): void => {
    const known = args.get(name);

    if (known === undefined || (known.kind === 'text' && type.kind !== 'text')) {
      args.set(name, type);
    } else if (known.kind === 'select' && type.kind === 'select') {
      args.set(name, {
        kind: 'select',
        options: [...new Set([...known.options, ...type.options])],
        open: known.open || type.open,
      });
    }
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

  return {
    ok: true,
    args: Object.fromEntries(args),
    missingOther: [...missingOther],
    missingCategories,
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
