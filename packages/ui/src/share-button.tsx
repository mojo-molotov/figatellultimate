'use client';

/**
 * A page's share button: the device's own share sheet on a touch screen, else a copy of its link.
 *
 *     a touch screen offering the Web Share API ──> "Share"      ──> the sheet (the reader's apps, Mastodon's too)
 *     anything else                              ──> "Copy link"  ──> the clipboard, the copy shown and announced
 *
 * Key design decisions:
 *     - No list of networks, no script nor pixel of a third party: the sheet knows the reader's apps, and a link
 *       copied goes anywhere, an instance of Mastodon included.
 *     - The share sheet on a touch screen only: a desktop browser may expose the Web Share API and open nothing (Brave
 *       does), while a copy of the link works in every browser; a phone is where the sheet is the reader's way.
 *     - The copy prerendered: the server cannot know the device; once hydrated, the button becomes a share where it
 *       is offered.
 *     - A copy shown on the button itself (its text, for 2 s) and announced: a state drawn by its border alone was
 *       missed.
 *     - A share the reader dismisses is no failure: nothing happens; a share the browser refuses falls back to the
 *       copy.
 *     - The copy confirmed by its state and announced (a polite live region), as the code block's.
 *
 * Invariants (`share-button.test.tsx`): the copy without the Web Share API, or with it off a touch screen, shown and
 * announced, then idle; a share on a touch screen offering it, its title and URL; a dismissed share does nothing, a
 * refused one copies; no text of its own.
 */
import { LinkIcon, ShareIcon } from '@heroicons/react/24/outline';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from 'react';

import { matches, TOUCH_MEDIA } from './browser.js';

/** How long a copy stays confirmed. */
const COPIED_MS = 2000;

/** Every text of the share button of its own. */
export interface ShareButtonLabels {
  /** The button where the device shares, e.g. "Share". */
  readonly share: string;
  /** The button where it copies the link, e.g. "Copy link". */
  readonly copy: string;
  /** Announced once the link is copied, e.g. "Link copied". */
  readonly copied: string;
}

/** The share button's props: the page's URL and title, the labels, and a `<button>`'s props. */
export interface ShareButtonProps extends Omit<ComponentProps<'button'>, 'onClick' | 'title'> {
  /** Absolute: what the reader shares. */
  readonly url: string;
  readonly title: string;
  readonly labels: ShareButtonLabels;
}

const noSubscription = (): (() => void) => () => undefined;
/** A touch screen whose browser offers the Web Share API: there, the sheet is how a reader shares. */
const canShare = (): boolean => typeof navigator.share === 'function' && matches(TOUCH_MEDIA);

/**
 * Shares a page: the device's share sheet, or a copy of its link.
 *
 * @param props - The page's absolute URL and title, the labels, and a `<button>`'s props.
 * @returns The button, named by what it does; a copy shown on it (`data-state="copied"`, its text) and announced by
 *   a polite live region.
 *
 * @example
 * <ShareButton url={`${site.origin}${entry.url}`} title={title}
 *   labels={{ share: 'Partager', copy: 'Copier le lien', copied: 'Lien copié' }} />
 */
export function ShareButton({ url, title, labels, ...props }: ShareButtonProps): ReactNode {
  // The server cannot know the device: the copy first, the share once hydrated where it is offered.
  const shares = useSyncExternalStore(noSubscription, canShare, () => false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // No clipboard permission: nothing was copied, so nothing is confirmed.
      return;
    }

    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
    }, COPIED_MS);
  };
  const share = async (): Promise<void> => {
    try {
      await navigator.share({ title, url });
    } catch (error) {
      // Dismissed by the reader: nothing to do. Refused by the browser: the link copied instead.
      if (error instanceof DOMException && error.name === 'AbortError') return;

      await copy();
    }
  };
  const Icon = shares ? ShareIcon : LinkIcon;

  return (
    <>
      <button
        type="button"
        data-slot="share-button"
        data-state={copied ? 'copied' : 'idle'}
        onClick={() => {
          void (shares ? share() : copy());
        }}
        {...props}
      >
        <Icon data-slot="share-button-icon" aria-hidden="true" />
        <span>{copied ? labels.copied : shares ? labels.share : labels.copy}</span>
      </button>
      {/* Present from the start: a live region only announces what changes inside it. */}
      <span data-slot="share-button-status" aria-live="polite">
        {copied ? labels.copied : ''}
      </span>
    </>
  );
}
