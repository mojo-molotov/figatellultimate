/**
 * The naming rule of segments and slugs: `^[a-z0-9][-a-z0-9]*$`, tested on the name as written.
 * A name is then written in a URL as it is, without anything to encode.
 *
 * Key design decision: uppercase is rejected rather than lowercased, so that the URL always matches the path and two
 * names differing only by case, which collide on a case-insensitive file system such as Windows', cannot exist. A
 * leading `_` or `$` is impossible, which leaves `$` free for a node's own fields in the message keys. A doubled or a
 * trailing dash only gives a warning (`untidy-name`): it works, and an error would break addresses already published.
 */
const NAME_PATTERN = /^[a-z0-9][-a-z0-9]*$/;

/**
 * Whether a name follows the naming rule.
 *
 * @param name - A segment or slug, as written.
 * @returns Whether it is lowercase letters, digits and hyphens, not starting with a hyphen.
 */
export function isValidName(name: string): boolean {
  return NAME_PATTERN.test(name);
}

/** The letters Unicode does not split into a base and an accent. */
const LETTERS: Readonly<Record<string, string>> = { œ: 'oe', æ: 'ae', ß: 'ss', ø: 'o', ł: 'l', đ: 'd' };

/**
 * Closest valid name, used as a fix suggestion; `''` when nothing can be kept.
 *
 * @param name - An invalid name.
 * @returns The closest valid one, `''` when nothing can be kept.
 *
 * @example
 * sanitizeName('Été à Porto'); // 'ete-a-porto'
 */
export function sanitizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .replace(/[œæßøłđ]/g, (letter) => LETTERS[letter] ?? '-')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');
}
