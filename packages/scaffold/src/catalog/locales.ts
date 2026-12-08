/**
 * Locale names: how each language of a scaffolded site names itself in the language menu.
 *
 * Key design decision: from `Intl.DisplayNames` in the language itself (`Français`, `English`, `Deutsch`), so a menu
 * reads right to the readers of every language; a code the runtime cannot name keeps its code.
 */

/**
 * The name a language gives itself.
 *
 * @param locale - A locale code (`fr`, `pt-br`).
 * @returns The name, capitalized as a menu entry (`Français`, `Português (Brasil)`).
 *
 * @example
 * localeLabel('fr'); // 'Français'
 */
export function localeLabel(locale: string): string {
  const name = safeName(locale);

  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
}

function safeName(locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: 'language' }).of(locale) ?? locale;
  } catch {
    return locale;
  }
}
