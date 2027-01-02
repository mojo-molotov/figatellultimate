/**
 * `@figatellultimate/use-intl/precompile` (server): messages precompiled, every ICU message parsed once at build time.
 *
 *     messages (validated) ──> precompileMessages ──┬─> next-intl's `format-only` runtime (`withPrecompiledMessages`)
 *                                                   └─> precompiled(tree, key) ──> a client component's props
 *
 * Key design decisions:
 *     - The compiler is next-intl's (`icu-minify`, a peer dependency: the app's and next-intl's must be one version,
 *       since next-intl's runtime reads what it compiled).
 *     - Plain data: the compiler builds its plural and select options without a prototype, which React does not pass
 *       from a server component to a client one; they get the plain object prototype, in place (each compiled
 *       message is a fresh value).
 *     - A message for the client carries its key (`Precompiled<K>`): `formatPrecompiled` types its arguments by it.
 *
 * Invariants, checked by `precompile.test.ts` and `precompile.test-d.ts`:
 *     - Every message is compiled to plain data, and the key's type reaches the client.
 *     - A key naming a group throws.
 *     - Each locale is loaded and compiled once, and again after a failure (`precompiledLoader`).
 */
import compile from 'icu-minify/compile';
import type { CompiledMessage } from 'icu-minify/format';
import type { AbstractIntlMessages } from 'use-intl/core';

import type { Precompiled, RegisteredTable } from './types.js';

export type { Precompiled } from './types.js';

/** A locale's messages, precompiled: each leaf a compiled message, as plain data. */
export type PrecompiledMessages = { readonly [key: string]: PrecompiledMessages | CompiledMessage };

/** Gives every object of a compiled message the plain object prototype, in place: plain data, as React passes it. */
function plain(value: unknown): void {
  if (typeof value !== 'object' || value === null) return;

  if (!Array.isArray(value) && Object.getPrototypeOf(value) === null) Object.setPrototypeOf(value, Object.prototype);

  for (const item of Object.values(value)) plain(item);
}

/** A message compiled, as plain data. */
function compiledOf(text: string): CompiledMessage {
  const message = compile(text);

  plain(message);

  return message;
}

/**
 * A locale's messages, every ICU message compiled.
 *
 * @param messages - Its messages, as figatellultimate validated them (`loadMessages(locale)`).
 * @returns The same tree, each message compiled, plain data.
 *
 * @example
 * const tree = precompileMessages(await loadMessages('fr'));
 */
export function precompileMessages(messages: AbstractIntlMessages): PrecompiledMessages {
  return Object.fromEntries(
    Object.entries(messages).map(([key, value]) => [
      key,
      typeof value === 'string' ? compiledOf(value) : precompileMessages(value),
    ]),
  );
}

const INVALID_MESSAGE_KEY_CODE = 'invalid-message-key';
const INVALID_MESSAGE_KEY_DOCS = `https://figatellultimate.vercel.app/en/docs/errors#${INVALID_MESSAGE_KEY_CODE}`;

/**
 * One precompiled message, for a client component to format with values only the browser knows.
 *
 * @param messages - The locale's precompiled messages.
 * @param key - The message's key, typed by the generated messages.
 * @returns The message with its key, plain data a server component passes to a client one.
 * @throws {Error} When the key names a group of messages, or nothing (the messages are not the generated ones).
 *
 * @example
 * <SearchStatus found={precompiled(tree, 'ui.search.found')} />
 */
export function precompiled<K extends Extract<keyof RegisteredTable, string>>(
  messages: PrecompiledMessages,
  key: K,
): Precompiled<K> {
  let node: PrecompiledMessages | CompiledMessage | undefined = messages;

  for (const part of key.split('.'))
    node = typeof node === 'object' && !Array.isArray(node) && Object.hasOwn(node, part) ? node[part] : undefined;

  if (typeof node !== 'string' && !Array.isArray(node)) {
    const error = new Error(
      `"${key}" is not a message. Pass a leaf key from the generated message schema. [${INVALID_MESSAGE_KEY_CODE}] (${INVALID_MESSAGE_KEY_DOCS})`,
    );

    Object.defineProperties(error, {
      code: { value: INVALID_MESSAGE_KEY_CODE, enumerable: true, configurable: false, writable: false },
      docsUrl: { value: INVALID_MESSAGE_KEY_DOCS, enumerable: true, configurable: false, writable: false },
    });

    throw error;
  }

  return { key, message: node };
}

/**
 * Binds `messages` to `precompiled`, returning a key-typed compiler `(key) => Precompiled<K>` that can be passed
 * directly to conventional label builders (`paginationLabelsFrom`, `blogListingLabelsFrom`, `searchLabelsFrom`).
 *
 * @param messages - The locale's precompiled messages (`await precompiledMessages(locale)`).
 * @returns A function compiling any registered message key from `messages`.
 *
 * @example
 * const compile = precompiledFor(await precompiledMessages('fr'));
 * const found = compile('ui.search.found');
 */
export function precompiledFor(
  messages: PrecompiledMessages,
): <K extends Extract<keyof RegisteredTable, string>>(key: K) => Precompiled<K> {
  return (key) => precompiled(messages, key);
}

/**
 * A loader of each locale's messages, precompiled once per process: the server's translator and the client's
 * messages read the same tree.
 *
 * @param load - Loads a locale's messages, e.g. the generated `loadMessages`.
 * @returns A function giving a locale's precompiled messages, loaded and compiled on its first call (one load for
 *   calls at once); a failed load is loaded again on the next call.
 *
 * @example
 * export const precompiledMessages = precompiledLoader(loadMessages);
 */
export function precompiledLoader<L extends string>(
  load: (locale: L) => Promise<AbstractIntlMessages>,
): (locale: L) => Promise<PrecompiledMessages> {
  const known = new Map<L, Promise<PrecompiledMessages>>();

  return (locale) => {
    const cached = known.get(locale);

    if (cached !== undefined) return cached;

    const tree = load(locale).then(precompileMessages);

    known.set(locale, tree);
    tree.catch(() => {
      known.delete(locale);
    });

    return tree;
  };
}

/**
 * Creates a cached `precompiledMessages` loader, a `requestMessages` loader typed as the source messages `M` for
 * `next-intl`'s `getRequestConfig`, and a key-typed `compiledFor(locale)` compiler from a generated `loadMessages`
 * function in one call.
 *
 * @param load - Loads a locale's messages (e.g. `loadMessages` from `#figatellultimate/messages`).
 * @returns `{ precompiledMessages, requestMessages, compiledFor }` sharing one per-locale cache.
 *
 * @example
 * export const { precompiledMessages, requestMessages, compiledFor } = createPrecompiled(loadMessages);
 */
export function createPrecompiled<L extends string, M extends AbstractIntlMessages = AbstractIntlMessages>(
  load: (locale: L) => Promise<M>,
): {
  readonly precompiledMessages: (locale: L) => Promise<PrecompiledMessages>;
  readonly requestMessages: (locale: L) => Promise<M>;
  readonly compiledFor: (
    locale: L,
  ) => Promise<<K extends Extract<keyof RegisteredTable, string>>(key: K) => Precompiled<K>>;
} {
  const precompiledMessages = precompiledLoader(load);

  return {
    precompiledMessages,
    requestMessages: async (locale) => {
      const compiled = await precompiledMessages(locale);

      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- next-intl's format-only runtime reads the precompiled tree while its TypeScript contract types the source messages.
      return compiled as unknown as M;
    },
    compiledFor: async (locale) => precompiledFor(await precompiledMessages(locale)),
  };
}
