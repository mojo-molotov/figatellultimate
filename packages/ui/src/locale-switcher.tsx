'use client';

/**
 * The locale switcher: never a 404, since its links come from `localeLinksOf`.
 *
 * Key design decision: where the bar is short of room (a phone), its trigger shows the current locale's code
 * (`codes`, "FR") rather than its name, the stylesheet choosing by the screen's width; the name then visually hidden,
 * both stay in the accessible name, so that the visible text is part of it (WCAG 2.5.3) and the name still read.
 *
 * Invariants (`locale-switcher.test.tsx`): real links in their own language, the current one marked, axe, the
 * keyboard, right-to-left; with codes, the current one's in the trigger, its name kept.
 */
import { Direction, DropdownMenu, VisuallyHidden } from 'radix-ui';
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react';

import { Link } from './link.js';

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

function menuItemsOf(root: Element): HTMLElement[] {
  const items: HTMLElement[] = [];

  for (const child of root.children) {
    if (
      child instanceof HTMLElement &&
      child.getAttribute('role') === 'menuitem' &&
      !child.hasAttribute('data-disabled')
    )
      items.push(child);
    else items.push(...menuItemsOf(child));
  }

  return items;
}

/**
 * Keeps the next keyboard-targeted item inside a scrollable locale menu before Radix focuses it, avoiding Blink's
 * half-menu centering jump on off-screen items.
 */
function revealNextLocaleItem(event: KeyboardEvent<HTMLElement>): void {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

  const list = event.currentTarget;
  const items = menuItemsOf(list);

  if (items.length === 0) return;

  let next: HTMLElement | undefined;

  if (event.target === list) {
    if (event.key === 'ArrowDown' || event.key === 'Home' || event.key === 'PageUp') next = items[0];
    else if (event.key === 'ArrowUp' || event.key === 'End' || event.key === 'PageDown') next = items.at(-1);
  } else {
    const index = event.target instanceof HTMLElement ? items.indexOf(event.target) : -1;

    if (index === -1) return;

    if (event.key === 'ArrowDown') next = items[index + 1];
    else if (event.key === 'ArrowUp') next = items[index - 1];
    else if (event.key === 'Home' || event.key === 'PageUp') next = items[0];
    else if (event.key === 'End' || event.key === 'PageDown') next = items.at(-1);
  }

  if (next === undefined) return;

  const containerRect = list.getBoundingClientRect();
  const itemRect = next.getBoundingClientRect();
  const style = getComputedStyle(list);
  const topEdge =
    containerRect.top + (Number.parseFloat(style.borderTopWidth) || 0) + (Number.parseFloat(style.paddingTop) || 0);
  const bottomEdge =
    containerRect.bottom -
    (Number.parseFloat(style.borderBottomWidth) || 0) -
    (Number.parseFloat(style.paddingBottom) || 0);

  if (itemRect.bottom > bottomEdge) list.scrollTop += Math.ceil(itemRect.bottom - bottomEdge);
  else if (itemRect.top < topEdge) list.scrollTop -= Math.ceil(topEdge - itemRect.top);
}

/**
 * The page in another locale: a Radix DropdownMenu of real links, one per locale.
 *
 * @param props - The links (`localeLinksOf`), each locale's name in its own language, the current locale, the
 *   labels, the reading direction, and the menu's props.
 * @returns The menu: its trigger shows the current locale's name; each item is a link named in its own language
 *   (`lang`, `hrefLang`); where the page is not translated, the link leads to the nearest translated section, silently.
 *
 * @example
 * <LocaleSwitcher links={localeLinksOf(url, mountedUrls, locales)} names={(l) => localeInfo[l].label} locale={locale}
 *   labels={{ language: 'Langue :' }} />
 */
export function LocaleSwitcher({
  links,
  names,
  codes,
  locale,
  labels,
  dir,
  className,
  ...props
}: LocaleSwitcherProps): ReactNode {
  const current = links.find((link) => link.current)?.locale ?? locale ?? links[0]?.locale ?? '';
  const menu = (
    <DropdownMenu.Root {...(dir === undefined ? {} : { dir })} {...props}>
      <DropdownMenu.Trigger data-slot="locale-switcher" className={className}>
        {/* "Language Français": the visible name is part of the accessible one (WCAG 2.5.3). */}
        <VisuallyHidden.Root>{labels.language} </VisuallyHidden.Root>
        <span data-slot="locale-switcher-current" lang={current}>
          {names(current)}
        </span>
        {codes === undefined ? null : (
          <>
            {' '}
            <span data-slot="locale-switcher-code" lang={current}>
              {codes(current)}
            </span>
          </>
        )}
        <span data-slot="locale-switcher-icon" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content data-slot="locale-switcher-content" align="end" onKeyDownCapture={revealNextLocaleItem}>
          {links.map((link) => (
            <DropdownMenu.Item key={link.locale} asChild data-slot="locale-switcher-item">
              <Link
                href={link.url}
                hrefLang={link.locale}
                aria-current={link.current ? 'page' : undefined}
                data-current={link.current ? '' : undefined}
                data-kind={link.kind}
              >
                {/* The name in its own language. */}
                <span data-slot="locale-switcher-name" lang={link.locale}>
                  {names(link.locale)}
                </span>
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );

  return dir === undefined ? menu : <Direction.Provider dir={dir}>{menu}</Direction.Provider>;
}
