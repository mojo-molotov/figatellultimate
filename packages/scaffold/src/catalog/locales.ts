/**
 * Locale names and folders: how each language of a scaffolded site names itself in the language menu.
 *
 * Key design decision: from `Intl.DisplayNames` in the language itself (`Français`, `English`, `Deutsch`), so a menu
 * reads right to the readers of every language; a code the runtime cannot name keeps its code.
 */
import type { Selection } from '../features/define.js';

/**
 * The folder of a locale's content within a collection, as the notation puts it.
 *
 * @param selection - The locales, the default one and the notation.
 * @param locale - The locale.
 * @returns `''` for the default locale in the implicit notation, `<locale>/` otherwise.
 *
 * @example
 * localeFolder({ defaultLocale: 'fr', notation: 'implicit' }, 'en'); // 'en/'
 */
export function localeFolder(selection: Pick<Selection, 'defaultLocale' | 'notation'>, locale: string): string {
  return locale === selection.defaultLocale && selection.notation === 'implicit' ? '' : `${locale}/`;
}

/**
 * The start of a locale's addresses, whatever the notation of its folders.
 *
 * @param selection - The default locale.
 * @param locale - The locale.
 * @returns `''` for the default locale, `/<locale>` otherwise.
 *
 * @example
 * localePrefix({ defaultLocale: 'fr' }, 'en'); // '/en'
 */
export function localePrefix(selection: Pick<Selection, 'defaultLocale'>, locale: string): string {
  return locale === selection.defaultLocale ? '' : `/${locale}`;
}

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

  try {
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  } catch {
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}

function safeName(locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: 'language' }).of(locale) ?? locale;
  } catch {
    return locale;
  }
}
