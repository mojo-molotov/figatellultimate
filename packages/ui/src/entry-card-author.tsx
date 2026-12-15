'use client';

/**
 * An entry card's author: their name (a link to their page when they have one), with a preview of their bio on hover
 * and on keyboard focus. The one part of an entry card that needs the browser: the card itself renders on the server,
 * this part alone is a client component.
 *
 * Invariants, checked by `entry-card.test.tsx`:
 *     - The author preview on hover and focus, axe.
 */
import { usePopupState } from '@figatellultimate/dismiss/react';
import { HoverCard, Popover } from 'radix-ui';
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

import { Image } from './image.js';
import { Link } from './link.js';

const OPEN_DELAY = 200;
const CLOSE_DELAY = 100;

/** An author as the app knows them: a taxonomy term's data and messages. */
export interface EntryAuthor {
  readonly key: string;
  readonly name: string;
  readonly avatar?: string | undefined;
  readonly bio?: string | undefined;
  /** The author's page: the name becomes a link to it. */
  readonly href?: string | undefined;
}

/**
 * Author bio popover when there is no dedicated author page: opens on mouse hover, keyboard focus, and touch tap so
 * touch readers can reach the bio without a link target (WCAG 2.1.1 / 1.4.13).
 */
function AuthorBioPopover({ author, avatar }: { readonly author: EntryAuthor; readonly avatar: ReactNode }): ReactNode {
  const { open, onOpenChange: setOpen } = usePopupState();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const via = useRef<'hover' | 'press'>('press');
  const returningFocus = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  const schedule = (next: boolean, delay: number): void => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (next) via.current = 'hover';

      setOpen(next);
    }, delay);
  };

  const enter = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return;

    if (open) {
      clearTimeout(timer.current);

      return;
    }

    schedule(true, OPEN_DELAY);
  };

  const leave = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return;

    if (!open) clearTimeout(timer.current);
    else if (via.current === 'hover') schedule(false, CLOSE_DELAY);
  };

  const contains = (node: EventTarget | null): boolean =>
    node instanceof Node &&
    (triggerRef.current?.contains(node) === true || contentRef.current?.contains(node) === true);

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        clearTimeout(timer.current);

        if (next) via.current = 'press';

        setOpen(next);
      }}
    >
      <Popover.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          data-slot="entry-card-author"
          onPointerEnter={enter}
          onPointerLeave={leave}
          onFocus={() => {
            if (returningFocus.current) {
              returningFocus.current = false;

              return;
            }

            if (open) {
              clearTimeout(timer.current);

              return;
            }

            clearTimeout(timer.current);
            via.current = 'hover';
            setOpen(true);
          }}
          onBlur={(event) => {
            if (contains(event.relatedTarget)) return;

            if (via.current === 'hover') schedule(false, CLOSE_DELAY);
          }}
          onClick={(event) => {
            if (open && via.current === 'hover') {
              event.preventDefault();
              clearTimeout(timer.current);
              via.current = 'press';
            }
          }}
        >
          {avatar}
          <span data-slot="entry-card-author-label">{author.name}</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          ref={contentRef}
          data-slot="entry-card-author-card"
          aria-label={author.name}
          sideOffset={6}
          onPointerEnter={enter}
          onPointerLeave={leave}
          onFocus={() => {
            clearTimeout(timer.current);
            via.current = 'press';
          }}
          onBlur={(event) => {
            if (contains(event.relatedTarget)) return;

            if (via.current === 'hover') schedule(false, CLOSE_DELAY);
          }}
          onOpenAutoFocus={(event) => {
            if (via.current === 'hover') event.preventDefault();
          }}
          onCloseAutoFocus={(event) => {
            if (via.current === 'hover') {
              event.preventDefault();

              return;
            }

            // Dismissing a press-opened popover returns focus to the trigger synchronously; ignore that focus so
            // Escape does not immediately reopen the popover, and clear the flag if focus went elsewhere.
            returningFocus.current = true;
            queueMicrotask(() => {
              returningFocus.current = false;
            });
          }}
        >
          {author.avatar === undefined ? null : (
            <Image data-slot="entry-card-author-avatar" src={author.avatar} alt="" width={48} height={48} />
          )}
          <div>
            <p data-slot="entry-card-author-name">{author.name}</p>
            <p data-slot="entry-card-author-bio">{author.bio}</p>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/**
 * An author, with a preview card (avatar, name, bio) opening on hover, keyboard focus, and (when without a page link)
 * touch tap.
 *
 * @param props - The author: name, and optionally avatar, bio and the URL of their page.
 * @returns A link to their page when given one, a button opening a bio popover when they carry a bio without a page,
 *   else their plain name.
 *
 * @example
 * <EntryCardAuthor author={{ key: 'gustave', name: 'Gustave', href: '/authors/gustave' }} />
 */
export function EntryCardAuthor({ author }: { readonly author: EntryAuthor }): ReactNode {
  const popup = usePopupState();

  const avatar =
    author.avatar === undefined ? null : (
      <Image data-slot="entry-card-avatar" src={author.avatar} alt="" width={24} height={24} />
    );

  if (author.href === undefined) {
    if (author.bio !== undefined) return <AuthorBioPopover author={author} avatar={avatar} />;

    return (
      <span data-slot="entry-card-author">
        {avatar}
        <span data-slot="entry-card-author-label">{author.name}</span>
      </span>
    );
  }

  const link = (
    <Link href={author.href} data-slot="entry-card-author">
      {avatar}
      <span data-slot="entry-card-author-label">{author.name}</span>
    </Link>
  );

  if (author.bio === undefined) return link;

  return (
    <HoverCard.Root openDelay={OPEN_DELAY} closeDelay={CLOSE_DELAY} {...popup}>
      <HoverCard.Trigger asChild>{link}</HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content data-slot="entry-card-author-card" sideOffset={6}>
          {author.avatar === undefined ? null : (
            <Image data-slot="entry-card-author-avatar" src={author.avatar} alt="" width={48} height={48} />
          )}
          <div>
            <p data-slot="entry-card-author-name">{author.name}</p>
            <p data-slot="entry-card-author-bio">{author.bio}</p>
          </div>
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}
