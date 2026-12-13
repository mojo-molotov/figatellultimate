/**
 * The code group message namespace shared by the build and the renderer. Explicit groups require messages in each
 * locale. The built-in groups have display defaults, so their translations become required only once a site supplies
 * the namespace. The renderer can also display built-in defaults with a translation table generated before that rule.
 *
 * Invariants, checked by `analyze.test.ts` in the messages package:
 *     - The presence of code group translations in any configured locale requires the built-in keys in every locale.
 */
import { DEFAULT_CODE_GROUPS, type MdxCodeGroup } from '../declarations/code-groups.js';

/** The path segments of a code group label and its tab labels. */
export const CODE_GROUP_MESSAGES: { readonly root: 'codeGroups'; readonly label: 'label'; readonly tabs: 'tabs' } = {
  root: 'codeGroups',
  label: 'label',
  tabs: 'tabs',
};

/** A code group or code tab label in the generated messages. */
export type CodeGroupMessageKey = `${typeof CODE_GROUP_MESSAGES.root}.${string}`;

/**
 * Selects the group declarations that every configured locale must translate.
 *
 * @param declared - An explicit group declaration, when the project defines one.
 * @param modules - The default exports of the configured locales' message modules.
 * @returns The groups whose labels should be required in each locale.
 * @example
 * requiredCodeGroupMessages(undefined, [{ codeGroups: { 'package-manager': {} } }, {}]);
 */
export function requiredCodeGroupMessages(
  declared: Readonly<Record<string, MdxCodeGroup>> | undefined,
  modules: readonly unknown[],
): Readonly<Record<string, MdxCodeGroup>> {
  if (declared !== undefined) return declared;

  return modules.some(
    (messages) =>
      typeof messages === 'object' &&
      messages !== null &&
      Reflect.get(messages, CODE_GROUP_MESSAGES.root) !== undefined,
  )
    ? DEFAULT_CODE_GROUPS
    : {};
}

/**
 * Reads a code group or tab label from a translation table, leaving its display default available.
 *
 * @param translate - A translator that may have an existence check and may throw or return the key for missing text.
 * @param group - The group identifier.
 * @param tab - The tab identifier, or undefined for the group's label.
 * @returns The translated label, or undefined when the table supplies none.
 * @example
 * translatedCodeGroupLabel(t, 'package-manager', 'pnpm');
 */
export function translatedCodeGroupLabel(
  translate: ((key: CodeGroupMessageKey) => string) & { readonly has?: (key: string) => boolean },
  group: string,
  tab?: string,
): string | undefined {
  const { root, label, tabs } = CODE_GROUP_MESSAGES;
  const key: CodeGroupMessageKey = tab === undefined ? `${root}.${group}.${label}` : `${root}.${group}.${tabs}.${tab}`;

  try {
    if (translate.has?.(key) === false) return undefined;

    const text = translate(key);

    return text === key ? undefined : text;
  } catch {
    return undefined;
  }
}
