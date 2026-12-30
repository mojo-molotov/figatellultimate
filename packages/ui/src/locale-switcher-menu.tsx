'use client';

/**
 * The locale switcher's menu, a chunk of its own: `LocaleSwitcher` loads it when the reader reaches its button.
 *
 * Key design decision: it is mounted open, after the press that asked for it, so Radix never saw that press. Told
 * that a key made it (`focusFirst`), it puts the focus on the first link, as Radix does for a key it saw.
 *
 * Invariant, checked by `locale-switcher.test.tsx`:
 *     - Opened with a key, the first link has the focus; closed, the trigger has it back.
 */
import { usePopupState } from '@figatellultimate/dismiss/react';
import { revealNextMenuItem } from '@figatellultimate/facets/react';
import { Direction, DropdownMenu } from 'radix-ui';
import { useRef, type ReactNode } from 'react';

import { Link } from './link.js';
import type { LocaleSwitcherProps } from './locale-switcher-props.js';

/** The menu's props: the switcher's, its trigger's content as `children`. */
export interface LocaleSwitcherMenuProps extends Omit<LocaleSwitcherProps, 'codes' | 'labels' | 'locale'> {
  /** Whether a key opened it, before it was there. */
  readonly focusFirst: boolean;
  readonly children: ReactNode;
}

/**
 * The menu and its trigger.
 *
 * @param props - The switcher's links, names, direction and menu props, what its trigger shows, and whether a key opened
 *   it.
 * @returns The Radix DropdownMenu, each item a link named in its own language.
 */
export function LocaleSwitcherMenu({
  links,
  names,
  dir,
  className,
  focusFirst,
  children,
  ...props
}: LocaleSwitcherMenuProps): ReactNode {
  const popup = usePopupState(props);
  const pending = useRef(focusFirst);
  const first = useRef<HTMLAnchorElement>(null);

  const menu = (
    <DropdownMenu.Root {...(dir === undefined ? {} : { dir })} {...props} {...popup}>
      <DropdownMenu.Trigger data-slot="locale-switcher" className={className}>
        {children}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          data-slot="locale-switcher-content"
          align="end"
          onKeyDownCapture={revealNextMenuItem}
          onFocus={(event) => {
            if (!pending.current || event.target !== event.currentTarget) return;

            pending.current = false;
            first.current?.focus();
          }}
        >
          {links.map((link, index) => (
            <DropdownMenu.Item key={link.locale} asChild data-slot="locale-switcher-item">
              <Link
                ref={index === 0 ? first : undefined}
                href={link.url}
                hrefLang={link.locale}
                aria-current={link.current ? 'page' : undefined}
                data-current={link.current ? '' : undefined}
                data-kind={link.kind}
              >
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
