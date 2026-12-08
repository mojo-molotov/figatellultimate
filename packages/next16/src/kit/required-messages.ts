/**
 * Required messages: each kit factory checks, by type, that the app's translator accepts every message key it reads,
 * so a missing message fails the app's typecheck instead of its render.
 *
 * Key design decisions:
 *     - The keys a translator accepts are read from its first parameter (`AcceptedKeys`): for next-intl's and
 *       use-intl's generic translators, its constraint, the keys of the app's messages.
 *     - A constraint `T extends SiteTranslator` alone does not catch a missing key: TypeScript relates a generic
 *       translator to the kit's overloads by instantiating it, without checking its constraint. Hence an explicit
 *       check, intersected with a factory's parameter.
 *     - A missing key shows as a required property `missingMessages` naming the keys, so the error tells which ones.
 *     - A translator accepting any `string` (a test's, an untyped app's) passes: nothing is known to be missing.
 *
 * Limitation: the static keys only; keys built from terms (`taxonomies.tags.<term>.label`) are checked by the
 * generated messages' own types, and compiled messages (`compileFor`) by their loader's.
 *
 * Invariant (`required-messages.test-d.ts`): a translator lacking one required key fails each factory's call; one
 * with every key, or a loose one, passes.
 */

/**
 * The message keys a translator accepts: its first parameter, with a generic translator's constraint.
 *
 * @example
 * type Keys = AcceptedKeys<typeof t>; // 'ui.skip' | 'ui.toc.title' | …
 */
export type AcceptedKeys<T> = T extends (key: infer Key, ...rest: never[]) => unknown ? Key : never;

/**
 * `unknown` when a translator accepts every key of `Needed`; otherwise a required `missingMessages` property naming
 * the missing keys, so the factory's call does not compile.
 *
 * @example
 * function factory<T>(options: Options<T> & RequiredMessages<T, 'ui.skip'>): void;
 */
export type RequiredMessages<T, Needed extends string> = [Exclude<Needed, AcceptedKeys<T>>] extends [never]
  ? unknown
  : { readonly missingMessages: Exclude<Needed, AcceptedKeys<T>> };
