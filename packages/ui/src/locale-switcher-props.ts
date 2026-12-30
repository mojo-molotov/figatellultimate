/** What the locale switcher takes, apart from it so that its button and its menu both read it, neither the other. */
import type { DropdownMenu } from 'radix-ui';
import type { ComponentProps } from 'react';

/** What `localeLinksOf` gives (`@figatellultimate/site`). */
export interface LocaleLink {
  readonly locale: string;
  readonly url: string;
  readonly kind: 'entry' | 'ancestor' | 'home';
  readonly current: boolean;
}

/** Every text of the switcher of its own; locale names come from the locales' declaration. */
export interface LocaleSwitcherLabels {
  /** Read before the current locale's name by assistive technologies, e.g. "Language". */
  readonly language: string;
}

/** The switcher's props: a Radix DropdownMenu root's, plus the links, the names, the labels and the direction. */
export interface LocaleSwitcherProps extends Omit<ComponentProps<typeof DropdownMenu.Root>, 'children' | 'dir'> {
  /** `localeLinksOf(url, mountedUrls, locales)`. */
  readonly links: readonly LocaleLink[];
  /** A locale's name, e.g. `(locale) => localeInfo[locale].label`. */
  readonly names: (locale: string) => string;
  /** A locale's short code, shown in the trigger where room is short (e.g. `(locale) => locale.toUpperCase()`). */
  readonly codes?: ((locale: string) => string) | undefined;
  /** The page's locale (for the trigger), when no link is current (an app route). */
  readonly locale?: string | undefined;
  readonly labels: LocaleSwitcherLabels;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  readonly className?: string | undefined;
}
