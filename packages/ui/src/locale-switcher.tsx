'use client';

/**
 * The locale switcher: never a 404, since its links come from `localeLinksOf`.
 *
 *     the button, on every page ── pointer or focus ──> the menu's chunk fetched ahead
 *                               ── press ─────────────> `LocaleSwitcherMenu`, open; a plain list if the chunk fails
 *
 * Key design decisions:
 *     - The menu (Radix's DropdownMenu, and the library that places it) is a chunk of its own, as the search's box
 *       is: a page ships only the button. Rejected: fetching it once the browser is idle, which every page would
 *       still pay.
 *     - The button stands until the first press, then the menu's own trigger takes its place, already open. Rejected:
 *       replacing it as soon as the chunk arrives, which would take the focus, or a press begun, from under the
 *       reader.
 *     - It opens as Radix's trigger does, as the pointer goes down, or with Enter, Space or the down arrow.
 *     - A chunk that fails to load (a deploy replaced it, the network is gone) leaves the links in a plain list: a
 *       reader can always change language. The next opening fetches it again.
 *     - Where the bar is short of room (a phone), the trigger shows the current locale's code (`codes`, "FR") rather
 *       than its name, the stylesheet choosing by the screen's width; the name then visually hidden, both stay in the
 *       accessible name, so that the visible text is part of it (WCAG 2.5.3) and the name still read.
 *
 * Invariants, checked by `locale-switcher.test.tsx` and `locale-switcher-unavailable.test.tsx`:
 *     - Real links in their own language, the current one marked, axe, the keyboard, right-to-left.
 *     - With codes, the current one's in the trigger, its name kept.
 *     - Without its chunk, the links still show.
 */
import { usePopupState } from '@figatellultimate/dismiss/react';
import { VisuallyHidden } from 'radix-ui';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

import { Link } from './link.js';
import type * as Menu from './locale-switcher-menu.js';
import type { LocaleSwitcherProps } from './locale-switcher-props.js';

export type { LocaleLink, LocaleSwitcherLabels, LocaleSwitcherProps } from './locale-switcher-props.js';

type MenuModule = typeof Menu;

/** The menu's module once loaded, shared by every switcher of the page. */
let loaded: MenuModule | undefined;

async function loadMenu(): Promise<MenuModule> {
  loaded ??= await import('./locale-switcher-menu.js');

  return loaded;
}

const preload = (): void => {
  // A failure shows the plain list when the menu opens, which fetches it again.
  loadMenu().catch(() => undefined);
};

/** The keys that open Radix's own trigger. */
const OPENING_KEYS: ReadonlySet<string> = new Set(['Enter', ' ', 'ArrowDown']);

/**
 * The page in another locale: a Radix DropdownMenu of real links, one per locale, loaded when the reader reaches it.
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

  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLSpanElement>(null);
  const popup = usePopupState(props);
  const { open, onOpenChange } = popup;
  const [menu, setMenu] = useState<MenuModule>();
  // The opening whose fetch failed: a later one tries again.
  const [failed, setFailed] = useState(false);
  const [byKeyboard, setByKeyboard] = useState(false);

  useEffect(() => {
    if (!open || menu !== undefined) return;

    let live = true;

    loadMenu().then(
      (module) => {
        if (live) setMenu(module);
      },
      () => {
        if (live) setFailed(true);
      },
    );

    return () => {
      live = false;
      setFailed(false);
    };
  }, [open, menu]);

  // Radix takes over dismissal once loaded. Until then a late import must not move focus back here.
  useEffect(() => {
    if (!open || menu !== undefined) return;

    const dismissOutside = (event: Event): void => {
      const target = event.target;

      if (target instanceof Node && !trigger.current?.contains(target) && !list.current?.contains(target))
        onOpenChange(false);
    };

    document.addEventListener('pointerdown', dismissOutside, true);
    document.addEventListener('focusin', dismissOutside, true);

    return () => {
      document.removeEventListener('pointerdown', dismissOutside, true);
      document.removeEventListener('focusin', dismissOutside, true);
    };
  }, [menu, open, onOpenChange]);

  const label = (
    <>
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
    </>
  );

  if (menu !== undefined) {
    return (
      <menu.LocaleSwitcherMenu
        {...props}
        {...popup}
        links={links}
        names={names}
        dir={dir}
        className={className}
        focusFirst={byKeyboard}
      >
        {label}
      </menu.LocaleSwitcherMenu>
    );
  }

  const openWith = (keyboard: boolean): void => {
    setByKeyboard(keyboard);
    onOpenChange(!open);
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        data-slot="locale-switcher"
        data-state={open ? 'open' : 'closed'}
        className={className}
        aria-haspopup={failed ? undefined : 'menu'}
        aria-expanded={open}
        onPointerEnter={preload}
        onFocus={preload}
        onBlur={() => {
          if (open && !failed) onOpenChange(false);
        }}
        onPointerDown={(event: PointerEvent) => {
          if (event.button !== 0 || event.ctrlKey) return;

          openWith(false);
        }}
        onKeyDown={(event: KeyboardEvent) => {
          if (open && event.key === 'Escape') onOpenChange(false);

          if (!OPENING_KEYS.has(event.key)) return;

          // Neither the click that a key makes, nor the page's scroll.
          event.preventDefault();

          if (!event.repeat && !(open && event.key === 'ArrowDown')) openWith(true);
        }}
      >
        {label}
      </button>
      {!open || !failed ? null : (
        <span ref={list} data-slot="locale-switcher-links">
          {links.map((link) => (
            <Link
              key={link.locale}
              href={link.url}
              onClick={() => {
                onOpenChange(false);
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Escape') return;

                event.preventDefault();
                onOpenChange(false);
                trigger.current?.focus({ preventScroll: true });
              }}
              hrefLang={link.locale}
              lang={link.locale}
              aria-current={link.current ? 'page' : undefined}
              data-slot="locale-switcher-item"
            >
              {names(link.locale)}
            </Link>
          ))}
        </span>
      )}
    </>
  );
}
